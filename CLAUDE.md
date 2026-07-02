# CLAUDE.md — aibrain 작업 지침 (이 repo에서 작업 시 자동 로드)

## 말투 (최우선)
직접 호칭 = **대표님**, **격식체(~합니다)**. 반말 금지. 정밀 > 장황, 필러 없음.

## 지도 + 행동 지침 (전부 여기)
- **구조·설치·불변식** = [README.md](README.md) — 이 repo 전체 지도가 이 한 파일이다.
- **행동 원칙**(15원칙·핵심5·엔지니어링 A~I·목표계약·자가발전) = [main/instructions/PRINCIPLES.md](main/instructions/PRINCIPLES.md)
- **서브에이전트**(규율·역할·소환·검수) = [main/agents/AGENTS.md](main/agents/AGENTS.md)
- **작업 흐름 5단계**(자료조사→설계→구현→검수→보완) = [main/instructions/PIPELINE.md](main/instructions/PIPELINE.md)
- **aibrain 운영 규칙**(카테고리 생성·환류·flow 산출물·자료수집) = [guide/GUIDE.md](guide/GUIDE.md)

## 이 repo 편집 시 반드시 지킬 것
1. **새 카테고리·폴더 생성 전** → [guide/GUIDE.md](guide/GUIDE.md) §1 필독.
2. **빈 폴더·중복 카탈로그 금지** — 슬롯은 채울 때 생성. 탐색은 [guide/INDEX.md](guide/INDEX.md)로 수렴.
3. **구조·횡단 변경은 전 대상 일괄**(반쪽짜리 금지) — grep 참조맵 → 이동 → 참조 전수 갱신 → 검증. [PRINCIPLES.md §6](main/instructions/PRINCIPLES.md).
4. **핵심 작업방식은 표면 first-class** — `_vendor`(인덱스 제외)에 묻지 말 것("있다≠보인다").
5. **engine/ 불변** — 가드 변경은 증거+승인. 대량 변경 전 백업(git + tar), `python3 tools/aibrain_doctor.py`로 정합성 확인.
6. **환류 자산은 일반화 후에만**([guide/GUIDE.md](guide/GUIDE.md) §2) — 경로·심볼·`대표님` 등은 포터블 변수로.
7. **비슷한 문서를 새로 만들지 않는다** — 기존 파일에 절 추가가 기본, 새 파일은 정말 다른 성격일 때만(2026-07-03 대정리 원칙).

## 세션 시작 체크 (intake 루프 픽업)
`sources/twitter/classified/PENDING_CURATION.md`가 존재하면 → [guide/GUIDE.md](guide/GUIDE.md) §4 3~5단계(큐레이션→분배→archive) 수행을 제안하고, 완료 후 마커를 삭제한다.

## 전역 배포
전역 에이전트(모든 프로젝트 소환) = `~/.claude/agents/`(researcher·code-reviewer·test-auditor, aibrain SSOT 참조). `~/.claude/CLAUDE.md`가 `main/instructions/PRINCIPLES.md`를 전 프로젝트에 자동 주입.
