#!/usr/bin/env python3
"""Competitive trigger eval for a whole skill deck (aibrain 각색, 2026-07-12).

stock run_eval.py 와의 차이: 임시 커맨드 파일 1개를 고립 테스트하는 대신,
중립 아레나 디렉터리에서 `claude -p` 를 그대로 띄워 **실제로 로드된 전체 스킬**
중 어느 것이 발동하는지(첫 Skill 호출의 skill 인자)를 기록한다.
→ 불리언이 아니라 혼동 행렬을 얻는다(어떤 스킬이 대신 이겼는가).
→ 측정 환경 = 실환경(PRINCIPLES 원칙 G).

eval set 형식: {"evals": [{"id", "query", "expected": "<skill>"|"none", "note"}]}
env 주의: 부모 Claude Code 세션의 CLAUDE* 환경변수가 남으면 중첩 claude -p 가
교착한다(2026-07-12 실측) — clean env 로 실행한다.
"""

from __future__ import annotations

import argparse
import json
import os
import select
import subprocess
import sys
import time
from collections import Counter
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path


def clean_env() -> dict:
    keep = ("HOME", "PATH", "USER", "SHELL", "LANG", "LC_ALL")
    env = {k: os.environ[k] for k in keep if k in os.environ}
    env["TERM"] = "dumb"
    return env


def run_single_query(query: str, timeout: int, arena: str, model: str | None) -> dict:
    """Run one probe. Returns {triggered_skill, first_tool, duration_s, error}."""
    cmd = [
        "claude", "-p", query,
        "--output-format", "stream-json",
        "--verbose",
        "--include-partial-messages",
        "--max-turns", "1",
    ]
    if model:
        cmd.extend(["--model", model])

    start = time.time()
    out = {"triggered_skill": None, "first_tool": None, "duration_s": None, "error": None}
    process = subprocess.Popen(
        cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
        stdin=subprocess.DEVNULL, cwd=arena, env=clean_env(),
    )
    buffer = ""
    pending_skill_json = None  # accumulating input json for a Skill tool_use

    def finish():
        out["duration_s"] = round(time.time() - start, 1)
        if process.poll() is None:
            process.kill()
            process.wait()
        return out

    try:
        while time.time() - start < timeout:
            if process.poll() is not None:
                rest = process.stdout.read()
                if rest:
                    buffer += rest.decode("utf-8", errors="replace")
                if "\n" not in buffer:
                    return finish()
            ready, _, _ = select.select([process.stdout], [], [], 1.0)
            if ready:
                chunk = os.read(process.stdout.fileno(), 65536)
                if not chunk and process.poll() is not None:
                    return finish()
                buffer += chunk.decode("utf-8", errors="replace")

            while "\n" in buffer:
                line, buffer = buffer.split("\n", 1)
                line = line.strip()
                if not line:
                    continue
                try:
                    event = json.loads(line)
                except json.JSONDecodeError:
                    continue

                etype = event.get("type")
                if etype == "stream_event":
                    se = event.get("event", {})
                    st = se.get("type", "")
                    if st == "content_block_start":
                        cb = se.get("content_block", {})
                        if cb.get("type") == "tool_use":
                            name = cb.get("name", "")
                            if out["first_tool"] is None:
                                out["first_tool"] = name
                            if name == "Skill":
                                pending_skill_json = ""
                            else:
                                return finish()  # 첫 도구가 Skill 아님 = 무발동
                    elif st == "content_block_delta" and pending_skill_json is not None:
                        d = se.get("delta", {})
                        if d.get("type") == "input_json_delta":
                            pending_skill_json += d.get("partial_json", "")
                    elif st == "content_block_stop" and pending_skill_json is not None:
                        try:
                            out["triggered_skill"] = json.loads(pending_skill_json).get("skill")
                        except json.JSONDecodeError:
                            out["error"] = "unparseable skill input"
                        return finish()
                    elif st == "message_stop":
                        return finish()  # 도구 없이 종료 = 무발동
                elif etype == "assistant":  # fallback: full message
                    for c in event.get("message", {}).get("content", []):
                        if c.get("type") == "tool_use":
                            if out["first_tool"] is None:
                                out["first_tool"] = c.get("name", "")
                            if c.get("name") == "Skill":
                                out["triggered_skill"] = c.get("input", {}).get("skill")
                            return finish()
                elif etype == "result":
                    return finish()
        out["error"] = "timeout"
        return finish()
    finally:
        if process.poll() is None:
            process.kill()
            process.wait()


def main():
    ap = argparse.ArgumentParser(description="Competitive deck trigger eval")
    ap.add_argument("--eval-set", required=True)
    ap.add_argument("--arena", required=True, help="중립 프로젝트 디렉터리(cwd)")
    ap.add_argument("--runs", type=int, default=2)
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--timeout", type=int, default=90)
    ap.add_argument("--model", default=None, help="미지정=사용자 기본 모델(실환경)")
    ap.add_argument("--only", default=None, help="쉼표구분 id 필터(재측정용)")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    data = json.loads(Path(args.eval_set).read_text())
    evals = data["evals"] if isinstance(data, dict) else data
    if args.only:
        keep = {int(x) for x in args.only.split(",")}
        evals = [e for e in evals if e["id"] in keep]

    results = []
    with ProcessPoolExecutor(max_workers=args.workers) as ex:
        futs = {}
        for item in evals:
            for r in range(args.runs):
                f = ex.submit(run_single_query, item["query"], args.timeout, args.arena, args.model)
                futs[f] = item
        runs_by_id: dict[int, list] = {}
        done = 0
        for f in as_completed(futs):
            item = futs[f]
            try:
                res = f.result()
            except Exception as e:  # noqa: BLE001
                res = {"triggered_skill": None, "first_tool": None, "duration_s": None, "error": str(e)}
            runs_by_id.setdefault(item["id"], []).append(res)
            done += 1
            print(f"  [{done}/{len(futs)}] id={item['id']} → {res['triggered_skill'] or res['first_tool'] or 'none'}"
                  + (f" ERR:{res['error']}" if res.get("error") else ""), file=sys.stderr)

    by_id = {e["id"]: e for e in evals}
    confusion: dict[str, Counter] = {}
    for eid, runs in sorted(runs_by_id.items()):
        item = by_id[eid]
        exp = item["expected"]
        matches = [
            (r["triggered_skill"] is None) if exp == "none" else (r["triggered_skill"] == exp)
            for r in runs
        ]
        rate = sum(matches) / len(matches)
        results.append({
            "id": eid, "query": item["query"], "expected": exp, "note": item.get("note", ""),
            "runs": runs, "match_rate": rate, "pass": rate >= 0.5,
        })
        for r in runs:
            got = r["triggered_skill"] or "none"
            if (exp == "none" and got != "none") or (exp != "none" and got != exp):
                confusion.setdefault(exp, Counter())[got] += 1

    groups: dict[str, dict] = {}
    for r in results:
        g = groups.setdefault(r["expected"], {"n": 0, "passed": 0})
        g["n"] += 1
        g["passed"] += int(r["pass"])

    summary = {
        "total": len(results),
        "passed": sum(1 for r in results if r["pass"]),
        "by_expected": {k: {**v, "hit_rate": round(v["passed"] / v["n"], 2)} for k, v in sorted(groups.items())},
        "confusion": {k: dict(c) for k, c in confusion.items()},
    }
    Path(args.out).write_text(json.dumps({"summary": summary, "results": results}, ensure_ascii=False, indent=2))

    print(f"\n== {summary['passed']}/{summary['total']} passed ==")
    for k, v in summary["by_expected"].items():
        conf = summary["confusion"].get(k, {})
        print(f"  {k:<28} {v['passed']}/{v['n']}  ({v['hit_rate']:.0%})" + (f"  혼동→ {conf}" if conf else ""))
    fails = [r for r in results if not r["pass"]]
    if fails:
        print("\n-- FAIL 상세 --")
        for r in fails:
            got = Counter((x["triggered_skill"] or "none") for x in r["runs"])
            print(f"  id={r['id']} exp={r['expected']} got={dict(got)} :: {r['query'][:60]}")


if __name__ == "__main__":
    main()
