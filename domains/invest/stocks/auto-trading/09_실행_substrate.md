---
type: doc
project: STOCKBOT_V3
updated: 2026-08-16
tags: [stockbot, auto-trading, execution, shadow, reconcile]
title: 09 · 실행 substrate — shadow 매매 엔진 · 주문 실행 · reconcile · 크래시 복구
summary: 실행 substrate — shadow 매매 엔진·주문 실행·reconcile·크래시 복구.
status: active
---

# 09 · 실행 substrate — shadow 매매 엔진 · 주문 실행 · reconcile · 크래시 복구

> 🔄 **2026-08-16 경로 최신화** — stockbot-v3 트리 개명(`engine/` → `trade/`) 반영. **인용 행번호(`:123`)는 재검증하지 않았다(파일이 최대 3000줄까지 성장 — 행 인용 전량 드리프트). 참조할 때는 행번호가 아니라 심볼명(함수·클래스·상수)으로 검색할 것.** 설계 SSOT 경로도 `flow/system_flow_map.md` → `flow_V2/FLOW_MAP.md`로 교체했으나 **구 § 앵커는 승계 불가 — FLOW_MAP §0~§6에서 재확인 필요.**

> 이 문서는 **설명서**다(SSOT 아님). SSOT = 실코드
> (`trade/infra/runtime/{shadow_lifecycle,order_loop,observe_loop}.py`·
> `trade/execute/{order_reconciler,broker_order_view}.py`·`trade/manage/{position_store,keys}.py`·
> `trade/risk/portfolio_gates.py`)와 `flow_V2/FLOW_MAP.md`(§4-A1 결정핵·§4-A2 브로커·§8 데이터·§10 점화).
> 모든 순서·불변식·메커니즘은 코드에서 직접 확인해 `file:line` 인용했다(원칙 A). 미확인은 명기한다.
>
> **상호참조**: 후보→매매논리 3계층 = [06 전략카탈로그](06_안전_전략카탈로그.md)·[03 시나리오](03_시나리오.md) ·
> 관리 결정트리(스톱/TP/트레일/피라미딩) = [05 포지션관리](05_포지션관리.md).
>
> **위치 규정**: 이 층은 "결정 알고리즘이 올라타는 실행 배관"이다. 무엇을 살지·언제 청산할지(알파)는 03~06이
> 담고, 09는 **그 결정을 실제 주문/기록으로 집행하는 방식**(체결 모델·4-phase·reconcile·복구)만 담는다.

---

## 0. 거래 모드 — 운영 어휘 2개(shadow | live) vs 코드 `RunMode` 3종

> ⚠️ **2026-08-16 정정** — 이 절의 구 제목 "거래 모드는 딱 2개(paper 폐기)"는 **코드 실물과 어긋난다.** 코드의 단일 출처는 `trade/infra/runtime/run_mode.py` `class RunMode(StrEnum)`이고 멤버는 **`LIVE` / `PAPER` / `COUNTERFACTUAL` 3종**이다. 아래 2개짜리 표는 **운영 어휘**(사람이 부르는 이름)이지 코드 모드가 아니다.

**코드 `RunMode` 3종** (파티션 소유자 — 같은 아티팩트를 두 모드가 함께 쓰는 V2 사망 원인을 파티션으로 차단):

| `RunMode` | 정의 | 주문 |
|---|---|---|
| `LIVE` | KIS prod 실계좌 주문(order-capable). `<root>/live/` 파티션 | 실주문 |
| `PAPER` | KIS 모의계좌 주문(구 shadow-era 부팅 경로). 주문 게이트가 prod 전용이 된 뒤 **주문 파티션은 inert** | 사실상 0 |
| `COUNTERFACTUAL` | 오프라인 전용 리플레이. 실기록 read-only + 자기 파티션에만 기록. **거래 모드와 동시 실행 금지** | 0 |

`parse_mode`는 fail-closed — 미지/공백은 `RunModeError`(침묵 기본값 없음).

**운영 어휘 2개** (사람이 부르는 이름 · memory `feedback-two-trading-modes-20260708`). paper(KIS 모의계좌 제출)는 운영 용어로는 **폐기된 중간 단계**다(얇은 호가창·가짜 체결 = live 예측력 없음 → `feedback-shadow-faithful-to-live-20260629`) — 다만 위처럼 **코드 enum에서 폐기된 것은 아니다**:

| 모드 | 정의 | 주문 | 진입점 | 엔진 |
|---|---|---|---|---|
| **shadow** | 실거래 없이 **실거래 환경을 동일 세팅**해 매매 전체를 돌림(반사실) | **0** (order client 미보유) | `observe_loop.observe_once` | `ShadowBook` |
| **live** | 실계좌에 주문 제출 | 실주문 | `order_loop.order_tick` | OSM + reconcile |

- **shadow=live 거동 파리티가 점화 전제**다. shadow가 측정한 net-R이 live 집행 거동과 다르면 측정이 무효화되므로,
  shadow에만 있던 매매 거동(2-leg 사다리·동적 배치·복수 setup 공존·time-stop·뉴스청산·피라미딩)을 live에 배선해야
  점화 가능하다. 프로젝트 커서 기준 2026-07-08 그 **배선**을 완주했다. ⚠️ **다만 파리티 자체는 미검증** — 2026-08-16 실측으로 국내 live 파티션·`trade_events` 저널이 없고 `data/ledger/counterfactual/shadow_book.json`의 `positions`가 0, `calibration_report` 산출물도 0건이다. 즉 **비교할 표본이 아직 0건**이라 "동형"은 주장이지 측정 결과가 아니다.
- ⚠️ 어휘 주의: 코드 내부 enum은 `PAPER = "paper"` / `COUNTERFACTUAL = "counterfactual"`을 여전히 갖는다. shadow book이 쓰는 파티션은 **COUNTERFACTUAL**(반사실)이고, "paper 원장 무접촉"은 V2 dual-ledger 사망
  방화벽으로 남아 있다. 즉 **운영 용어 "shadow" = 코드 파티션 "counterfactual"**, 런처 `MODE=shadow`가 이 경로로 부팅한다
  (`shadow_lifecycle.py:1-3`). 런처의 `MODE=paper` 명칭 정리는 실거래 점화 트랙의 소슬라이스로 미확인.

---

## 1. 결정핵 SSOT — live와 shadow가 같은 판정함수를 쓴다

shadow와 live가 **각자 손으로 들고 있던 판정식·계산식**을 하나의 순수함수 모음으로 합친 것이
`trade/risk/portfolio_gates.py`다(§4-A1 결정핵 · byte-identical 이동 · 로직 0 변경). 이원화는 "함수가 두 개"가 아니라
"**데이터 소스가 분기**"에서 오므로, 판정식을 공통화하고 입력 조립·부수효과만 호출측 어댑터에 남겼다(`portfolio_gates.py:1-10`).

| 함수 (`portfolio_gates.py`) | 판정 | 비교 방향 |
|---|---|---|
| `daily_loss_breached` (:35) | 일일 손실 한도 | `pnl_pct <= -limit` |
| `cumulative_drawdown_breached` (:40) | 누적 DD | `dd_pct >= limit` |
| `gross_exposure_breached` (:45) | gross 노출 cap | `projected > max` |
| `portfolio_heat_breached` (:50) | 총-R heat cap | `projected >= limit` |
| `stop_width_breached` (:55) | 손절폭 상한(sleeve별 DAY/SWING) | `stop_pct > cap` |
| `rr_too_low` (:84) | 최소 R:R(target=None=트레일=면제) | `rr < cap` |
| `max_positions_reached` (:119) | 동시 보유 상한 | `open_count >= limit` |
| `unrealized_mark_krw` (:18) | MTM `Σ(price−entry)·qty` | (계산) |
| `symbol_committed_notional_krw`·`symbol_notional_cap_breached` (:148/:176) | 종목 합산 노출 cap | `projected > eq·cap%` |

- 이 모듈은 **stdlib/math만 의존**(상위 타입 import 0 · 스칼라 in / bool·float out)이라 프로세스 경계(shadow ⊥ live)를
  넘지 않고 양쪽이 재사용한다. shadow의 `_entry_risk_gate_blocked`(`shadow_lifecycle.py:672`)와 live RiskEngine이 같은 함수를 호출한다.
- **R3 완주 근거(§4-A1·F3 해소)**: 판정식 8쌍 공통화 + 동결 클로저 **1,071 케이스 기계증명**(구 shadow == 구 live == 신 공통,
  경계 inf/nan 포함)으로 이중엔진 발산(F3)을 폐쇄했다(`flow_V2/FLOW_MAP.md:401`). 입력 발산 3건(L1 세션앵커 분모·L2 D2-net
  공유함수·L3 open_buys heat)도 폐합됐다.
- **복합키 정체성도 중립 primitive로 승격**: 포지션 정체성 = `(symbol, strategy_id)` 복합키(`keys.py:19` `make_position_key`,
  구분자 `|`). shadow book과 live order loop이 같은 키 규약을 쓰되 live가 shadow를 import하지 않도록 경량 모듈로 분리했다
  (`keys.py:1-13`). 오늘은 종목당 최대 1 setup이라 `(symbol, strategy_id) ↔ symbol`이 1:1(공존 개방은 후속).

---

## 2. ⭐ shadow 매매 엔진 — ShadowBook

`ShadowBook`(`shadow_lifecycle.py:350`)은 `would_trigger` 후보를 **가짜 호가창 없이 실관측가로** 열고, 관리·청산까지의
반사실 라이프사이클을 굴린다. 3개의 in-memory dict를 복합키로 들고, 매 변형마다 `shadow_book.json`에 영속한다.

```
positions       : {복합키 → ShadowPosition}   보유 반사실 포지션
pending_limits  : {복합키 → PendingLimit}     무장(미체결) resting PULLBACK_LIMIT
plans           : {복합키 → ShadowPlan}        진행 중 2-leg 사다리
```

### 2.1 반사실 체결 모델 (fill model) — 핵심

**북극성 = live 충실도**다. 시뮬 broker/호가창을 만들지 않고 "실제 관측가로 체결됐다면"을 모델링한다.
DD(검수): 더 낮은 관측 틱가로 체결하면 look-back 낙관이 되므로 canonical 체결가를 쓴다.

| 진입/청산 종류 | 반사실 체결가 | 근거 |
|---|---|---|
| **IMMEDIATE 진입** (MARKET BUY) | 관측가 × (1 + slippage) = **불리하게 위** | `shadow_lifecycle.py:1008` |
| **PULLBACK_LIMIT 체결** | **limit_price(앵커) 정확** — 더 낮은 틱가 아님 | `shadow_lifecycle.py:1229`,`:1271-1273` |
| **사다리 leg 체결** | leg trigger_price(canonical resting·slippage 0) | `shadow_lifecycle.py:1684-1691` |
| **청산** (MARKET SELL) | 관측가 × (1 − slippage) = **불리하게 아래** | `shadow_lifecycle.py:2484`,`:2914` |

**resting LIMIT 규약 — fill-before-stop, price-기반 취소 금지**(검수 MAJOR, `shadow_lifecycle.py:1216-1224`):
buy LIMIT은 가격이 stop(<limit)까지 가려면 **반드시 limit을 먼저 통과**한다 → 이미 앵커에서 체결됐다. 따라서
`price<=stop`을 '취소'로 처리하면 fast-drop/gap-through **손실 trade를 cohort에서 삭제**해 expectancy를 상방
편향(invariant ④). gap-through(`price<=stop<limit`)도 앵커에서 체결하고, 그 손실은 **다음 틱 `consider_manage`의
stop-out으로 기록**한다(삭제하지 않음, `:1262`). reap은 가격 무관 stale-timeout·VOLUME_GONE만(`:1226`).

- **session gate**(2.6-①): 신규 시장활동(진입/arm/resting-limit FILL)은 KR 연속세션∧비휴장일 때만
  (`shadow_lifecycle.py:1265-1266`). 닫혀 있으면 보류(마감auction/휴장 체결 날조 차단). **관리·stale-reap은 무관**(보호경로).

### 2.2 진입 게이트 순서 — RiskEngine 체인 미러

`consider_entry`(`shadow_lifecycle.py:898`)의 IMMEDIATE 거부 게이트는 live RiskEngine 체인 순서와 동일하게 배열된다
(충실도 — live가 안 사는 trade를 cohort에 넣지 않는다):

1. `not would_trigger` → False (`:940`)
2. 미등록 setup(strategy_id None = 좀비 차단) (`:944-950`)
3. `has_setup` 중복(같은 symbol|strategy) (`:952`)
4. `max_positions_reached(committed)` — 반사실 book은 실계좌 동시보유 cap 초과 불가 (`:958`)
5. `disclosure_block` / `low_liquidity` risk_flag hard-block (`:962-968`)
6. 관측가 비유한/<=0 (`:970`)
7. stop·qty 산출(`_resolve_stop_qty`) 실패 (`:975-982`)
8. **P0-4 손절폭 상한**(`_stop_width_blocked`) (`:986`)
9. **T-3 최소 R:R**(`_min_rr_blocked` · target=None 트레일이면 면제) (`:992`)
10. **P0-1 진입 리스크 게이트**(daily/DD/gross/heat, qty 확정 후) (`:998`)
11. **③-b 종목 합산 노출 cap**(`_symbol_notional_cap_blocked`) (`:1004`)

통과 시 `_open`(`:1937`)이 Position 빌드 → FILL+ENTRY_SNAPSHOT emit → book 등록 → 즉시 persist. `per_share_risk`는
**체결가 기준 재계산**(`entry_price − stop` · slippage가 R 분모에 반영 · order_loop `_build_position_on_fill` 동형, `:1948-1951`).
`strategy_id` 부재 후보는 관리 정책을 못 받아 좀비화하므로 **진입 자체를 거부**한다(0순위 불변식, `:1957-1966`).

### 2.3 복합키 라이프사이클 (공존 substrate)

한 종목이 서로 다른 setup(전략)으로 별개 trade를 갖는 공존 배관이다. observe_loop이 **bare-symbol resolver(첫 매치)가
아니라 복합키 전부**를 순회해 각 setup을 독립 관리한다(`observe_loop.py:999-1001` — 첫 매치만 잡으면 나머지 setup 스톱 불발).
관리·청산 함수는 전부 `_key` 접미 버전을 순회 축으로 쓴다:

- `consider_manage_key`(:2408) — 관측가 1틱 관리·청산. live는 청산이 deferred지만 반사실엔 broker/OSM가 없어 manage 결과를
  **즉시 관측가로 체결**한다(`:2411-2418`). manage의 `exit_price`(tp/stop)는 트리거 레벨일 뿐, 실 체결은 관측가.
- `consider_pending_key`(:1209) — 무장 resting limit 1건 평가(reap → 풀백 체결).
- `consider_plan_key`(:1570) — 사다리 leg 체결·앞당김·reap.
- `consider_stale_key`(:2556) / `consider_anticipatory_key`(:2804) / `consider_news_invalidation_key`(:2855) /
  `consider_close_confirm_break`(:2661) / `consider_eod`(:2592) — 보호·조기청산 경로.

### 2.4 shadow 영속 · 재시작 복원

`_persist`(`shadow_lifecycle.py:2115`)가 매 변형(진입·관리·arm·reap·leg체결)마다 book을 counterfactual 파티션에
atomic 저장한다(`write_json`). **fail-soft**: 저장 실패가 관찰/반사실을 죽이지 않는다(`:2181-2182`). payload는
`version:2`(복합키 포맷 마커) + positions/pending_limits/plans + **게이트 회계 equity**(realized net·peak·session anchor —
없으면 재시작=한도 리셋 구멍, `:2170-2178`).

`_restore`(`:2184`)가 boot 시 복원한다. 핵심 성질:
- **cross-run 페어링**: 복원 포지션은 저장된 trade_id(이전 run)를 유지 → 새 run 청산 시 TRADE_CLOSED가 그 trade_id로
  emit → `build_closed_trades`가 이전 run ENTRY와 페어링 → cohort 편입(orphan 차단, `:2187-2188`). swing/overnight 왕복 근거.
- **per-position try**: 한 종목 파손이 나머지 복원을 막지 않음(honest skip + 경고, `:2189`).
- **strategy_id 부재 레거시 evict**(R4-orphan): 진입 불변식 이전에 stamp된 관리불가 포지션은 복원하면 좀비화하며
  MAX_POSITIONS 슬롯만 점유 → 강제청산 1종(`EVICTED_NO_STRATEGY`·alpha-excluded)으로 emit(`:2208-2241`).
- ⚠️ **evict는 복원 도중 실행 금지, 수집만**(R4-a 검수 S2): 복원 중 `_force_full_exit`을 부르면 그 내부 `_accrue_realized`가
  하단 equity 무조건 대입에 덮여 게이트 회계가 소실된다(재현: 저널 net −23,269 vs 게이트 0.0) → 전체 복원 완료 후 일괄 실행
  (`:2199`,`:2242-2246`,`:2380-2381`).

---

## 3. ⭐ live 주문 실행 — order_tick 4-phase

`order_tick`(`order_loop.py:5133`)은 order-capable 1틱을 **SYNC → PROTECT → ASSESS → ENTRY** 순서로 돈다.
ENABLE_TRADING은 **구조(타입)로 강제**된다 — `OrderRuntime`은 `KisOrderClient`를 들고, 그 생성자는 **세 게이트가 모두 참이 아니면** 존재를 거부한다(각각 자기 `OrderGateError`를 던진다):

1. `env == "prod"`
2. `enable_trading`
3. `confirm_live` — `CONFIRM_LIVE_TRADING=YES_I_UNDERSTAND`

즉 게이트는 런타임 체크가 아니라 **타입**이며, 비-거래 프로세스에서는 `OrderRuntime` 자체를 만들 수 없다.

> 🚨 **2026-08-16 정정(최고 심각도)** — 구 서술은 `env=="paper" AND enable_trading` **두 게이트**라고 적어 실물과 **역전**돼 있었다(`paper`가 아니라 `prod`, 게이트도 2개가 아니라 3개). 실물 근거 = `trade/infra/runtime/order_loop.py` 모듈 docstring 상단 "refuses to exist unless env=='prod' AND enable_trading AND confirm_live (CONFIRM_LIVE_TRADING=YES_I_UNDERSTAND) — three gates". 이 서술을 믿고 `paper`를 안전 모드로 오해하면 안전 판단이 통째로 뒤집힌다.

### 3.1 4-phase 순서와 불변식

```mermaid
flowchart TD
    A["A. AUTH PROBE<br/>(durable write 前 · fail-loud)"] --> S

    subgraph S["① SYNC  (order_loop.py:5231)"]
      S1["balance → ownership → snapshot"]
      S2["reconcile_all (broker=진리)"]
      S3["deferred ENTRY-fill → _build_position_on_fill"]
      S4["deferred EXIT-fill 적용"]
      S5["_detect_naked (합성스톱 없는 held → CRITICAL·차단·NO 자동flatten)"]
      S6["open_buys prune (터미널·귀속)"]
      S1-->S2-->S3-->S4-->S5-->S6
    end

    S --> P["② PROTECT  (:5263)<br/>manage each pos → 합성스톱 SELL/TRAIL/PARTIAL<br/>+ stale-protection(blind) + EOD + news<br/>= 진입보다 먼저 (protect ⊥ entry)"]
    P --> AS["③ ASSESS  (:5275)<br/>MTM daily P&L → RiskEngine + daily-loss/DD alert<br/>(kill_switch 자동 트립 아님 = operator 결정)"]
    AS --> PY["M-4 pyramid ADD 제출  (:5294)"]
    PY --> LD["사다리 leg2 합성 트리거  (:5308)"]
    LD --> E["④ ENTRY  (:5325)<br/>연속세션 게이트 → would_trigger BUY 제출 (S5)"]
    E --> R["I. REPORT  (:5360)"]
```

**불변식 1 — protect ⊥ entry(합성스톱 무장이 진입보다 먼저)**: PROTECT가 ENTRY 앞에 온다. 이번 패스에 완전청산된
포지션은 같은 패스에 재트리거하면 재진입 가능(shadow tick도 동일 순서 미러, `observe_loop.py:961-962`).

**불변식 2 — EXIT는 kill/session에 게이트되지 않는다**: 합성스톱은 자유롭게 발화해야 하므로 청산은 entry_gate의
EXIT-always-allowed다(`order_loop.py:5185-5186`,`:299`).

**불변식 3 — 심볼당 in-flight 1주문(BUY·SELL 포함) = 귀속 결정론**(F-2 크로스-페이즈 직렬화, `order_loop.py:5256-5262`):
네 제출 페이즈(protect SELL·pyramid ADD·ladder leg2·entry BUY)가 전부 `ordered_symbols` 집합에 **기록**하고, BUY 3지점이
**확인**한다. 틱-시작 스냅샷(`working_order_symbols`)이 못 보는 same-tick 제출분을 메워 직렬화를 틱 전체에 집행한다.
이 직렬화가 reconcile 귀속을 결정론으로 만든다(부분체결이 어느 주문 몫인지 유일).

### 3.2 진입 BUY 제출 (S5)

`_submit_entry_buy`(`order_loop.py:3280`) 시퀀스:
```
OSM register (CREATED) → OSM submit (PENDING_SUBMIT) → sidecar register_intent(EntryDecision 운반)
→ [durable open_buys 기록 : broker 콜 前] → order_client.submit_buy → OSM acknowledge (ACKNOWLEDGED) + attach_ack(ODNO)
```
- 주문타입은 decision의 순수함수: `ENTER_LIMIT_PULLBACK` → resting LIMIT@limit_price, 그 외 → MARKET(`:3323-3325`).
- **open_buys는 broker 콜 前에 기록**(Fix D, `:3351-3354`): submit이 RAISE해도(UNKNOWN — KIS가 체결했을 수 있음) 의도한
  stop이 durable에 남아, fill 전 크래시 시 boot이 held 주식을 이 stop으로 재입양(HALT 대신).
- **submit-failure 계약(MAJOR-2)**: `KisApiError`는 주문 거부를 증명하지 않는다(KIS가 수락했을 수 있음) → OSM을 **UNKNOWN**
  (BLOCKING)으로 마크하고 reconcile 스윕이 broker 진리로 해소. "still flat" 가정 금지(naked 위험, `:3304-3307`).
- **`KisAuthError`도 여기서 catch**(검수 #5): `KisApiError` 서브클래스가 아니므로 놓치면 live loop CRASH. 같은 계약으로
  접어 fails-safe(토큰만료 거부 = gateway pre-acceptance auth 거부·중복체결 없음, `:3309-3317`,`:3374`).
- fill은 **나중에 reconcile로** 착지 → `_build_position_on_fill`(`:2043`)이 filled BUY를 managed Position으로 전환. cum에서
  매 틱 재계산하는 **멱등**(`entry_applied_cum` · 누적 아님, `:986`,`:2063`).

---

## 4. ⭐ reconcile / OSM — broker가 진리, local은 캐시

`order_reconciler.py`는 각 local `OrderRecord`를 broker 리포트(`BrokerOrderView`)와 대조해 셋 중 하나로 분류하며,
**cause를 매번 1급으로 기록**한다(V2 postmortem: V2는 왜 어긋났는지 안 남겨 phantom 포지션 triage 불가, `:12-17`).

```mermaid
flowchart TD
    C["classify(local, broker)  (order_reconciler.py:175)"] --> O{outcome}
    O -->|IN_SYNC| I["local == broker · no-op"]
    O -->|CAUGHT_UP| U["broker가 정당히 앞섬 → legal OSM 전이 적용<br/>(RECORD_FILL / CONFIRM_CANCEL / REJECT / EXPIRE)"]
    O -->|DIVERGED| D["모순 → 이 심볼 신규진입 halt<br/>+ cause 표면화"]
```

### 4.1 BrokerOrderView — 5C↔5D 심(seam)

`broker_order_view.py`는 KIS 원시코드를 정규화 status로 옮기는 심이다(5D KIS 어댑터가 생산, reconciler가 소비, `:1-13`).
- `BrokerOrderStatus`(:25): LIVE / PARTIALLY_FILLED / FILLED / CANCELLED / REJECTED / EXPIRED / UNKNOWN.
- `avg_fill_price=None` = broker가 fill 가격을 안 줌 → **reconciler는 가격을 날조해 catch-up하지 않는다**(`:49-51`,`:71-74`).
- 계약 위반은 심에서 거부(예: FILLED인데 filled_qty<1, `:69-70`).

### 4.2 발산 cause 유형 (`MismatchCause`, `order_reconciler.py:66`)

| cause | 의미 | 처분 |
|---|---|---|
| `BROKER_AHEAD_FILL`·`BROKER_FILLED`·`BROKER_TERMINAL` | broker가 정당히 앞섬 | **CAUGHT_UP** (legal 전이) |
| `QTY_OVER_ORDER` | broker filled > ordered | DIVERGED (`Cb > Q`, :225) |
| `LOCAL_AHEAD_OF_BROKER` | local cum > broker filled (phantom fill) | DIVERGED (`Cb < Cl`, :228) |
| `MISSING_AT_BROKER` | live인 줄 아는데 broker 기록 없음 | DIVERGED (:205) |
| `ORPHAN_AT_BROKER` | broker가 우리가 모르는 주문 보고 | DIVERGED (:186) |
| `TERMINAL_CONTRADICTION` | local terminal(봉인)인데 broker 불일치 | DIVERGED — OSM 변경 불가 |
| `PRICE_UNAVAILABLE` | fill인데 쓸 가격 없음 | DIVERGED (날조 금지, :252) |
| `STATUS_CONTRADICTION` | legal 전이로 설명 안 되는 상태 | DIVERGED |
| `BROKER_UNKNOWN`·`AWAITING_RESOLUTION` | broker/local이 스스로 불명 | DIVERGED (수동 해소) |

**핵심 안전 성질**: OSM은 terminal 상태를 봉인한다 — FILLED/CANCELLED/REJECTED/EXPIRED는 `MARK_UNKNOWN`을 포함해 어떤
이벤트도 안 받는다. 그래서 local이 terminal인데 broker와 모순이면 reconciler는 그 주문을 UNKNOWN으로 못 밀고, **자기
blocked 집합**에 기록해 심볼을 얼린다(`order_reconciler.py:20-25`). `symbols_blocked()`(:439)는 **OSM BLOCKING_STATES ∪
reconciler diverged**의 합집합이며, live loop은 이 합집합으로 신규진입을 게이트해야 한다(OSM 집합만으로는 부족).

**phantom-inventory 방향(위험)**: broker가 우리가 booked한 것보다 fill이 **적거나**, 주문한 것보다 많으면 절대
"un-fill"하지 않고 halt한다(`:224-230`). action-drift(계획한 catch-up이 OSM에서 illegal) 시 fail-closed로 UNKNOWN 마킹
+ diverged 처리(`:474-488`). `Reconciler`는 lock을 들어 동시 broker 폴이 apply를 interleave하지 않게 한다(:396,:405).

### 4.3 직렬화가 부분체결 귀속을 결정론으로 만든다

심볼당 in-flight 1주문(§3.1 불변식 3) 덕에, broker의 부분체결 delta(`Cb − Cl`)가 어느 local 주문 몫인지 유일하다.
`classify`가 `_needs_unpriced_fill`(delta>0 ∧ 가격없음)이면 halt하고, 아니면 `RECORD_FILL(delta, P)`를 계획한다(`:232`,:258-263).

---

## 5. ⭐ 크래시 복구 — boot rehydrate

크래시 복구의 뼈대 = **제출 前 durable 마커(멱등) + boot 잔고 대조 재입양 + 이중매수 차단**이다. boot은
**fail-CLOSED**: 손상/버전불일치 durable store는 raise, 귀속 불가 held 재고가 하나라도 있으면 거래 전에 HALT
(`order_loop.py:11-14`).

```mermaid
flowchart TD
    B["boot_rehydrate_or_halt"] --> L["durable state load (position_store)"]
    L --> RP["build_rehydrate_plan(state, live balance)  (position_store.py:734)"]
    RP --> BK{심볼별 버킷}
    BK -->|"bq==Σqty (R1)"| RA["re_adopt : 관리 재개 · 합성스톱 재무장"]
    BK -->|"bq<Σ (R4·deficit)"| CL["clamp_and_block : 잔고로 클램프 재입양 + 신규차단"]
    BK -->|"bq>Σ ∧ intent (R2)"| RC["re_adopt + recover_buy_fill : 크래시-윈도우 체결 회복"]
    BK -->|"bq>Σ ∧ no intent (R3)"| SB["surplus_block : 잔여 unexplained → 차단·naked 표면"]
    BK -->|"bq==0 (R0)"| DR["drop : 잔고 flat"]
    BK -->|"held·미관리·declared"| QE["quarantine_external : 절대 자동관리 안 함 (예 빙그레)"]
    BK -->|"held·미관리·미declared·no intent"| HU["halt_unattributable : HALT (operator triage)"]
```

**지배 규칙(fail-closed)**: held 심볼은 절대 조용히 무시하지 않는다 — re-adopt / clamp / surplus / drop / quarantine /
recover / HALT, 모든 심볼이 정확히 한 버킷(`position_store.py:740-750`).

### 5.1 제출 前 durable 마커 (멱등) — 이중매수 차단

크래시-윈도우(주문이 broker에 나갔지만 fill이 durable Position이 되기 전 사망)를 세 종류 마커가 막는다:

| 마커 | 지속 | persist 시점 | 멱등 게이트 |
|---|---|---|---|
| **open_buys** (진입 BUY) | in-flight intent (`RuntimeState`, :438) | **end-of-tick** persist | 재입양(recover_buy_fill)로 회복 |
| **pyramid_add_markers** (M-4 add) | in-flight add | **broker 콜 前 즉시** persist(`order_loop.py:4736`,:4758) | 마커 존재 = ADD 재발화 차단(:4711) |
| **ladder_leg2_markers** (leg2) | in-flight leg2 | **broker 콜 前 즉시** persist(`:5076`,:5087) | 마커 존재 = leg2 재발화 차단(:5058) |

- 진입 open_buys는 lost-marker가 fail-safe(재입양 경로가 회복)라 end-of-tick persist로 충분하지만, add/leg2 마커는
  lost-marker가 fail-OPEN(재발화 = 이중매수)이므로 **broker 콜 前 즉시 durable**하고 실패 시 롤백+no_submit한다
  (`:4736`,`:4760`,`:5089`). 이것이 이중매수 차단의 뼈대다.

### 5.2 boot 재입양 · 부분체결 귀속 (공존)

`build_rehydrate_plan`은 복합키 durable(각자 qty 정확)의 **스톱 보존**이 본질이고, 잔여(bq − Σ durable qty)만 별도
귀속한다(분기표 R0~R4, `position_store.py:752-765`):
- **R2**(bq>Σ ∧ unbuilt intent): durable setup 전부 재입양(스톱 재무장) + 잔여 = 그 intent의 크래시-윈도우 체결분 →
  `recover_buy_fill`(boot이 유도 체결가로 회복, `:798-802`). unbuilt intent = 복합키가 positions에 없는 open_buy이며
  **직렬화 덕에 심볼당 최대 1개**(귀속 결정론).
- **R4**(deficit): 저장 순서 클램프 배분(setup별 `min(qty, 잔여)`) — n==1은 기존 클램프와 byte-identical(`:808-810`).
- **CLAMP 재입양**: 잔고가 managed보다 적은 생존자도 held 주식을 재입양해 **합성스톱을 재무장**하고 신규진입 차단
  (Risk Reviewer MAJOR-1, `order_loop.py:59-60`,:646-648).

크래시 복구가 half-applied in-memory 상태를 이월하지 않는 근본 이유: 각 in-process 재시작이 **fresh OrderRuntime을
재빌드하고 durable 진리(position_store를 live 잔고와 reconcile)에서 RE-BOOT**한다(S7 supervise, `order_loop.py:48-52`).

---

## 6. 두 엔진의 라이프사이클 대조 (파리티 요약)

| 단계 | shadow (`ShadowBook`) | live (`order_tick`) | 파리티 근거 |
|---|---|---|---|
| 진입 게이트 | `consider_entry` 게이트 체인(§2.2) | `_tick_entry` → RiskEngine 체인 | 같은 순서·같은 `portfolio_gates` 함수 |
| 진입 체결 | 즉시 반사실(관측가·slippage) | deferred(reconcile fill → `_build_position_on_fill`) | 체결가 재계산 R 분모 동형 |
| 관리·청산 | `consider_manage_key` 즉시 체결 | PROTECT phase 합성스톱 SELL(deferred fill) | 같은 `PositionManager.manage` |
| resting LIMIT | `consider_pending_key`(fill-before-stop) | S5 resting LIMIT + 합성스톱 | order_loop.py:2099-2111 미러 |
| 사다리 | `consider_plan_key` 2-leg | `_tick_ladder` leg2 합성트리거 | 같은 `build_ladder_plan`·버퍼 SSOT |
| 피라미딩 | `_apply_pyramid_add` | `_tick_pyramid_add` + 멱등 마커 | 총-1R 고정 수학 동형 |
| time-stop / 뉴스 | `consider_manage_key`(bars_held) / `consider_news_invalidation_key` | PROTECT phase | 오늘 live 배선 완주 |
| 영속 | `shadow_book.json` (counterfactual 파티션) | `position_store` state.json | atomic write |
| 복구 | `_restore`(cross-run 페어링) | `build_rehydrate_plan`(fail-closed HALT) | 복합키 정체성 |

shadow tick 순서(`observe_loop._shadow_tick`, `:948`)도 live PROTECT-before-ENTRY를 미러한다:
`plan → manage/anticipatory/news → stale → pending → entry/arm`(`:986`~`:1114`).

---

## 7. 상태 다이어그램 — OSM 전이 · shadow 라이프사이클

```mermaid
stateDiagram-v2
    direction LR
    [*] --> CREATED : register
    CREATED --> PENDING_SUBMIT : submit
    PENDING_SUBMIT --> ACKNOWLEDGED : ack
    PENDING_SUBMIT --> REJECTED : broker reject
    PENDING_SUBMIT --> UNKNOWN : submit raise (fail-closed·BLOCKING)
    ACKNOWLEDGED --> PARTIALLY_FILLED : record_fill (부분)
    PARTIALLY_FILLED --> PARTIALLY_FILLED : record_fill (누적)
    ACKNOWLEDGED --> FILLED : record_fill (전량)
    PARTIALLY_FILLED --> FILLED : record_fill (전량)
    ACKNOWLEDGED --> CANCELLED : confirm_cancel
    ACKNOWLEDGED --> EXPIRED : expire (세션만료)
    FILLED --> [*] : (봉인·terminal)
    CANCELLED --> [*] : (봉인)
    REJECTED --> [*] : (봉인)
    EXPIRED --> [*] : (봉인)
    UNKNOWN --> UNKNOWN : 수동 해소 대기 (reconciler 자동해소 안 함)
    note right of UNKNOWN : terminal 은 MARK_UNKNOWN 포함 어떤 이벤트도 거부\nreconciler 자기 blocked 집합이 halt 운반
```

> OSM 전이 legality 테이블 자체(`_BASE_ALLOWED`)는 `order_state_machine.py`에 있으며(이 문서는 미열람 = **미확인**),
> reconciler는 그 테이블을 `_FILL_LEGAL`/`_REJECT_LEGAL` 등으로 **미러**하고 apply 시 결과를 방어적으로 재검해 drift를
> fail-closed로 잡는다(`order_reconciler.py:48-57`,:463-472).

```mermaid
stateDiagram-v2
    direction LR
    [*] --> pending_limit : consider_arm_limit (PULLBACK)
    [*] --> plan : consider_plan_entry (2-leg 사다리)
    [*] --> position : consider_entry IMMEDIATE
    pending_limit --> position : price<=limit_price (앵커 체결·session_open)
    pending_limit --> [*] : stale/VOLUME_GONE reap
    plan --> position : leg1 체결
    position --> position : consider_manage_key (STOP_MOVED/PARTIAL/ADD)
    position --> [*] : FULL_EXIT → TRADE_CLOSED + ClosedOutcome
    note right of position : 반사실 체결가 = 관측가(±slippage)\n매 변형 _persist → shadow_book.json
```

---

## 8. 남은 위험 요소 / 미확인

- **미확인(코드 미열람)**: OSM 전이 legality 테이블 원본(`order_state_machine.py`의 `_BASE_ALLOWED`)·`PositionManager.manage`
  내부(05 문서 소관)·5D KIS 어댑터의 raw코드→status 매핑 테이블. 본 문서는 seam 위(정규화 vocabulary)만 다뤘다.
- **파리티 갭 잔여**: memory `feedback-two-trading-modes-20260708`이 지목한 shadow-only 거동 중 **reconcile(★최난관)**의
  live 배선이 점화 게이트의 핵심. 프로젝트 커서상 오늘(2026-07-08) 사다리·피라미딩·time-stop·뉴스·공존 live 배선을 완주했다고
  기록됐으나, 실배선 order-path는 v3-safety 검수(P6-4/5) 후 점화(§10 체크리스트 귀속). 값 대부분은 이론 prior(shadow forward 조정 대상).
- **shadow 어휘 vs 코드 파티션**: 운영 "shadow" = 코드 "counterfactual". 런처 `MODE=paper` 명칭·의미 정리는 실거래 점화 트랙
  소슬라이스(미완).
