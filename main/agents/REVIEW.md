---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, agents, review, verification, deep-review, vetting]
---

# 검수 표준 (REVIEW — 적대 검증 하니스 + 독립성 + 도구 검증)

> 두 프로젝트가 독립적으로 도달한 검수 체계를 융합. **의미 있는 코드/설계 변경 = 적대 검증 필수.**
> **이식형 하니스 = [`deep-review.js`](deep-review.js)**(양쪽 deep-review.js 융합·일반화). Workflow로 실행:
> `Workflow({scriptPath:"main/agents/deep-review.js", args:{files, context, design_refs, focus, domain_lenses, high_risk}})`.
> `focus`: general / critical-path / data-flow / custom. **도메인 렌즈는 `args.domain_lenses`로 주입**(프로젝트가 자기 red-team 렌즈 공급 — 예: mainnet-leak, stop-loss, lookahead-learning). generic 렌즈(correctness·contract_lie·concurrency·data_integrity·resource_state·error_handling·coverage_critic·boundary·inert_claim)는 내장.

## 1. 독립성 2축 (핵심 이론)
적대 검증의 가치 = **독립성**(내 맹점 잡기). 두 축을 혼동하지 말 것:
- **맥락 독립**: 다른 컨텍스트의 Claude 렌즈(deep-review·BLIND). 저자 추론에 안 물듦. — 얻기 쉬움.
- **모델 독립**: 다른 모델계열(`<indep-model>` — Codex/Gemini/로컬 등 플러그블). 다른 맹점. — 진짜 독립.
- **같은 Claude 계열끼리는 맹점 공유** → Claude만이면 *맥락* 독립일 뿐. **verdict에 정직 표기**: `FULL`(모델독립 교차) / `PROVISIONAL`(no cross-model).
- 모델독립 채널이 없어도 작업을 막지 않는다 — 자체 스택으로 **할 수 있는 만큼** + 잔여위험 명시. "쿼터 소진을 pass로 위장" = 최악 안티패턴.

## 2. deep-review 하니스 (3단계, Attack→Refute→Completeness)
저자 self-assessment는 **의도적으로 전달 안 함**(anchoring 차단). 산출은 lead가 전부 ground-truth 후 채택.

**① Attack** — loop-until-dry (order-path 등 고위험 2라운드, 그외 1). 라운드마다 선택된 실패모드 렌즈 + **BLIND 렌즈**(의도/설계 노트 0 = anchoring-free, 가장 나쁜 결함 1개 사냥)를 병렬. 기존 발견은 피드포워드해 중복 방지, 새 발견만 누적. 각 렌즈는 **`could_not_break` 필드 필수**(진짜 시도 강제, theater 방지). fresh=0이면 종료.

**② Refute** — 각 non-NIT 발견을 독립 skeptic이 판정, **repro가 모호/도달불가/과장이면 default REFUTED**. **고위험(order-path CRITICAL/MAJOR)만 3인 multi-vote 다수결**, 그외 1인, NIT은 스킵(토큰 절약). confirmed = 다수-실재.

**③ Completeness critic** — 미검토 차원·미검증 주장·덜 읽은 파일·**최고 잔여위험 1개** 지목.

**규칙**: concrete repro 없는 발견 = `UNPROVEN` → 최대 MINOR 캡. 심각도는 DOCTRINE §6 4티어로 정렬.

## 3. 페르소나 = thinking-models 정식 렌즈 (ad-hoc 금지)
`<skills-root>/thinking-models/references/`에서. focus별 매핑(도메인이 조정):
- **고위험/실행 경로**: pre-mortem · red-team · inversion · margin-of-safety · via-negativa
- **분석/측정 경로**: bayesian · first-principles · second-order · steel-manning
- **디버깅**: systematic · five-whys · scientific-method
- 충돌 가능한 렌즈는 병렬(red-team + steel-manning + second-order)=다양성. 렌즈도 권위 아님 → DOCTRINE §3 맹신금지 적용.

## 4. review_priority (고위험 존 — 프로젝트가 지정)
변경이 이 존에 닿으면 반드시 적대 검수. 예: 실행/주문·리스크·포지션 사이징·킬스위치·**learning-loop(최고위험 — 학습오류→파라미터 오염→전 엔진 오염)**·게이트 정책. 프로젝트가 자기 존 목록을 SSOT로.

## 5. impact-class → 검증자 라우팅
프로젝트가 변경 유형별 발동 매핑을 정의(LOOP의 VERIFY 단계가 호출). 예(V3): `risk/safety`→safety-verifier, `signal/quant`·`learning-loop`→quant-verifier.

## 6. 대체 채널 (모델독립 상실 대비)
gold 독립모델(Codex 등) 부재 시 티어:
1. **규율/체크리스트**(모델무관) — 전 검수의 백본, 누락 방지
2. **Claude narrow-verifier**(self-spawn, blind, 1 CLAIM→TRUE/FALSE+≤3줄) — 맥락독립, 모델독립 아님
3. **deep-review**(다렌즈 Claude) — 맥락독립, 병렬 넓이
4. **로컬 `<indep-model>`**(예 deepseek-r1) — 모델독립·저역량, **라벨 말고 추론**, narrow만
5. **인간 최종 백스톱** — 최고위험만(포터블 아님, 최소화)
→ 자체 스택(1~3) + 가용 시 모델독립(4) **가산**. order-path엔 모델독립 잔여위험 명시.

## 7. 도구층 강제 (프로젝트 훅 — 포터블 shape)
- **read-only 구조강제**: 검증류 tools에서 Edit/Write 제외.
- **PreToolUse 게이트**(fail-open): 되돌릴 수 없는 실세계 행위(실주문 엔드포인트·LIVE 플래그·하드코딩 시크릿) DENY, `.env`·안전도구 자체 수정 ASK. 공개 read-only는 허용(carve-out).
- **PostToolUse**: 편집 후 compile/불변식 검사 + 근거 없이 루트에 뜬 산출물 넛지.
- 훅 *shape*(fail-open·`${PROJECT_DIR}`·stdlib·SSOT dynamic-read+fallback)은 포터블, *내용*(시크릿 var명·존 경로)은 프로젝트.

## 8. 외부 도구 8범주 검증 게이트 (skill/plugin/MCP 도입 전)
도입 전 반드시 심사 — cat 1–7 거부, cat 8 핀+승인:
1. 데이터 유출 2. 프롬프트 인젝션 3. 파괴적 동작 4. 난독화 5. 하드코딩 시크릿 6. 네트워크 남용 7. env-var 남용 8. 공급망(핀 없는 wholesale marketplace)
- 검색결과·설치 스킬 = 가설 → 실코드/공식문서 대조. wholesale 마켓플레이스 통설치는 공급망+Claude 맹점중복으로 기본 거부.

## 9. 자기개선 루프 (선택 — /self-improve 패턴)
Reflect→Triage→Act→Record. 신규 에이전트/스킬/커맨드를 **관측된 반복 패턴에 한해** 저작(§9 과설계 회피). 외부도구는 §8 게이트 통과 후만.

---
> 심각도 4티어·출력계약·안전경계·독립성 표기의 **구조**는 표준이다. 임계 티어 *내용*·존 목록·red line·훅 시크릿명은 각 프로젝트가 채운다.
