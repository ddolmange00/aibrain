---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, app]
parent: create
title: create/app — 앱 개발 (네이티브·크로스플랫폼·데스크탑)
summary: 네이티브·크로스플랫폼·데스크탑 앱 제작 검증 스택 (웹 UI는 create/web).
---
# create/app — 앱 개발 (네이티브·크로스플랫폼·데스크탑)

> 웹UI는 [../web](../web/README.md), 웹앱 배포는 vercel 스킬. 이 문서 = **네이티브/크로스플랫폼/데스크탑**만. ⚠️ 2026-07-12 조사분은 mac 전제 — iOS/SwiftUI/Xcode 절은 **mac 전용**, win 주력 머신에선 Expo(EAS 클라우드 빌드)·Flutter·Tauri 경로만 유효. Tauri 권고의 실증 = [apps/aibrain-desktop](../../../apps/aibrain-desktop/README.md)(2026-08 실구현·win). 개발 절차는 coding PIPELINE 상속. 설치 = 승인 후. **앱 화면 디자인**은 상황별 참고 사이트 [../web/design-sites.md](../web/design-sites.md)(네이티브 모바일은 Mobbin·Page Flows → M3·HIG)와 칭찬·지적 원장 [../web/design-feedback.md](../web/design-feedback.md)부터 본다.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 앱 개발은 대상별로 가른다. 크로스플랫폼은 Expo 또는 Flutter, 데스크탑은 Tauri v2 또는 Electron, 네이티브 iOS는 SwiftUI+Xcode, 백엔드는 Supabase를 1순위로 두고 Firebase·Appwrite·PocketBase를 대안으로 본다. 대부분 무료 티어로 시작할 수 있고, 실제 흐름은 핵심 워크플로 항목에 있다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [크로스플랫폼 — Expo(React Native) vs Flutter (A·무료)](01-크로스플랫폼-expo-vs-flutter.md) — Expo=RN 최성숙 워크플로(iOS·Android·Web), Flutter=UI 일관성·성능·데스크탑 우위(Dart).
- [데스크탑 — Tauri v2 vs Electron (A/B)](02-데스크탑-tauri-v2-vs-electron.md) — Tauri v2(Rust 코어+OS WebView, 번들 <10MB·RAM 30~50MB) vs Electron(성숙·번들 100MB+).
- [네이티브 iOS — SwiftUI + Xcode (A·M4 최적)](03-네이티브-ios-swiftui-xcode.md) — Apple 네이티브 최고 품질·성능.
- [백엔드 — Supabase(1순위) · Firebase · Appwrite · PocketBase](04-백엔드-supabase-firebase-appwrite.md) — BaaS(DB·Auth·Storage). 앱 백엔드를 코드 적게 붙임.
- [앱 — 핵심 워크플로](05-핵심-워크플로.md) — 앱 개발 핵심 워크플로 — 실제 되는 흐름 3개.
- [앱 — 기존 aibrain 매핑](06-기존-aibrain-매핑.md) — 앱 개발 장과 기존 aibrain 스킬의 역할 구분(PRINCIPLES 작업 흐름·vercel·create/web).
<!-- toc:end -->
