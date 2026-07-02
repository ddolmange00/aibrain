---
type: material-card
status: archived
origin: external (@Bitcoin188/@AYi_AInotes 좋아요, 2026-06-26)
maturity: B
archive: sources/archive/daily_stock_analysis.tar.gz
---

# daily_stock_analysis — 멀티마켓 주식 자동분석 시스템 (요약 카드)

- **무엇**: 股票智能分析系统 — A주/미장 등 멀티마켓 자동 분석·알림 봇 시스템(전체 repo clone, 940 파일·79M).
- **왜 흡수**: 멀티마켓 자동분석 **구조 참고**(스케줄러·봇 알림[Discord/Feishu/DingDing]·analysis-context-pack·decision-signals 패턴). LEDGER §1 참조.
- **핵심 참고 지점**: `docs/decision-signals.md`(신호 설계) · `docs/analysis-context-pack.md`(분석 컨텍스트 구성) · `.claude/skills/`(analyze-issue·analyze-pr·fix-issue 스킬 패턴).
- **원본 위치(압축)**: `sources/archive/daily_stock_analysis.tar.gz` — 풀기: `tar -xzf sources/archive/daily_stock_analysis.tar.gz -C <목적지>`
