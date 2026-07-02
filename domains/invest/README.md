---
type: domain
status: active
updated: 2026-07-03
tags: [aibrain, domain, invest]
---
# invest — 투자 (부모 도메인)

> 주식·코인·(미래)옵션·예측시장 공통 부모. **공통 재료는 여기, 주제 고유는 하위 잎.**
> 점수화→등급화 실행법은 도메인이 아니라 크래프트에 있음 → `../../main/skills/analyze/PIPELINE.md`.

## 범위 / 금지
- 포함: 투자 의사결정 공통 지식 — 리스크관리·포지션사이징·매매심리·포트폴리오·백테스트 원칙.
- 제외: 주제 고유 지식(재무·온체인 등)은 하위 잎으로. 실행법(점수화 등)은 main/skills/analyze로.

## 구성
- `instructions/` — 투자 공통 원칙(하위 전부 상속) — [COMMON.md](instructions/COMMON.md)
- `playbooks/` — 공통 레시피(손절 규율 등)
- `stocks/` — 주식(재무·실적·공시) — [README](stocks/README.md) · [PIPELINE](stocks/PIPELINE.md)
- `crypto/` — 코인(온체인·펀딩·토크노믹스) — [README](crypto/README.md)
- `options/` · `prediction/` — 미래(폴리마켓 등). 골격만.

## 하위 잎 = "비슷하면서 다르다"
| 축 | 주식 | 코인 |
|---|---|---|
| 공통(부모) | 리스크·포지션·심리·포트폴리오 | (동일 상속) |
| 고유(잎) | 재무제표·실적시즌·배당·공시 | 온체인(CVD/OI/funding)·24/7·토크노믹스 |
| 밸류에이션 | PER/DCF | NVT/토크노믹스 |

## 서브에이전트 팀
invest × analyze 팀 = main/agents 표준(analyze 팀: quant-analyst·risk-analyst·sentiment-analyst + onchain-analyst 확장).
