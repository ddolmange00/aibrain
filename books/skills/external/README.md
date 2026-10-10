---
title: 외부 관리 스킬 장
summary: ~/.claude/skills 에 직접 설치된 웹·플랫폼 조사 스킬(database 밖) 안내 5종.
tags: [skills, external]
status: active
updated: 2026-10-10
---

# 외부 관리 스킬

이 스킬들은 자체 인스톨러가 `~/.claude/skills`에 설치하며 aibrain SSOT가 아니다(수정은 상류에서). 서재에는 **무엇인지·어디 있는지·언제 쓰는지**만 안내 페이지로 둔다. 설치 기록은 [installed.yaml 안내](../../mcp/install-record/installed-yaml.md), CLI 본체는 [CLI 도구](../../mcp/cli-tools/README.md).

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [moli-websearch (웹 검색)](moli-websearch.md) — 키워드·이미지 역검색의 기본 웹 검색 경로 — moli.
- [moli-webfetch (웹 가져오기)](moli-webfetch.md) — JS 렌더 페이지·크롤·스크린샷·PDF까지 읽는 기본 웹 가져오기 경로 — moli.
- [moli-cdp-server (CDP 서버)](moli-cdp-server.md) — moli의 CDP 서버를 띄워 Playwright·Puppeteer 등에 붙이는 스킬.
- [agent-reach (플랫폼 채널 조회)](agent-reach.md) — Twitter/X·Reddit·YouTube·GitHub 등 플랫폼 글·댓글·자막·피드를 읽는 read-only 라우터.
- [opencli-browser (실제 Chrome 구동)](opencli-browser.md) — opencli로 실제 Chrome 창을 조작 — 폼 입력·로그인 흐름·데이터 추출.
<!-- toc:end -->
