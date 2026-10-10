---
title: 시장 데이터 검증
summary: 시장 데이터 검증 팀의 역할 슬롯 3개 — 역할마다 보는 지침과 쓰는 스킬.
tags: [agents, market-data-validation]
status: active
updated: 2026-10-10
---

# 시장 데이터 검증

> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.

## 팀 원칙

- 시장 가정과 데이터 관측을 분리한다
- 범위·지연·결측·라이선스·비용을 기록한다
- 백테스트 결과를 실거래 타당성으로 자동 승격하지 않는다

## 역할과 스킬

| 역할 | 책임 | 쓰는 스킬 |
|---|---|---|
| [시장 구조 분석가](market-structure-analyst.md) | 시장 메커니즘·알고리즘 가정의 현실성 검증 | - |
| [데이터 품질 분석가](data-quality-analyst.md) | 소스 범위·결측·지연·정합성 검증 | - |
| [백테스트 검증자](backtest-validator.md) | 누수·비용·과적합·재현성 독립 검증 | - |

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [백테스트 검증자 (시장 데이터 검증)](backtest-validator.md) — 누수·비용·과적합·재현성 독립 검증
- [데이터 품질 분석가 (시장 데이터 검증)](data-quality-analyst.md) — 소스 범위·결측·지연·정합성 검증
- [시장 구조 분석가 (시장 데이터 검증)](market-structure-analyst.md) — 시장 메커니즘·알고리즘 가정의 현실성 검증
<!-- toc:end -->
