---
title: Scrapling — 적응형 스크래퍼 + 스텔스 + MCP (도구, 미설치 · 2026-09-13)
summary: 사이트 개편 시 셀렉터를 자동 재추적하고, 봇 차단(Cloudflare Turnstile·지문)을 우회하는 Python 스크래핑 프레임워크(D4Vinci/Scrapling, BSD-3, 80k★ — gh api 확…
tags: [create, automation, scrapling]
status: active
updated: 2026-09-13
related: [README.md]
---

# Scrapling — 적응형 스크래퍼 + 스텔스 + MCP (도구, 미설치 · 2026-09-13)

> 장: [create/automation — 자동화 (워크플로·브라우저·OS·RPA)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 사이트 개편 시 셀렉터를 자동 재추적하고, 봇 차단(Cloudflare Turnstile·지문)을 우회하는 Python 스크래핑 프레임워크(`D4Vinci/Scrapling`, BSD-3, 80k★ — gh api 확인).
- **핵심**: ①**요소 자동 재위치**(셀렉터 유지보수 제거) ②StealthyFetcher/브라우저 스텔스 내장 ③HTML→Markdown·CSS 선택·병렬 수집 ④**MCP 서버 내장** → 에이전트 자연어 지시로 수집. "BeautifulSoup 대비 800배" 등 벤치는 자체 주장 `미검증`. ⚠️ **봇 차단 우회 = 대상 약관 위반 가능** — 공개·허용 데이터에만, 로그인 우회·CAPTCHA 통과 용도 금지(본 세션 규칙과 동일).
- **근거**: @Gas1688 (2026-08-11) → gh api
- **적용**: `미적용` — Playwright 배치 크롤이 셀렉터 붕괴로 반복 실패할 때만 Vetting Gate 후보.
