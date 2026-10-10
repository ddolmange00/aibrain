---
title: 꺼 둔 플러그인
summary: insane-search·adobe-for-creativity·canva·github — 꺼 둔 이유와 대체 경로.
tags: [plugins, disabled]
status: active
updated: 2026-10-10
---

# 꺼 둔 플러그인

| 플러그인 | 상태 | 이유·대체 |
|---|---|---|
| insane-search@gptaku-plugins | 비활성 | upstream이 Claude plugin root·bash·자동 의존성 설치를 전제해 Windows/Codex에서 실행 계약이 깨지고 외부 쓰기를 유발. 차단 URL은 moli-webfetch → 브라우저 순서 |
| adobe-for-creativity, canva, github | 비활성 | (2026-10-10 `enabledPlugins` 확인) 켜지 않은 이유는 기록 없음 — GitHub는 `gh` CLI 사용 |

Codex 쪽 플러그인(`chrome`, `browser`, `visualize`, `google-drive`, `google-calendar`, `slack`, `documents`, `pdf`, `spreadsheets`, `presentations`, `template-creator`, `codex-app-tools`, `unified-computer-use`)은 2026-10-10 `~/.codex/config.toml`에서 모두 `enabled = true`로 확인했다. Codex 앱이 관리하므로 여기서 바꾸지 않는다.
