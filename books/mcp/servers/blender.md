---
title: Blender MCP
summary: Blender 5.2.2를 Claude가 직접 조작하게 하는 MCP — uvx mcp-for-blender@2.1.9, user 스코프, 애드온 포트 9876.
tags: [mcp, blender, 3d]
status: active
updated: 2026-10-10
---

# Blender MCP

> 2026-10-10 설치(대표님 승인). 3D 모델링·씬 조작을 Claude Code가 Blender 안에서 직접 수행한다.

| 항목 | 값 |
|---|---|
| 서버 | `uvx mcp-for-blender@2.1.9` (stdio) |
| 스코프 | user — `~/.claude.json` > `mcpServers.blender` (모든 프로젝트에서 보임) |
| Blender | 5.2.2, 애드온 `blender_mcp` (`%APPDATA%/Blender Foundation/Blender/5.2/scripts/addons/blender_mcp.py`) |
| 통신 | 애드온이 Blender 안에서 소켓 서버를 열고(포트 **9876**) MCP 서버가 거기에 붙는다 |

**검증 (2026-10-10 이 문서 작성 때 확인한 것)**: `~/.claude.json`에 blender 항목이 `uvx`/`mcp-for-blender@2.1.9`로 등록됨, 애드온 파일 존재. 이전 세션 기록에는 "애드온 활성·포트 9876 연결 확인"이 있으나 이번에 Blender를 띄워 재확인하지는 않았다(미확인).

**쓰는 법**: Blender를 먼저 실행해 애드온 서버를 켠 뒤 Claude Code를 쓴다. 서버만 있고 Blender가 꺼져 있으면 연결 실패가 정상이다.

**경계**: 모델 자산은 Sketchfab / Poly Haven / Hyper3D Rodin / Blender 직접 모델링 쪽으로 가고, Hunyuan3D(라이선스상 한국 제외)와 TRELLIS류(VRAM·nvdiffrast 비상업 라이선스)는 쓰지 않는다 — 출처는 이전 세션 메모(`terdien-portfolio`)이며 라이선스 원문은 이번에 재확인하지 않았다.

관련 지식: 웹 3D 연출은 [스크롤리텔링·웹 3D](../../../domains/create/web/scrollytelling-and-web3d.md).
