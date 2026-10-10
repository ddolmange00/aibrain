---
title: MCP 서버 장
summary: Claude Code·Codex에 붙은 MCP 서버 4종(Blender, claude-in-chrome, node_repl, luxalgo).
tags: [mcp, servers]
status: active
updated: 2026-10-10
---

# MCP 서버

`installed.yaml`의 구 항목 `claude_user_mcp: []`("웹 검색용 MCP는 두지 않는다")는 **웹 검색용 MCP 금지**라는 뜻이었고, 2026-10-10 Blender MCP가 user 스코프에 추가되면서 목록이 `[blender]`로 바뀌었다. 웹 검색·가져오기는 여전히 MCP가 아니라 [moli 스킬](../../skills/external/README.md)로 고정이다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [Blender MCP](blender.md) — Blender 5.2.2를 Claude가 직접 조작하게 하는 MCP — uvx mcp-for-blender@2.1.9, user 스코프, 애드온 포트 9876.
- [claude-in-chrome](claude-in-chrome.md) — Chrome 확장으로 실제 브라우저를 조작하는 내장 MCP — 로그인 페이지 폴백·UI 검증용.
- [luxalgo (stockbot-v3 전용)](luxalgo.md) — stockbot-v3 프로젝트 스코프에만 등록된 http MCP — 주소·인증은 기록하지 않는다.
- [node_repl (Codex)](node-repl.md) — Codex 앱이 관리하는 node REPL MCP — Claude 쪽 설정이 아니다.
<!-- toc:end -->
