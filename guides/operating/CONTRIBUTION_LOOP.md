---
type: instruction
status: active
updated: 2026-06-27
tags: [aibrain, doctrine, contribute, bidirectional]
---

# 환류 루프 (CONTRIBUTION_LOOP) — 프로젝트 → aibrain → 타프로젝트

> 양방향 공유뇌의 **outbound 절반**. 기존 흡수(INGEST: 외부→프로젝트) 루프의 거울상.
> 흡수 루프는 [[ABSORPTION_LEDGER]] §3 + 각 프로젝트의 standing capability-upgrade loop.

## 언제 (트리거)

프로젝트에서 **스킬·hook·도리·방법론·재사용 패턴·도구**를 만들거나 정착시켰을 때, 1회 자문:
> **"이게 다른 프로젝트에서도 유용한가?"**

YES 신호: ① 프로젝트 도메인(crypto/stocks/…)에 *논리적으로 안 묶임* ② 같은 문제를 다른 레포도 겪음
③ 일반화하면 특수 경로/심볼/키만 떼면 됨. → 환류 대상.
NO: 프로젝트 고유 비즈니스 로직·도메인 수식·특정 데이터 스키마 → 프로젝트에 둔다(환류 X).

## 어떻게 (4단계)

1. **일반화** — 프로젝트 특수성 제거: 하드코딩 경로·심볼·키·도메인 용어를 placeholder/일반어로. 원본은 프로젝트에 **남긴다**(SSOT 분리 — aibrain=일반형, 프로젝트=구체형).
2. **배치**:
   - 도메인 무관(범용 도리·방법론·hook·워크플로) → `guides/patterns/`(방법론·도리). aibrain 운영 규칙 → `guides/operating/`. 범용 스킬 → `library/shared/skills/`. 도구 → `_registry/installed.yaml`.
   - 도메인 특화하나 재사용(예: 트레이딩 공통 분석패턴) → `library/domains/<domain>/`.
   - frontmatter 필수: `type · status · updated · tags · origin: project:<name> · maturity`.
3. **등재** — [[ABSORPTION_LEDGER]] §1-c 에 행 추가(origin=project:X, adopted_by=[원본프로젝트]).
4. **허브 반영** — 필요시 INDEX 의 📤 환류 뷰가 Dataview 로 자동 표시(frontmatter origin 키 기반).

## 타프로젝트 채택 (ADOPT)

다른 프로젝트가 이 자산을 꺼내 쓰면: 그 프로젝트로 *복사/참조* + [[ABSORPTION_LEDGER]] §1-c 해당 행 `adopted_by` 에 프로젝트명 추가. → 누가 무엇을 쓰는지 양방향 가시성.

## 가드

- **강제 아님(게이트 아님).** 자산 완성 시 자문이 도리다. 안전 불변(각 프로젝트 코드가드 — 예: CRYPTO mainnet/kill_switch).
- **일반화 안 된 채 올리지 말 것.** 프로젝트 경로/심볼이 박힌 자산은 타프로젝트서 안 돈다 = 죽은 자산.
- **sprawl 억제.** 새 폴더 남발 금지 — `guides/patterns/` + 기존 카테고리 재사용. 탐색은 INDEX + _registry.
- maturity 정직하게: 한 프로젝트서만 검증 = B. 2+ 프로젝트 채택·검증 = A.

## 예 (CRYPTO 발 환류 후보)

- `guides/patterns/repo-file-organization.md` — 레포 파일조직·문서 거버넌스(앱/도메인/스크립트 분리·frontmatter·sprawl hook). ✅ 첫 환류(2026-06-27).
- (후보) deep-review 다관점 적대검증 하니스 · 안전 tripwire hook 패턴(pretooluse/posttooluse) · skeleton-first 슬라이스 워크플로.
