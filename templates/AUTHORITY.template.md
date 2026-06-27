# AUTHORITY — 이 프로젝트의 active 권위 파일 bridge

> aibrain은 기존 권위/독트린을 **복제하지 않는다.** 여기서 가리킬 뿐.
> 충돌 시 아래 권위 파일이 SSOT. 권위 파일 교체는 APPROVAL 대상.

## Active 권위 파일 (SSOT)
| 영역 | 권위 파일 | 비고 |
|---|---|---|
| 현재 Phase/커서 | <예: pipeline/improvements/PHASE_STATUS.md> | |
| 백로그 SSOT | <예: pipeline/improvements/REGISTRY.md 또는 aibrain/state/backlog/> | 둘 중 하나로 통일 |
| 세션 결과 | <예: pipeline/results/session_*> | |
| 도메인 독트린 | <예: CLAUDE.md (reference-only)> | aibrain POLICY와 충돌 시 명시 |

## backlog SSOT 결정
이 프로젝트의 backlog를 (a) 기존 시스템(REGISTRY 등)을 그대로 쓸지
(b) `aibrain/state/backlog/`로 옮길지 **하나만** 고른다. 이중 SSOT 금지.
- 선택: <a 또는 b>
- 이유:

## CLAUDE.md 관계
- aibrain POLICY.md는 CLAUDE.md 0-A~0-F의 일반화다. 중복 doctrine을 새로 만들지 않는다.
- CLAUDE.md는 bootstrap pointer/도메인 규칙 보관으로 유지, 충돌 시 이 AUTHORITY 표를 우선 참조.
