---
type: domain
status: active
updated: 2026-08-18
tags: [aibrain, domain, invest]
title: invest — 투자 (부모 도메인)
summary: 주식·코인·(미래)옵션·예측시장 공통 부모. 공통 재료는 여기, 주제 고유는 하위 잎.
---
# invest — 투자 (부모 도메인)

> 주식·코인·(미래)옵션·예측시장 공통 부모. **공통 재료는 여기, 주제 고유는 하위 잎.**
> 점수화→등급화 실행법은 도메인이 아니라 크래프트에 있음 → `../../main/skills/analyze/SKILL.md`.

## 범위 / 금지
- 포함: 투자 의사결정 공통 지식 — 리스크관리·포지션사이징·매매심리·포트폴리오·백테스트 원칙.
- 제외: 주제 고유 지식(재무·온체인 등)은 하위 잎으로. 실행법(점수화 등)은 main/skills/analyze로.

## 구성
- 공통 원칙(하위 전부 상속) — [COMMON.md](COMMON.md)
- **두 봇 최종 형태·파일 지도** — [atlas/index.html](atlas/index.html) (11층 목표형 · 구현 · 파일 역할 · 연결)
- `stocks/` — 주식(재무·실적·공시) — [README](stocks/README.md) · [PIPELINE](stocks/ideas/PIPELINE.md)
- `crypto/` — 코인(온체인·펀딩·토크노믹스) — [README](crypto/README.md)
- `options/`·`prediction/` — 미래(폴리마켓 등). 미생성(생기면 `_TEMPLATE`로 추가).

## 하위 잎 = "비슷하면서 다르다"
| 축 | 주식 | 코인 |
|---|---|---|
| 공통(부모) | 리스크·포지션·심리·포트폴리오 | (동일 상속) |
| 고유(잎) | 재무제표·실적시즌·배당·공시 | 온체인(CVD/OI/funding)·24/7·토크노믹스 |
| 밸류에이션 | PER/DCF | NVT/토크노믹스 |

## 서브에이전트 팀
invest × ANALYZE 계열 = main/agents 표준 §2. **도메인 전용 에이전트 3종은 [`agents/`](agents/README.md)에 코드화 완료(2026-07-12)** — [quant-analyst](agents/quant-analyst.md) · [onchain-analyst](agents/onchain-analyst.md) · [strategy-reviewer](agents/strategy-reviewer.md). (2026-08-16 교정: 구 서술 "코드화 에이전트 아님"은 낡았다. risk-analyst·sentiment-analyst는 여전히 임시 spawn 역할명.)

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py -->
- [주식](stocks/README.md) — 주식·트레이딩 지식, 리서치, 아이디어. (23문서)
- [주식 자동매매 지도](stocks/auto-trading/00_INDEX.md) — 실가동 자동매매 시스템 구현 지도 00~09. (9문서)
- [코인](crypto/README.md) — 크립토 트레이딩 지식·온체인·미시구조 조사. (14문서)
- [아틀라스](atlas/README.md) — 두 봇 공통 11층 구조와 데스크 데이터 구현 계획. (1문서)
- [투자 공통 원칙 (invest — 하위 전부 상속)](COMMON.md) — 주식·코인·옵션·예측시장이 공유하는 도메인 지식. 주제 고유(재무·온체인 등)는 각 잎에 둔다.
<!-- toc:end -->
