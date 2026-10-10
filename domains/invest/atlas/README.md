---
type: atlas
status: active
updated: 2026-08-18
tags: [aibrain, invest, atlas, crypto, stockbot]
origin: project:aibrain
maturity: B
title: invest/atlas — 두 봇 최종 형태 + 구현·파일 지도
summary: 두 봇(코인·주식)의 최종 형태를 11층으로 고정한 구조 지도와 현재 파일 대응.
---
# invest/atlas — 두 봇 최종 형태 + 구현·파일 지도

> **역할:** 크립토·주식 자동매매가 **끝나면 어떤 모습이어야 하는지**(최종 형태)를 11층으로 고정하고, **지금 어떤 파일이 그 형태를 위해 존재하며 어떻게 이어지는지**를 같은 칸에 기록한다.
> 코드 SSOT는 각 프로젝트. 이 폴더는 사람이 한눈에 보는 목차·누적 기록.
> 연다: [`index.html`](index.html)
> - **목표** `#/home` — 각 프로젝트가 끝나면 어떤 모습인지 (PHASE / PLAN / Goal·DESIGN)
> - **계획** `#/plans` — 흩어진 PHASE·PLAN·Goal·DESIGN을 한 목록
> - **연결** `#/flow` — 11층 객체 흐름 + 실측
> - 층을 누르면 최종 형태·지금·연결·실측·파일이 한 화면에 열린다.

## 각 층에 적는 네 칸

| 칸 | 내용 |
|---|---|
| **최종 형태** | 이 층이 답하는 질문, 반드시 들어 있는 것, 절대 하지 않는 것, 산출 객체 |
| **지금 구현** | 그 형태 중 무엇이 회로로 닫혔는지. 이름만 있는 것은 따로 |
| **파일** | 무엇을 위해 이 파일을 만들었는지 (클러스터 + 대표 경로) |
| **연결** | 누가 어떤 객체를 만들어 누구에게 넘기는지 |

층을 늘리지 않는다. Replay·실거래는 골격 밖 칸.
**Desk 화면**은 11층이 아니라 별 지도 `#/desk`.
- 주식 = STOCK DESK (`desk.html` · :9101)
- 크립토 = CryptoTrader (`desk_ui.html` · :9103)
페이지 구성·수집·차트 TF·봉 근거는 코드 실측. 레일 토글(둘 다/크립토/주식)에 따라 해당 데스크만 보인다.

핵심 화면(주식 브리핑·스캔·관심·분석·포트, 크립토 브리핑·관찰)은 **시안이 계약보다 위**다. `watch.js` `SPEC`이 칸마다 보여줄지·어디서·왜·어떻게를 고정하고, HTML 목업이 그 밀도·위계를 보여 준다. 숫자는 더미. 이식은 시안 승인 후.

## 진행률

추정하지 않는다. `atlas.js` `progress.items`는 **코드에서 생산자·소비자를 file:line으로 대조한 계약**이다.

- 닫힘(C) = 생산자 file:line + 프로덕션 소비자 file:line
- 일부(P) = 타입/모듈은 있으나 소비가 끊겼거나 문서 개수와 실파일이 다름
- 열림(M) = 생산자 없음
- 점수 = (닫힘 + 0.5×일부) ÷ (닫힘+일부+열림)
- 계획 `plan.md` 체크박스·`SYSTEM_CHECKLIST` D/P는 쓰지 않는다.

## 갱신

- 구조(층·객체 이름) 변경 = `atlas.js`의 `STAGES` / `FLOW`
- 파일·연결 추가 = 해당 층 `files` / `edges`
- 출처는 프로젝트 경로. 추정으로 “닫힘” 금지.

## SSOT

- 크립토 최종형 = `~/orca/crypto/01_flow_V3/<층>/Goal.md`
- 크립토 코드 = `~/orca/crypto/00_auto_trade/src/auto_trade/`
- 주식 최종형 = `~/orca/stockbot-v3/trade/<층>/DESIGN.md` + `flow_V2/`
- 주식 코드 = `~/orca/stockbot-v3/trade/`
- 주식 장문 설명 = [`../stocks/auto-trading/`](../stocks/auto-trading/00_INDEX.md)

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [Stock/Crypto Desk Public-Data Briefing Implementation Plan](DESK_DATA_IMPLEMENTATION_PLAN.md) — 주식·코인 데스크의 공공데이터 브리핑 구현 계획(태스크 단위, 100KB).
<!-- toc:end -->
