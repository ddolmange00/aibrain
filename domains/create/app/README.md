---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, app]
parent: create
---
# create/app — 앱 개발 (네이티브·크로스플랫폼·데스크탑)

> 웹UI는 [../web](../web/README.md), 웹앱 배포는 vercel 스킬. 이 문서 = **네이티브/크로스플랫폼/데스크탑**만. ⚠️ 2026-07-12 조사분은 mac 전제 — iOS/SwiftUI/Xcode 절은 **mac 전용**, win 주력 머신에선 Expo(EAS 클라우드 빌드)·Flutter·Tauri 경로만 유효. Tauri 권고의 실증 = [apps/aibrain-desktop](../../../apps/aibrain-desktop/README.md)(2026-08 실구현·win). 개발 절차는 coding PIPELINE 상속. 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 크로스플랫폼 — Expo(React Native) vs Flutter (A·무료)
- **정의**: Expo=RN 최성숙 워크플로(iOS·Android·Web), Flutter=UI 일관성·성능·데스크탑 우위(Dart).
- **핵심**: **해커톤·초보 졸업 = Expo 1순위**(JS/TS, New Arch 기본, M4 로컬 iOS 빌드, EAS 클라우드 빌드 무료티어) · UI 정밀·데스크탑도 필요 = Flutter(v3.41·Impeller). ⚠️ EAS 무료 빌드 수치는 출처 상충 → expo.dev/pricing 1차 확인.
- **근거**: github.com/{expo/expo, flutter/flutter} — 현행.
- **적용**: 토스 미니앱 등 크로스플랫폼 MVP.

### 데스크탑 — Tauri v2 vs Electron (A/B)
- **정의**: Tauri v2(Rust 코어+OS WebView, 번들 <10MB·RAM 30~50MB) vs Electron(성숙·번들 100MB+).
- **핵심**: **기존 웹UI 재사용해 경량 네이티브 = Tauri 우선** · Electron은 성숙하나 무겁고 성장 정체 · ⚠️ Tauri v2 모바일=alpha(프로덕션 미검증).
- **근거**: github.com/{tauri-apps/tauri, electron/electron} — 현행.
- **적용**: 웹UI(vercel/React)→Tauri 래핑.

### 네이티브 iOS — SwiftUI + Xcode (A·M4 최적)
- **정의**: Apple 네이티브 최고 품질·성능.
- **핵심**: M4 최적 · 개발 무료·**배포 $99/yr** · Apple 잠금(iOS 전용).
- **근거**: developer.apple.com — 현행.
- **적용**: iOS 단독·최고 품질 목표 시.

### 백엔드 — Supabase(1순위) · Firebase · Appwrite · PocketBase
- **정의**: BaaS(DB·Auth·Storage). 앱 백엔드를 코드 적게 붙임.
- **핵심**: **Supabase 1순위**(Postgres·초보 친화, 무료 50k MAU·500MB DB, 7일 미사용 정지, Pro $25/mo) · Firebase=모바일 표준(무료 Spark) · Appwrite/PocketBase=self-host(데이터 소유·경량).
- **근거**: github.com/{supabase/supabase, appwrite/appwrite} — 현행.
- **적용**: 앱 백엔드 기본 = Supabase.

### 핵심 워크플로
- **정의**: 실제 되는 3개.
- **핵심**: ①**크로스플랫폼 MVP**: Expo→Supabase→EAS Build→TestFlight/Play. ②**네이티브 iOS**: SwiftUI+Xcode(M4)→Supabase/CloudKit→App Store. ③**데스크탑**: 웹UI 재사용→Tauri v2 래핑.
- **근거**: 조사팀 검증(2026-07-12). 시장점유율 통계는 `unverified`(load-bearing 금지).
- **적용**: 프로젝트 성격에 매핑.

## 기존 aibrain 매핑
- PRINCIPLES §2 작업 흐름=절차 상속 · vercel 스킬=웹앱 배포 · [create/web](../web/README.md)=브라우저 UI. 이 문서=네이티브/크로스플랫폼 큐레이트.
