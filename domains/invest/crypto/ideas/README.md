---
type: index
status: active
updated: 2026-07-03
tags: [aibrain, crypto, ideas]
parent: crypto
---
# crypto ideas — 상태 인덱스 (idea→case 전이, 2026-07-03)

> CRYPTO_PROJECT에서 넘어온 아이디어·설계. 전이 규칙 = [guide/GUIDE.md](../../../../guide/GUIDE.md) §5.
> **idea = 미적용만.** 적용 확정(실구현 커밋 근거)되면 본문을 [../projects/](../projects/README.md)로 압축 이동하고 여긴 stub 1줄. 상위 아키텍처 IMP-200 = [../projects/IMP-200_AI_NATIVE_CORE.md](../projects/IMP-200_AI_NATIVE_CORE.md).

## 상태 (증거 기반 — 추측 채택 금지, 원칙 A)

| IMP | status | 실구현 증거 (bounded 확인, 2026-07-03) |
|---|---|---|
| IMP-201 market_scenario_analyzer | idea·구현착수 | CRYPTO_PROJECT 브랜치 소스 `engine/learn/ai_native/scenario_analyzer.py` (worktree, 미머지) |
| IMP-202 weighted_aggregator | idea·구현착수 | 브랜치 소스 `engine/learn/ai_native/weighted_aggregator.py` (미머지) |
| IMP-208 bot_orchestrator_integration | idea·구현착수 | 브랜치 소스 `engine/learn/ai_native/orchestrator.py` (미머지) |
| IMP-203·204·205·206·207 (AI-native 시리즈) | idea | 소스 미확인(bounded) |
| IMP-005·011·013·014·020·021·023·027·031·034·035·036·041 (구세대) | idea | 미확인 |
| IMP-375·376·377 (시나리오 카탈로그) | idea | 미확인 |
| ANTICIPATORY_ENTRY_DESIGN · PLAN_experience_data_learning | idea (설계문) | — |

**전이 대기(대표님 확인 필요)**: 위 "구현착수" 3건은 브랜치 머지·프로덕션 반영이 확인되면 → `applied` 전이(본문 `projects/`로 이동, 여긴 stub 1줄, LEDGER case 등재). **확정 없이 이동 금지(원칙 A)** — worktree 소스 존재는 "착수" 근거이지 "프로덕션 적용" 근거가 아니다. 나머지는 미적용 idea 유지.
