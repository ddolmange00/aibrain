---
title: 데스크탑 — Tauri v2 vs Electron (A/B)
summary: Tauri v2(Rust 코어+OS WebView, 번들 <10MB·RAM 30~50MB) vs Electron(성숙·번들 100MB+).
tags: [create, app]
status: active
updated: 2026-08-16
related: [README.md]
---

# 데스크탑 — Tauri v2 vs Electron (A/B)

> 장: [create/app — 앱 개발 (네이티브·크로스플랫폼·데스크탑)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: Tauri v2(Rust 코어+OS WebView, 번들 <10MB·RAM 30~50MB) vs Electron(성숙·번들 100MB+).
- **핵심**: **기존 웹UI 재사용해 경량 네이티브 = Tauri 우선** · Electron은 성숙하나 무겁고 성장 정체 · ⚠️ Tauri v2 모바일=alpha(프로덕션 미검증).
- **근거**: github.com/{tauri-apps/tauri, electron/electron} — 현행.
- **적용**: 웹UI(vercel/React)→Tauri 래핑.
