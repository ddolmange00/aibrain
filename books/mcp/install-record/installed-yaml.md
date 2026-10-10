---
title: installed.yaml 안내
summary: main/installed.yaml 이 무엇을 기록하는지와 읽는 법 — 값은 복제하지 않는다.
tags: [install, record]
status: active
updated: 2026-10-10
---

# installed.yaml 안내

[main/installed.yaml](../../../main/installed.yaml)은 A등급 설치·검증·승격 기록이다. 값을 여기에 복사하지 않고 구조만 안내한다.

| 절 | 내용 |
|---|---|
| `pipeline_stage_map` | 작업 단계(research/design/implement/review/refine) ↔ 도구 매핑 |
| `mcp` | Claude user MCP, Codex MCP, 내장(claude-in-chrome), 플러그인 현황 |
| `env.mac` / `env.win` | 머신별 도구 버전·GPU·ollama 모델·ComfyUI·함정 목록 |
| `installed` | opencli·moli·agent-reach·insane-search 설치·검증·제거 방법 |
| `promoted` | vendor에서 승격한 팩([vendor 팩 현황](../../skills/deck/vendor-packs.md)) |
| `registered` | 검증은 됐으나 이 환경에 풀설치 못 한 도구와 설치법 |
| `local_llm` | mac 머신 전용 구절(win 현행은 `env.win.ollama`) |

2026-10-10: Blender MCP가 user 스코프에 추가되어 `mcp.claude_user_mcp`를 `[blender]`로 고쳤다([Blender MCP](../servers/blender.md)).
