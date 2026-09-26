"""new_project — 새 프로젝트 골격 생성 + 커맨더센터 등록 + doctor 검증.

규격 정본 = `~/database/main/instructions/PROJECT_LAYOUT.md` §6(절차)·§1(루트 허용 목록)·
§2(계획 3파일)·§3(등록). 이 스크립트는 그 §6 의 1·2·4·5·6 단계만 기계로 한다.
0단계(최종 완성 형태 확정)와 3단계(`docs/<프로젝트명>plan.html`, 규격 §7)는 사람이 한다 — 아래 HOOK 주석 참조.

설계 규율:
  * **덮어쓰기 금지** — 같은 id 가 레지스트리에 있으면 거부(exit 2). 이미 있는 파일은 건너뛰고
    보고만 한다. 어떤 경우에도 기존 내용을 지우지 않는다.
  * **레지스트리는 텍스트 삽입** — `json.dump` 로 전부 재직렬화하면 다른 항목의 이스케이프·줄바꿈이
    함께 바뀌어(실측: crypto 의 `\\u2605` 1줄) 동시에 이 파일을 고치는 다른 세션의 변경과 충돌한다.
    그래서 `projects` 배열의 닫는 괄호를 문자열/중첩 인식 스캐너로 찾아 **새 항목 텍스트만 끼운다**.
  * 표준 라이브러리만. 새 의존성 없음.

사용:
    python database/scripts/new_project.py --id blog2 --label "블로그 2" --root ~/orca/blog2 --dry-run
    python database/scripts/new_project.py --id blog2 --label "블로그 2" --root ~/orca/blog2
옵션:
    --runtime python|node|none   기본 none (python 은 runtime.python=null 로 둔다)
    --orca <dir>                 orca 루트 override (테스트용)
    --registry <file>            projects.json override (테스트용)
    --tasks-dir <dir>            control/tasks override (테스트용)
    --no-doctor                  doctor 실행 생략 (테스트용)
    --dry-run                    무엇이 생기는지만 출력하고 아무것도 쓰지 않는다
"""
from __future__ import annotations

import argparse
import datetime as _dt
import json
import re
import subprocess
import sys
from pathlib import Path

# scripts/ → aibrain/ → orca/
ORCA_DEFAULT = Path(__file__).resolve().parents[2]

RUNTIME_KINDS = ("python", "node", "none")
ID_RE = re.compile(r"[a-z0-9][a-z0-9-]*")


# ── 스켈레톤 ────────────────────────────────────────────────────────────────
def plan_md(label: str, today: str) -> str:
    return f"""# PLAN — {label} (열린 작업만)

> 규격 = `~/database/main/instructions/PROJECT_LAYOUT.md` §2. **열린 것만 적는다.** 닫히면 줄을 지우고 [CHANGELOG.md](CHANGELOG.md)에 한 줄.
> 커서(지금·다음) = [aibrain/state/STATUS.md](aibrain/state/STATUS.md) · 완료 = [CHANGELOG.md](CHANGELOG.md) · 화면 = `docs/<프로젝트명>plan.html`(규격 = `PROJECT_LAYOUT.md` §7).
> 신설 {today} (`scripts/new_project.py`).

## 0. 큰 그림 — 무엇을 만들면 끝인가

**최종 완성 형태 (측정 가능)**

> `[한 문장으로: 무엇이 되면 이 프로젝트는 끝인가]`
> 판정식 = ① `[실행할 명령]` 이 `[기대 출력·수치]` ② `[두 번째 판정 축]` ③ `[세 번째 판정 축]`
> 근거: `[file:line]`. 근거 문서가 없는 대목은 `가정` 이라고 쓰고 아래 §9 결정 대기로 올린다.

| ID | 목표 | 완성 기준 (측정식) | 관련 항목 |
|---|---|---|---|
| BP-1 | `[목표 1]` | `[무엇이 몇이면 닫히는가]` | |
| BP-2 | `[목표 2]` | | |

## 1. 슬라이스 순서

| # | 슬라이스 | 상태 | 내용 | 승인·전제 |
|---|---|---|---|---|
| S1 | `[첫 슬라이스]` | 열림 | | 대표님 승인 대기 |

## 2. `[영역 코드]` — `[영역 이름]`

| ID | 항목 | 상태 | 출처 |
|---|---|---|---|
| | | open | |

## 9. OWN — 대표님 결정 대기

| ID | 항목 | 내용 |
|---|---|---|
| OWN-1 | **완성 정의** | §0 판정식이 이것으로 맞는지. 근거 없는 대목은 `가정`. |
"""


def strategy_md(label: str, today: str) -> str:
    """목표 정답지 뼈대 — 사람이 채운다. 여기 적힌 것이 코드 오류를 판정하는 기준이 된다."""
    return f"""# STRATEGY — {label} 목표 정답지

> 규격 = `~/database/main/instructions/PROJECT_LAYOUT.md` §2·§7. 신설 {today} (`scripts/new_project.py`).
> **여기는 목표를 적는다.** 지금 코드가 무엇을 하는지가 아니라 **무엇을 해야 하는가**다.
> 그래야 코드의 오류를 이 기준으로 판정할 수 있다. 계획·진행은 `PLAN.md`·`STATUS.md` 몫이다.
> 본문은 도메인 언어로 쓴다 — 함수명·파일명은 본문이 아니라 근거 칸에.

## 0. 완성 형태

<!-- "무엇이 되면 끝인가" 한 문단 + 판정식(명령·기대 수치 2~3축) + 근거 `file:line`.
     근거 없는 대목은 `가정` 이라고 적어 대표님 결정으로 올린다. -->

## 1. 파이프라인 — 단계별 목표

<!-- 단계마다: 이 단이 책임지는 것 / 무슨 자료를 어떻게 모으나 / 무엇을 어떻게 계산하나 /
     어떤 조건이면 어떻게 판정하나 / 왜 이렇게 정했나 / 아직 정하지 않은 것.
     정하지 않은 것은 지어내지 말고 그대로 남긴다 — 그 자리가 결정 대기다. -->

## 2. 계약 규약

<!-- 깨지면 안 되는 불변식과 그 이유. -->
"""


def status_md(label: str, today: str) -> str:
    return f"""# STATUS — {label} 커서

> 한 화면. 지금·다음만. 열린 작업 = [PLAN.md](../../PLAN.md) · 완료 = [CHANGELOG.md](../../CHANGELOG.md).
> 갱신 {today} (`date` 실측).

## 커서

- **현재**: `[지금 무엇을 하고 있나 — 실측값만]`
- **가동**: `[무엇이 실제로 돌고 있나. 안 도는 것은 안 돈다고 쓴다]`
- **다음**: ① `[다음 한 수]` ② `[그 다음]`
- **결정 대기**: `PLAN.md` §9 — OWN-1.
"""


def changelog_md(label: str, today: str) -> str:
    return f"""# CHANGELOG — {label}

> 닫힌 항목 한 줄. 증가만 한다. 열린 작업은 [PLAN.md](PLAN.md), 커서는 [aibrain/state/STATUS.md](aibrain/state/STATUS.md).

## {today[:7]}

- {today} — 프로젝트 신설: 계획 3파일 + 커맨더센터 등록 (`scripts/new_project.py`).
"""


GITIGNORE = """# PROJECT_LAYOUT §5-3
env/
data/
logs/
*.log
.venv/
.*_cache/
.serena/
"""

RESEARCH_README = """# docs/research — 조사·감사 보고서

> 규격 = `~/database/main/instructions/PROJECT_LAYOUT.md` §1·§4. 여기 있는 것은 **계획이 아니라 근거**다.
> `YYYY-MM-DD-<slug>/` 폴더 + 파일 머리 frontmatter(`type: research`, `status`, `owner_id`).
"""


# ── 레지스트리 텍스트 삽입 ──────────────────────────────────────────────────
def find_array_close(text: str, key: str) -> int:
    """`"<key>": [` 의 짝이 맞는 `]` 인덱스. 문자열 안의 괄호는 세지 않는다."""
    m = re.search(r'"%s"\s*:\s*\[' % re.escape(key), text)
    if not m:
        raise ValueError(f'레지스트리에 "{key}" 배열이 없습니다')
    i = m.end() - 1  # '[' 위치
    depth = 0
    in_str = False
    esc = False
    while i < len(text):
        c = text[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
        elif c in "[{":
            depth += 1
        elif c in "]}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise ValueError(f'"{key}" 배열의 닫는 괄호를 찾지 못했습니다')


def insert_project(text: str, entry: dict) -> str:
    """projects 배열 끝에 항목 텍스트만 끼운다 — 기존 줄은 한 글자도 바꾸지 않는다."""
    close = find_array_close(text, "projects")
    head, tail = text[:close], text[close:]
    nl = "\r\n" if "\r\n" in text else "\n"
    # 닫는 `]` 의 들여쓰기 = 배열 자체의 들여쓰기. 원소는 그보다 2칸 안쪽.
    line_start = head.rfind("\n") + 1
    close_indent = head[line_start:]
    close_indent = close_indent if close_indent.strip() == "" else "  "
    item_indent = close_indent + "  "
    block = json.dumps(entry, ensure_ascii=False, indent=2)
    block = "\n".join(item_indent + ln for ln in block.split("\n"))
    stripped = head.rstrip()
    comma = "" if stripped.endswith("[") else ","
    body = stripped + comma + "\n" + block + "\n" + close_indent
    return (body.replace("\r\n", "\n").replace("\n", nl)) + tail


def build_entry(pid: str, label: str, root: Path, orca: Path, runtime: str, today: str) -> tuple[dict, list[str]]:
    notes: list[str] = []
    try:
        rel = root.resolve().relative_to(orca.resolve()).as_posix()
    except ValueError:
        rel = None
        notes.append(
            f"root 가 orca({orca}) 밖입니다 — panels·docs 는 orca 상대경로만 허용되므로 비워 둡니다"
            " (doctor: 절대경로·`..` = ERROR)."
        )
    rt: dict = {"kind": runtime}
    if runtime == "python":
        rt["python"] = None
    entry: dict = {
        "id": pid,
        "label": label,
        "root": root.resolve().as_posix(),
        "runtime": rt,
        "health": {"type": "none"},
        "tasks": f"control/tasks/{pid}.jsonl",
        "kill_switch": None,
        "expose": "none",
        "notes": f"{today} 신설(scripts/new_project.py). 최종 완성 형태·판정식 = PLAN.md §0.",
        "dashboard": None,
        "visible": True,
        "panels": [],
        "docs": [],
    }
    if rel:
        entry["panels"] = [
            {"kind": "md", "label": "지금 커서 (현재·가동·다음·결정 대기)",
             "path": f"{rel}/aibrain/state/STATUS.md", "section": "## 커서"},
            {"kind": "md", "label": "슬라이스 순서 (PLAN §1)",
             "path": f"{rel}/PLAN.md", "section": "## 1. 슬라이스 순서"},
        ]
        docs = [f"{rel}/STRATEGY.md", f"{rel}/PLAN.md", f"{rel}/CHANGELOG.md"]
        if (root / "README.md").is_file():
            docs.insert(0, f"{rel}/README.md")
        else:
            notes.append("README.md 가 없어 docs 에서 제외했습니다 — 만들면 등록에 추가하십시오(§3).")
        entry["docs"] = docs
    return entry, notes


# ── main ────────────────────────────────────────────────────────────────────
def main() -> int:
    ap = argparse.ArgumentParser(description="새 프로젝트 골격 + 커맨더센터 등록 (PROJECT_LAYOUT §6)")
    ap.add_argument("--id", required=True, help="프로젝트 id (소문자·숫자·하이픈)")
    ap.add_argument("--label", required=True, help="커맨더센터 카드에 보일 이름")
    ap.add_argument("--root", required=True, help="프로젝트 폴더 경로")
    ap.add_argument("--runtime", default="none", choices=RUNTIME_KINDS)
    ap.add_argument("--orca", default=None, help="orca 루트 override (테스트용)")
    ap.add_argument("--registry", default=None, help="projects.json override (테스트용)")
    ap.add_argument("--tasks-dir", default=None, help="control/tasks override (테스트용)")
    ap.add_argument("--no-doctor", action="store_true", help="doctor 실행 생략")
    ap.add_argument("--dry-run", action="store_true", help="쓰지 않고 계획만 출력")
    a = ap.parse_args()

    if not ID_RE.fullmatch(a.id):
        print(f"거부: id '{a.id}' 형식 무효 — 소문자·숫자·하이픈만, 첫 글자는 영숫자.")
        return 2

    orca = Path(a.orca).expanduser().resolve() if a.orca else ORCA_DEFAULT
    registry = Path(a.registry).expanduser() if a.registry else orca / "control" / "registry" / "projects.json"
    tasks_dir = Path(a.tasks_dir).expanduser() if a.tasks_dir else orca / "control" / "tasks"
    root = Path(a.root).expanduser()
    today = _dt.date.today().isoformat()

    if not registry.is_file():
        print(f"거부: 레지스트리 없음 {registry}")
        return 2
    # newline="" — 줄바꿈 변환을 끈다. 기본 텍스트 읽기는 CRLF 를 LF 로 바꿔 버려서
    # 그대로 되쓰면 파일 전체가 LF 로 뒤집힌다(실측 2026-09-15).
    with registry.open(encoding="utf-8", newline="") as fh:
        reg_text = fh.read()
    try:
        reg_doc = json.loads(reg_text)
    except json.JSONDecodeError as exc:
        print(f"거부: 레지스트리 파싱 실패 {registry}: {exc}")
        return 2

    existing = {p.get("id"): p for p in reg_doc.get("projects", [])}
    if a.id in existing:
        print(f"거부: id '{a.id}' 가 이미 등록돼 있습니다 (root={existing[a.id].get('root')}). "
              "덮어쓰지 않습니다 — 다른 id 를 쓰거나 기존 항목을 손으로 고치십시오.")
        return 2
    same_root = [p["id"] for p in reg_doc.get("projects", [])
                 if Path(str(p.get("root", ""))).as_posix().rstrip("/").lower()
                 == root.resolve().as_posix().rstrip("/").lower()]
    if same_root:
        print(f"거부: 같은 root 가 이미 '{same_root[0]}' 로 등록돼 있습니다 {root}")
        return 2

    entry, notes = build_entry(a.id, a.label, root, orca, a.runtime, today)
    tasks_file = tasks_dir / f"{a.id}.jsonl"

    files: list[tuple[Path, str]] = [
        (root / "STRATEGY.md", strategy_md(a.label, today)),
        (root / "PLAN.md", plan_md(a.label, today)),
        (root / "aibrain" / "state" / "STATUS.md", status_md(a.label, today)),
        (root / "CHANGELOG.md", changelog_md(a.label, today)),
        (root / ".gitignore", GITIGNORE),
        (root / "docs" / "research" / "README.md", RESEARCH_README),
        (tasks_file, ""),
    ]

    print(f"프로젝트 {a.id} — {a.label}")
    print(f"  root     {root}")
    print(f"  orca     {orca}")
    print(f"  registry {registry}")
    print("")
    for path, _ in files:
        print(f"  {'skip(이미 있음)' if path.exists() else 'create        '} {path}")
    print(f"  register        {registry} ← projects[] += {a.id}")
    for n in notes:
        print(f"  NOTE  {n}")

    if a.dry_run:
        print("\n--- 등록될 항목 ---")
        print(json.dumps(entry, ensure_ascii=False, indent=2))
        print("\ndry-run — 아무것도 쓰지 않았습니다.")
        return 0

    for path, body in files:
        if path.exists():
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body, encoding="utf-8", newline="\n")

    registry.write_text(insert_project(reg_text, entry), encoding="utf-8", newline="")
    print(f"\n등록 완료 — {registry}")

    # HOOK: docs/<프로젝트명>plan.html (PROJECT_LAYOUT §6-3 · 규격 §7) — 계획 화면.
    # 프로젝트명은 사람이 정하고(§7) 생성기는 아직 scripts/ 밖에 있어 여기서 만들지 않는다.
    print(f"다음(사람): ① STRATEGY.md 목표 정답지 + PLAN.md §0 완성 형태·판정식 작성 "
          f"② docs/<프로젝트명>plan.html 생성(미배선, 규격 §7) ③ {tasks_file.name} 에 첫 작업 append")

    if a.no_doctor:
        return 0
    doctor = orca / "control" / "doctor" / "doctor.py"
    if not doctor.is_file():
        print(f"WARN  doctor 없음 {doctor} — 검증을 건너뜁니다.")
        return 0
    print(f"\n--- python {doctor.relative_to(orca).as_posix()} ---")
    r = subprocess.run([sys.executable, str(doctor)], cwd=str(orca))
    return r.returncode


if __name__ == "__main__":
    sys.exit(main())
