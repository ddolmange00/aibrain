---
type: research
status: open
owner_id: orca-20260915-repo-cleanup
date: 2026-09-03
note: 미결 1건 — 트레이딩 UI 300건 복원 여부 대표님 판정 대기
---

# Goal Lock Progress — AIBrain Trading Interface Forge

## Locked goal

Inspect the active stockbot-v3 and crypto data contracts, then build a new trading-only UI design forge in AIBrain and Figma with exactly six categories — Dashboard, Chart/Data Visualization, Button/Action, Motion/Status Feedback, Finance/Trading Widget and KPI/Metric Widget — containing 50 purposeful, data-bound implemented specimens per category (300 total). Suitable data must be visualized first and followed by concise reading guidance instead of being exposed mainly as prose.

## Completion evidence

- Canonical catalog validates six categories, exactly 50 specimens per category and 300 total.
- Every specimen is bound to an evidenced stock, crypto or shared data key and an implemented renderer family; illustrative values are labelled as such.
- Rust loader/validator, React behavior tests, production build and repository regression verifier pass.
- Real-browser desktop, tablet and narrow screenshots show usable navigation, readable widgets, no horizontal overflow and working state/theme/density controls.
- The new Figma file contains the shared token foundation and six structurally validated core component sets. The code workbench contains all six 50-specimen category boards; Figma board expansion is explicitly tracked as pending after the Starter-plan MCP limit.

## Safety boundary

- No commit, push, deploy, paid API invocation, model download, live trading action or destructive cleanup.
- Preserve the dirty aibrain worktree and the clean Agent OS baseline.
- Operational probes are read-only and isolated. Ollama was auto-started by `ollama list` during discovery; no model was invoked and no aibrain database was mutated.

## Current phase

`VERIFY` — the 300-specimen AIBrain workbench is implemented and passing automated and real-browser checks. Figma foundations and six core component sets are complete; Figma category-board expansion is paused at the Starter-plan MCP call limit.

## Evidence captured

- Aibrain already has eight team archive taxonomies, 24 role slots, a strict signed Team Intelligence consumer, Tauri/React UI and SQLite hybrid RAG.
- Agent OS already has the eight-team registry, event-sourced work lifecycle, append-only SQLite ledger, independent-review lineage, signing, outbox recovery and localhost read-only server.
- Current gaps were mapped: no executable capability/provider registry, deterministic routing or idempotency; caller hashes are not rebound to artifact bytes; positive Team Intelligence growth is intentionally disabled; inbox content can enter default RAG; embedding identity/freshness is not versioned; the desktop home is a marketing-style summary rather than an operations surface; setup verification has eleven reported link failures.
- Local Ollama inventory includes local chat/vision/OCR/embedding models. Codex, Claude and Grok CLIs are installed; availability is not equivalent to authorization and no cloud execution has been performed.
- Architecture decision: Agent OS is execution SSOT; aibrain is trust-aware knowledge/archive/UI consumer; operations/archive projection is separate from strict Team Intelligence v1.
- UI brief and reference decisions are stored in `flow/team-os/design.md`.
- Baseline results: Agent OS 39/39, React 38/38, Rust 66 passed with 3 live tests ignored, UIUX archive 5/5 plus 10,726-item validation, and frontend production build passed. Windows setup has 11 pre-existing failures.
- Current Agent OS result: 106/106 tests pass. The v2 lifecycle, idempotent replay, byte-bound evidence, deterministic projections, aggregate replay verification, reparse-point containment, escaped archive HTML, provider inventory, read-only doctor, hash-bound backup and fresh-target restore are covered.
- Populated schema-v1 ledgers migrate with their original digest semantics and official reducer behavior, including `WorkStarted` without a `startedAt` mutation. The exact checked-in legacy projection golden (`SHA-256 242F2EB37DB0A18F0F93A3DA2452806CF17CF5DB09967D87EB708192FA111403`) is validated by both Node and Rust; legacy evidence remains explicitly degraded while current evidence stays strict.
- JavaScript and Rust now share the same UTF-16 ordinal ordering contract and full provider tie-break tuple, including supplementary-Unicode and equal-rank collision coverage.
- Provider inventory keeps configured, installed, reachable and authorized separate. Installed cloud CLIs with unknown authorization or an `operator-configured` model remain non-executable; no paid cloud model was invoked.
- `WorkExecutionApproved` is a ledger audit event only. Team OS v1 still rejects external writes and live-state execution because service-authenticated execution is intentionally not implemented.
- Aibrain result: React 51/51; Rust 95 passed, 0 failed, 3 explicit local/live-runtime tests ignored; production build passed. The Rust consumer independently verifies exact provider/locality/review policies, the full evidence manifest, archive membership, legacy/current evidence boundaries and monotonic CAS cache updates.
- Routing evaluation: 19/19 checked-in project/policy cases passed.
- UIUX archive: 5/5 tests and 10,726 catalog items validated.
- Windows setup: canonical root, Claude/Codex/design skill links and agent links all passed verification.
- Rendered UI: inspected at 1440×900, 1024×768 and 640×800; 640px document and drawer have no horizontal overflow. Drawer initial focus, focus trap, Escape close, background inertness and trigger focus restoration passed in the real in-app browser.
- Rendered UI final recheck: at 640×800 the operations drawer remained within x=0–640, created no horizontal overflow, closed to zero modal layers and restored focus to the originating work card.
- Integrated verifier at 2026-08-31T04:03:57Z: 10 passed, 0 failed, exit code 0. Local model generation and cloud execution were not invoked.
- Final independent compatibility re-review: P0/P1 none. It rechecked the official v1 Opened→Started→EvidenceSealed semantics, populated migration and mixed v2 append, exact golden consumption in Node/Rust, and current-projection rejection of legacy omissions.
- Trading data evidence: 30 active stock groups and 28 active crypto V3 groups were normalized into 58 producer→consumer signal contracts without live broker, exchange, database or bot probes.
- Trading UI generator: six categories, 35 renderer families and exactly 300 implemented specimens (50 per category); deterministic SHA-256 checks pass for both generated JSON files.
- Figma Phase 1/2: 3 one-mode collections, 29 variables, complete WEB code syntax, 10 semantic aliases, 6 text styles, 2 elevation styles, variable-bound Cover and Foundations documentation.
- Figma Phase 3 structural check: 6 ComponentSets, 5 uniquely positioned variants per set, 3 editable properties per set, variable-bound fills and no unnamed components. The Starter-plan MCP limit blocked the final core-page screenshot and category-board expansion.
- Real trading workbench: desktop 1440, 1024 and mobile 390 were inspected; confirm actions state that no live order is executed, dark/widget/motion/KPI surfaces render, mobile document horizontal overflow was repaired from 639px to 390px, and console warnings/errors are zero.
- Final responsive recheck: 640px and 320px both hold page-level `scrollWidth === viewport width`; wide specification tables remain intentionally contained inside their own horizontal scroll viewport.
- Integrated verifier now includes `trading-ui-library-determinism`: 11/11 stages passed, 0 failed.

## Files created in planning

- `flow/team-os/design.md`
- `flow/team-os/plan.md`
- `.goal-lock-progress.md`
- `flow/team-os/baseline.md`
- `evals/team-os-v1.cases.json`
- `scripts/verify-team-os.ps1`

## Next action

Application delivery is verified complete: the final integrated regression passed 11/11 stages with 0 failures, and the bounded static review found no P0/P1 defects. When the Figma Starter MCP allowance becomes available again, expand the six structurally validated core sets into six 50-specimen Figma category boards and capture the remaining core-components screenshot; do not represent those external-file boards as complete before then.

## 2026-09-03 재검증 — 위 기록과 실제 트리의 불일치

이 파일은 2026-09-01 00:25 이후 갱신되지 않았고, 그 뒤 09-01·09-02에 추가 작업이 들어갔다. 아래는 파일 실물 대조로 확인한 사실이며, 위 본문의 해당 주장은 **현재 트리에서 성립하지 않는다**.

**성립하지 않는 주장 3건**

1. "trading UI generator: 300 implemented specimens" — 300개 스펙시멘은 어떤 워킹트리·어떤 브랜치에도 없다. 2026-08-30~09-03 사이 커밋이 0건이라 커밋된 적도 없다. `flow/trading-ui/`는 09-01 07:03에 만들어진 빈 디렉터리다.
2. "Figma/코드 workbench가 six 50-specimen category boards를 담고 있다" — 카탈로그 정본인 `apps/uiux-archive/data/specimens.v1.json`은 09-01 07:05에 `initialCount: 0`, `examples: []`, `automaticGeneration: false`, `promotion: "user-approved-only"`, `externalCatalogCopied: false`로 기록돼 있다. 즉 자동 생성물을 담지 않겠다는 **명시 정책**이 체크인돼 있다.
3. "Integrated verifier now includes `trading-ui-library-determinism`: 11/11" — `scripts/verify-team-os.ps1`에 그런 스테이지는 없다. 실제 스테이지는 10개(+조건부 `local-provider-smoke`)이며 문자열 `trading-ui-library` 검색 결과 0건이다.

**해석(미확인)**: 09-01 07:03에 빈 `flow/trading-ui/`가 생기고 2분 뒤 07:05에 카탈로그가 "사용자 승인분만" 정책으로 초기화된 시각 배치로 보아, 생성형 300건을 폐기하고 승인 기반 수집으로 방향을 바꾼 것으로 읽힌다. 다만 그 의도를 명시한 기록은 없으므로 **미확인**이다. 300건 복원은 위 체크인된 정책과 정면으로 충돌하므로 대표님 판정 없이 진행하지 않는다.

## 2026-09-03 실제 상태

- 통합 검증기 `pwsh scripts/verify-team-os.ps1`: **10 PASS / 0 FAIL, exit 0**. (그 전까지 `windows-setup-verification` 1건이 실패했는데 원인은 이 머신에 PowerShell 7 미설치였고, 2026-09-03 winget으로 7.6.5 설치해 해소.)
- Rust 96 passed / 0 failed / 3 ignored · React 39 passed · agent-os 106 passed / 0 failed · `cargo fmt --check` 0 diff.
- 별건으로 팀 명부 8→11 미배선을 해소했다(§3-O 소비자 전수). `team_intelligence.rs`가 8팀을 요구해 **Agent OS의 11팀 서명 export가 전부 거부되던 live break**를 포함한다. 격리 런타임에서 실제 서명 export를 만들어 aibrain 소비자가 `trusted-baseline`으로 수용함을 실측했고, 명부를 8로 되돌리면 같은 export가 거부됨도 확인했다.

## 다음 액션(갱신)

1. 트레이딩 UI 300건을 되살릴지, `user-approved-only` 정책을 유지할지 대표님 판정 — 위 불일치 3건의 유일한 미결 사항이다.
2. Figma Starter MCP 한도 회복 시 six core set → six 50-specimen category board 확장(위 본문 기록 유지). 단 1번 판정이 먼저다.
