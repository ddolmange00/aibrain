---
title: claude-in-chrome
summary: Chrome 확장으로 실제 브라우저를 조작하는 내장 MCP — 로그인 페이지 폴백·UI 검증용.
tags: [mcp, browser]
status: active
updated: 2026-10-10
---

# claude-in-chrome

- 형태: Chrome 확장(`mcp__claude-in-chrome__*` 도구). Claude Code가 내장 MCP로 노출한다.
- 용도: investigate의 로그인 페이지 폴백, UI 검증(installed.yaml `mcp.builtin`).
- 주의: 사용자의 실제 로그인 세션을 쓰므로 사이트 권한 범위 안에서만 쓴다. 같은 계열이지만 별개인 [opencli-browser](../../skills/external/opencli-browser.md)는 opencli 확장 기반이다.
