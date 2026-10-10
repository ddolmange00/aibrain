---
title: Remotion — React 코드→영상 (A·로컬 렌더)
summary: React 코드로 영상을 프로그래매틱 생성(데이터·자막·모션 배선).
tags: [create, video, remotion]
status: active
updated: 2026-10-11
related: [README.md]
---

# Remotion — React 코드→영상 (A·로컬 렌더)

> 장: [create/video — 영상편집·제작 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: React 코드로 영상을 프로그래매틱 생성(데이터·자막·모션 배선). 프레임 단위로 정확합니다.
- **핵심**: 앱 홍보영상·데이터 영상·시리즈·템플릿형에 최적 · Effects(v4.0.464+) 50+ 효과를 Claude Code로 제어 · 공식 Agent Skills 있음(`npx remotion skills add`) · **라이선스: 개인 및 직원 3명 이하 영리 조직은 상업 이용 포함 무료이고, 그보다 크면 Company License 필요**(LICENSE.md 원문 확인 2026-10-11). 로컬 렌더는 안전.
- **근거**: github.com/remotion-dev/remotion(LICENSE.md) · `npx create-video@latest` → `npx remotion render <CompId> out/video.mp4` · @flxrnc 2026-09-30.
- **적용**: 프로그래매틱 인트로·모션. MoviePy(B, 파이썬 합성)는 대안(유지보수 인력 부족 주의). 엔진 선택 기준 = [HyperFrames](09-hyperframes.md) 항목.
