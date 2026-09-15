"""plan.html 데이터 추출기 — PLAN.md · STATUS.md · CHANGELOG.md · docs/research/ 4곳만 읽는다.

규약(PROJECT_LAYOUT §6): 이 네 곳 밖의 파일은 읽지 않는다.
예외 1개 = CHANGELOG 가 인용한 커밋 해시를 git 에서 조회(근거 해석용, 파일 내용은 읽지 않음).
"""
from __future__ import annotations

import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

ORCA = Path("C:/Users/ddolm/orca")

# ── 프로젝트 → 화면 파일명(대표님 규약 `<프로젝트명>plan.html`) ──────────────
PLAN_FILE = {
    "stockbot-v3": None,  # 기존 본보기 — 이 생성기가 건드리지 않는다
    "crypto": "crypto/docs/cryptoplan.html",
    "coupangwings-ai": "coupangwings-ai/docs/coupangwingsplan.html",
    "aibrain": "aibrain/docs/aibrainplan.html",
    "sosanggongin": "sosanggongin/docs/sosanggonginplan.html",
    "blog": "blog/docs/blogplan.html",
    "ventures-digital-products": "ventures/digital-products/docs/venturesplan.html",
    "agent-os": "agent-os/docs/agentosplan.html",
    "quant-research": "quant-research/docs/quantplan.html",
    "replay": "replay/docs/replayplan.html",
    "marketdata": "marketdata/docs/marketdataplan.html",
    "control": "control/docs/controlplan.html",
}

DONE_WORDS = ("완료", "done", "폐기", "닫힘")
PROG_WORDS = ("진행", "in_progress", "in progress", "진행 중")


def norm_status(s: str) -> str:
    t = re.sub(r"[*`]", "", s or "").strip().lower()
    if not t:
        return ""
    if any(w in t for w in PROG_WORDS):
        return "prog"
    if any(w in t for w in DONE_WORDS):
        return "done"
    if "open" in t or "열림" in t or "대기" in t:
        return "open"
    return "open"


# ── 마크다운 파서 ────────────────────────────────────────────────────────────
def split_row(line: str) -> list[str]:
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [c.strip() for c in s.split("|")]


def is_sep(line: str) -> bool:
    return bool(re.fullmatch(r"\|[\s:\-|]+\|?", line.strip()))


def parse_blocks(lines: list[str]) -> list[dict]:
    """한 절의 본문을 블록 목록으로. table = {kind,headers,rows} · text = {kind,lines}."""
    out: list[dict] = []
    buf: list[str] = []
    i = 0

    def flush() -> None:
        while buf and not buf[-1].strip():
            buf.pop()
        while buf and not buf[0].strip():
            buf.pop(0)
        if buf:
            out.append({"kind": "text", "lines": list(buf)})
        buf.clear()

    while i < len(lines):
        ln = lines[i]
        if ln.strip().startswith("|") and i + 1 < len(lines) and is_sep(lines[i + 1]):
            flush()
            headers = split_row(ln)
            rows = []
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                if not is_sep(lines[i]):
                    rows.append(split_row(lines[i]))
                i += 1
            out.append({"kind": "table", "headers": headers, "rows": rows})
            continue
        buf.append(ln)
        i += 1
    flush()
    return out


def parse_plan(text: str) -> dict:
    """PLAN.md → {intro, sections:[{num,title,label,blocks,subs}]}."""
    lines = text.splitlines()
    sections: list[dict] = []
    intro: list[str] = []
    cur: dict | None = None
    body: list[str] = []

    for ln in lines:
        m2 = re.match(r"^## +(.*)$", ln)
        if m2:
            if cur is None:
                intro = list(body)
            else:
                cur["blocks"] = parse_blocks(body)
                sections.append(cur)
            body = []
            head = m2.group(1).strip()
            mn = re.match(r"^(\d+)\.\s*(.*)$", head)
            num = mn.group(1) if mn else ""
            rest = mn.group(2) if mn else head
            code = rest.split("—")[0].strip() if "—" in rest else ""
            cur = {"num": num, "head": head, "title": rest, "code": code, "blocks": []}
            continue
        if cur is None and ln.startswith("# "):
            continue
        body.append(ln)
    if cur is not None:
        cur["blocks"] = parse_blocks(body)
        sections.append(cur)
    else:
        intro = list(body)
    return {"intro": [l for l in intro if l.strip()], "sections": sections}


def parse_status(text: str) -> dict:
    """STATUS.md → {updated, cursor:{현재,가동,다음,결정 대기}, extra:[...]}."""
    out = {"updated": "", "cursor": [], "note": []}
    for ln in text.splitlines():
        s = ln.strip()
        m = re.match(r"^>\s*(.*)$", s)
        if m:
            t = m.group(1)
            if "갱신" in t:
                out["updated"] = t
            else:
                out["note"].append(t)
            continue
        m = re.match(r"^-\s*\*\*(.+?)\*\*\s*[:：]?\s*(.*)$", s)
        if m:
            out["cursor"].append({"k": m.group(1).strip(), "v": m.group(2).strip()})
    return out


HASH_RE = re.compile(r"`([0-9a-f]{7,40})`")
PATH_RE = re.compile(r"`([^`\s]*[/\\][^`\s]*)`")


def parse_changelog(text: str) -> list[dict]:
    """CHANGELOG.md → [{date,title,group,commits[],paths[],tag}] (최신 먼저, 파일 순서 그대로)."""
    out: list[dict] = []
    group = ""
    for ln in text.splitlines():
        s = ln.strip()
        if s.startswith("## "):
            group = s[3:].strip()
            continue
        m = re.match(r"^-\s*(\d{4}-\d{2}-\d{2})\s*[—–-]\s*(.*)$", s)
        if not m:
            continue
        date, title = m.group(1), m.group(2).strip()
        commits = [h for h in HASH_RE.findall(title) if not re.fullmatch(r"\d+", h)]
        paths = [p for p in PATH_RE.findall(title)]
        tag = ""
        if "코드확인" in title:
            tag = "코드확인"
        elif "문서주장" in title:
            tag = "문서주장"
        out.append({"date": date, "title": title, "group": group,
                    "commits": commits, "paths": paths, "tag": tag})
    return out


def parse_research(root: Path) -> list[dict]:
    d = root / "docs" / "research"
    if not d.is_dir():
        return []
    out = []
    for p in sorted(d.iterdir(), reverse=True):
        if p.name.lower() == "readme.md":
            continue
        entry = {"name": p.name, "kind": "dir" if p.is_dir() else "file",
                 "rel": f"docs/research/{p.name}", "meta": "", "files": []}
        if p.is_dir():
            fs = sorted(x.name for x in p.iterdir() if x.is_file())
            entry["files"] = fs
            entry["meta"] = f"{len(fs)}개 파일"
            head = next((p / f for f in fs if f.lower().endswith(".md")), None)
        else:
            entry["meta"] = f"{p.stat().st_size:,} B"
            head = p
        if head and head.is_file():
            try:
                raw = head.read_text(encoding="utf-8", errors="replace")[:1200]
                t = next((l.lstrip("# ").strip() for l in raw.splitlines() if l.startswith("# ")), "")
                entry["title"] = t
                for key in ("type", "status", "owner_id", "date"):
                    mm = re.search(rf"^{key}:\s*(.+)$", raw, re.M)
                    if mm:
                        entry.setdefault("front", {})[key] = mm.group(1).strip()
            except Exception:
                pass
    # noqa: intentionally no except-pass — 위 try 는 인코딩 사고만 흡수하고 항목은 남는다
        out.append(entry)
    return out


def git_commits(root: Path, hashes: list[str]) -> dict[str, dict]:
    """CHANGELOG 가 인용한 해시만 조회. subject·author·date·변경 파일."""
    if not hashes or not (root / ".git").exists():
        return {}
    uniq = sorted(set(hashes))
    out: dict[str, dict] = {}
    try:
        r = subprocess.run(
            ["git", "-C", str(root), "log", "--no-walk", "--date=short",
             "--format=%x01%h%x00%H%x00%ad%x00%an%x00%s", "--name-only"] + uniq,
            capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=90)
    except Exception as exc:
        return {"__error__": {"msg": f"{type(exc).__name__}: {exc}"}}
    if r.returncode != 0:
        return {"__error__": {"msg": (r.stderr or "").strip()[:300]}}
    for chunk in r.stdout.split("\x01"):
        if not chunk.strip():
            continue
        head, _, rest = chunk.partition("\n")
        parts = head.split("\x00")
        if len(parts) < 5:
            continue
        short, full, date, author, subj = parts[:5]
        files = [l.strip() for l in rest.splitlines() if l.strip()]
        rec = {"short": short, "date": date, "author": author, "subject": subj,
               "files": files[:12], "nfiles": len(files)}
        out[short] = rec
        out[full] = rec
        for h in uniq:
            if full.startswith(h):
                out[h] = rec
    return out


def rel_src(root: Path, name: str) -> dict:
    p = root / name
    if not p.is_file():
        return {"name": name, "exists": False}
    st = p.stat()
    return {"name": name, "exists": True, "bytes": st.st_size,
            "mtime": datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")}


def build(project: dict) -> dict:
    pid = project["id"]
    root = Path(project["root"])
    src = {n: rel_src(root, n) for n in ("PLAN.md", "aibrain/state/STATUS.md", "CHANGELOG.md")}
    research_dir = root / "docs" / "research"
    src["docs/research/"] = {"name": "docs/research/", "exists": research_dir.is_dir(),
                             "bytes": 0, "mtime": ""}
    if research_dir.is_dir():
        st = research_dir.stat()
        src["docs/research/"]["mtime"] = datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M")

    data: dict = {
        "schema": "plan.v2",
        "pid": pid,
        "label": project.get("label") or pid,
        "root": project["root"],
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M KST"),
        "sources": src,
        "plan": None, "status": None, "done": [], "research": [], "commits": {},
        "missing": [k for k, v in src.items() if not v["exists"]],
    }

    if src["PLAN.md"]["exists"]:
        data["plan"] = parse_plan((root / "PLAN.md").read_text(encoding="utf-8", errors="replace"))
    if src["aibrain/state/STATUS.md"]["exists"]:
        data["status"] = parse_status(
            (root / "aibrain/state/STATUS.md").read_text(encoding="utf-8", errors="replace"))
    if src["CHANGELOG.md"]["exists"]:
        data["done"] = parse_changelog(
            (root / "CHANGELOG.md").read_text(encoding="utf-8", errors="replace"))
        data["commits"] = git_commits(root, [h for d in data["done"] for h in d["commits"]])
    data["research"] = parse_research(root)
    return data


def main() -> None:
    reg = json.loads((ORCA / "control/registry/projects.json").read_text(encoding="utf-8"))
    out = {}
    for p in reg["projects"]:
        if PLAN_FILE.get(p["id"]) is None:
            continue
        out[p["id"]] = build(p)
    dest = Path(__file__).with_name("plan_data.json")
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    for pid, d in out.items():
        print(f"{pid:26} plan={'Y' if d['plan'] else '-'} status={'Y' if d['status'] else '-'} "
              f"done={len(d['done']):3} research={len(d['research']):2} missing={len(d['missing'])}")
    print("->", dest)


if __name__ == "__main__":
    main()
