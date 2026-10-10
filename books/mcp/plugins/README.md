---
title: 플러그인 장
summary: Claude Code 플러그인(figma, rust-analyzer-lsp)과 꺼 둔 플러그인, Codex 플러그인 안내.
tags: [mcp, plugins]
status: active
updated: 2026-10-10
---

# 플러그인

켜짐 여부는 `~/.claude/settings.json`의 `enabledPlugins`(2026-10-10 확인: figma·rust-analyzer-lsp 켜짐, insane-search·adobe-for-creativity·canva·github 꺼짐)가 정본이다. Codex 쪽은 `~/.codex/config.toml`의 `[plugins."…"]`.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [꺼 둔 플러그인](disabled-plugins.md) — insane-search·adobe-for-creativity·canva·github — 꺼 둔 이유와 대체 경로.
- [figma 플러그인](figma.md) — 디자인 작업에서만 쓰는 Figma 플러그인 — 켜져 있고 인증은 대표님 몫.
- [rust-analyzer-lsp 플러그인](rust-analyzer-lsp.md) — Rust 코드 탐색·진단용 LSP 플러그인 — 활성.
<!-- toc:end -->
