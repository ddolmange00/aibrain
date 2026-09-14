window.ATLAS = {
  updated: "2026-08-18",
  purpose:
    "최종 목표 형태를 11층으로 고정하고, 지금 구현과 파일 연결을 같은 칸에 기록한다.",

  FLOW: [
    { obj: "SymbolSnapshot + MarketContext", from: "01", fromId: "observe", to: "02·03", toIds: ["levels", "strategy"], note: "문서의 ObservationFrame은 클래스 없음. 런타임은 이 둘을 조립." },
    { obj: "LevelBook / LevelMap", from: "02", fromId: "levels", to: "03·04·05·08", toIds: ["strategy", "scenario", "entry", "manage"], note: "큰 S/R 좌표 SSOT. 로컬 재계산 금지." },
    { obj: "StrategyOpinion", from: "03", fromId: "strategy", to: "04", toIds: ["scenario"], note: "탐지 조합 의견. 발주 없음." },
    { obj: "ScenarioCandidate", from: "04", fromId: "scenario", to: "05·08", toIds: ["entry", "manage"], note: "문서의 Scenario 클래스 없음. 도면 실체는 이 타입." },
    { obj: "EntryIntent", from: "05", fromId: "entry", to: "06", toIds: ["risk"], note: "지금 이 레그를 쏠 때인가. 수량 없음." },
    { obj: "RiskApproval", from: "06", fromId: "risk", to: "07", toIds: ["execute"], note: "리스크 증가의 유일 승인. 사이즈 포함." },
    { obj: "ApprovedOrder", from: "07", fromId: "execute", to: "08·09", toIds: ["manage", "learn"], note: "승인 소비 결과. 크립토는 shadow 체결." },
    { obj: "ManageDecision", from: "08", fromId: "manage", to: "06/07", toIds: ["risk", "execute"], note: "한 tick 한 결정. 브로커 직접 호출 없음." },
    { obj: "EventEnvelope / ScanDisposition", from: "09", fromId: "learn", to: "03 prior", toIds: ["strategy"], note: "측정만. 주문 권한 0." },
  ],

  progressMethod: {
    asOf: "2026-08-18",
    formula: "닫힘 + 0.5×일부 / (닫힘+일부+열림). 보류는 분모에서 제외.",
    crypto:
      "코드 실측. 닫힘=생산자 file:line + 프로덕션 소비자 file:line. 계획 [x]·Goal 소원 목록은 쓰지 않음.",
    stocks:
      "코드 실측. 닫힘=생산자 file:line + 프로덕션 소비자 file:line. SYSTEM_CHECKLIST D/P·PLAN 캠페인 숫자는 쓰지 않음.",
  },
  progress: {
    app: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "무기 발견 후 fail-closed 조립", v: "C", prod: "app/composition.py:314 assemble_weapons", cons: "app/bootstrap.py:647 weapons = assemble_weapons", note: "미발견·빈 arsenal·불변식 위반은 WeaponAssemblyError." },
          { name: "비중첩 루프 + tick 배선", v: "C", prod: "app/loops.py:47 CadencedLoop · ticks.py:490/526/570/583/615", cons: "app/worker_group.py:182–205 각 tick을 별 CadencedLoop", note: "entry/exit/manage는 _reducer_guard로 직렬." },
          { name: "scan이 01→02→03→04를 한 경로로 호출", v: "C", prod: "app/scan.py:1032 build_symbol_frame → :1085 build_level_book → :1120 evaluate → :1135 materialize_scenario", cons: "app/ticks.py:522 _scan_pipeline.run_scan", note: "주석 경로와 실호출이 같다." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "단일 runner + TRADE_MODE 분기", v: "C", prod: "infra/runner.py:980 _run_shadow · :986 _run_live · :1275 mode", cons: "runner.py:1432–1437 shadow→observe_loop / live→order_loop", note: "shadow|live 외 값은 sys.exit(1)." },
          { name: "스캔 스케줄러가 오케스트레이터를 부름", v: "C", prod: "infra/scan_orchestration.py:360 run_scan_once", cons: "observe/orchestration/scan_orchestrator.py:226 run_scan", note: "runner가 스캔 스레드를 띄움(:1393)." },
          { name: "runner가 주문을 직접 내지 않음", v: "C", prod: "runner.py는 KisOrderClient/submit_buy 없음", cons: "live는 order_loop.main에만 위임", note: "프로세스 경계: 표면↛코어." },
          { name: "application이 submit하지 않음", v: "C", prod: "trade/application/** submit_buy/KisOrderClient 0", cons: "주문 생산자 없음. operator submit_*는 워치 명령", note: "Desk는 07에 주문을 넣지 않음." },
        ],
      },
    },
    observe: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "SymbolSnapshot 생산", v: "C", prod: "observe/models.py:825 · capture.py:188 build_symbol_frame", cons: "app/scan.py:1032 호출 · :1051 snapshot_registry.publish · app/watch.py:187", note: "scan이 만들고 watch가 읽는다." },
          { name: "MarketContext 생산", v: "C", prod: "observe/market_context.py:82 · macro_collector.py:309 MarketContext(", cons: "app/scan.py:779 from_market_context · manage_execution.py:1161", note: "LatestMarketContextHolder가 교차 스레드 전달." },
          { name: "urllib transport가 주문 경로 거부", v: "C", prod: "observe/sources/urllib_transport.py:206 _guard · :209 GET-only · :221 allowlist", cons: "같은 가드가 /fapi/v1/order 경로를 ValueError", note: "src에서 주문 path 조립 0. 문자열은 주석 1곳." },
          { name: "거시가 kill/진입을 직접 막지 않음", v: "C", prod: "risk/hazard_sizing_policy.py size-only · macro_calendar.py:124 cannot block", cons: "observe 패키지 kill_entries/evaluate_entry_intent 호출 0", note: "거시는 사이즈 배수·무기 요구. 기권은 03." },
          { name: "frame_id가 이후 객체에 실림", v: "C", prod: "observe/models.py:826 frame_id", cons: "levels/book.py:321 LevelBook.frame_id = snapshot.frame_id", note: "빈 frame_id는 ValueError(:863)." },
          { name: "CVD·LSR·청산 (가능하면)", v: "P", prod: "observe/models.py:375 cvd_slope 등 Optional 필드", cons: "무기 소비는 필드 존재 시에만. 필수 경로 아님", note: "계약 문구가 ‘가능하면’. 타입은 있고 항상 채워지지는 않음." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "스캔 오케스트레이터", v: "C", prod: "observe/orchestration/scan_orchestrator.py:226 run_scan", cons: "infra/scan_orchestration.py:360 run_scan_once", note: "스캔 척추." },
          { name: "gates hard 세트", v: "C", prod: "observe/gates/universe_filter.py · data_quality_gate.py · stock_status.py · cheap_scout_runner.py", cons: "scan_orchestrator가 펀넬에서 호출", note: "실파일 4. RANK_QUOTA는 오케스트레이터 쿼터." },
          { name: "MarketContext 빌더", v: "C", prod: "observe/market_context/market_context_builder.py · kospi_regime.py", cons: "runner.py:1305 _MarketContextFallbackScheduler", note: "소프트 레짐. 진입 hard-veto 아님." },
          { name: "observe_loop는 주문 0", v: "C", prod: "infra/runtime/observe_loop.py", cons: "submit_buy · KisOrderClient 문자열 0", note: "shadow 경로는 관측만." },
        ],
      },
    },
    levels: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "build_level_book → LevelBook", v: "C", prod: "levels/models.py:136 · book.py:176 build_level_book", cons: "app/scan.py:1085 · scenario/materializer.py 인자 · manage/evidence.py:565", note: "scan이 만들고 materializer·manage가 읽는다." },
          { name: "프로파일·스윙·라운드·네이키드 POC 생산", v: "C", prod: "book.py:214 build_volume_profile · :245 build_swing_levels · :308 _round_levels · :309 build_naked_poc_facts", cons: "같은 함수가 LevelBook 필드에 실어 반환(:319)", note: "소비는 북을 읽는 04·05·08." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "build_level_map → LevelMap", v: "C", prod: "levels/level_map.py:145 LevelMap · :436 build_level_map", cons: "strategy/trade_plan.py:261/295/313 lmap = build_level_map", note: "시나리오 좌표가 맵을 재계산하지 않고 조회." },
          { name: "producers 모듈", v: "P", prod: "levels/producers/ 6파일(_swings·fibonacci·confluence·ma·overhead_supply·weekly) + trendline.py", cons: "level_map.py가 KeyLevels 필드(vp_poc 등)와 함께 병합", note: "문서 ‘생산자 9종’과 실파일 수가 다르다. volume은 별 파일이 아니라 KeyLevels 필드." },
        ],
      },
    },
    strategy: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "StrategyOpinion 생산", v: "C", prod: "strategy/models.py:208 · evaluator.py:36 · confluence.py:198 return StrategyOpinion", cons: "app/scan.py:1120 opinions = evaluate → :1135 materialize_scenario", note: "발주 없음." },
          { name: "ACTIVE 무기 19 · WeaponManifest", v: "C", prod: "strategy/manifest.py:28 · weapons/*/manifest.py 19개 state=ACTIVE", cons: "composition.py:338–344 ACTIVE만 validate_arsenal · scan.py:1104 루프", note: "SHADOW/DISABLED 선언 0." },
          { name: "미해결 무기 boot fail-closed", v: "C", prod: "composition.py:137–151 WeaponAssemblyError", cons: "bootstrap.py:647 조립 예외를 그대로 기동 실패", note: "migration_manifest.assert_cutover_ready는 boot 미호출." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "ENGINE_REGISTRY", v: "C", prod: "strategy/engine_registry.py:103 ENGINE_REGISTRY — EngineSpec 58", cons: "signals/route + catalog_match가 레지스트리를 읽음", note: "실측 58." },
          { name: "STRATEGY_REGISTRY 플레이북 11", v: "C", prod: "strategy/strategy_spec.py:181 STRATEGY_REGISTRY — StrategySpec 11", cons: "scenario_matcher / trade_plan이 playbook을 붙임", note: "실측 11." },
          { name: "SCREENER 15", v: "C", prod: "strategy/ranking/screeners.py:50–69 상수 15 · :413+_NUMERIC", cons: "compute_screener_cohorts:442 태그 부착", note: "진입 신호가 아님. 코호트 태그." },
          { name: "시나리오 초안 생산", v: "C", prod: "strategy/scenario_template.py · scenario_matcher.py:56 · trade_plan.py", cons: "observe/orchestration/candidate_writer.py:210 build_scenario_match_set", note: "매수 아님." },
        ],
      },
    },
    scenario: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "materialize_scenario → ScenarioCandidate", v: "C", prod: "scenario/models.py:411 · materializer.py:319", cons: "app/scan.py:1160 scenario_store.write_candidate · app/watch.py:187 watch_leg(candidate)", note: "class Scenario는 00_auto_trade 전수 없음." },
          { name: "OpportunityArbiter", v: "C", prod: "scenario/arbiter.py:75 OpportunityArbiter", cons: "app/opportunity_gate.py:132 · app/watch.py:264 opportunity_gate.admit", note: "watch 배치 중재. 선정된 것만 INTENT 확정." },
          { name: "feasibility + edge 타입", v: "C", prod: "scenario/feasibility.py ExecutionFeasibility · edge.py EdgeEstimate · feasibility_builder.py", cons: "opportunity_gate · entry_service.py:42 · risk/engine.py:32", note: "도면 직후가 아니라 05·06 진입 경로에서 소비." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "build_scenario_match_set", v: "C", prod: "strategy/scenario_matcher.py:56", cons: "observe/orchestration/candidate_writer.py:210", note: "SUPPORTED | REJECTED. Desk job도 재사용(발주 없음)." },
          { name: "큐 enqueue (매수 아님)", v: "C", prod: "entry/scenario_queue.py ScenarioQueueStore.enqueue", cons: "scan_orchestrator.py:1143 store.enqueue", note: "계획서 적재. 즉시 매수 아님." },
        ],
      },
    },
    entry: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "watch_leg → EntryIntent", v: "C", prod: "entry/watcher.py:122 watch_leg · :368 build_entry_intent", cons: "app/watch.py:187 result = watch_leg · :217 WatchAction.INTENT", note: "ADD 레그는 watch에서 skip(:179). 08 ADD 레인." },
          { name: "Intent에 수량 필드 없음", v: "C", prod: "entry/models.py:62 EntryIntent 필드", cons: "수량은 RiskApproval.quantity (risk/engine.py:390)", note: "quantity/size/qty 필드 0. allocation_frac만." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "activation.evaluate", v: "C", prod: "entry/activation/activation_engine.py:72", cons: "infra/runtime/order_loop.py:3735 activation = rt.observe.activation.evaluate", note: "존 도달 전 감시 자격." },
          { name: "watcher.evaluate", v: "C", prod: "entry/watch/watcher.py:356", cons: "order_loop.py:3774 watch = rt.observe.watcher.evaluate", note: "존·확인·무효." },
          { name: "EntryDecider.decide", v: "C", prod: "entry/entry_decider.py:57 decide", cons: "order_loop.py:4306 decision = rt.decider.decide", note: "activation+trigger+risk+sizing → 진입 결정." },
          { name: "wait_better", v: "P", prod: "entry/wait_better.py:140 evaluate_wait_better", cons: "entry/band_advance.py:146 · observe_loop band_advance_enabled", note: "order_loop는 wait_better를 직접 호출하지 않음. 밴드 경로 경유." },
          { name: "zone 전 발주 금지 (fire_gate)", v: "C", prod: "entry/scenario_queue.py:1212 record_fire · :1239 TRIGGERED만", cons: "order_loop.py:4388 fire_gate 실패면 no_submit · observe fire_entry:3346", note: "큐가 TRIGGERED가 아니면 ScenarioStateError." },
        ],
      },
    },
    risk: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "evaluate_entry_intent → RiskApproval", v: "C", prod: "risk/models.py:632 · engine.py:66 → :373 RiskApproval", cons: "app/entry_service.py:253 evaluate_entry_intent → :330 build_approved_order", note: "허용 시 approval+reservation 필수(:294)." },
          { name: "ADD는 management, 청산은 entry evaluator 생략", v: "C", prod: "risk/management.py:97 evaluate_management_intent", cons: "app/manage_execution.py:6183 · exit_execution은 evaluate_entry_intent 0", note: "05 watch는 ADD skip." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "RiskEngine.evaluate 발주 직전", v: "C", prod: "risk/risk_engine.py:191 evaluate", cons: "order_loop.py:3556 · :4251 rt.risk_engine.evaluate", note: "하드블록 연쇄. 첫 매치 REJECT." },
          { name: "kill_switch 읽기 실패 = ACTIVE", v: "C", prod: "risk/kill_switch.py:89 fail-safe ACTIVE · :108", cons: "RiskEngine이 kill을 신규 진입에만 적용 · order_loop.py:4997 EXIT는 kill 무관", note: "청산은 통과 계약." },
          { name: "risk_sizer.size_long", v: "C", prod: "shared/quant/risk_sizer.py:237 size_long", cons: "order_loop.py:4101 rt.sizer.size_long · shadow_lifecycle.py:1766", note: "사이징 SSOT는 risk 패키지 밖. live=shadow 동일 함수." },
        ],
      },
    },
    execute: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "build_approved_order", v: "C", prod: "execute/models.py:246 ApprovedOrder · :681 build_approved_order", cons: "app/entry_service.py:330 order = build_approved_order", note: "06 Approval을 원자 소비." },
          { name: "shadow 체결", v: "C", prod: "execute/shadow.py:195 simulate_aggressive_fill · :403 simulate_protective_triggers", cons: "app/entry_execution.py:934 · exit_execution.py:360 · manage_execution.py:4439/6224", note: "공개 호가 시뮬. 네트워크 주문 없음." },
          { name: "src에 /fapi/v1/order 호출 0", v: "C", prod: "없음", cons: "없음 — urllib_transport.py:219 주석뿐", note: "실발주 클라이언트 없음." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "KisOrderClient 삼중 게이트", v: "C", prod: "execute/kis_order_client.py:72 · :109–125 env=prod + ENABLE_TRADING + CONFIRM_LIVE", cons: "order_loop.py:731 KisOrderClient( · :4499 submit_buy", note: "게이트마다 별도 OrderGateError." },
          { name: "submit_buy 유일 지점", v: "C", prod: "kis_order_client.py:129 submit_buy", cons: "order_loop.py:4499 · :4559 (프로덕션 호출)", note: "observe_loop는 submit_buy 0." },
          { name: "shadow PaperBroker", v: "C", prod: "execute/shadow_broker.py PaperBroker", cons: "infra/runtime/shadow_lifecycle.py:38 import · observe 경로 체결 장부", note: "주문 없는 체결." },
        ],
      },
    },
    manage: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "ManageDecision 생산", v: "C", prod: "manage/models.py:241 · priority.py:823 return ManageDecision", cons: "manage/service.py:1512/1703/2269 · app/manage_execution.py:2488 이후 이펙트", note: "판단은 manage, 효과는 app 레인." },
          { name: "manage 패키지 broker 호출 0", v: "C", prod: "manage/intent.py:5 no I/O, no order submission", cons: "manage/ 전수 broker/submit/place_order 0", note: "주문은 07/app + effect_store." },
          { name: "스톱 후퇴 금지", v: "C", prod: "manage/stops.py:80 enforce_no_retreat", cons: "같은 파일 StopUpdateOutcome — 개선 없으면 no-op", note: "롱은 올리기만." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "position_manager.manage", v: "C", prod: "manage/position_manager.py:139 manage", cons: "order_loop.py:1814 result = rt.position_manager.manage", note: "한 tick 한 관리." },
          { name: "SL raise_only (후퇴 금지)", v: "C", prod: "manage/stop_manager.py:21 raise_only", cons: "같은 파일 :28/:98/:149/:166 모든 변경이 raise_only 경유", note: "롱 기준 올리기만." },
        ],
      },
    },
    learn: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "EventEnvelope ledger append", v: "C", prod: "learn/events.py:70 EventEnvelope · learn/ledger.py append", cons: "app/manage_execution.py:2347/2442 _event_ledger.append · bootstrap.py:755 조립", note: "주문 권한 0." },
          { name: "calibration lookup이 05/06에 소비", v: "C", prod: "learn/calibration.py SqliteCalibrationStore.lookup", cons: "app/entry_service.py:241 _calibration_store.lookup → :253 evaluate_entry_intent", note: "scan_disposition 쓰기는 scan.py, 읽기는 manage. 05 경로는 calibration." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "청산→jsonl→ClosedTrade 물리 경로", v: "C", prod: "infra/runtime/trade_journal_sink.py writer", cons: "learn/measurement ClosedTrade 재구성", note: "파일 경로·스키마는 배선됨." },
          { name: "cohort → 03 랭킹 자동 환류", v: "M", prod: "learn/exit_attribution/cohort_report.py:232 build_cohort_report (offline)", cons: "candidate_ranker 가중 쓰기 경로 0 · thesis_store.py:15 family_scores stay empty", note: "물리 저널은 있음. 런타임 환류는 미배선. live setup_archetype=None." },
        ],
      },
    },
    infra: {
      crypto: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "kill_entries가 신규 진입을 막음", v: "C", prod: "infra/kill.py:249 AuthorityVersionSnapshot.kill_entries", cons: "risk/engine.py:180 if portfolio.kill_entries · management.py:234 ADD도 거부", note: "청산 flatten은 kill_entries로 프록시하지 않음." },
          { name: "effect_store · scenario_store persist", v: "C", prod: "infra/effect_store.py:4024 prepare · scenario_store.py:899 write_candidate", cons: "app/entry_service.py:346 · app/scan.py:1160", note: "둘 다 sqlite. bootstrap이 조립." },
        ],
      },
      stocks: {
        source: "코드 실측 2026-08-18",
        items: [
          { name: "RunMode 3종", v: "C", prod: "infra/runtime/run_mode.py:64 RunMode LIVE/PAPER/COUNTERFACTUAL", cons: "runner.py:1344 shadow→COUNTERFACTUAL · live→LIVE", note: "파일 파티션 분리." },
          { name: "TRADE_MODE 잠금", v: "C", prod: "runner.py:1275–1278 shadow|live만", cons: "같은 파일 :1432 루프 선택", note: "다른 값은 기동 거부." },
          { name: "surface → runner/order import 0", v: "P", prod: "가드 테스트는 test_process_boundary.py (web desk)", cons: "surface/ → trade.infra.runner · order_loop 문자열 0", note: "실import는 0. surface 전용 AST 가드 테스트는 없음." },
          { name: "us_trade가 본선 runner를 import하지 않음", v: "C", prod: "us_trade/infra/us_shadow_runner.py 자체 진입", cons: "us_trade/** trade.infra.runner 0", note: "역방향: KR runner가 us_trade를 shadow 스레드로만 부름." },
        ],
      },
    },
  },
  history: [
    { date: "2026-08-18", change: "11층 최종형·파일·연결 초안. 문서명 대신 런타임 심볼로 교정." },
    { date: "2026-08-18", change: "주식 시나리오=strategy 생성+entry 큐, order_loop 연결 반영." },
    { date: "2026-08-18", change: "진행률을 추정에서 계획 체크박스·점검표 D/P 전수 집계로 교체. 화면 가독성 재구성." },
    { date: "2026-08-18", change: "진행률을 계획 문서가 아니라 코드 생산자·소비자 file:line 실측으로 교체. 화면 전폭·전고." },
    { date: "2026-08-18", change: "주식 Desk 12화면+수집 31·크립토 CryptoTrader 5화면·양측 TF/봉 근거를 코드 실측으로 기록." },
  ],

  systems: {
    both: { id: "both", label: "둘 다" },
    crypto: {
      id: "crypto",
      label: "크립토",
      repo: "~/orca/crypto",
      target:
        "코어 심볼 paper-shadow. 무기 폴더를 넣으면 탐지→도면→승인→섀도우 체결→관리→원장이 한 줄. 실발주 코드 0.",
      now: "표면은 CryptoTrader 데스크(:9103, desk_ui.html). 구 FastAPI :9102는 삭제. 코어 paper-shadow · 무기 19 · 봇은 데스크 토글이 수명 소유. 기대값 음수(권위 −0.141R).",
    },
    stocks: {
      id: "stocks",
      label: "주식",
      repo: "~/orca/stockbot-v3",
      target:
        "국장 롱온리. 스캔→레벨→플레이북 도면→감시→리스크→단일 발주→관리→net-R. 전략은 주문을 모르고 실행은 전략을 모른다.",
      now: "표면은 STOCK DESK 웹(/ · /desk). 본선은 TRADE_MODE=shadow→observe_loop, live→order_loop. Desk는 KIS 주문 경로 0. 미장 us_trade는 본선 runner를 import하지 않음.",
    },
  },

  STAGES: [],
};

(function build() {
  const S = (row) => window.ATLAS.STAGES.push(row);

  S({
    id: "app", n: "00", name: "App",
    question: "누가 루프를 켜고 층을 무슨 순서로 부르나?",
    final: {
      crypto: {
        one: "프로세스를 켜고, 겹치지 않는 루프만 돌리며, 각 층 산출을 순서대로 호출하는 오케스트레이터.",
        has: ["기동·종료", "층 호출 순서", "루프 장애 에스컬레이션", "무기 발견 후 fail-closed 조립"],
        not: ["전략 판단", "사이징", "주문 payload 발명", "Desk 화면"],
        out: "TickContext → observe→…→learn 호출",
      },
      stocks: {
        one: "단일 진입점 runner. 스캔·관측 루프를 돌린다. Desk는 러너를 직접 켜지 못하고 ensure만 위임.",
        has: ["runner 1곳", "스캔 프로파일 해석", "프로세스 경계(표면↛코어)"],
        not: ["종목 분석 UI 로직을 runner에 넣기", "주문을 runner가 직접 냄"],
        out: "scan run / observe loop",
      },
    },
    implemented: {
      crypto: "composition이 weapons/를 발견해 registry·blueprint·trigger를 한 번에 조립. loops.py가 비겹침 cadence. ctl이 수명주기.",
      stocks: "trade.infra.runner + scan_runner. application/ 50파일은 데스크·종목분석 표면(매매 소켓 아님).",
    },
    files: {
      crypto: [
        { path: "app/composition.py", why: "무기 폴더를 찾아 Manifest를 검증하고 레지스트리로 조립. 하나라도 깨지면 기동 실패." },
        { path: "app/loops.py", why: "루프가 겹치지 않게 돌리고, 연속 실패 시 supervisor로 에스컬레이션." },
        { path: "app/scan.py · ticks.py · watch.py", why: "한 tick에 스캔·감시·관리를 층 순서대로 부름." },
        { path: "app/entry_service.py · entry_execution.py · exit_execution.py · manage_execution.py", why: "05·07·08을 앱이 직접 구현하지 않고 해당 층 서비스에 연결하는 어댑터." },
        { path: "app/boot.py · bootstrap.py · runtime.py · supervisor.py · worker_group.py", why: "프로세스 기동, 설정 주입, 워커 감독, 장애 시 kill로 넘김." },
        { path: "app/opportunity_gate.py · fees.py · gamma_pin.py · passive_tape.py · venue_bracket.py", why: "틱 경로의 기회/비용/브래킷 보조. 전략이 아님." },
      ],
      stocks: [
        { path: "infra/runner.py", why: "유일 데몬. TRADE_MODE=shadow → observe_loop, live → order_loop." },
        { path: "infra/scan_orchestration.py · scan_runner.py · scan_profile_resolver.py", why: "라이브 provider 묶음 + 시나리오 큐 주입. CLI는 얇은 껍데기." },
        { path: "infra/runtime/observe_loop.py · order_loop.py · shadow_lifecycle.py", why: "틱 오케스트레이션. 발주는 execute, 판단은 각 층." },
        { path: "application/* (50)", why: "Desk use-case. 기업분석·차트·브리핑·시나리오 job. provider 소유 금지. 07에 주문을 넣지 않음." },
      ],
    },
    edges: {
      crypto: [
        { from: "ctl / boot", via: "Runtime", to: "loops · ticks 6종" },
        { from: "composition", via: "WeaponAssembly", to: "03 registry · 04 blueprint · 05 trigger" },
        { from: "scan.py", via: "build_symbol_frame → build_level_book → evaluate → materialize_scenario", to: "01→02→03→04" },
        { from: "watch.py", via: "watch_leg", to: "EntryIntent" },
        { from: "entry_service", via: "evaluate_entry_intent → build_approved_order", to: "06→07" },
      ],
      stocks: [
        { from: "runner", via: "_ScanScheduler → run_scan_once", to: "scan_orchestrator.run_scan" },
        { from: "runner", via: "TRADE_MODE", to: "observe_loop(shadow) | order_loop(live)" },
        { from: "application", via: "build_scenario_match_set 재사용", to: "Desk 평가 (발주 없음)" },
      ],
    },
  });

  S({
    id: "observe", n: "01", name: "Observe",
    question: "무슨 사실을 어디서 모아, 누구에게 넘기는가? (판단은 안 함)",
    final: {
      crypto: {
        one: "사실을 시점·출처·품질과 함께 모은다. A 거시 MarketContext + B 심볼 SymbolSnapshot + C 건강.",
        has: [
          "닫힌 봉 OHLCV 멀티TF",
          "mark/funding/OI/호가",
          "가능하면 CVD·LSR·청산",
          "거시 지수·캘린더·뉴스 (킬에 안 씀)",
          "stale/gap/UNKNOWN_TIME 정직 표기",
          "frame_id로 이후 객체가 같은 관측을 가리킴",
        ],
        not: ["돌파/유지를 판정", "진입·등급·도면", "서명 주문", "거시로 kill"],
        out: "SymbolSnapshot[] + MarketContext (Goal의 ObservationFrame은 클래스 없음)",
      },
      stocks: {
        one: "유니버스 구성 → KIS/KRX/DART/Naver 수집 → 품질·유동성 게이트 → scout 원료 + 레짐 맥락.",
        has: ["국장 일봉·분봉", "지수 레짐(소프트)", "수급·공시·뉴스 공급", "STALE/CORRUPT 스탬프", "미완료봉 제외"],
        not: ["신호 점수 생산(그건 03)", "레짐으로 진입 hard-veto", "미래 봉"],
        out: "품질 통과 후보 원료 + MarketContext → strategy/",
      },
    },
    implemented: {
      crypto: "Binance 공개 REST/WS + Deribit/매크로 소스 모듈이 있음. builder가 프레임을 만듦. 일부 필드(거시 관계·이벤트 창)는 이름·모듈은 있고 무기 소비가 끊긴 적이 있음.",
      stocks: "providers 46 + gates + market_context + feed. 스캔 오케스트레이터가 펀넬을 돌림. 미장 observe는 us_trade 별도.",
    },
    files: {
      crypto: [
        { path: "observe/models.py", why: "ObservationFrame·스냅샷·품질 타입. 이후 층이 참조하는 계약." },
        { path: "observe/builder.py · capture.py", why: "소스 결과를 한 프레임으로 조립하고 원장/스냅샷에 남김." },
        { path: "observe/sources/binance_rest.py · binance_ws.py", why: "공개 호가·캔들·펀딩·OI. GET/스트림만." },
        { path: "observe/sources/urllib_transport.py", why: "허용 경로만 GET. 주문·서명 헤더 거부." },
        { path: "observe/sources/deribit_*.py", why: "옵션/감마 공개 데이터 (GEX 재료)." },
        { path: "observe/sources/macro_*.py · exchange_clock.py", why: "거시·거래소 시계. A갈래." },
        { path: "observe/market_context.py · macro_calendar.py · macro_collector.py · macro_alignment.py · macro_relation.py", why: "장 전체 맥락. 진입 차단에 쓰지 않는 것이 계약." },
        { path: "observe/orderbook.py · orderbook_imbalance.py · cascade.py", why: "호가·불균형·청산 캐스케이드 사실." },
        { path: "observe/indicators.py · robust_stats.py · quality.py · health.py · source_fields.py", why: "지표 재료·통계·신선도. 판정은 03." },
        { path: "observe/event_window.py · us_session.py · news_severity.py · option_gamma.py · gamma_fact.py · level_regime.py · latest_context.py · risk_score.py · conditions.py", why: "세션·뉴스·감마·조건 사실 모듈. 소비 배선은 층마다 다름 — 끊기면 named." },
      ],
      stocks: [
        { path: "observe/orchestration/scan_orchestrator.py · candidate_writer.py · live_providers.py", why: "스캔 척추. writer가 classify_thesis + build_scenario_match_set을 호출." },
        { path: "observe/gates/* (4+)", why: "UNIVERSE_FILTER · DATA_QUALITY · SCOUT_SCORE · RANK_QUOTA hard 4 + 정지/관리." },
        { path: "observe/providers — KIS quote/intraday/호가/상태", why: "시세·분봉·호가·거래정지. 스캔과 워처의 눈." },
        { path: "observe/providers — KRX universe/ohlcv/bar", why: "유니버스와 일봉 벌크." },
        { path: "observe/providers — 수급/신용/공매", why: "KIS·KRX 수급. enrich 축, 하드게이트 아님." },
        { path: "observe/providers — DART/펀더 · Naver 뉴스 · ECOS · 수출입", why: "공시·컨센·매크로·관세청. 분석·코호트 재료." },
        { path: "observe/market_context/* (12)", why: "코스피/코스닥 레짐, 폭, 섹터, 테마. 소프트 prior." },
        { path: "observe/feed/* · market_data/* · classify/*", why: "틱 피드, 봉 리샘플, 후보 타입 분류." },
      ],
    },
    edges: {
      crypto: [
        { from: "sources/*", via: "raw ticks/REST", to: "builder" },
        { from: "capture.build_symbol_frame", via: "SymbolSnapshot", to: "scan · levels/book · detector · watcher · materializer" },
        { from: "quality/health", via: "stale/gap flags", to: "03·05·06 (행동은 그쪽)" },
      ],
      stocks: [
        { from: "providers", via: "bars/facts", to: "scan_orchestrator" },
        { from: "gates", via: "통과 유니버스", to: "scout" },
        { from: "scan_orchestrator", via: "specialists→rank→write_candidate_file", to: "strategy matcher + entry enqueue" },
        { from: "market_context", via: "regime 라벨", to: "사이징 소프트 · learn 코호트" },
      ],
    },
  });

  S({
    id: "levels", n: "02", name: "Levels",
    question: "큰 지지·저항 좌표의 단일 진실은 어디인가?",
    final: {
      crypto: {
        one: "큰 지지·큰 저항의 SSOT. 기본 축 VPVR 매물대. major only.",
        has: ["LevelBook 조회 API", "프로파일/스윙/라운드/네이키드 POC 등 생산자", "시나리오 SL·TP·1·2차가 참조할 좌표"],
        not: ["이 레벨에서 사라", "잔가지 수십 개를 major로 포장", "관측 수집"],
        out: "LevelBook",
      },
      stocks: {
        one: "여러 소스 후보를 병합한 LevelMap 하나. 소비처는 좌표를 다시 계산하지 않는다.",
        has: ["level_map + producers(스윙·주간·이평·피보·매물·컨플루언스)", "시나리오/워처/관리가 같은 맵을 봄"],
        not: ["전략마다 제각각 S/R", "날조 레벨(비양수)"],
        out: "LevelMap",
      },
    },
    implemented: {
      crypto: "book/query + profile/swing/round_grid/naked_poc. 구조 TF 하한으로 수수료보다 얇은 그리드를 major에서 뺌.",
      stocks: "level_map.py + producers/ 7. 스캔이 key_levels를 시나리오에 넘김.",
    },
    files: {
      crypto: [
        { path: "levels/models.py · book.py · query.py · config.py", why: "북 자료구조와 조회. 04·05·08이 여기를 봄." },
        { path: "levels/profile.py", why: "VPVR/프로파일 — Goal이 정한 기본 축." },
        { path: "levels/swing.py · round_grid.py · naked_poc.py", why: "스윙 고저, 라운드 넘버, Naked POC 생산자." },
      ],
      stocks: [
        { path: "levels/level_map.py", why: "RawLevel→Zone 병합 SSOT. 유한 양수만." },
        { path: "levels/producers/* (7)", why: "소스별 좌표 생산. 맵에만 넣고 소비처는 재계산 금지." },
        { path: "levels/cluster.py · trendline.py", why: "근접 레벨 묶기, 추세선 좌표." },
      ],
    },
    edges: {
      crypto: [
        { from: "01 SymbolSnapshot", via: "닫힌 봉·프로파일 재료", to: "02 book" },
        { from: "02 book", via: "좌표", to: "04 geometry · 05 watcher · 08 stops" },
      ],
      stocks: [
        { from: "01 bars", via: "producers", to: "level_map" },
        { from: "level_map", via: "key_levels", to: "03 trade_plan · 05 watcher · 08 SL/TP" },
      ],
    },
  });

  S({
    id: "strategy", n: "03", name: "Strategy",
    question: "넣은 플레이북/무기가 의견만 내는가, 아니면 주문을 내는가?",
    final: {
      crypto: {
        one: "탐지를 조합해 왜/어느 쪽/무효화를 의견으로 낸다. 엔진은 발주하지 않는다. 폴더 하나 = 무기 하나.",
        has: [
          "WeaponManifest (spec+detectors+blueprint+trigger/invalidation)",
          "StrategyOpinion / abstain",
          "등급은 사이즈가 아님",
          "부팅 시 미해결 무기 = fail-closed",
        ],
        not: ["broker 호출", "수량", "도면 좌표 확정(04)", "점수로 후보 학살(계약)"],
        out: "StrategyOpinion → 04가 그 전략의 Blueprint 하나로만 도면",
      },
      stocks: {
        one: "신호 엔진이 태그를 내고, 매트릭스가 플레이북을 붙이고, 시나리오 템플릿이 좌표 초안을 만든다. 매수 신호 아님.",
        has: ["ENGINE_REGISTRY", "플레이북 11 (STRATEGY_REGISTRY)", "SCREENER 15", "시나리오 보장(상위 후보 빈칸 금지)"],
        not: ["엔진 독립 발주", "레짐 hard-veto", "실행 계층이 전략 필드 직접 해석"],
        out: "랭킹 후보 + playbook + 시나리오 초안 → entry 큐",
      },
    },
    implemented: {
      crypto: "strategy/* 코어 + weapons/ 19폴더(각 manifest·detectors·blueprint·evaluators). composition이 전부 조립.",
      stocks: "engine_registry 58 · screeners 15 · strategy_spec 11 · signals/ 77 · ranking/ 13 · scenario_template/matcher/trade_plan.",
    },
    files: {
      crypto: [
        { path: "strategy/manifest.py · spec.py · registry.py", why: "무기 계약과 활성 로스터. 폴더 발견의 대상." },
        { path: "strategy/detector.py · evaluator.py · confluence.py", why: "탐지 프로토콜과 조합·등급. 발주 없음." },
        { path: "strategy/requirements.py · primitives.py · pattern_primitives.py · models.py", why: "무기가 01에 요구하는 필드, 패턴 부품." },
        { path: "strategy/macro_relation_detector.py", why: "거시 관계 탐지 자리. 예측력 검증 전 active 편입 금지였던 축." },
        { path: "weapons/<id>/manifest.py", why: "이 무기 한 줄 소개 + 상태 ACTIVE." },
        { path: "weapons/<id>/detectors.py", why: "내 조건이 지금 맞았는가 — 탐지만." },
        { path: "weapons/<id>/blueprint.py", why: "04가 쓸 이 무기 전용 도면 골격." },
        { path: "weapons/<id>/evaluators.py", why: "05가 쓸 트리거·무효화 평가." },
      ],
      stocks: [
        { path: "strategy/engine_registry.py", why: "스캔 엔진 목록·역할·어느 플레이북을 붙일 수 있는지." },
        { path: "strategy/signals/* (77)", why: "엔진 구현. 파일 하나 ≈ 한 패턴/팩터/수급 탐지." },
        { path: "strategy/ranking/* (13) · catalog_match.py · matrix.py", why: "점수 합치기, 스크리너, 스캔→플레이북 매트릭스." },
        { path: "strategy/strategy_spec.py", why: "진입 플레이북 11의 정책(손절 소스·관리)." },
        { path: "strategy/scenario_template.py · scenario_matcher.py · trade_plan.py", why: "도면 가족 템플릿과 좌표 초안. 매수 아님." },
        { path: "strategy/entry_gate.py · signal_contract.py · labels.py", why: "진입 쪽 계약과 라벨. 주문은 모름." },
      ],
    },
    edges: {
      crypto: [
        { from: "01 Frame", via: "declared requirements", to: "weapon detectors" },
        { from: "detectors", via: "SignalDetection[]", to: "evaluator → StrategyOpinion" },
        { from: "Opinion", via: "strategy_id 1:1", to: "04 BlueprintRegistry" },
      ],
      stocks: [
        { from: "01 후보", via: "specialists", to: "signals/*" },
        { from: "signals + matrix", via: "playbook grant", to: "scenario_template / trade_plan" },
        { from: "trade_plan", via: "시나리오 초안", to: "entry/scenario_intake" },
      ],
    },
  });

  S({
    id: "scenario", n: "04", name: "Scenario",
    question: "이 전략이 이 자리에서 어떻게 싸울지 도면 1장이 있는가?",
    final: {
      crypto: {
        one: "완전한 매매 도면 1장: 논지, 1·2차 사건, 구조 손절, 익절 초안, 상대 배분, 불타기 사건, TTL.",
        has: ["전략 1 : 블루프린트 1", "geometry + feasibility + edge 추정", "중재 arbiter"],
        not: ["최종 수량·레버리지(06)", "트레일 실행(08)", "enter2=33% 보간만 있는 껍데기"],
        out: "ScenarioCandidate (클래스 Scenario 없음)",
      },
      stocks: {
        one: "후보×플레이북마다 SUPPORTED(도면) 또는 REJECTED(사유). 생성은 strategy/, 큐는 entry/. 상위 후보 빈칸 금지.",
        has: ["1·2차 사다리", "손절/타깃/RR", "machine-readable 확인·무효·TTL"],
        not: ["큐 적재 = 매수", "실행이 좌표를 다시 그림"],
        out: "ScenarioMatchSet → scenario_queue",
      },
    },
    implemented: {
      crypto: "blueprint/geometry/feasibility/edge/arbiter/materializer + geometry_primitives 5. 무기별 blueprint.py가 등록.",
      stocks: "scenario_template + matcher + entry/scenario_intake·queue. REJECTED 영수증 계약이 Phase 1 게이트.",
    },
    files: {
      crypto: [
        { path: "scenario/models.py · registry.py · blueprint.py", why: "도면 타입과 전략→블루프린트 등록." },
        { path: "scenario/geometry.py · geometry_primitives/*", why: "사다리·구조 타깃·리테스트·단일 레그 좌표. 02 북을 참조." },
        { path: "scenario/feasibility.py · feasibility_builder.py · edge.py", why: "그릴 수 있나, 비용 후 RR이 성립하나." },
        { path: "scenario/arbiter.py · materializer.py", why: "충돌하는 도면 중 무엇만 살릴지, 큐에 올릴 레코드로 물질화." },
      ],
      stocks: [
        { path: "strategy/scenario_template.py · scenario_matcher.py · trade_plan.py", why: "가족 템플릿과 후보 매칭, 좌표 초안." },
        { path: "entry/scenario_intake.py · scenario_queue.py · scenario_rescue.py", why: "초안을 큐에 넣고 깨진 도면을 회수. 즉시 매수 아님." },
      ],
    },
    edges: {
      crypto: [
        { from: "03 Opinion + 02 Book", via: "Blueprint", to: "geometry → Scenario" },
        { from: "Scenario", via: "queue/store", to: "05 watcher · 08 원 도면" },
      ],
      stocks: [
        { from: "candidate_writer", via: "build_scenario_match_set", to: "SUPPORTED | REJECTED" },
        { from: "scenario_matcher + trade_plan", via: "좌표 초안", to: "scenarios_from_candidates" },
        { from: "ScenarioQueueStore.enqueue", via: "계획서 (매수 아님)", to: "05 activation/watch" },
      ],
    },
  });

  S({
    id: "entry", n: "05", name: "Entry",
    question: "지금 이 레그를 쏠 때인가? (수량은 아직 없다)",
    final: {
      crypto: {
        one: "도면을 읽어 트리거가 맞으면 수량 없는 EntryIntent를 06으로 넘긴다.",
        has: ["watcher", "trigger/invalidation evaluator", "레그 수명", "멱등"],
        not: ["도면에 없는 가격을 창작", "사이징", "브로커"],
        out: "EntryIntent",
      },
      stocks: {
        one: "큐의 도면을 activation→watch→trigger로 승격. zone 도달 전 발주 금지.",
        has: ["activation_engine", "watcher", "entry_decider", "wait_better(조금만 더 vs 선진입)"],
        not: ["끝물 즉시 매수", "risk 없이 execute"],
        out: "진입 요청 → risk.evaluate",
      },
    },
    implemented: {
      crypto: "entry/ watcher·trigger·invalidation·lifecycle·idempotency·execution_policy. 확정 위치와 체결 밴드 이음새 수리됨.",
      stocks: "activation/ + watch/ + entry_decider·bands·scenario_queue. 조립은 assembly/.",
    },
    files: {
      crypto: [
        { path: "entry/models.py", why: "Intent·레그 상태 계약." },
        { path: "entry/watcher.py · trigger.py · invalidation.py", why: "사건이 일어났는지, 도면이 죽었는지." },
        { path: "entry/lifecycle.py · idempotency.py · execution_policy.py", why: "레그 수명, 두 번 안 쏨, 체결 쪽 정책(수량은 06)." },
      ],
      stocks: [
        { path: "entry/activation/*", why: "감시할 자격이 되는지 (RVOL 밴드 등)." },
        { path: "entry/watch/*", why: "존 도달·확인·무효. 엔진 렌즈." },
        { path: "entry/entry_decider.py · wait_better.py · wait_features.py", why: "지금 쏠지, 조금 더 기다릴지." },
        { path: "entry/entry_band.py · band_advance.py · retest.py · loose_entry.py · conviction.py", why: "밴드·리테스트·느슨한 진입·확신 입력." },
        { path: "entry/assembly/position_factory.py · signals_assembler.py", why: "포지션/시그널 객체 조립. 주문 아님." },
        { path: "entry/preentry_rescenario.py", why: "들어가기 전 좌표를 다시 그림(손절 상향/ABORT)." },
      ],
    },
    edges: {
      crypto: [
        { from: "04 Scenario", via: "trigger eval", to: "EntryIntent" },
        { from: "EntryIntent", via: "05→06", to: "risk engine" },
      ],
      stocks: [
        { from: "scenario_queue", via: "activation+watch", to: "entry_decider" },
        { from: "ActivationEngine + Watcher", via: "zone 도달", to: "RiskEngine.evaluate → EntryDecider.decide" },
        { from: "EntryDecider", via: "fire_gate", to: "KisOrderClient.submit_buy (live만)" },
      ],
    },
  });

  S({
    id: "risk", n: "06", name: "Risk",
    question: "리스크를 늘리는 주문을 승인하는 문이 하나인가?",
    final: {
      crypto: {
        one: "risk-increasing의 유일 승인자. 하드 상한의 최솟값으로만 승인. 감소(청산·타이트닝)는 막지 않음.",
        has: ["사이징", "heat/마진/청산 버퍼", "edge 정책(졸업 전 기록만)", "1회용 RiskApproval"],
        not: ["점수로 진입 학살", "kill로 탈출 차단", "전략 의견 생산"],
        out: "RiskApproval + 수량",
      },
      stocks: {
        one: "evaluate_order가 발주 직전 유일 chokepoint. hard block은 안전+쓰레기만.",
        has: ["kill_switch fail-SAFE", "일손실·중복·유동성·heat", "portfolio_gates 판정식 live=shadow 공유"],
        not: ["청산을 kill로 막기", "전략 신호를 hard block"],
        out: "승인(사이즈) → execute",
      },
    },
    implemented: {
      crypto: "engine/sizing/heat/liquidation/edge_policy/hazard_sizing/portfolio_reducer. 점수 비차단 계약이 코드화.",
      stocks: "risk_engine + kill_switch + portfolio_gates + allocator/rebalance + capital_accounting + trading_arm.",
    },
    files: {
      crypto: [
        { path: "risk/engine.py · models.py · units.py", why: "승인 엔진과 리스크 단위." },
        { path: "risk/sizing.py · heat.py · liquidation.py", why: "얼마나, 계좌가 버티나, 청산까지 거리." },
        { path: "risk/edge_policy.py · hazard_sizing_policy.py · management.py · portfolio_reducer.py", why: "엣지 졸업 전후, 위험 국면 사이즈, 포트 축소." },
      ],
      stocks: [
        { path: "risk/risk_engine.py", why: "하드블록 연쇄. 첫 매치 REJECT." },
        { path: "risk/kill_switch.py", why: "읽기 실패 시 켜진 것으로. 청산은 통과." },
        { path: "risk/portfolio_gates.py", why: "live와 shadow가 같은 판정식." },
        { path: "risk/portfolio_allocator.py · portfolio_rebalance.py · capital_accounting.py", why: "자본·배분. 전략 모름." },
        { path: "risk/trading_arm.py · risk_score_tracker.py · models.py", why: "매매 팔 켜짐/점수 추적." },
        { path: "shared/quant/risk_sizer.py", why: "사이징 SSOT는 risk 패키지 밖. live=shadow 동일 함수." },
      ],
    },
    edges: {
      crypto: [
        { from: "05 Intent", via: "engine", to: "RiskApproval" },
        { from: "08 ADD (증가)", via: "다시 06", to: "07" },
        { from: "08 청산/타이트닝", via: "06 생략", to: "07 보호경로" },
      ],
      stocks: [
        { from: "05 진입 요청", via: "evaluate_order", to: "execute" },
        { from: "kill_switch", via: "신규만 차단", to: "진입 거부 · 청산 허용" },
      ],
    },
  });

  S({
    id: "execute", n: "07", name: "Execute",
    question: "승인된 것만 한 줄로 효과(체결/시뮬)가 나는가?",
    final: {
      crypto: {
        one: "1회용 Approval을 payload로 원자 소비. 공개 호가 기반 shadow 체결. mainnet 주문 클라이언트 없음.",
        has: ["shadow 시뮬", "보호주문 수명", "큐 모델", "approval ledger"],
        not: ["전략 재판단", "승인 없이 의도 발명", "/fapi/v1/order"],
        out: "ApprovedOrder → shadow Fill",
      },
      stocks: {
        one: "브로커 submit의 유일 지점. shadow는 가짜 체결, live는 KIS+이중 게이트.",
        has: ["order_state_machine", "reconciler", "shadow_broker", "KisOrderClient 게이트"],
        not: ["다른 폴더의 직접 발주", "게이트 없이 LIVE"],
        out: "체결 → manage · learn",
      },
    },
    implemented: {
      crypto: "shadow.py + approval + protection + queue_model + lifecycle. transport allowlist에 order 없음.",
      stocks: "kis_order_client + shadow_broker + reconciler + state_machine. LIVE 잠금.",
    },
    files: {
      crypto: [
        { path: "execute/shadow.py", why: "메인넷 호가로 체결을 시뮬. 유일한 효과 구현." },
        { path: "execute/approval.py", why: "1회용 승인을 소비. 재사용 불가." },
        { path: "execute/protection.py · queue_model.py · lifecycle.py · models.py", why: "보호 스톱/TP 시뮬, 대기열, 주문 수명." },
      ],
      stocks: [
        { path: "execute/kis_order_client.py · broker_order_client.py", why: "실주문 클라이언트. 생성자 게이트." },
        { path: "execute/shadow_broker.py", why: "주문 없는 체결 장부." },
        { path: "execute/order_state_machine.py · order_reconciler.py · order_sidecar.py", why: "상태·대사·부가 기록." },
        { path: "execute/position_ownership.py · entry_freeze_gate.py · kis_holding_view.py · broker_order_view.py", why: "누구 포지션인지, 진입 동결, 보유/주문 뷰." },
      ],
    },
    edges: {
      crypto: [
        { from: "06 Approval", via: "shadow", to: "Fill" },
        { from: "Fill", via: "포지션", to: "08 · 09" },
      ],
      stocks: [
        { from: "06 승인", via: "order client | shadow_broker", to: "체결" },
        { from: "체결", via: "포지션", to: "manage · learn" },
      ],
    },
  });

  S({
    id: "manage", n: "08", name: "Manage",
    question: "열린 포지션을 원 도면 기준으로 한 결정만 내리는가?",
    final: {
      crypto: {
        one: "hard safety·논지 무효화를 최우선하고, 승자 추세는 유지하는 단 하나의 관리 결정. 주문은 다시 06/07.",
        has: ["우선순위 격자", "스톱 클램프(후퇴 금지)", "원 시나리오 참조"],
        not: ["브로커 직접 호출", "뼈대 완료 조건으로서의 전담팀 전체"],
        out: "ManageDecision → 증가면 06, 감소면 07",
      },
      stocks: {
        one: "SL/TP/트레일/시간/뉴스/EOD. SL은 롱 기준 올리기만. 청산도 execute만.",
        has: ["position_manager", "stop/tp/time/eod", "불타기는 이익 중만"],
        not: ["손실 물타기", "청산을 kill로 막기"],
        out: "관리 액션 → execute · learn",
      },
    },
    implemented: {
      crypto: "manage/에 결정·증거·ADD·outlook·signal_flow 등 28파일 — 두꺼움. 백테스트상 관리 복잡성은 손해로 기록됨. 최종형의 ‘한 결정’과 구현 두께가 어긋난 층.",
      stocks: "position_manager + stop/tp/time/eod/news/trail/rescenario 등 20파일.",
    },
    files: {
      crypto: [
        { path: "manage/service.py · models.py · ports.py · intent.py · priority.py", why: "한 결정을 고르는 서비스와 우선순위." },
        { path: "manage/stops.py · payoff.py · adds.py · secondary.py", why: "스톱, 페이오프, 계획 ADD, 세컨더리." },
        { path: "manage/classifier.py · disqualifiers.py · evaluations.py", why: "상황 분류, 조기 무효, 평가." },
        { path: "manage/evidence.py · soft_facts.py · flow_facts.py · barrier_facts.py · zone_facts.py", why: "판단 재료. 01/02의 사실을 관리 언어로." },
        { path: "manage/conviction.py · outlook.py · signal_flow.py · signal_exit.py · signal_health.py", why: "확신·전망·시그널 흐름. 최종형의 필수 소켓이 아니라 심화." },
        { path: "manage/charter.py · playbook.py · journal.py · lifecycle.py · kill_counterfactual.py · llm.py", why: "포지션 헌장, 플레이북, 저널, 킬 반사실, LLM 제안 자리." },
      ],
      stocks: [
        { path: "manage/position_manager.py · position_store.py · models.py · keys.py", why: "포지션 루프와 저장." },
        { path: "manage/stop_manager.py · take_profit_manager.py · time_stop.py · eod_flatten.py", why: "손절·익절·시간·종가 청산." },
        { path: "manage/trail_defer.py · anticipatory_exit.py · close_confirm_break.py · ladder_forecast_gate.py", why: "트레일 미루기, 선행 청산, 확정 이탈, 사다리 예보." },
        { path: "manage/news_invalidation.py · pattern_reeval.py · intraday_reeval.py · rescenario.py · strategy_remap.py · dynamic_manage.py · conviction_modulate.py · exit_forecast.py", why: "뉴스·패턴·장중 재평가, 도면 재작성, 동적 관리." },
      ],
    },
    edges: {
      crypto: [
        { from: "07 Position + 04 원도면", via: "service", to: "ManageDecision" },
        { from: "Decision 증가", via: "06", to: "07" },
        { from: "Decision 감소", via: "07 보호", to: "Fill" },
      ],
      stocks: [
        { from: "07 체결 + 02 LevelMap", via: "position_manager", to: "SL/TP/청산 요청" },
        { from: "청산 요청", via: "execute only", to: "09" },
      ],
    },
  });

  S({
    id: "learn", n: "09", name: "Learn",
    question: "모든 시도와 비용을 시점 정직하게 남겨 숫자만 바꾸나?",
    final: {
      crypto: {
        one: "04–08의 결정·체결·관리를 PIT 불변 사건으로 남기고, 검증된 숫자만 prior로 교체. 주문 권한 0.",
        has: ["원장", "귀인", "exit review", "셀 졸업(n_eff)", "반사실"],
        not: ["실시간 발주", "표본 없는 파라미터 확정", "수익 목표를 이 층 완료로 선언"],
        out: "Event / net-R / 졸업 제안",
      },
      stocks: {
        one: "청산 → net-R SSOT 재구성 → 코호트·태그 → prior 되먹임. 측정 환경 ≠ 실로직이면 파라미터 금지.",
        has: ["measurement/", "exit_attribution/", "deny_ledger", "thesis 저널"],
        not: ["표본 0으로 ‘수익 난다’", "learn이 주문을 냄"],
        out: "cohort net-R → 03 prior",
      },
    },
    implemented: {
      crypto: "learn/ 16파일(원장·PIT·귀인·리뷰·반사실·스캔 disposition). 승격용 증거 결속은 Phase 2 잔여.",
      stocks: "measurement + exit_attribution 배선. 청산→jsonl→ClosedTrade는 있음. cohort→랭킹 자동 환류는 setup_archetype 미연결로 ineligible. 표본 0이면 수익 증명 불가.",
    },
    files: {
      crypto: [
        { path: "learn/ledger.py · events.py · point_in_time.py", why: "불변 사건과 시점 정직." },
        { path: "learn/attribution.py · exit_review.py · scan_disposition.py · risk_decisions.py", why: "왜 들어갔/나갔/거부됐나." },
        { path: "learn/calibration.py · effective_n.py · graduation_proposals.py · acceptance.py", why: "셀 표본과 졸업 제안. 주문 아님." },
        { path: "learn/counterfactual.py · trials.py · join_closure.py · capture_completeness.py · semantic_replay.py", why: "안 한 행동의 사후, 조인 결속, 재생." },
      ],
      stocks: [
        { path: "learn/measurement/* (36)", why: "거절 추적, 팩터 스냅샷, 캘리브레이션, 코호트. net-R SSOT." },
        { path: "learn/exit_attribution/* (6)", why: "청산 거래 재구성과 이유." },
        { path: "learn/deny_ledger.py · thesis_store.py · thesis_tracker.py · improvement_governance.py", why: "거부 원장, 논지 추적, 개선 거버넌스." },
      ],
    },
    edges: {
      crypto: [
        { from: "04~08", via: "events", to: "ledger" },
        { from: "ledger", via: "졸업/캘리브레이션", to: "03·06 prior (검증 후)" },
      ],
      stocks: [
        { from: "07·08", via: "closed trades", to: "measurement net-R" },
        { from: "trade_journal_sink", via: "append-only", to: "ClosedTrade / cohort 리포트" },
        { from: "cohort", via: "자동 환류 미플럼", to: "03 랭킹 (지금은 ineligible)" },
      ],
    },
  });

  S({
    id: "infra", n: "10", name: "Infra",
    question: "설정·전송·상태·kill·복구가 한 계약으로 파이프를 받치나?",
    final: {
      crypto: {
        one: "퍼블릭 데이터 plane과 효과 plane을 분리. crash 후에도 주문 소유자 1명, 상태 일관.",
        has: ["typed config", "allowlist transport", "kill authority", "sqlite/stores", "recovery"],
        not: ["알파 결정", "새 전략", "Desk를 infra 완료로 취급"],
        out: "심볼 목록, 엔드포인트, durable stores, kill_entries",
      },
      stocks: {
        one: "RunMode, env 잠금, 런타임, 알림, 캘린더, KIS 공용, 계약 타입.",
        has: ["run_mode 3종", "shared/contracts", "kis 스택", "notify"],
        not: ["infra가 시나리오를 만듦", "잠금 우회 LIVE"],
        out: "모드·경로·공용 타입",
      },
    },
    implemented: {
      crypto: "infra/ 설정·킬·마켓 allowlist·시나리오/이펙트/저널 스토어·텔레그램 데스크·윈도우 정지. Desk는 표면.",
      stocks: "infra/runtime 23 + shared/contracts 28 + kis 8 + quant 22. 모드 잠금 존재.",
    },
    files: {
      crypto: [
        { path: "infra/config.py · endpoints.py · resolver.py", why: "심볼·모드·엔드포인트 해석." },
        { path: "infra/market_data.py · kill.py · health.py · recovery.py", why: "공개 데이터 계약, 킬, 건강, 복구." },
        { path: "infra/sqlite_conn.py · scenario_store.py · effect_store.py · decision_journal.py · observation_snapshots.py", why: "내구성 있는 상태. 재시작해도 같은 세계." },
        { path: "infra/flow_observations.py · gex_observations.py · macro_observations.py · news_observations.py · capture_receipts.py", why: "관측 영속 보조. 01의 디스크 쪽." },
        { path: "infra/telegram_desk.py · notify.py · process_lock.py · windows_stop.py · ownership.py", why: "알림·단일 인스턴스·윈도우 종료·소유. 매매 판단 아님." },
      ],
      stocks: [
        { path: "infra/runtime/* (23)", why: "모드, 루프, 하트비트, 경로 등 런타임 골격." },
        { path: "shared/contracts/* (28)", why: "층이 주고받는 타입. 이원화 방지." },
        { path: "shared/kis/* (8)", why: "인증·전송·레이트리밋. 주문 클라이언트의 기반." },
        { path: "shared/quant/* · indicators/* · utils/*", why: "공통 수식·지표·유틸. 전략이 아님." },
        { path: "infra/notify.py · delivery_receipt.py · manual_positions.py", why: "알림과 수동 포지션 기록." },
      ],
    },
    edges: {
      crypto: [
        { from: "config", via: "심볼·키 슬롯", to: "01 sources" },
        { from: "kill", via: "kill_entries", to: "06 신규 차단 · 08 탈출 허용" },
        { from: "stores", via: "재시작", to: "00 boot 복구" },
      ],
      stocks: [
        { from: "run_mode", via: "LIVE/PAPER/CF", to: "07 게이트" },
        { from: "shared/contracts", via: "타입", to: "전 층" },
      ],
    },
  });
})();

window.ATLAS.OUTSIDE = [
  {
    title: "Replay",
    final: "과거 테이프로 02를 돌리는 실험실. 본선 소켓 아님.",
    files: "auto_trade/replay/* (driver·dataset·bundle·book_model)",
    status: "later",
  },
  {
    title: "Desk / 텔레그램 / 종목분석 앱",
    final: "사람이 보는 표면. 객체를 만들어 07에 넣지 않음. 주식 Desk 전수는 #/desk.",
    files: "dashboard/templates/desk.html · Discord surface/discord 별 프로세스 · Telegram notifier 푸시",
    status: "surface",
  },
  {
    title: "수익 게이트 · 실거래",
    final: "3번 측정과 4번 잠금 해제. 층의 최종 형태가 아님.",
    files: "G0~G5 문서 · ENABLE_TRADING 게이트",
    status: "later",
  },
];

window.ATLAS.DESK = {
  system: "stocks",
  shell: {
    pages: "/ · /desk = 같은 desk.html 셸(FastAPI, Flask 아님). 데스크톱은 /desk만 연다(9101). 형제 HTML: /atlas 정적지도 · /dev PID·로그 · /progress 계층 실증.",
    chrome: "splash · 상단검색 #gsearch · 최근칩 · 테마 · 새로고침 · 상태바 · 레일 11 · 커맨드 팔레트 Ctrl+K(desk.html:441–502). 뷰 전환은 nav()+data-nav. location.hash 없음.",
    nav: "NAV 11 + 분석(레일 밖). 1–9 · 0 · -. desk.html:518–523",
    data: "GET /api/surface → SurfaceReader.state + Toss lane overlay(app.py:949–1008). 파일 data/observe/surface_snapshot.json. 대시보드는 KIS/KRX 직접 호출 0.",
    order: "buy/sell/cancel · order-path import 0. process_boundary 테스트 강제.",
    launcher: "stock_desk_windows.py:67 _DESK_URL=/desk · StockDeskShell.swift:14. 봇 ON=restart_bot.py 위임. Discord는 데스크톱이 안 띄움.",
    unused_by_desk: "라우트는 있으나 desk.html fetch 0: /api/shadow · /api/improvement(+decision) · /api/control/kill · /pause · /exit.",
    desk_io: "Desk UI/reader는 파일만(surface_reader.py:1–6). 네트워크는 runner의 refresh_desk_market_data + surface_export(allow_network_enrichment=True). watcher는 observe.providers import 0.",
  },
  chart: {
    lib: "lightweight-charts@4.1.3 (desk.html:7). NAV 곡선만 canvas 자체 구현(:2130).",
    tfs: [
      { tf: "1d", how: "유일한 저장 일봉 ChartSeries. reader는 전량 그림(상한 없음).", bars: "스캔 funnel history=420달력일(주석≈283봉). 스캔 차트 deep lookback=1100일(주석≈750거래일, scan_orchestrator.py:153). KR 분석 목표 750거래일·달력 1500·10페이지. US 분석 1000거래일·13페이지." },
      { tf: "1w", how: "저장 시리즈 없음. 일봉을 월요일 키로 클라이언트 리샘플.", bars: "분석 750일 → 약 150주. UI는 리샘플 <20이면 ‘750봉 확장’ 경고. 주봉 레벨 원료 min_weeks=20." },
      { tf: "1M", how: "저장 시리즈 없음. YYYY-MM 리샘플.", bars: "750일 → 약 36월. 레벨 필터는 52주+POC만." },
      { tf: "1m", how: "KR 분석 보관 5세션(실측 000660=1905봉). US 원천 1920행/16페이지. 라이브 WS max 2400.", bars: "결정 시리즈는 미완료 버킷 drop. 표시 레이어만 진행봉 합성." },
      { tf: "5m", how: "KR 분석 보관 10세션. 표시는 1분 바켓 합침.", bars: "완료 버킷만 ChartSeries." },
      { tf: "15m", how: "KR 분석 보관 20세션(핀 키). 표시 리샘플 또는 intraday_bar_revision.", bars: "TradingView 위젯도 interval=15 — 표시 전용, 판단 역주입 금지(desk.html:1295)." },
      { tf: "4h", how: "TF_READY=false. resample.py 60/240분 유틸은 레벨 생산 아님.", bars: "저장·렌더 없음." },
    ],
    incomplete: "스캔 일봉=15:30 전 당일 제외. 지표 baseline=당일 무조건 drop. 분석 분봉 ChartSeries=진행 버킷 drop. 분석 일봉=당일 부분봉 포함 가능. 라이브 WS=진행봉 포함. 데스크 일/주/월은 완료 일봉을 덮지 않고 더 새 날짜만 append.",
    overlays: "MA5/20/60/120 · volume histogram · 레벨(지지·저항·주봉·POC·VAH/VAL·이평·추세·피보·전일고저종·52주) · 매물/저항/지지대 · 시나리오 entry1/2·stop·target · 봇·수동 평단. 1w는 주봉/52주/POC/VA/스윙만, 1M는 52주+POC만.",
    identity: "판단=/api/stock/chart + bar_set_id. 표시=/latest. 새 봉 수 < 기존/2 이면 latest 보존(chart_series_store.py:22–27).",
    live: "LiveChartBook max 2400 · stale 15s. NXT는 display_extended_chart.v1(08:00–20:00) — 결정 시리즈와 분리.",
  },
  pages: [
    {
      id: "brief", name: "브리핑",
      sections: ["지수 스트립 KOSPI/KOSDAQ·SPY/QQQ/DIA", "시황 판정 HOUSE VIEW", "야간 시세(조건부)", "수익률 레이스 #raceChart", "미국 시장", "국내 상황판", "브리핑 리포트 장전/장중/장마감", "TOP 후보 6", "관심 미니", "섹터 흐름", "매크로 ECOS", "수출입 관세청", "스캔 퍼널", "일정·촉매"],
      data: "surface + GET /api/indices(index_history_cache 직독 app.py:1672). interpretation.market_thesis · market_briefs.kinds.{PREMARKET,INTRADAY,POSTMARKET} · benchmark_race.series",
      collect: "러너 surface_export. 지수 캐시는 별 파일. 화면 재계산 0. 레이스만 canvas.",
      writes: "없음. briefTab은 클라이언트 상태만.",
    },
    {
      id: "portfolio", name: "포트폴리오",
      sections: ["NAV 스트립", "자본곡선 canvas", "목표/드리프트", "US 목표", "리뷰/코어스크린", "브리지/비용", "청산 성과", "월별", "집중도/종목", "성분분해", "코호트", "코어 스크린"],
      data: "/api/portfolio NAV·curve · /api/shadow_perf · /api/cohort · /api/core_screen. 15초 폴.",
      collect: "원장 파일 직독. 재계산 0. 자본곡선 min_days_for_full_basis 축적 배지.",
      writes: "POST /api/portfolio/jobs ADMIT/RETARGET/REMOVE 마커. thesis_prefill · thesis_draft. 원장 writer는 워커 하나. 주문 아님.",
    },
    {
      id: "search", name: "종목검색",
      sections: ["검색 입력", "유니버스 결과"],
      data: "/api/universe/search → {code,name,name_en,market,analysis_market} limit 30",
      collect: "유니버스 마스터 파일(KRX/US 상장). 네트워크 0.",
      writes: "클릭→분석 화면. 관심 추가는 분석/스캔 하트.",
    },
    {
      id: "scan", name: "스캔 후보",
      sections: ["KR/US 탭", "코어스크린 배너", "깔때기", "후보표(적합도·스캔전략·진입전략·지지/저항/매물대)"],
      data: "surface.candidates + /api/us/scan + /api/core_screen",
      collect: "스캔 러너 산출 JSON. 국장 후보≠관심. 미체결 종료만 ‘좋은 자리 대기’ 자동 승격.",
      writes: "하트→/api/watchlist/add 마커. 주문 0.",
    },
    {
      id: "watch", name: "관심종목",
      sections: ["시장/출처 필터", "분류 칩", "표(가설·행동·근거·출처·현재가)"],
      data: "surface.watchlist.rows. 시세는 quote_poll 오버레이.",
      collect: "관심 원장 + 쿼트 워커. 분류 어휘는 서버 계약.",
      writes: "classify/action/remove 마커. 주문 주입 없음.",
    },
    {
      id: "auto", name: "자동매매",
      sections: ["KR/US 탭", "봇 ON/OFF", "진입 잠금 배지", "KPI(실현·보유·관찰)", "포지션표", "관찰 시나리오", "미진입 사유 원장"],
      data: "surface.positions/performance/scenarios + /api/control + /api/observation_history",
      collect: "observe_loop가 일별 미진입 사유 원장(DASH-4). 오늘 0행이면 최근일을 날짜와 함께 보여 줌.",
      writes: "POST /api/control/bot = 런처 start/stop. kill/pause는 상태 파일. 주문 0.",
    },
    {
      id: "account", name: "내 계좌",
      sections: ["토스 현금 KRW/USD", "평가·당일손익", "주/월/년 창", "보유표", "성장곡선", "주문내역", "계획 복기"],
      data: "positions.lanes.MANUAL_EXTERNAL + quote_poll 시세. /api/account/toss_refresh 요청.",
      collect: "토스 폴러(키는 데스크에 없음). 계획 복기=체결×당일 계획 exact 조인.",
      writes: "refresh 마커 · 수동 평단/주석. 주문 권한 없음.",
    },
    {
      id: "system", name: "시스템",
      sections: ["런타임", "신선도 4단", "원장 경로", "수급", "스냅샷", "프로세스 진단", "알림", "지식", "전략 제안", "section_health"],
      data: "/api/surface + /api/ops + /api/alerts + /api/knowledge + /api/strategy_proposals",
      collect: "파일·PID. 화면 재계산 0.",
      writes: "전략 제안 채택/기각(제안 파일 status만).",
    },
    {
      id: "brain", name: "지도",
      sections: ["atlas 안내", "파이프라인 맵", "지식 성장", "피드", "트레이더 조언", "스펙"],
      data: "/api/knowledge · POST /api/desk/trader-advice (로컬 LLM, 주문 0)",
      collect: "지식 베이스 파일. 조언은 advisory only.",
      writes: "조언 생성. 카탈로그 변경 없음.",
    },
    {
      id: "library", name: "자료실",
      sections: ["PDF 업로드(20MB)", "종류 칩", "목록(리포트/전략)"],
      data: "/api/reports/library · upload inbox",
      collect: "로컬 PDF. 워커가 분류·추출. 크롤링 0.",
      writes: "POST /api/reports/upload. 파싱은 워커.",
    },
    {
      id: "us", name: "미장",
      sections: ["KPI", "미장 보드", "맥락", "관심", "스캔", "USD 연구 목표", "shadow 성과"],
      data: "/api/us/scan · /api/us/shadow_perf · portfolio.us_targets",
      collect: "us_trade 스캔/섀도우 파일. KR runner import 0.",
      writes: "실행 권한 NONE.",
    },
    {
      id: "analysis", name: "종목 분석 (레일 밖)",
      sections: ["헤더 시세", "관심/편입/재분석/시나리오평가", "차트", "레벨 요약", "시나리오", "수동 대응", "증권사 리포트", "리포트 8탭"],
      tabs: [
        "요약 — 섹터·시총·PER/PBR·F-Score·컨센서스·EPS·RSI14/ATR14·52주",
        "컨센서스 — KIS 투자의견 1년(365일). 목표가 최신창 180일. 100행 캡. 미장=Finnhub 의견만",
        "사업 — DART 사업 서술·CEO·설립",
        "재무 — 연간/분기 손익·현금(3M vs YTD 구분)·YoY/QoQ·Piotroski 9항",
        "심층 — 미장 전용 리서치 패널. 국장은 탭 숨김",
        "공시·뉴스 — DART 90일 + 네이버 뉴스",
        "가격·수급 — 외인/기관 순매수(KIS 백만원→원) · 공매 120거래일 · RSI/ATR/이평5·20·60·120·240 · 볼린저(20,2) · 베타 60일 · 실현변동성 · 신용",
        "근거·품질 — section_health · missing_capabilities",
      ],
      data: "CompanyAnalysisStore + ChartSeries + /api/quotes + live 1분 + /api/reports?symbol=",
      collect: "분석 워커가 KIS+DART+KRX를 온디맨드 조회 후 파일에 씀. 데스크는 그 파일만 읽음(app.py:56, :2118).",
      writes: "POST /api/stock/analyze · evaluate_scenarios · research · portfolio/jobs · quote_watch · position/manual(+advice). 전부 마커/조언. 주문 0.",
    },
    {
      id: "dev", name: "운영/개발 (형제 HTML, 레일 없음)",
      sections: ["데몬 표", "로그 테일 trade_runner/discord_bot"],
      data: "GET /api/dev/status · /api/dev/logs. DevStatusReader",
      collect: "OS PID·로그 파일. 프로세스 제어 0.",
      writes: "자동새로고침 토글만(클라이언트).",
    },
    {
      id: "progress", name: "진행 상황 (형제 HTML, 레일 없음)",
      sections: ["신선도", "지수 결손", "blank_reason", "KRX 실패", "계층 실증", "dead-code", "계측"],
      data: "GET /api/progress ProgressReader.report",
      collect: "로컬 파일 스캔. 주문 0.",
      writes: "없음",
    },
  ],
  collect: [
    { what: "스캔 번들 SSOT", src: "live_providers + ScannerProviderBundle 18칸", who: "scan_orchestration.py:1221–1240", window: "디렉터리 전 파일이 스캔에 들어가지 않음. hard=UNIVERSE_FILTER·DATA_QUALITY·SCOUT_SCORE·RANK_QUOTA·STOCK_STATUS." },
    { what: "유니버스 hard", src: "pykrx get_market_cap_by_ticker", who: "krx_universe.py:161 · universe_filter.py:33", window: "시총 1000억 · 대금 50억 (측정용 300억/10억)." },
    { what: "국장 일봉 유니버스+히스토리", src: "pykrx / data.krx.co.kr (KRX-first). 차단 시 KIS FHKST03010100 sweep 180일", who: "KrxBarProvider live_providers.py:98", window: "universe=25 · min_history=21 · calendar=60일 · funnel 420일 · 차트 deep 1100일. 15:30 전 당일 제외." },
    { what: "국장 일봉 분석 심도", src: "KIS FHKST03010100 100행/콜 × 10페이지", who: "produce_kr_company_analysis.py:123–127", window: "목표 750거래일 · 달력 1500일. 스캔 루프와 별층." },
    { what: "국장 분석 분봉 보관", src: "KIS FHKST03010230 120행/콜 · 5페이지/일", who: "produce_kr:168–170", window: "1m=5세션 · 5m=10세션 · 15m=20세션. 진행 버킷 drop." },
    { what: "스캔 당일 1분", src: "KIS FHKST03010200 30행×14페이지 UN", who: "KisIntradayBarsProvider live_providers.py:151", window: "09:00~now. INTRADAY_HOT. 토큰 전면 실패는 파일 쓰기 전 fail-loud." },
    { what: "실시간 거래량·등락 시드", src: "KIS FHPST01710000 / FHPST01700000", who: "kis_ranking.py · scan_orchestration.py:1196", window: "각 1콜 30행. universe 대체 금지." },
    { what: "실시간 1분 표시", src: "KIS WS → LiveChartBook", who: "live_chart_bars.py:95", window: "max 2400 · stale 15s. 결정 시리즈 아님." },
    { what: "호가 10호가", src: "KIS FHKST01010200", who: "KisOrderBookProvider :46", window: "스냅샷 1콜. INTRADAY_HOT enrich." },
    { what: "틱 시세(워처 경로)", src: "KIS inquire-price + 호가", who: "feed/kis_feed.py · observe_loop.py:181", window: "watcher는 providers import 0. 루프가 피드로 공급." },
    { what: "현재가 폴(데스크)", src: "KIS quote 워커 파일", who: "quote_poll.py · /api/quotes", window: "분석 화면 종목만 고빈도. 데스크는 파일." },
    { what: "거래정지·관리", src: "KIS FHKST01010100", who: "KisStockStatusProvider live_providers.py:648", window: "전 라이브 profile hard. None=통과(fail-open)." },
    { what: "종목 수급", src: "KIS FHKST01010900 inquire-investor", who: "kis_supply_short_providers.py:245", window: "응답 30행. 날짜 파라미터 없음. 캐시 lookback 14일." },
    { what: "거래원·외인멤버·신용", src: "KIS FHKST01010600 · FHKST644400C0 · FHPST04760000", who: "kis_broker / frgnmem / credit", window: "top-5 · 30샘플 · 30행. INTRADAY 또는 daily enrich." },
    { what: "공매 잔고", src: "pykrx get_shorting_balance_by_date", who: "KrxShortInterestProvider live_providers.py:90", window: "스캔 25캘린더일(T+6). 분석 대차 창은 120거래일. 공매거래 TR은 스캔 미배선." },
    { what: "IBD RS / 팩터", src: "KRX 수정주가 + KOSPI 1001", who: "krx_rs_provider · krx_factor_provider", window: "RS top 500 · history 400일≈252. 팩터 lookback 620일. PREMARKET_DAILY만." },
    { what: "시장 폭·보드 맥락", src: "KRX 전종목 OHLCV + KIS FHPTJ04040000", who: "krx_breadth · krx_board_context", window: "폭=완료세션 1일(후보 vote 비부착). 수급 60일 ≤300행." },
    { what: "섹터 분류·RS", src: "KIS kospi_code.mst.zip + FHPUP02140000 · pykrx 업종", who: "kis_sector_master · krx_sector", window: "일 캐시. 스윕 10콜/일. 부분실패=전체 omit." },
    { what: "부정공시", src: "DART opendart list.json", who: "dart_client.py:256 · live_providers.py:717", window: "90일 · page 100. 스캔 enrich. block_risk는 하류 차단 가능." },
    { what: "재무·Piotroski", src: "KIS 5TR + DART fnlttSinglAcntAll", who: "kis_fundamentals · dart_piotroski", window: "DART 사업연도 3년. 스캔 daily enrich." },
    { what: "분석 전용 DART", src: "company/fnltt/document/elestock/majorstock", who: "dart_* · produce_kr", window: "사업보고서 1건 · 거버넌스 insider 30/major 20. 스캔 hard와 별층." },
    { what: "컨센서스·리서치", src: "KIS FHKST663300C0 + FnSpace Consensus1Api", who: "kis_research_axes · fnspace_consensus", window: "1년/100행. 스캔 신호 경로 미배선. 분석 탭만." },
    { what: "뉴스", src: "Naver openapi news.json", who: "naver_news.py:82", window: "display=100 sort=date. 키 없으면 omit." },
    { what: "국장 실시간 지수", src: "KIS FHMIF10000000 · FHPUP02140000", who: "kis_index_realtime · surface_export.py:2933", window: "60s TTL. 스캔 번들 아님. 브리핑 KPI." },
    { what: "미장 실시간", src: "KIS HHDFS00000300", who: "kis_us_realtime · surface_export.py:3047", window: "지수 60s · 섹터 300s. 실행 권한 NONE." },
    { what: "야간", src: "Binance fapi · Hyperliquid · Yahoo GDR · KIS 야간선물", who: "night_market.py · surface_export.py:3187", window: "정규장 종가 분모=로컬 캐시. 표시만." },
    { what: "벤치마크 레이스", src: "Yahoo 일봉 + 로컬 지수 캐시", who: "benchmark_race.py · surface_export.py:3371", window: "365일. 표시만." },
    { what: "매크로 ECOS 9축", src: "ecos.bok.or.kr StatisticSearch", who: "ecos_macro.py:130–175", window: "일별 30점 · 월별 24 · 스파크 12. 기준금리/국고/원달러/M2/CPI/근원/BSI/선행." },
    { what: "수출입", src: "관세청 data.go.kr 4서비스", who: "customs_trade.py · surface_export.py:3735", window: "최근 3개월 + 전년동기." },
    { what: "실적 캘린더", src: "DART list 2년 패턴", who: "kr_earnings_calendar.py:126", window: "lookback 730일 · 최대 60종목. 루프는 파일만 읽음. 불타기 보류 채널." },
    { what: "미장 분석 봉", src: "KIS overseas dailyprice + minute", who: "produce_us_company_analysis.py:130–141", window: "일봉 1000 · 분봉 1920/16페이지 · 품질 min 21." },
  ],
};

window.ATLAS.CRYPTO_DESK = {
  system: "crypto",
  shell: {
    pages: "CryptoTrader :9103. UI=scripts/ops/desk_ui.html. 구 FastAPI dashboard/app.py :9102는 2026-08-17 삭제. 데스크톱 webview가 DESK_URL만 연다.",
    chrome: "부트 스플래시 → 허브 5버튼(1–5) → 레일. 127.0.0.1 고정. POST는 X-Crypto-Desk:1 필수.",
    nav: "브리핑 · 관찰 · 자동매매(운영/보유전략/성과) · 백테스트 · 자가발전. desk_ui.html:411–428",
    data: "crypto_reader.py가 sqlite ro 직독(인프로세스). 데스크는 fapi를 주문하지 않음.",
    order: "실발주 0. POST /api/ctl → ./ctl 위임. POST /api/kill → app CLI kill-manual/clear.",
    launcher: "desktop/windows/crypto_trader.py webview · CryptoTraderShell.swift. 자동매매 토글=_AUTOTRADE_FLAG가 봇 수명 SSOT(crypto_desk.py:64–70).",
    unused_by_desk: "텔레그램 ops/telegram.md는 별 채널. Pine 스크립트는 표시 참고.",
    desk_io: "읽기=원장 sqlite. 쓰기는 ctl/kill/번들초안/리플레이 변주. 네트워크 시세는 봇이 모아 원장에 남긴 것만 그림.",
  },
  chart: {
    lib: "관찰: canvas + lightweight-charts 시임(paintWatchChart/paintSeriesChart). TradingView 위젯 상시(desk_ui.html:2088). 성과=LWC 시계열.",
    tfs: [
      { tf: "1m", how: "관찰 UI TF. /api/observe?tf=1m", bars: "봇 fetch 바닥 3닫힌봉+CLOSED_BAR_FETCH_MARGIN 5 = 최소 8. 무기가 올리면 자동 상승." },
      { tf: "3m", how: "관찰 UI + 관리 고정 소비", bars: "MANAGE_CANDLE_WINDOW_BARS=wilder(14)=140 + margin 5 → fetch ≥145. manage_execution은 뒤 140만 씀." },
      { tf: "5m", how: "관찰 UI. 무기 요구가 있으면 fetch_limits에 포함", bars: "무기 CandleRequirement.minimum_bars + margin 5." },
      { tf: "15m", how: "관찰 기본 curTf. 캐스케이드 ATR 핀", bars: "CASCADE_ATR15_WINDOW_BARS=wilder(14)=140 + 5. 스냅샷은 뒤 140만 보관." },
      { tf: "1h", how: "구조 레벨 앵커. O5 VOL_SHOCK 필수", bars: "O5_H1_MIN_HISTORY_BARS=495 + margin 5 = 500. Binance klines limit≤500 weight 2." },
      { tf: "4h", how: "관찰 UI TF. 무기 요구 시 fetch", bars: "무기 선언 + margin. 주식과 달리 크립토 24h라 활성." },
    ],
    incomplete: "캡처는 닫힌 봉만 스냅샷에 넣음. CLOSED_BAR_FETCH_MARGIN=5는 형성 중 마지막 봉 여유. 관찰 RSI14는 진행봉 포함이라고 화면에 적음(desk_ui.html:2100) — 봇 판정 창과 표시 창이 다름.",
    overlays: "구조 레벨(1h+) · 단기 레벨(참고) · 시나리오 자리 · 마커. 구조만 봇이 묾.",
    identity: "차트 캔들은 /api/observe가 원장 스냅샷을 투영. bar_set_id 핀은 주식과 다른 모델.",
    live: "관찰 폴 12초. 실패하면 STALE 배지(마지막 성공 스냅샷을 현재인 척 안 함).",
  },
  pages: [
    {
      id: "hub", name: "홈",
      sections: ["상태", "CryptoTrader 마크", "5버튼 메뉴"],
      data: "/api/status",
      collect: "프로세스 프로브 · kill · 포지션 요약",
      writes: "없음",
    },
    {
      id: "brief", name: "브리핑",
      sections: ["스트립", "데스크 브리핑 서사", "수치 카드", "캘린더", "봇 기록"],
      data: "/api/briefing · daily_review · ollama_desk_brief 인용",
      collect: "공개 시세·봇 원장. LLM은 관측 해석만(매매 미사용).",
      writes: "로컬 AI 갱신 트리거(이미 돌면 중복 시작 안 함).",
    },
    {
      id: "watch", name: "관찰",
      sections: ["심볼 6탭 BTC/ETH/SOL/XRP/BNB/DOGE", "방향+AI", "축 타일", "봇 시야 차트", "TV", "구조/단기 레벨", "RSI14", "파생", "TF 수급", "근거"],
      data: "/api/observe?symbol=&tf= · /api/observe/ai · direction_panel 14축 · direction_feed.sqlite3",
      collect: "공개 klines/시세/펀딩/OI + 봇 observation_snapshots(레벨·수급·근거). 축 실패는 failures[]로 노출. 상세는 이 화면 예시·표.",
      writes: "없음. 방향 축만 백그라운드 원장 append.",
    },
    {
      id: "trade", name: "자동매매",
      sections: ["ON/OFF · 재시작 · KILL · 매매 ON", "운영(포지션·큐·게이트)", "보유 전략 19", "성과(전체/30/7일 차트)"],
      data: "/api/trade · /api/overview · /api/status",
      collect: "runtime.sqlite3 · 시나리오 스토어 · 캘리브레이션",
      writes: "POST /api/ctl start|stop|restart · /api/kill manual|clear. 주문 payload 발명 없음.",
    },
    {
      id: "btest", name: "백테스트",
      sections: ["자연어 초안", "Replay Lab 목록", "다이얼 변주", "A vs B 비교"],
      data: "/api/replay/entries · compare · dials",
      collect: "data/replay/bundles · runs. 본선 소켓 아님.",
      writes: "POST /api/bundle_draft · /api/replay/variation (LLM 미경유, 조립과 같은 검증).",
    },
    {
      id: "grow", name: "자가발전",
      sections: ["문제점 진단", "다이얼 제안", "전략 성적"],
      data: "/api/llm/reviews · 원장 인용",
      collect: "규칙 기반. 봇 매매 무영향. 최종 판단=대표님.",
      writes: "없음(제안만).",
    },
  ],
  collect: [
    { g: "공개 REST", what: "Binance USD-M allowlist", src: "fapi.binance.com GET only", who: "infra/market_data.py:13–41", window: "depth/klines/time/premiumIndex/fundingRate/fundingInfo/openInterest/bookTicker/exchangeInfo/aggTrades + futures/data 비율 4종. /order·서명 헤더 거부." },
    { g: "봉", what: "심볼 klines 멀티TF", src: "GET /fapi/v1/klines", who: "capture.py:224 · scan.py:472 _derive_fetch_limits", window: "무기 max(minimum_bars)+margin 5. 바닥: M1=3 · M3=140 · M15=140 · H1=495. 닫힌 봉만 스냅샷." },
    { g: "호가", what: "depth 100", src: "GET /fapi/v1/depth", who: "orderbook_imbalance.py:13 OBI_DEPTH_LIMIT=100", window: "스냅샷 1콜. 실패=ABSENT." },
    { g: "파생", what: "mark/funding/OI/LSR", src: "premiumIndex · fundingRate · openInterest · globalLongShort · topLongShort · takerRatio", who: "binance_rest.py", window: "공개 GET. 스냅샷 Optional 필드." },
    { g: "체결테이프", what: "aggTrades", src: "GET /fapi/v1/aggTrades", who: "app/passive_tape.py", window: "maker 테이프. IP weight 20." },
    { g: "옵션/감마", what: "Deribit 공개", src: "deribit_options.py", who: "macro_collector 감마 캐시", window: "판단 경로 앞이 아니라 두 번째 publish. 킬 아님." },
    { g: "거시", what: "지수·캘린더·뉴스", src: "macro_sources · macro_calendar", who: "macro_collector.py:309 MarketContext", window: "사이즈 배수·무기 요구. kill/entry deny 아님." },
    { g: "시계", what: "거래소 시각", src: "GET /fapi/v1/time", who: "exchange_clock.py", window: "워치 monotonic 페어. host clock 폴백은 경고." },
    { g: "데스크", what: "원장 직독", src: "runtime/learning/calibration sqlite", who: "dashboard/crypto_reader.py", window: "데스크 네트워크 시세 0. 봇이 쓴 행만." },
  ],
};

window.ATLAS.WINDOWS = {
  crypto: [
    { stage: "app", name: "루프 cadence", tf: "scan 30s · watch/entry/exit/manage 5s · kill 10s · macro 300s", n: "types.py 기본값. entry/exit/manage는 reducer 직렬", file: "app/types.py:10–92" },
    { stage: "observe", name: "klines fetch 바닥", tf: "M1/M3/M15/H1 필수", n: "M1≥3 · M3≥140 · M15≥140 · H1≥495, 전부 +margin 5. 무기가 더 크면 그 값", file: "scan.py:472–526 · capture.py:106" },
    { stage: "observe", name: "닫힌 봉만", tf: "fetch된 전 TF", n: "형성 중 봉은 스냅샷 미포함. margin 5는 가져오기 여유", file: "capture.py:188–224" },
    { stage: "observe", name: "호가 OBI", tf: "depth", n: "100레벨", file: "orderbook_imbalance.py:13" },
    { stage: "observe", name: "Timeframe enum", tf: "1m 3m 5m 15m 30m 1h 4h 1d 1w 1M", n: "모델에 정의. 실제 fetch는 무기+바닥 집합", file: "observe/models.py:37–47" },
    { stage: "levels", name: "구조 북", tf: "구조 suffix + H1 naked POC", n: "수수료보다 얇은 그리드 제외", file: "levels/book.py:176–330" },
    { stage: "strategy", name: "무기 요구 창", tf: "무기별", n: "CandleRequirement.minimum_bars가 fetch_limits 상한", file: "strategy/requirements.py · scan.py:487" },
    { stage: "entry", name: "워치", tf: "시나리오 자체 TF", n: "coherent_watermark ≤ now. 미래 봉 drop", file: "app/ticks.py:549–560" },
    { stage: "manage", name: "관리 봉", tf: "M3 고정", n: "140봉 접미사. 무기 선택과 무관(리플레이도 유지)", file: "manage/evidence.py:86 · manage_execution.py:4194" },
    { stage: "execute", name: "shadow fill", tf: "공개 호가", n: "네트워크 주문 0. /fapi/v1/order 호출 0", file: "execute/shadow.py:195" },
  ],
  stocks: [
    { stage: "observe", name: "스캔 일봉 funnel", tf: "1d 완료봉", n: "history 420달력일(주석≈283). min 21. universe 25. 15:30 전 당일 제외", file: "krx_bar_provider.py:99–102,:394" },
    { stage: "observe", name: "스캔 차트 deep", tf: "1d", n: "lookback 1100달력일(주석≈750거래일). ranking 통과 후보만 ChartSeries", file: "scan_orchestrator.py:153,:809–820" },
    { stage: "observe", name: "스캔 당일 1분", tf: "1m 정규장", n: "30행×14페이지 · 09:00~now. scout 통과만", file: "kis_intraday_provider.py:39" },
    { stage: "observe", name: "지표 baseline", tf: "1d", n: "달력 80일 · 당일 무조건 drop · ATR14/RVOL", file: "kis_indicator_feed.py:69,:412" },
    { stage: "levels", name: "LevelMap 합치기", tf: "W/D/1m 태그", n: "주봉 weight 3 · 일구조/VP 2 · 이평/추세/패턴 1.5 · 피보·intraday 1. merge_atr=0.5", file: "level_map.py:43–68,:186–233" },
    { stage: "levels", name: "추세선", tf: "1d", n: "lookback 120 · min 20", file: "levels/trendline.py:60–63" },
    { stage: "levels", name: "매물대 VAP", tf: "1d", n: "lookback 120 · min 60", file: "overhead_supply.py:44–45" },
    { stage: "levels", name: "주봉 레벨", tf: "1w 리샘플", n: "min_weeks 20 · swing_n 3", file: "weekly_levels.py:41–42" },
    { stage: "levels", name: "이평 레벨", tf: "1d", n: "기간 5·20·60·120·224 · ATR14 근접 2.0x", file: "ma_levels.py:36–45" },
    { stage: "strategy", name: "VCP / 추세템플릿 / 눌림", tf: "1d", n: "min 253 · high_lookback 252", file: "vcp.py:56 · trend_template.py:58 · pullback.py:36" },
    { stage: "strategy", name: "삼각·컵핸들", tf: "1d", n: "min 151 · base 130–150", file: "ascending_triangle.py:54 · cup_handle.py:40" },
    { stage: "strategy", name: "플래그·쌍바닥·채널", tf: "1d", n: "min 60 (H&S/triple 80, rounding 124, island 30)", file: "specialists/*" },
    { stage: "strategy", name: "CRR / Connors / squeeze", tf: "1d", n: "MA200+20 · PR 100 · squeeze BB70/TTM30/width63", file: "crr.py:103 · connors_rsi.py:76 · squeeze.py:46" },
    { stage: "strategy", name: "ORB 장중", tf: "당일 1m", n: "orb_vol 14 · session 390분 · swing min_leg 5", file: "intraday_signals.py:72–87" },
    { stage: "strategy", name: "RSI/ATR 표시", tf: "pin된 1d 전장", n: "RSI14 · ATR14 · 52주=252 · BB20,2 · 베타 60 · lookback=len(bars)", file: "build_company_analysis.py:158" },
    { stage: "scenario", name: "좌표", tf: "LevelMap W+D+1m", n: "소비처 재계산 금지", file: "level_map.py:436 · trade_plan.py:261" },
    { stage: "entry", name: "워처 존", tf: "가격%", n: "봉 창 없음. chase 3% / wait 0.5% · ATR 참조는 스캔 ATR14", file: "entry/watch/watcher.py:192–240" },
    { stage: "entry", name: "리테스트 확정", tf: "확정 분봉", n: "hold_n=2 (RETEST_HOLD_BARS). TRIGGERED 전 발주 금지", file: "entry/retest.py:35,:155" },
    { stage: "risk", name: "사이징", tf: "해당 없음", n: "1R = |entry−stop|×qty. live=shadow 동일 size_long", file: "shared/quant/risk_sizer.py:237" },
    { stage: "manage", name: "손절", tf: "틱/분봉", n: "raise_only. 후퇴 금지", file: "manage/stop_manager.py:21" },
    { stage: "learn", name: "코호트", tf: "청산일", n: "저널 물리 경로 있음. ranker 환류 0", file: "trade_journal_sink.py:26–28" },
  ],
};

(function tagStockCollect() {
  const desk = window.ATLAS.DESK;
  if (!desk || !desk.collect) return;
  const rules = [
    ["스캔", ["스캔 번들", "유니버스 hard", "국장 일봉 유니버스", "스캔 당일", "실시간 거래량", "호가 10", "거래정지", "종목 수급", "거래원", "공매 잔고", "IBD", "시장 폭", "섹터 분류", "부정공시", "재무·Piotroski", "뉴스"]],
    ["분석", ["국장 일봉 분석", "국장 분석 분봉", "분석 전용", "컨센서스", "미장 분석 봉"]],
    ["표면", ["실시간 1분 표시", "현재가 폴", "국장 실시간 지수", "미장 실시간", "야간", "벤치마크", "매크로", "수출입", "실적 캘린더"]],
    ["틱", ["틱 시세"]],
  ];
  for (const row of desk.collect) {
    if (row.g) continue;
    const hit = rules.find(([, keys]) => keys.some((k) => row.what.indexOf(k) === 0 || row.what.indexOf(k) >= 0));
    row.g = hit ? hit[0] : "기타";
  }
})();

(function scoreProgress() {
  const p = window.ATLAS.progress;
  for (const id of Object.keys(p)) {
    for (const side of ["crypto", "stocks"]) {
      const block = p[id][side];
      if (!block || !block.items) continue;
      block.x = block.items.filter((i) => i.v === "C").length;
      block.tilde = block.items.filter((i) => i.v === "P").length;
      block.open = block.items.filter((i) => i.v === "M").length;
    }
  }
})();
