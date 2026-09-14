window.ATLAS.PAPERS = [
  {
    id: "search",
    title: "종목검색과 종목분석",
    system: "stocks",
    one: "검색은 전 상장 마스터에서 이름·코드를 고른다. 분석은 별 워커가 KIS·DART를 모아 CompanyAnalysis 한 장을 남긴다. 데스크는 둘 다 파일을 읽을 뿐 시세를 직접 치지 않는다.",
    chapters: [
      {
        id: "why",
        kind: "prose",
        title: "왜 검색과 스캔을 갈랐는가",
        body: [
          "종목검색 화면의 첫 문장은 이것이다. 스캔 후보가 아니어도 아무 종목이나 분석할 수 있다. 코드는 dashboard/templates/desk.html renderSearch가 그렇게 적는다.",
          "스캔은 당일 유니버스를 줄여 매매 후보를 만든다. 시총·대금 하드게이트와 scout를 통과한 종목만 표에 오른다. 검색은 그 펀넬을 우회한다. 삼성전자가 오늘 스캔에 없어도 검색해서 재무·공시·750일봉을 볼 수 있어야 한다. 그래서 소스가 둘이다.",
          "검색 소스 = data/state/kis_sector_master.json(KR) + data/state/us_universe_master.json(US). 대시보드는 이 두 파일을 읽는다. KIS/NASDAQ를 검색 시점에 부르지 않는다. universe_reader.py 모듈 주석이 경계를 못 박는다. keyless 프로세스.",
          "KR 마스터 생산자는 스캔/앱 기동의 kis_sector_master(무인증 zip + 업종명 TR). US 마스터 생산자는 분석 워커의 refresh_us_universe_master. 파일이 없으면 그 축만 빈 결과와 사유를 낸다. 다른 축은 살아 있다.",
          "검색 결과의 analysis_market 필드가 이후 분석 job의 시장 축이다. 화면이 티커 모양으로 KR/US를 추측하지 않는다. 행이 실어 준 값을 그대로 POST /api/stock/analyze에 넣는다.",
        ],
      },
      {
        id: "rank",
        kind: "prose",
        title: "검색이 고르는 순서",
        body: [
          "UniverseReader.search(query, limit=30). 상한은 _MAX_LIMIT=50. 빈 질의는 결과 0과 universe_count만 돌려준다.",
          "랭킹은 네 통이다. 정확 코드 일치, 코드 접두, 이름 시작, 이름 포함. 이름은 name·name_ko·name_en을 소문자로 본다. 같은 통 안에서는 인덱스 순이고, KR 인덱스를 US보다 먼저 순회하므로 동률이면 국장이 앞선다.",
          "이 순위는 매매 점수가 아니다. 사람이 종목을 찾기 위한 문자열 순위다. 적합도·플레이북·레벨은 검색이 만들지 않는다. 클릭 뒤에 분석 워커가 만든다.",
          "입력은 160ms 디바운스 뒤에 doUniverseSearch가 같은 라우트를 부른다. 커맨드 팔레트 Ctrl+K도 universeSearch를 공유한다. 검색 API를 두 벌로 두지 않는다.",
          "결과 한 행은 code, name, name_en, market, analysis_market이다. rememberUniverseRow가 코드→이름·시장을 기억한다. 이후 분석 요청이 시장을 추측하지 않게 하려는 장치다.",
        ],
      },
      {
        id: "click",
        kind: "prose",
        title: "행을 누른 뒤 화면이 하는 일 — 아직 네트워크 분석이 아니다",
        body: [
          "openAnalysis(code)는 분석 화면으로 바꾼다. lastList에 이전 목록을 기억해 Esc로 돌아온다. 헤더에 이름·코드·시장을 찍고, 관심 하트·포폴 편입·재분석·시나리오 평가 버튼을 놓는다.",
          "왼쪽은 차트, 오른쪽은 레벨 요약·시나리오·수동 대응·증권사 리포트다. 분석 JSON이 이미 스냅샷에 있으면 8탭 리포트를 즉시 그린다. 없으면 ‘지금 분석’ 버튼만 보인다. 이 시점에는 KIS/DART를 치지 않는다.",
          "차트는 먼저 저장된 ChartSeries latest를 읽는다. bar_set_id가 있는 판단 시리즈와, 표시용 latest가 갈릴 수 있다. 화면은 판단 revision을 보존한 채 latest를 그리고, 더 새 것이면 그 사실을 적는다.",
          "시세 헤더는 /api/quotes다. 이 화면을 보는 동안만 POST /api/quote_watch로 그 종목을 고빈도 폴 대상에 넣는다. 화면을 닫으면 TTL이 끝나 폴이 줄어든다. 쿼트 워커가 KIS를 치고, 데스크는 그 파일을 읽는다.",
        ],
      },
      {
        id: "job",
        kind: "prose",
        title: "클릭 이후 — 요청 마커와 워커",
        body: [
          "열기 = openAnalysis(code). 차트·시세·기존 분석 스냅샷을 그린다. 분석 버튼 = requestAnalysis → POST /api/stock/analyze. 이 라우트는 analysis_jobs/에 PENDING 파일 하나만 쓴다. KIS/DART/시세를 부르지 않는다. app.py:2118–2142.",
          "심볼 정규화는 submit_analyze_symbol 한곳이다. KR은 공백 제거 후 숫자 6자리. US는 대문자 1–6자에 . 또는 - 허용(AAPL, BRK.A). 시장이 다르면 다른 job이다. aapl과 AAPL이 둘로 쪼개지지 않게 정규화를 공유한다.",
          "워커 scripts/ops/stock_analysis_worker.py는 단일 writer 락을 쥐고, pending job이 있을 때만 자식으로 scripts/analyze_stock.py --next-pending을 띄운다. 빈 디렉터리를 1.5초마다 새 인터프리터로 켜지 않는다. trade.env가 없으면 분석 드레인만 건너뛴다. 편입·워치 마커는 계속 소비한다. 자격 없다고 워커 전체를 끄면 버튼이 먹통이 되기 때문이다.",
          "analyze_stock.py는 주문 클라이언트·잔고 API·runner를 import하지 않는다. KR은 DART + account-less KIS_QUOTE. US는 해외시세 TR + NASDAQ 캐시. 끝나면 CompanyAnalysis와 ChartSeries를 디스크에 쓰고 surface_snapshot을 네트워크 enrichment 없이 다시 만든다. 데스크는 company_analysis 섹션을 폴링한다. job 상태 화면이 아니라 산출물을 본다.",
          "pollAnalysis는 스냅샷의 company_analysis에서 그 심볼을 찾는다. 도착하면 탭을 다시 그린다. 실패 job은 산출물이 없으므로 화면이 빈 분석을 위장하지 않는다.",
          "candidate_pin은 KR 스캔에서 연 분석에만 붙는다. 스캔 당시 가격·시총·수급·봉 revision을 PIT로 고정한다. 검색에서 연 분석은 pin이 없다. 지금 시점으로 모은다. US job에 KR pin을 실으면 계약이 거절한다.",
        ],
      },
      {
        id: "sections",
        kind: "prose",
        title: "분석이 모으는 섹션 — 왜, 어디서, 어디에 쓰이는가",
        body: [
          "한 분석은 섹션 묶음이다. produce_company_analysis가 섹션마다 try/except한다. 한 소스가 죽어도 다른 섹션은 남는다. 런타임 예외는 BROKEN 영수증이고 가짜 payload를 만들지 않는다. SectionNoData는 EMPTY, 미주입 로더는 UNSUPPORTED.",
          "identity. DART company.json 개황(이름·CEO·설립·corp_code) + KIS 섹터 택소노미(업종) + KIS 시총. 섹터 asof가 분석 PIT보다 옛것이면 STALE. 시총 순위는 이미 디스크에 있는 밸류 마스터로 중분류 안 순위를 매긴다. 추가 조회 0콜. 없으면 순위만 비고 나머지는 산출한다.",
          "fundamentals. DART fnlttSinglAcntAll. 연간 3개년(보고서 11011) + 분기 최대 8기(11014·11012·11013, 최근 3사업연도). 8기인 이유: QoQ 가속을 보려면 2년치 분기가 필요하고, 현금흐름 3개월 차분은 같은 해 형제 분기가 있어야 한다. 손익은 당분기 3개월, 현금흐름 원본은 연초 누적이다. 화면이 basis를 라벨로 붙이는 이유다. 캐시는 (법인·연도·보고서코드·연결) 키로 영구다.",
          "price_bars / chart. KR 분석 일봉 목표 750거래일. 달력 1500일, KIS FHKST03010100 100행/콜 × 최대 10페이지. 스캔 루프는 이 깊이를 쓰지 않는다. 스캔 funnel은 420달력일, 차트 deep는 1100달력일이다. 주·월봉 저장 시리즈는 없다. 화면이 일봉을 리샘플한다. 분봉은 1분 원천을 로컬 합성한다. 보관 세션: 1m=5, 5m=10, 15m=20. 한 분석의 콜 예산은 갱신 2세션 + 백필 3세션 × 5페이지 = 최대 25. 이미 있는 세션은 다시 받지 않아 반복 분석일수록 심도가 쌓인다.",
          "미완료봉. 분석 분봉 ChartSeries는 진행 버킷을 버린다. 분석 일봉은 당일 부분봉이 들어갈 수 있다. 스캔 일봉은 15:30 전 당일을 뺀다. 라이브 1분은 진행봉을 포함하고 결정 시리즈와 분리한다.",
          "consensus. KIS 투자의견 1년(365일). 목표가 최신창 180일. 100행 캡에 닿으면 화면이 상한을 말한다. 낡은 목표가 평균을 컨센서스로 위장하지 않는다. KIS가 비면 FnSpace 집계. 미장은 Finnhub 의견 카운트만. 증권사별 목표가는 무료 티어에 없다.",
          "disclosure. DART list.json 표시창 90일 + 감사/부도 상태용 장기 목록 450일. structured risk는 감사의견·부도·회생·영업정지. 뉴스 창과 별개다.",
          "news. 네이버 검색 API display=100 sort=date. 키가 없으면 섹션 omit.",
          "supply / short / flow / credit. KIS 투자자 순매수(백만원→원), KRX 공매 잔고(스캔 창 25일, 분석 대차 창은 더 김), 신용잔고. 스캔에서 이 축은 enrich이지 하드게이트가 아니다. 공매 거래량 TR은 스캔 잔고 경로에 의도적으로 안 묶여 있다.",
          "governance. 내부자·5%·자사주·CB/BW. 창 1095일. 미상환 CB 만기가 3–5년이라 1년만 보면 희석을 놓친다. 내부자·5% API는 기간 파라미터가 없어 최신 N건이다.",
          "technicals. 저장 분석이 들고 있는 일봉 전장으로 RSI14, ATR14, SMA 5·20·60·120·240, 볼린저(20,2), 52주=252, 베타 창 60일. lookback = len(bars). 봉 자체는 분석 JSON에 넣지 않고 bar_revision만 pin한다.",
        ],
      },
      {
        id: "tabs",
        kind: "prose",
        title: "화면 8탭이 읽는 것",
        body: [
          "ANL_TABS = 요약, 컨센서스, 사업, 재무, 심층, 공시·뉴스, 가격·수급, 근거·품질. 국장에서 심층 탭은 숨긴다. 미장 전용이다.",
          "요약은 identity + valuation + 일부 technicals + F-Score + 컨센서스 한 줄. 시세 헤더는 quote_poll이 덮는다. 분석 시점 가격과 헤더 가격이 다를 수 있다. 화면이 출처를 적는다.",
          "재무 탭은 연간 표와 분기 표를 나눈다. 손익 basis와 현금 basis를 같은 칸에 두지 않는다. Piotroski 9항은 스캐너와 같은 산식이다.",
          "근거·품질 탭은 section_health와 missing_capabilities다. EMPTY는 미배선이 아니다. 정상 0건이다. 미장에서 KR 전용 축(수급·신용) UNSUPPORTED는 칸을 만들지 않는다.",
          "차트 오버레이 레벨 우선순위는 라이브 시세 전일종가 > 분석 technicals > 스캔 key_levels. 낡은 스캔 prior_close가 헤더와 어긋나던 사고를 이 순서가 막는다.",
          "시나리오 평가 버튼은 다른 job이다. POST /api/stock/evaluate_scenarios. 워커가 네트워크 없이 matcher를 돌린다. identity는 서버가 저장 분석 정본에서 읽는다. 화면이 옛 revision을 들고 새 분석 위에 평가를 얹지 못하게 불일치는 409다. 분석이나 봉 identity가 없으면 job을 만들지 않고 400이다.",
          "포폴 편입은 또 다른 마커다. 목표가·무효화·논지를 받아 portfolio_admission_jobs에만 쓴다. 원장은 워커가 쓴다. 분석 화면이 주문을 내지 않는다.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "검색 화면 → GET /api/universe/search → UniverseReader.search. 파일: dashboard/universe_reader.py:126–166, dashboard/app.py:1491.",
          "분석 요청 → POST /api/stock/analyze → submit_analyze_symbol. 파일: dashboard/app.py:2118, trade/application/analyze_symbol_jobs.py:432.",
          "워커 드레인 → AnalyzeSymbolJobStore.pending 확인 후 python scripts/analyze_stock.py --next-pending. 파일: scripts/ops/stock_analysis_worker.py:1829–1844.",
          "KR 생산 → produce_kr_company_analysis → produce_company_analysis 섹션 격리. 파일: produce_kr_company_analysis.py:331, produce_company_analysis.py:230–260.",
          "상수: 일봉 750 / 달력 1500 / 페이지 10 (produce_kr:123–127). 컨센서스 365 (132). 공시 표시 90·상태 450 (343, 142). 분기 8기 (192). 분봉 세션 5·10·20 (169–170). 검색 랭킹 4통 (universe_reader.py:127).",
        ],
      },
    ],
  },
  {
    id: "brief",
    title: "브리핑",
    system: "stocks",
    one: "브리핑은 스냅샷에 이미 있는 사실을 옮긴다. 화면이 장을 열고 닫았는지 계산하지 않는다. 지수·레이스·장전/장중/장마감 리포트의 생산자는 runner의 surface_export와 refresh_desk_market_data다.",
    chapters: [
      {
        id: "why",
        kind: "prose",
        title: "브리핑이 답하는 질문",
        body: [
          "오늘 장이 어떤 판인가. 후보가 누구인가. 관심·보유를 어떻게 볼 것인가. 이 세 가지를 한 화면에 둔다. 매수 버튼은 없다.",
          "데이터 한 장 = GET /api/surface. SurfaceReader가 data/observe/surface_snapshot.json을 읽는다. Toss 레인만 서버가 덧씌운다. 브리핑 카드는 그 JSON의 칸을 옮긴다.",
        ],
      },
      {
        id: "layout",
        kind: "prose",
        title: "화면에 실제로 있는 칸",
        body: [
          "renderBrief 조립 순서(desk.html:2053). 세션칩, 시황 판정(HOUSE VIEW / interpretation.market_thesis 또는 PREMARKET facts), 야간 카드(야간 창일 때만), 수익률 레이스, 주말이면 미장 보드가 국장보다 앞, 아니면 국장 상황판이 앞, 브리핑 리포트, 오른쪽 열에 TOP 후보·관심 미니·섹터·매크로·관세청·퍼널·캘린더.",
          "지수 스트립은 별도 GET /api/indices다. index_history_cache를 직독한다. 실시간 지수는 스냅샷의 kr_index_live / us_market이다. 생산은 surface_export가 KIS 지수 TR을 60초 TTL로 부를 때다. 데스크 프로세스는 TR을 치지 않는다.",
          "레이스는 benchmark_race.series. 봇 대 BRK-B/ARKK/지수. Yahoo 일봉 + 로컬 지수 캐시. 창 365일. canvas로 그린다.",
          "국장 상황판은 candidates.market_context의 코스피/코스닥 레짐이다. 완료세션 기준이라고 화면이 적는다. 수급 블록은 확정 일별 행이다.",
          "시황 판정 카드는 interpretation.market_thesis가 있으면 그것을 쓴다. 없으면 PREMARKET facts다. 화면이 문장을 새로 짓지 않는다.",
          "TOP 후보는 candidates.top 또는 items의 상위 6이다. 누르면 openAnalysis다. 관심 미니는 watchlist.rows다. 섹터는 sector_rs. 매크로는 macro_kr.indicators(ECOS 9축). 관세청은 customs 최근 3개월+전년동기. 퍼널은 funnel. 캘린더는 kr_events와 us_market.earnings다.",
          "주말에는 카피가 ‘주말에는 간밤 미국장 요약이 메인’이고 열 순서가 바뀐다. 판정은 sessionChip이 생산자 세션 값을 읽을 때다.",
        ],
      },
      {
        id: "kinds",
        kind: "prose",
        title: "장전 · 장중 · 장마감",
        body: [
          "market_briefs.kinds.{PREMARKET, INTRADAY, POSTMARKET}. 생산자 = trade/infra/surface_export.py::build_market_briefs_section. 화면은 status 배지만 옮긴다.",
          "섹션 키는 코드에 고정돼 있다. overnight, scheduled_events, candidate_plans, watch_plans, breadth, sectors, flows, candidate_changes, scenario_changes, watchlist_changes, official_close, candidate_results, scenario_results, watchlist_results, next_session_carry.",
          "휴장 표식은 생산자 소관이다. 확정 휴장만 true. 모름·캘린더 실패는 false. 화면이 날짜로 휴장을 다시 판정하지 않는다. 2026-08-17 대체공휴일 오발행 이후 발행 게이트가 재발을 막는다. 잘못 나온 파일은 원장으로 남긴다.",
        ],
      },
      {
        id: "produce",
        kind: "prose",
        title: "누가 네트워크를 치는가",
        body: [
          "allow_network_enrichment=True일 때만 surface_export가 국장/미장 실시간, 야간, 벤치마크, ECOS, 관세청을 친다. False면 직전 스냅샷을 승계한다. 러너는 True, 분석 종료 후 refresh는 False.",
          "refresh_desk_market_data는 Finnhub/FRED, DART 실적 캘린더, 레짐·보드 컨텍스트를 채운다. runner가 호출한다.",
          "해석 브리핑(interpretation)은 로컬 LLM이다. 표시 전용. fingerprint 캐시. fail-soft. 주문이 아니다. 장이 둘 다 닫힌 국면에서만 재생성을 보류한다.",
          "야간 시세 분모는 정규장 종가 로컬 캐시다. Binance perp, Hyperliquid, Yahoo GDR, KIS 야간선물. 표시만.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "화면: desk.html renderBrief:2053, BRIEF_SECTION_KO:1705, krBoardCard:1694.",
          "스냅샷: dashboard/app.py:1002 surface_state, SurfaceReader.",
          "생산: trade/infra/surface_export.py (briefs, 지수, 야간, 레이스, ECOS, 관세청). refresh_desk_market_data.py. runner.py idle_policy가 주기를 늘린다. 기능 제거는 0.",
          "지수 캐시 직독: app.py:1672 /api/indices.",
        ],
      },
    ],
  },
  {
    id: "auto",
    title: "자동매매",
    system: "stocks",
    one: "단일 프로세스 runner가 스캔 스레드와 관측/주문 루프를 같이 돌린다. TRADE_MODE=shadow면 주문 클라이언트 자체가 없다. live여도 KisOrderClient 삼중 게이트가 기본 잠금이다. 데스크 ON은 이 프로세스를 런처로 켠다.",
    chapters: [
      {
        id: "why",
        kind: "prose",
        title: "한 프로세스인 이유",
        body: [
          "trade.infra.runner가 유일 데몬이다. 스캔과 매매 틱이 같은 DATA_STATE_DIR을 쓴다. 시나리오 큐 핸드오프에 프로세스 간 조율이 필요 없다. 스캔 실패는 스레드 안에서 흡수되고 틱을 멈추지 않는다.",
          "TRADE_MODE는 shadow 또는 live만 허용한다. 다른 값은 sys.exit(1). shadow → observe_loop.main. live → order_loop.main. shadow에서는 KisOrderClient를 만들지 않는다. ENABLE_TRADING은 shadow에서 무관하다.",
          "live의 제출은 env==prod AND ENABLE_TRADING AND CONFIRM_LIVE_TRADING. 기본은 ENABLE_TRADING=false라 잠겨 있다. 게이트마다 다른 OrderGateError다.",
        ],
      },
      {
        id: "desk",
        kind: "prose",
        title: "데스크 자동매매 화면이 하는 일",
        body: [
          "KR 탭: 봇 가동 배지, 진입 잠금 배지, ON/OFF, KPI(실현손익·보유 수·관찰 시나리오·주문 능력), 포지션 표, 관찰 시나리오 표, 미진입 사유 원장.",
          "ON = POST /api/control/bot → entry_pause 해제 + scripts/restart_bot.py start. OFF = 진입 잠금 + stop. 데스크는 runner 모듈을 spawn하지 않는다. PID 원장과 중복 거부는 런처 소유다.",
          "미진입 사유는 /api/observation_history. 생산자는 observe_loop가 쓰는 일별 원장. 활성화 조건 8종 + 진입 동결 4종만 한글로 옮긴다. 목록에 없는 토큰은 원문 그대로다. 오늘 0행이면 최근일을 날짜와 함께 보여 준다. 오늘인 척하지 않는다.",
          "US 탭은 스캔·관심·목표·shadow 성과다. 실행 권한 NONE을 화면에 박는다. us_trade는 trade.infra.runner를 import하지 않는다.",
        ],
      },
      {
        id: "pipe",
        kind: "prose",
        title: "틱이 층을 부르는 순서",
        body: [
          "스캔(별 스레드). run_scan → 유니버스 필터 → 데이터품질 → scout → 랭킹 → candidate_writer가 build_scenario_match_set → 큐 enqueue. enqueue는 매수가 아니다. C7/C8·쿨다운·중복을 큐가 다시 본다.",
          "shadow 틱(_run_shadow_step / observe_loop). 시세 갱신, 활성화, 워처, 반사실 진입, 포지션 관리, 저널. submit_buy 문자열 0.",
          "live 틱(order_loop). activation.evaluate → watcher.evaluate → RiskEngine.evaluate → size_long → EntryDecider.decide → fire_gate(TRIGGERED만) → KisOrderClient.submit_buy. 관리 틱은 position_manager.manage → execute만. 손절은 raise_only.",
          "워처는 봉 창이 없다. 가격 퍼센트 존이다. chase 3%, wait 0.5%. ATR 참조는 스캔 시점 ATR14. 리테스트 확정만 확정 분봉 hold_n=2.",
          "kill_switch 읽기 실패 = ACTIVE(신규 차단). 청산은 kill로 막지 않는다. 데스크의 /api/control/kill은 desk.html이 부르지 않는다. 토글은 /bot이다.",
          "1단계 스캔 스레드가 후보와 큐를 채운다. 2단계 루프가 큐를 본다. 3단계 activation이 ‘지금 감시할 자격인가’를 본다(RVOL 밴드 등). 4단계 watcher가 존 도달·확인·무효를 본다. 5단계 risk가 신규 리스크를 거부하거나 통과한다. 6단계 sizer가 수량을 정한다. 7단계 decider가 네 입력을 한 결정으로 묶는다. 8단계 fire_gate가 큐 상태가 TRIGGERED인지 본다. 9단계 live만 submit_buy. shadow는 장부에만 남긴다.",
          "관리 틱은 이 사다리와 별이다. 열린 포지션마다 manage 한 번. SL/TP/시간/EOD. 청산 주문도 execute만. 손실 구간에서 물타기 경로는 계약상 없다.",
          "관찰 이력 카드가 필요한 이유: 진입 0인 날 화면이 침묵하면 봇이 죽은 것처럼 보인다. 종목별로 본 횟수, 마지막 판단, 가장 많이 걸린 사유를 남긴다.",
        ],
      },
      {
        id: "scan-facts",
        kind: "prose",
        title: "스캔이 쓰는 창 — 분석과 다른 이유",
        body: [
          "다종목 루프라서 분석 750일을 쓰지 않는다. KrxBarProvider 기본 history_lookback_days=420. min_history=21. universe_window=25. 15:30 전 당일봉 제외.",
          "차트용 deep는 ranking 통과 후보만 lookback 1100일. 얕은 시리즈가 750일 latest를 덮지 못하게 저장층이 봉 수 1/2 규칙을 쓴다.",
          "분봉은 INTRADAY_HOT에서 scout 통과분만. 당일 1분 TR 30행×14페이지. 토큰 전면 실패는 빈 스캔 파일을 쓰기 전에 실패한다.",
          "하드게이트는 UNIVERSE_FILTER, DATA_QUALITY, SCOUT_SCORE, RANK_QUOTA, STOCK_STATUS. 수급·뉴스·RS·팩터는 enrich다. RS/팩터는 PREMARKET_DAILY만.",
          "시총 1000억·대금 50억이 유니버스 컷이다. 측정용 완화 값은 300억/10억.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "기동: runner.py:1275 TRADE_MODE, :1432 _run_shadow / _run_live, :980 observe_loop.main, :986 order_loop.main.",
          "스캔: scan_orchestrator.py:226 run_scan, candidate_writer.py:210 build_scenario_match_set, :1143 enqueue.",
          "진입: order_loop.py:3735 activation, :3774 watcher, :4251 risk.evaluate, :4101 size_long, :4306 decider.decide, :4499 submit_buy.",
          "게이트: kis_order_client.py:109–125. 손절: stop_manager.py:21 raise_only. 관리: position_manager.py:139 ← order_loop.py:1814.",
          "데스크: desk.html renderAuto:4464, POST /api/control/bot app.py:1385, observation_history app.py:1195.",
        ],
      },
    ],
  },
  {
    id: "scan",
    title: "스캔 후보",
    system: "stocks",
    one: "당일 유니버스를 줄여 후보 파일과 시나리오 큐를 남긴다. 관심종목 자동 편입은 하지 않는다.",
    chapters: [
      {
        id: "fact",
        kind: "prose",
        title: "팩트",
        body: [
          "화면은 surface.candidates와 /api/us/scan과 /api/core_screen 배너다. 표 열은 적합도, 스캔 전략, 진입 전략, 지지·저항·매물대다. 하트는 워치 마커다.",
          "시나리오까지 통과하고 장중 진입가가 안 온 채 끝난 종목만 ‘좋은 자리 대기’로 자동 승격된다. 스캔 후보 전체가 관심종목이 되지 않는다.",
          "엔진 레지스트리 58, 플레이북 11, 스크리너 15. 스크리너는 코호트 태그다. 진입 신호가 아니다.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "live_providers.py + scan_orchestration.py:1221 번들 18칸. engine_registry.py:103. strategy_spec.py:181. screeners.py:50–69.",
        ],
      },
    ],
  },
  {
    id: "watchlist",
    title: "관심종목",
    system: "stocks",
    one: "큐레이션 목록이다. 스캔 결과 보관함이 아니다. 분류와 행동은 주문에 주입되지 않는다.",
    chapters: [
      {
        id: "fact",
        kind: "prose",
        title: "팩트",
        body: [
          "행: 기업 가설, 현재 행동, 등록 근거, 출처, 현재가. 어휘는 서버 계약이 내려준다. 변경은 마커 → 워커 원장.",
          "코어·유망주는 익절 후 재진입이어도 유지. 가설 없는 ‘좋은 자리 대기’는 시나리오 무효 또는 stale이면 자동 제거. 심층 core 스크린 등록은 코어·유망주로 스탬프되고 기존 분류를 덮지 않는다.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "desk.html renderWatch:4324. POST /api/watchlist/add|classify|action|remove. app.py:1501–1632.",
        ],
      },
    ],
  },
  {
    id: "portfolio",
    title: "포트폴리오",
    system: "stocks",
    one: "봇이 굴리는 원화 자본의 원장 조회다. 숫자는 저장된 값이다. 재계산 0.",
    chapters: [
      {
        id: "fact",
        kind: "prose",
        title: "팩트",
        body: [
          "네 라우트. /api/portfolio NAV·곡선, /api/shadow_perf 청산 성과, /api/cohort 축별 net-R, /api/core_screen 장기 편입 스크린. 편입 경로가 아니다.",
          "편입은 분석 화면 → POST /api/portfolio/jobs 마커. 원장 writer는 워커 하나다. 목표가 원장을 데스크가 직접 쓰지 않는다.",
          "코호트 → 랭킹 자동 환류는 없다. live 저널의 setup_archetype이 None이라 build_cohort_stats가 ineligible이다. 물리 저널 경로는 있다.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "desk.html renderPortfolio:3918, loadPortfolio:2099. trade_journal_sink.py:26–28, :387.",
        ],
      },
    ],
  },
  {
    id: "account",
    title: "내 계좌",
    system: "stocks",
    one: "토스 보유 조회 레인이다. 주문 권한이 없다. 키는 데스크에 없다.",
    chapters: [
      {
        id: "fact",
        kind: "prose",
        title: "팩트",
        body: [
          "positions.lanes.MANUAL_EXTERNAL. 현금 KRW/USD, 평가·당일, 주/월/년 창, 보유표, 성장곡선, 체결, 계획 복기.",
          "보유 맞추기 = toss_refresh 마커. 격리 폴러만 토스를 부른다. 계획 복기는 체결×당일 계획 exact 조인이다. UNPLANNED와 UNKNOWN은 다른 문구다.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "desk.html renderAccount:4550. app.py:1807 toss_refresh, :949 Toss overlay.",
        ],
      },
    ],
  },
  {
    id: "crypto-loop",
    title: "크립토 파이프라인",
    system: "crypto",
    one: "무기 폴더를 조립해 탐지→도면→승인→shadow 체결→관리→원장이다. 실발주 클라이언트가 없다.",
    chapters: [
      {
        id: "fact",
        kind: "prose",
        title: "팩트",
        body: [
          "composition.assemble_weapons가 weapons/ 19개를 찾아 ACTIVE만 검증한다. 하나라도 깨지면 기동 실패. scan.py가 한 심볼에서 build_symbol_frame → build_level_book → evaluate → materialize_scenario.",
          "watch_leg가 수량 없는 EntryIntent를 만든다. ADD 레그는 watch에서 건너뛰고 관리 레인이다. evaluate_entry_intent가 RiskApproval을 만든다. build_approved_order → shadow fill. /fapi/v1/order 호출 0. allowlist GET만.",
          "klines 바닥: M1≥3, M3≥140, M15≥140, H1≥495, 전부 +margin 5. 닫힌 봉만 스냅샷. 호가 depth 100. 거시는 kill이 아니다.",
        ],
      },
      {
        id: "desk",
        kind: "prose",
        title: "CryptoTrader 데스크",
        body: [
          ":9103 desk_ui.html. 구 :9102 FastAPI는 삭제. 허브 5화면. 자동매매 토글 파일이 봇 수명 SSOT다. 읽기는 crypto_reader sqlite. POST는 ctl/kill 위임. 실발주 0.",
        ],
      },
      {
        id: "code",
        kind: "code",
        title: "코드 경로",
        body: [
          "scan.py:1032–1135. entry_service.py:253–330. urllib_transport.py:206–222. crypto_desk.py:1–70. desk_ui.html:411–428.",
        ],
      },
    ],
  },
];

window.ATLAS.LAYER_STEPS = {
  stocks: {
    app: [
      {
        title: "이 층이 하는 일",
        body: [
          "프로세스를 켜고 스캔 스레드와 관측/주문 루프를 붙인다. 종목을 고르지 않고 주문을 만들지 않는다.",
          "기동 순서는 부트 가드 → 로그 → TRADE_MODE 검사 → 표면 export·레짐 폴백·워치 인테이크·reintake 스레드 → 스캔 스케줄러 → shadow면 observe, live면 order다.",
        ],
      },
      {
        title: "단계",
        body: [
          "TraderEnvGuard가 env를 검사해 실패하면 프로세스가 죽는다.",
          "TRADE_MODE가 shadow/live가 아니면 즉시 종료한다.",
          "스캔 슬롯은 KST 창과 일별 done 마커를 쓴다. 놓친 슬롯은 창 안에 있을 때만 따라잡는다. 3회 실패면 포기하고 알린다.",
          "절전은 주기만 바꾼다. 장 닫힘이면 export 10초가 60초가 된다. 스캔 슬롯과 워치 요청은 절전 대상이 아니다.",
        ],
      },
    ],
    observe: [
      {
        title: "이 층이 하는 일",
        body: [
          "사실을 모은다. 신호를 내지 않는다. 스캔 펀넬의 입구다.",
        ],
      },
      {
        title: "단계",
        body: [
          "KRX 인증 세션을 연다. 실패하면 KIS 일봉 폴백으로 같은 KrxBarProvider 창을 채운다.",
          "유니버스 시총·대금을 읽어 1000억/50억 미만을 자른다.",
          "전종목 일봉 스냅샷과 종목 history(기본 420달력일, 최소 21봉)를 받는다. 15:30 전 당일봉은 넣지 않는다.",
          "DATA_QUALITY가 STALE/CORRUPT를 자른다. scout가 RVOL·점수로 줄인다. RANK_QUOTA가 개수를 자른다. 정지는 STOCK_STATUS다.",
          "살아남은 종목에만 수급·뉴스·공시·분봉(핫 프로파일)을 붙인다. 이 축이 없어도 하드로 죽이지 않는다.",
        ],
      },
    ],
    strategy: [
      {
        title: "이 층이 하는 일",
        body: [
          "엔진이 태그를 내고 매트릭스가 플레이북을 붙이며 템플릿이 좌표 초안을 만든다. 매수 신호가 아니다.",
        ],
      },
      {
        title: "단계",
        body: [
          "ENGINE_REGISTRY 58개가 펀넬 순서로 돈다. ALWAYS 축(유동성·레짐·종가강도)이 먼저다.",
          "specialists가 일봉 패턴을 본다. 창은 패턴마다 다르다. VCP·추세템플릿·눌림은 253봉, 삼각·컵은 151, 플래그는 60, CRR은 MA200.",
          "스크리너 15개는 코호트 태그만 붙인다. 진입하지 않는다.",
          "STRATEGY_REGISTRY 11개 플레이북이 손절 소스와 관리 정책을 준다.",
          "scenario_matcher가 SUPPORTED 또는 REJECTED를 남긴다. 빈칸 상위 후보는 계약 위반이다.",
        ],
      },
    ],
    entry: [
      {
        title: "이 층이 하는 일",
        body: [
          "큐의 도면을 감시해 ‘지금 이 레그를 쏠 때인가’만 답한다. 수량은 없다.",
        ],
      },
      {
        title: "단계",
        body: [
          "enqueue된 계획만 본다. 큐 적재는 매수가 아니다.",
          "activation이 감시 자격을 본다.",
          "watcher가 존을 본다. 봉 창이 아니라 가격 %다.",
          "리테스트가 필요하면 확정 분봉 2개를 본다.",
          "wait_better는 band_advance 경로로만 붙는다. order_loop가 직접 부르지 않는다.",
          "통과해도 risk 없이 execute로 가지 않는다.",
        ],
      },
    ],
    risk: [
      {
        title: "이 층이 하는 일",
        body: [
          "리스크를 늘리는 주문의 유일 문이다. 청산은 막지 않는다.",
        ],
      },
      {
        title: "단계",
        body: [
          "RiskEngine.evaluate가 하드블록을 앞에서부터 본다. 첫 매치가 REJECT다.",
          "kill 파일이 안 읽히면 켜진 것으로 본다.",
          "size_long이 1R로 수량을 정한다. live와 shadow가 같은 함수다.",
        ],
      },
    ],
    execute: [
      {
        title: "이 층이 하는 일",
        body: [
          "승인된 것만 효과로 바꾼다. 전략을 다시 판단하지 않는다.",
        ],
      },
      {
        title: "단계",
        body: [
          "shadow는 PaperBroker 장부다. live는 KisOrderClient다.",
          "생성자에서 prod·ENABLE_TRADING·CONFIRM_LIVE를 각각 검사한다.",
          "submit_buy 호출은 order_loop에만 있다. observe_loop에는 문자열이 없다.",
        ],
      },
    ],
    manage: [
      {
        title: "이 층이 하는 일",
        body: [
          "열린 포지션을 원 도면 기준으로 한 틱에 한 번 본다. 브로커를 직접 부르지 않는다.",
        ],
      },
      {
        title: "단계",
        body: [
          "position_manager.manage가 SL/TP/시간/EOD를 본다.",
          "손절 변경은 전부 raise_only를 지난다. 롱은 올린다. 내리지 않는다.",
          "청산 요청은 execute로만 나간다.",
        ],
      },
    ],
    learn: [
      {
        title: "이 층이 하는 일",
        body: [
          "시도와 비용을 남긴다. 주문을 내지 않는다.",
        ],
      },
      {
        title: "단계",
        body: [
          "체결 후 저널이 jsonl에 붙는다. ClosedTrade로 재구성된다.",
          "코호트가 랭킹 가중치를 자동으로 바꾸지 않는다. live setup_archetype이 비어 있다.",
        ],
      },
    ],
  },
  crypto: {
    app: [
      {
        title: "이 층이 하는 일",
        body: [
          "무기를 조립하고 겹치지 않는 루프를 돌린다.",
        ],
      },
      {
        title: "단계",
        body: [
          "assemble_weapons가 19 폴더를 찾아 Manifest를 검증한다. 깨지면 기동 실패.",
          "scan 30초, watch/entry/exit/manage 5초. entry/exit/manage는 reducer로 직렬이다.",
          "한 심볼 스캔은 frame → book → opinion → scenario 한 경로다.",
        ],
      },
    ],
    observe: [
      {
        title: "이 층이 하는 일",
        body: [
          "공개 GET만으로 심볼 프레임과 거시를 만든다.",
        ],
      },
      {
        title: "단계",
        body: [
          "allowlist 밖의 경로와 POST·서명 헤더는 거절한다.",
          "klines 바닥은 M1 3, M3 140, M15 140, H1 495, 더하기 5. 닫힌 봉만 넣는다.",
          "depth 100. 거시는 사이즈와 무기 요구에만 쓰인다. kill이 아니다.",
        ],
      },
    ],
    entry: [
      {
        title: "이 층이 하는 일",
        body: [
          "도면의 트리거가 맞으면 수량 없는 Intent를 만든다.",
        ],
      },
      {
        title: "단계",
        body: [
          "watch_leg가 후보와 레그를 본다. ADD 레그는 건너뛴다.",
          "Intent에 quantity 필드가 없다. 수량은 RiskApproval에 생긴다.",
        ],
      },
    ],
    execute: [
      {
        title: "이 층이 하는 일",
        body: [
          "승인을 shadow 체결로 바꾼다. 주문 URL이 없다.",
        ],
      },
      {
        title: "단계",
        body: [
          "build_approved_order가 Approval을 소비한다.",
          "simulate_aggressive_fill이 공개 호가로 채운다. src에 /fapi/v1/order 호출이 없다.",
        ],
      },
    ],
  },
};

