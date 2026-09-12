#!/usr/bin/env python3
"""결과 품질 eval — 스킬이 *발동했나*가 아니라 *산출이 그 스킬의 기준을 지켰나*를 잰다.

sources/final/x-likes-2026-09-system-upgrades.md §B3(hermes-dojo 패턴).
trigger-evals.json + run_deck_eval.py 가 발동률을 재고, 이 쌍(outcome-evals.json + 이 파일)이
발동 후 품질을 잰다. 둘을 합쳐야 "스킬 성능이 떨어진다"가 감이 아니라 순위표가 된다.

2단 구조
  ① 실행  — 중립 아레나에서 `claude -p <과업>` 을 돌려 산출물을 파일로 저장한다.
            실행 방식(clean env·stream-json·Windows 리더 스레드)은 run_deck_eval.py 에서 재사용.
  ② 채점  — **fresh-context** 로 두 번째 `claude -p` 를 띄운다. 채점자는 산출물과 채점표만
            보고(스킬 본문·이 대화 맥락 없음) check 별 pass/fail 을 JSON 으로 낸다.
            PRINCIPLES §7-2 "자기비판보다 diff+기준만 보는 fresh-context refute 가 우수".
  → 스킬 점수 = 과업들의 (통과 check / 전체 check) 평균(0~1) · 순위표 JSON + markdown.

주의
  - 채점자는 **채점표만** 받는다. 스킬 파일을 주면 "이렇게 썼어야 한다"를 산출물에 투영한다.
  - 주간 한도 소진 중에는 프로브가 전부 api_error 로 오염된다 → 한도 확인 후 측정,
    조립만 검증할 때는 `--dry-run`(claude 호출 0, 프롬프트·채점표만 파일로 냄).

사용:
  python run_outcome_eval.py --eval-set ../../outcome-evals.json --arena <중립디렉터리> \\
      --out-dir <산출디렉터리> [--only analyze,write] [--dry-run]
"""

from __future__ import annotations

import argparse
import json
import queue
import re
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from run_deck_eval import clean_env  # noqa: E402  (실행 환경 규약 SSOT — 중복 구현 금지)

GRADER_TEMPLATE = """당신은 산출물 채점자입니다. 아래 **채점표**와 **산출물**만 보고 판정하십시오.
산출물을 고치거나 더 나은 답을 쓰지 마십시오. 채점만 합니다.

규칙:
- check 마다 pass=1 / fail=0 으로만 판정합니다(부분 점수 없음).
- 산출물에 그 근거가 **실제로 보일 때만** pass 입니다. "했을 것 같다"는 fail 입니다.
- reason 은 근거가 된 산출물의 문구를 짧게 인용해 1줄로 씁니다.

## 채점표
{rubric}

## 산출물
<<<ARTIFACT
{artifact}
ARTIFACT

아래 JSON **만** 출력하십시오(설명·코드펜스 금지):
{{"scores": [{{"id": "<check id>", "pass": 0 또는 1, "reason": "<1줄>"}}]}}
"""


def run_claude(prompt: str, arena: str, timeout: int, model: str | None) -> dict:
    """claude -p 1회. 반환 {text, tools, skill, duration_s, error}."""
    cmd = ["claude", "-p", prompt, "--output-format", "stream-json", "--verbose"]
    if model:
        cmd.extend(["--model", model])

    start = time.time()
    out: dict = {"text": "", "tools": [], "skill": None, "duration_s": None, "error": None}
    try:
        process = subprocess.Popen(
            cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
            stdin=subprocess.DEVNULL, cwd=arena, env=clean_env(),
        )
    except OSError as exc:
        out["error"] = f"spawn failed: {exc}"
        out["duration_s"] = round(time.time() - start, 1)
        return out

    lines_q: "queue.Queue[bytes | None]" = queue.Queue()

    def _reader() -> None:
        try:
            for raw in iter(process.stdout.readline, b""):
                lines_q.put(raw)
        finally:
            lines_q.put(None)

    threading.Thread(target=_reader, daemon=True).start()
    buffer, eof = "", False

    def finish() -> dict:
        out["duration_s"] = round(time.time() - start, 1)
        if process.poll() is None:
            process.kill()
            process.wait()
        return out

    try:
        while time.time() - start < timeout:
            if eof and "\n" not in buffer:
                return finish()
            try:
                raw = lines_q.get(timeout=1.0)
            except queue.Empty:
                continue
            if raw is None:
                eof = True
            else:
                buffer += raw.decode("utf-8", errors="replace")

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
                if etype == "assistant":
                    # 한도 소진·API 오류를 "빈 산출물"로 둔갑시키지 않는다(§3-O② 거짓 정상 금지)
                    if event.get("is_api_error_message") or event.get("error"):
                        texts = [b.get("text", "") for b in event.get("message", {}).get("content", [])
                                 if b.get("type") == "text"]
                        out["error"] = f"api_error({event.get('error') or 'unknown'}): {' '.join(texts)[:200]}"
                        return finish()
                    for block in event.get("message", {}).get("content", []):
                        if block.get("type") == "text":
                            out["text"] += block.get("text", "")
                        elif block.get("type") == "tool_use":
                            name = block.get("name", "")
                            out["tools"].append(name)
                            if name == "Skill" and out["skill"] is None:
                                out["skill"] = (block.get("input") or {}).get("skill")
                elif etype == "result":
                    if event.get("is_error"):
                        out["error"] = str(event.get("result") or "result is_error")
                    elif not out["text"]:
                        out["text"] = str(event.get("result") or "")
                    return finish()
        out["error"] = "timeout"
        return finish()
    finally:
        if process.poll() is None:
            process.kill()
            process.wait()


def rubric_text(rubric: list[dict]) -> str:
    return "\n".join(f"- `{c['id']}`: {c['check']}" for c in rubric)


def parse_scores(text: str, rubric: list[dict]) -> tuple[list[dict], str | None]:
    """채점자 응답에서 JSON 추출. 실패 시 (빈 리스트, 사유)."""
    if not text.strip():
        return [], "empty grader output"
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return [], "no JSON object in grader output"
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError as exc:
        return [], f"grader JSON parse error: {exc}"
    scores = data.get("scores")
    if not isinstance(scores, list):
        return [], "grader JSON has no scores list"
    valid_ids = {c["id"] for c in rubric}
    cleaned = []
    for item in scores:
        if not isinstance(item, dict) or item.get("id") not in valid_ids:
            continue
        cleaned.append({
            "id": item["id"],
            "pass": 1 if item.get("pass") in (1, True, "1", "pass", "true") else 0,
            "reason": str(item.get("reason", ""))[:300],
        })
    if not cleaned:
        return [], "grader returned no known check ids"
    return cleaned, None


def evaluate_task(skill: dict, task: dict, args, artifacts_dir: Path) -> dict:
    rubric = skill["rubric"]
    result = {
        "skill": skill["skill"], "task_id": task["id"], "prompt": task["prompt"],
        "triggered_skill": None, "scores": [], "score": None, "error": None,
        "artifact": None, "run_duration_s": None, "grade_duration_s": None,
    }

    run = run_claude(task["prompt"], args.arena, args.timeout, args.model)
    result["triggered_skill"] = run["skill"]
    result["run_duration_s"] = run["duration_s"]
    artifact_path = artifacts_dir / f"{task['id']}.md"
    artifact_path.write_text(
        f"# {task['id']} ({skill['skill']})\n\n## 과업\n{task['prompt']}\n\n"
        f"## 발동 스킬\n{run['skill'] or '(없음)'}  · 도구: {', '.join(run['tools']) or '(없음)'}\n\n"
        f"## 산출물\n{run['text']}\n",
        encoding="utf-8",
    )
    result["artifact"] = str(artifact_path)
    if run["error"]:
        result["error"] = f"run: {run['error']}"
        return result
    if not run["text"].strip():
        result["error"] = "run: empty output"
        return result

    grade_prompt = GRADER_TEMPLATE.format(
        rubric=rubric_text(rubric), artifact=run["text"][: args.artifact_chars]
    )
    grade = run_claude(grade_prompt, args.arena, args.grade_timeout, args.grader_model or args.model)
    result["grade_duration_s"] = grade["duration_s"]
    if grade["error"]:
        result["error"] = f"grade: {grade['error']}"
        return result
    scores, err = parse_scores(grade["text"], rubric)
    if err:
        result["error"] = f"grade: {err}"
        return result
    result["scores"] = scores
    result["score"] = round(sum(s["pass"] for s in scores) / len(rubric), 3)
    return result


def write_dry_run(skills: list[dict], out_dir: Path) -> None:
    prompts_dir = out_dir / "dry-run"
    prompts_dir.mkdir(parents=True, exist_ok=True)
    for skill in skills:
        lines = [f"# {skill['skill']} — 조립 확인 (dry-run)", "",
                 f"채점표 출처: {skill['source']}", "", "## 채점표", "", rubric_text(skill["rubric"]), ""]
        for task in skill["tasks"]:
            lines += [f"## 과업 {task['id']} — 실행 프롬프트", "", "```", task["prompt"], "```", "",
                      f"## 과업 {task['id']} — 채점 프롬프트(fresh-context)", "", "```",
                      GRADER_TEMPLATE.format(rubric=rubric_text(skill["rubric"]),
                                             artifact="<여기에 ① 실행 산출물이 들어간다>"),
                      "```", ""]
        (prompts_dir / f"{skill['skill']}.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"dry-run: 조립 결과 {len(skills)}개 스킬 → {prompts_dir}")


def main() -> int:
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(description="스킬 결과 품질 eval (실행 → fresh-context 채점 → 순위표)")
    ap.add_argument("--eval-set", default=str(here.parents[1] / "outcome-evals.json"))
    ap.add_argument("--arena", default=None, help="중립 프로젝트 디렉터리(cwd). 미지정=out-dir/arena")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--only", default=None, help="쉼표구분 스킬 이름 필터")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--timeout", type=int, default=600, help="과업 1건 실행 제한(초)")
    ap.add_argument("--grade-timeout", type=int, default=300)
    ap.add_argument("--artifact-chars", type=int, default=40000, help="채점자에게 넘길 산출물 최대 길이")
    ap.add_argument("--model", default=None, help="미지정=사용자 기본 모델(실환경)")
    ap.add_argument("--grader-model", default=None, help="채점자 모델(미지정=--model 과 동일)")
    ap.add_argument("--dry-run", action="store_true", help="claude 호출 0 — 프롬프트·채점표 조립만 검증")
    args = ap.parse_args()

    data = json.loads(Path(args.eval_set).read_text(encoding="utf-8"))
    skills = data["skills"]
    if args.only:
        keep = {s.strip() for s in args.only.split(",")}
        skills = [s for s in skills if s["skill"] in keep]
    if not skills:
        print("ERROR: 대상 스킬 0개", file=sys.stderr)
        return 1

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 조립 검증 = 채점표·과업이 뱅크에 온전한가
    problems = []
    for skill in skills:
        if not 1 <= len(skill.get("tasks", [])) <= 10:
            problems.append(f"{skill['skill']}: tasks {len(skill.get('tasks', []))}건")
        if not 3 <= len(skill.get("rubric", [])) <= 5:
            problems.append(f"{skill['skill']}: rubric {len(skill.get('rubric', []))}개(3~5 위반)")
        for check in skill.get("rubric", []):
            if not check.get("source"):
                problems.append(f"{skill['skill']}/{check.get('id')}: source 없음")
    print(f"뱅크: 스킬 {len(skills)}종 · 과업 {sum(len(s['tasks']) for s in skills)}건 · "
          f"check {sum(len(s['rubric']) for s in skills)}개")
    if problems:
        print("조립 문제:", file=sys.stderr)
        for p in problems:
            print(f"  - {p}", file=sys.stderr)
        return 1
    print("조립 검증: 과업 수·check 수(3~5)·source 인용 전부 통과")

    if args.dry_run:
        write_dry_run(skills, out_dir)
        sample = skills[0]
        print("\n--- 조립 샘플: 실행 프롬프트 ---")
        print(sample["tasks"][0]["prompt"][:400])
        print("\n--- 조립 샘플: 채점 프롬프트(앞부분) ---")
        print(GRADER_TEMPLATE.format(rubric=rubric_text(sample["rubric"]),
                                     artifact="<산출물>")[:900])
        return 0

    arena = args.arena or str(out_dir / "arena")
    Path(arena).mkdir(parents=True, exist_ok=True)
    args.arena = arena
    artifacts_dir = out_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    jobs = [(skill, task) for skill in skills for task in skill["tasks"]]
    results = []
    with ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {ex.submit(evaluate_task, skill, task, args, artifacts_dir): (skill, task)
                for skill, task in jobs}
        done = 0
        for fut in as_completed(futs):
            skill, task = futs[fut]
            try:
                res = fut.result()
            except Exception as exc:  # noqa: BLE001
                res = {"skill": skill["skill"], "task_id": task["id"], "score": None,
                       "scores": [], "error": f"exception: {exc}"}
            results.append(res)
            done += 1
            mark = "ERR" if res.get("error") else f"{res['score']:.2f}"
            print(f"  [{done}/{len(jobs)}] {res['task_id']:<24} {mark}"
                  + (f"  {res['error']}" if res.get("error") else ""), file=sys.stderr)

    ranking = []
    for skill in skills:
        rows = [r for r in results if r["skill"] == skill["skill"]]
        scored = [r["score"] for r in rows if r["score"] is not None]
        weak: dict[str, int] = {}
        for row in rows:
            for s in row["scores"]:
                if not s["pass"]:
                    weak[s["id"]] = weak.get(s["id"], 0) + 1
        ranking.append({
            "skill": skill["skill"],
            "score": round(sum(scored) / len(scored), 3) if scored else None,
            "tasks_scored": len(scored),
            "tasks_total": len(rows),
            "errors": [r["error"] for r in rows if r.get("error")],
            "failed_checks": dict(sorted(weak.items(), key=lambda kv: -kv[1])),
        })
    ranking.sort(key=lambda r: (r["score"] is None, r["score"] if r["score"] is not None else 0))

    (out_dir / "outcome-eval.json").write_text(
        json.dumps({"ranking": ranking, "results": results}, ensure_ascii=False, indent=2),
        encoding="utf-8")

    md = ["# 스킬 결과 품질 순위표", "",
          f"_{time.strftime('%Y-%m-%d %H:%M')} · 뱅크 {Path(args.eval_set).name} · "
          f"모델 {args.model or '(사용자 기본)'}_", "",
          "| # | 스킬 | 점수 | 채점 과업 | 자주 놓친 check |", "|---:|---|---:|---:|---|"]
    for i, row in enumerate(ranking, 1):
        score = f"{row['score']:.2f}" if row["score"] is not None else "—"
        weak = ", ".join(f"{k}×{v}" for k, v in list(row["failed_checks"].items())[:3]) or "-"
        md.append(f"| {i} | {row['skill']} | {score} | {row['tasks_scored']}/{row['tasks_total']} | {weak} |")
    md += ["", "_점수 = 과업별 (통과 check / 전체 check) 평균. 최하위부터 수리한다._", ""]
    (out_dir / "outcome-eval.md").write_text("\n".join(md), encoding="utf-8")

    print("\n".join(md))
    print(f"\n→ {out_dir / 'outcome-eval.json'} · {out_dir / 'outcome-eval.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
