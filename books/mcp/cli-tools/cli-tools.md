---
title: CLI 도구 지도
summary: 설치된 CLI 도구와 그것을 쓰는 스킬·위험 한 줄 — 상세는 installed.yaml.
tags: [cli, tools, install]
status: active
updated: 2026-10-10
---

# CLI 도구 지도

| 도구 | 용도 | 연결 스킬 | 주의 |
|---|---|---|---|
| moli 1.1.9 | 웹 검색·가져오기·CDP | [moli-websearch](../../skills/external/moli-websearch.md), [moli-webfetch](../../skills/external/moli-webfetch.md), [moli-cdp-server](../../skills/external/moli-cdp-server.md) | 웹 검색은 MCP가 아니라 이 경로로 고정 |
| agent-reach 1.5.0 | 플랫폼 채널 조회(read-only) | [agent-reach](../../skills/external/agent-reach.md) | 쓰기 동작·쿠키 자동 import 금지 |
| opencli 1.8.6 | 실제 Chrome 세션 재사용 자동화 | [opencli-browser](../../skills/external/opencli-browser.md) | 확장 권한 광범위 — 대표님 informed 승인(2026-06-27), 제거는 chrome://extensions |
| yt-dlp | 유튜브 자막·영상 메타 | [investigate](../../../main/skills/investigate/SKILL.md) | — |
| ollama 0.32.6 | 로컬 LLM | (스킬 아님) | 운용 한계선은 [로컬 AI 운용](../../../main/local-ai-win.md) |
| ComfyUI 0.31.0 포터블 | 이미지 생성 | (스킬 아님) | Q4_K_S 12.1GB 모델 로드 금지(VRAM 초과 시스템 프리즈 실사고) — 같은 문서 §3 |
| marp-cli 4.5.0 | 슬라이드 변환 | [present](../../../main/skills/present/SKILL.md) | — |

설치 기록은 [installed.yaml 안내](../install-record/installed-yaml.md).
