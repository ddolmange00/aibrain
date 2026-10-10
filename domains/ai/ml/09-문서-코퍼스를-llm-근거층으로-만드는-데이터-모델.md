---
title: 문서 코퍼스를 LLM 근거층으로 만드는 데이터 모델 (벡터 DB보다 canonical schema·provenance가 먼저)
summary: 표·시점·정정 이력을 가진 문서 코퍼스(공시·계약·규정·보고서)를 LLM 근거로 가공할 때, 청크 임베딩 전에 불변 원본 → 좌표 달린 파싱 조각 → 검증 fact → claim 계층과 식별자·시…
tags: [ai-ml]
status: active
updated: 2026-09-11
related: [README.md]
---

# 문서 코퍼스를 LLM 근거층으로 만드는 데이터 모델 (벡터 DB보다 canonical schema·provenance가 먼저)

> 장: [ai/ml — 머신러닝·딥러닝·컴퓨터비전](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 표·시점·정정 이력을 가진 문서 코퍼스(공시·계약·규정·보고서)를 LLM 근거로 가공할 때, 청크 임베딩 전에 **불변 원본 → 좌표 달린 파싱 조각 → 검증 fact → claim** 계층과 식별자·시간·버전 의미론을 먼저 고정하는 설계.
- **핵심**:
  - **원본 봉인 + 파생물 분리** — 원본은 SHA-256·크기·mtime attestation 후 읽기 전용(`mode=ro`·`immutable=1`·`query_only`)으로만 연다. 검증 fact·계보·검색 인덱스는 별도 오버레이 파일에 두고 staging에서 무결성·스키마·대표 질의 통과 후 **원자적 rename으로 승격**(이전 파일 보존 = 롤백). 기동 시 identity가 어긋나면 `ready=false`. 파싱 산출 revision = `H(문서ID ‖ 원본해시 ‖ parser_version)` — parser를 바꾸면 어떤 조각·fact가 달라졌는지 추적된다.
  - **확장자 말고 content sniffing으로 parser family 선택** — 같은 `.xml`에 문서 XML·HTML형·PDF 대체본이 섞인다.
  - **표는 좌표 격자로** — rowspan/colspan 확장 → `row_path`·`column_path`, 표 캡션·직전 "단위:" 문구·각주를 메타데이터로 상속, 셀은 raw 문자열과 typed 값을 **둘 다** 보존. Markdown은 LLM 표시용 파생물일 뿐 계산용 셀 저장소를 버리지 않는다(문장으로 바꾸면 계산 피연산자의 좌표를 잃는다).
  - **숫자는 튜플** — `(개념, 주체, 기간, 단위, 범위, 차원, 값)`. 비교 가능성은 값 모양이 아니라 좌표 정합(`comparable()` 게이트)으로 판정하고, 표에 없는 좌표는 추정 확정하지 않고 nullable. `0`·`-`·결측·파싱실패를 구분하고 `(1,234)`·`△1,234`는 음수로 읽는다(안 읽으면 부호가 뒤집힌다 — 실측 49건 거짓 불일치).
  - **시간은 여러 개** — 발생·결정·확인·접수·효력·예정일을 분리. 질의 기준시점 이후 제출분을 과거 질문에 쓰면 look-ahead leakage(`as_of` cutoff). instant(시점)와 duration(기간)을 섞지 않고, 누적(YTD)과 단독을 명시 라벨로 구분.
  - **정정·버전은 그래프로** — 문서를 덮어쓰지 않고 version edge + field-level diff. 연결 증거 우선순위 = 명시 참조 > 메타데이터 > 복합 식별자 일치이고, **제목·날짜만 맞으면 자동 연결 금지**(false link 0 우선, 모호하면 unresolved로 남기고 답변 대상에서 제외). 철회는 삭제가 아니라 상태 전이로 fold한다(단순 제거하면 직전본이 되살아난다). 질의 유형별 버전 선택: 현재값=기준시점 최신 유효본 / 최초=root / 변경=diff / 이력=chain, 인용은 실제 사용한 버전의 식별자로.
  - **근거 수준 분리** — METADATA(존재·제목) / BODY(원문) / STRUCTURED(정규화 fact) / DERIVED(계산 — 모든 입력 fact와 수식을 함께 인용). 제목만 보고 내용을 추론하지 않는다. 내부 근거 주소는 `문서ID:파일:섹션경로:표:행:열:span`까지.
  - **coverage를 모르면 집계하지 않는다** — "사건이 없었다"와 "코퍼스가 그 유형을 수집하지 않았다"를 구분하는 coverage manifest. 전체 대상 순위·개수는 해당 지표 coverage가 100%가 되기 전까지 거절(실측: 매출 63/70이라 전사 집계 fail-closed, 금융업은 "매출액" 계정 자체가 없어 보류가 정답).
- **근거**: DART·XBRL(OIM·Calculations·Duplicate Facts)·IFRS 10/IAS 27/34 공식 문서 + project:미래에셋AI공모전 운영 실측(원본 38.77GB SQLite 봉인 운영 — 설계 원본 `orca/projects/미래에셋AI공모전/references/research/disclosure_data_principles.md`, 기술제안서 §4). 권장 구축 순서 = `원본·해시 고정 → 유형별 parser gold set → canonical schema·locator → 버전 그래프 → lexical 기준선 → fact·dense 인덱스`.
- **적용**: 표·시점·정정이 있는 문서 QA(재무·법무·규정·의료기록 등) 착수 시. 도메인 식별자(DART 접수번호 등)만 바꾸고 계층·게이트는 그대로 쓴다.
