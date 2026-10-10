---
title: TradingAgents / AutoHedge / 동형 멀티에이전트 스택
summary: 여러 AI가 분석·토론·(옵션)실행·리스크를 분담하는 오픈소스 프레임워크 군.
tags: [stocks]
status: active
updated: 2026-09-13
related: [README.md]
---

# TradingAgents / AutoHedge / 동형 멀티에이전트 스택

> 장: [stocks — 주식·트레이딩](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 여러 AI가 분석·토론·(옵션)실행·리스크를 분담하는 오픈소스 프레임워크 군.
- **핵심**:
  - **TradingAgents**: 4병렬 분석가(기본·감정·뉴스·기술) → bull/bear 논쟁 → 트레이더 → 리스크. CRYPTO/STOCKBOT 단일경로의 **분석층 벤치마크**.
  - **AutoHedge**: 멀티에이전트 헤지 구조 참고 가능 · ⚠️ **실거래·지갑키 연결 = red line**(LEDGER C · 설치 참고만).
  - **2026-07-26 재등장 동형**: FinceptTerminal(오픈 터미널·DCF/VaR·에이전트 다수 주장 — star/기능은 설치 전 실측) · Vibe-Trading(HKU 계열 자연어 투연 주장) · virattt/ai-hedge-fund 류 리스트클. **구조 패턴만 차용**, 수익·"월가 대체" 수사는 폐기.
  - 공통 불변식: 페이퍼/구조 참고 · 실행 게이트·kill_switch는 우리 엔진이 SSOT.
- **근거**: @SgLittlesmart·@robiartec·@XAMTO_AI·@0x404page·@gemchange_ltd (2026-07-02~07-26 좋아요 교차) · LEDGER AutoHedge 행
- **적용**: `미적용` (구조 벤치 · 실거래 금지) · [ideas/market-data-edges.md](ideas/market-data-edges.md) ②와 동기
