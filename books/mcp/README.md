---
title: MCP·플러그인 책
summary: 설치된 MCP 서버·플러그인·CLI 도구와 설치 기록 — 실시간 상태는 설정 파일이 정본.
tags: [mcp, plugins, book]
status: active
updated: 2026-10-10
---

# MCP·플러그인 책

도구 정의와 상주 프로세스는 컨텍스트·메모리 비용이므로 **적을수록 좋다**(installed.yaml 머리말). 이 책은 목적·설치법·검증법·위험을 두고, 켜져 있는지는 설정이 정본이다 — 서가의 플러그인 칸이 `~/.claude/settings.json`·`~/.claude.json`·`~/.codex/config.toml`을 직접 읽는다.

| 어디 | 정본 |
|---|---|
| Claude Code MCP (user 스코프) | `~/.claude.json` > `mcpServers` |
| Claude Code MCP (프로젝트 스코프) | `~/.claude.json` > `projects.<경로>.mcpServers` 또는 프로젝트 `.mcp.json` |
| Claude Code 플러그인 | `~/.claude/settings.json` > `enabledPlugins` |
| Codex 플러그인·MCP | `~/.codex/config.toml` |
| claude.ai 커넥터 | claude.ai 설정(로컬에서 목록 확인 불가) |

MCP 생태계 일반 지식과 안전(스킬/MCP 인젝션)은 지식 책의 [AI 에이전트 장](../../domains/ai/agents/README.md)·[AI 코딩 장](../../domains/ai/coding/README.md)에 있다 — 여기에 복제하지 않는다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py -->
- [MCP 서버](servers/README.md) — Claude Code·Codex에 붙은 MCP 서버(Blender, claude-in-chrome, node_repl, luxalgo). (4문서)
- [플러그인](plugins/README.md) — Claude Code 플러그인(figma, rust-analyzer-lsp)과 꺼 둔 플러그인. (3문서)
- [CLI 도구](cli-tools/README.md) — opencli·moli·agent-reach·yt-dlp 등 설치된 CLI 도구와 스킬 연결. (1문서)
- [설치 기록·로컬 환경](install-record/README.md) — installed.yaml 안내, 이식 방법, 로컬 AI(Windows) 운용 기록. (3문서)
<!-- toc:end -->
