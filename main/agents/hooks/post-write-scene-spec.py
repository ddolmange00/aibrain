"""PostToolUse(Write|Edit|MultiEdit) 훅 — 장면 비트표(specify T11) 검사.

저장한 .md 에 장면 비트표(머리 행이 `| 비트 |` 로 시작하는 표)가 있으면:
  ① 머리 행에 필수 칸(비트·넘김·길이·장면·멈춘 화면·읽히게 하는 장치)이 모두 있는지
  ② 행마다 장면·멈춘 화면·장치 칸이 비었거나 빈말(적절히·멋지게·TBD 등)인지
  ③ 표가 속한 `###` 장면 절에 '실제 동작 근거'와 '축 원리' 줄이 있는지
를 본다. 문제가 있으면 exit 2 + stderr 로 Claude 에게 돌려준다(파일은 이미 저장됨 — 고치라는 신호).
비트표가 없는 파일은 즉시 통과한다. 양식 정본 = main/skills/specify/references/templates.md §T11.
"""
import json
import re
import sys

REQUIRED = ['비트', '넘김', '길이', '장면', '멈춘 화면', '읽히게 하는 장치']
CONTENT_COLS = ['장면', '멈춘 화면', '읽히게 하는 장치']
VAGUE = re.compile(r'^(\?+|tbd|todo|미정|추후|적절히.*|멋지게.*|자연스럽게.*|\.\.\.|…)$', re.I)


def cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip('|').split('|')]


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0
    path = (data.get('tool_input') or {}).get('file_path') or (data.get('tool_response') or {}).get('filePath') or ''
    if not path.lower().endswith('.md'):
        return 0
    try:
        text = open(path, encoding='utf-8').read()
    except Exception:
        return 0
    if '| 비트' not in text and '|비트' not in text:
        return 0

    lines = text.splitlines()
    issues: list[str] = []
    section_start = 0
    for n, line in enumerate(lines):
        if line.startswith('### '):
            section_start = n
        head = cells(line) if line.lstrip().startswith('|') else []
        if not head or head[0] != '비트':
            continue
        title = lines[section_start].lstrip('# ').strip() if lines[section_start].startswith('### ') else f'{n + 1}행 표'
        missing = [c for c in REQUIRED if c not in head]
        if missing:
            issues.append(f'[{title}] 머리 행에 칸 없음: {", ".join(missing)}')
        section = '\n'.join(lines[section_start:n])
        if '실제 동작 근거' not in section:
            issues.append(f'[{title}] "실제 동작 근거" 줄이 없음(코드·문서 경로)')
        if '축 원리' not in section:
            issues.append(f'[{title}] "축 원리" 줄이 없음(이 장면이 보여줄 원리 한 줄)')
        idx = {c: head.index(c) for c in CONTENT_COLS if c in head}
        for m in range(n + 2, len(lines)):
            row = lines[m]
            if not row.lstrip().startswith('|'):
                break
            r = cells(row)
            beat = r[0] if r else '?'
            for col, i in idx.items():
                v = r[i] if i < len(r) else ''
                if not v or VAGUE.match(v):
                    issues.append(f'[{title}] {beat} 의 "{col}" 칸이 비었거나 빈말: "{v}"')
    issues = list(dict.fromkeys(issues))   # 같은 절의 여러 표가 같은 지적을 반복하지 않게
    if not issues:
        return 0
    shown = issues[:10]
    more = f'\n… 외 {len(issues) - 10}건' if len(issues) > 10 else ''
    sys.stderr.write(
        f'장면 비트표 검사(specify T11) — {path}\n' + '\n'.join('- ' + s for s in shown) + more +
        '\n양식: database/main/skills/specify/references/templates.md §T11. 글만 읽어도 장면이 그려지게 채울 것.\n')
    return 2


if __name__ == '__main__':
    sys.exit(main())
