---
type: domain
status: active
updated: 2026-09-13
tags: [aibrain, domain, create, automation]
parent: create
title: create/automation — 자동화 (워크플로·브라우저·OS·RPA)
summary: 반복작업·데이터파이프·알림 자동화 검증 스택. 로컬-우선(외부 전송 최소) — 2026-07-12 조사분은 mac 전제. 조사방법 = investigate. ⚠️ 자동화=권한 광범위 → vetti…
skills: [investigate]
---
# create/automation — 자동화 (워크플로·브라우저·OS·RPA)

> 반복작업·데이터파이프·알림 자동화 검증 스택. **로컬-우선**(외부 전송 최소) — 2026-07-12 조사분은 mac 전제. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). ⚠️ 자동화=권한 광범위 → vetting 주의. 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 자동화 지식은 도구 선택 지도다. 로컬-우선 노코드는 n8n, 무인 배치 크롤은 Playwright, OS 수준은 Task Scheduler·AutoHotkey(win)와 Hammerspoon(mac)이고, 클라우드 SaaS(Make·Zapier)는 데이터 외부 전송 때문에 꼭 필요할 때만 쓴다. Scrapling과 수집 보조 레시피는 미설치·조건부 후보이며 봇 차단 우회는 약관 위반 가능성이 있어 허용 범위 안에서만 쓴다. 비등재·게이트 판정과 기존 스킬 매핑은 따로 항목으로 둔다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [워크플로 엔진 — n8n · Activepieces · Windmill (A·self-host)](01-워크플로-엔진-n8n-activepieces-windmill.md) — n8n(400+ 노드·AI 통합) · Activepieces(Zapier식 선형·비개발자 친화, MIT) · Windmill(코드-우선, Python/TS/Go 스크립트를 스텝으로, AGPLv3).
- [브라우저 자동화 — Playwright (A·로컬)](02-브라우저-자동화-playwright.md) — 코드 기반 브라우저 자동화(헤드리스 크롤·E2E, MIT).
- [OS 자동화 — 머신별 (A·로컬)](03-os-자동화-머신별.md) — win(주력): 작업 스케줄러(Task Scheduler)·PowerShell 7·AutoHotkey(핫키/매크로) · mac 전용: Hammerspoon(창/키/이벤트, Lua)·cron/lau…
- [클라우드 SaaS — Make · Zapier (B·전송 주의)](04-클라우드-saas.md) — 노코드 SaaS 커넥터(Make 1500+앱, Zapier 이미 연결됨).
- [핵심 워크플로 + 도구 선택](05-핵심-워크플로-도구-선택.md) — 실제 되는 흐름 + 언제 뭘.
- [Scrapling — 적응형 스크래퍼 + 스텔스 + MCP (도구, 미설치 · 2026-09-13)](06-scrapling.md) — 사이트 개편 시 셀렉터를 자동 재추적하고, 봇 차단(Cloudflare Turnstile·지문)을 우회하는 Python 스크래핑 프레임워크(D4Vinci/Scrapling, BSD-3, 80k★…
- [수집 보조 레시피 3종 (2026-09-13)](07-수집-보조-레시피-3종.md) — 수집 보조 레시피 3종 — AI 크롤러 UA 폴백, 영상→녹취·요약 파이프, RSS 718 OPML.
- [자동화 — 2026-09-13 좋아요 관찰 (비등재·게이트)](08-2026-09-13-좋아요-관찰.md) — 2026-09-13 좋아요 관찰 중 비등재·게이트 판정 — 네이버 블로그 우회 글쓰기·1인 기업 OS·광고성 항목.
- [자동화 — 기존 aibrain 매핑 (중복 회피)](09-기존-aibrain-매핑.md) — claude-in-chrome·loop/schedule·Zapier·duckdb와 이 장 항목의 역할 구분.
- [자동화 — 2026-07-26 좋아요 관찰 (미등재·게이트)](10-2026-07-26-좋아요-관찰.md) — 2026-07-26 좋아요 관찰 중 미등재·게이트 판정 — OpenShip, 데스크톱 조작 에이전트, Codex 브라우저 확장.
<!-- toc:end -->
