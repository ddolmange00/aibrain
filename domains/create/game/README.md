---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, game]
parent: create
---
# create/game — 게임 제작 (백과사전 표지)

> 2D 우선·웹/모바일 게임 제작 검증 스택. 초보~중급 진입(2026-07-12 조사분은 mac 전제 — Godot·Phaser·PICO-8 전부 win 동작, 라벨만 유의). 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### Godot 4.7 — 2D 최강·무료 (A·1순위)
- **정의**: 오픈소스 범용 엔진, 2D 강점(GDScript/C#).
- **핵심**: **MIT·완전무료·로열티 0** · M4 네이티브(ARM64) · 가장 검증된 초보 2D 경로 · 로컬 LLM NPC = Godot+Ollama(HTTPRequest 노드, 무료).
- **근거**: godotengine.org · Godot 4.7 릴리스 — 현행.
- **적용**: 게임 제작 기본 엔진.

### Phaser 4.1 — 웹 2D (A)
- **정의**: HTML5 브라우저 2D 게임(JS/TS).
- **핵심**: JS 익숙하면 설치 없이 브라우저 즉시 배포 · MIT 무료 · 플랫폼 무관.
- **근거**: phaser.io/phaser4 — 현행.
- **적용**: 웹게임·JS 개발자 경로.

### PICO-8 · Unity · Bevy (입문·대형·코드중심)
- **정의**: PICO-8(제약미학 입문, Lua, $15 영구) · Unity 6(대형·모바일·에셋스토어, B) · Bevy(Rust ECS, B).
- **핵심**: **PICO-8=작게 완주하는 습관에 최적** · Unity=Personal 무료(연매출<$200k)·**Runtime Fee 폐지(2024)**·단 2D엔 오버스펙 · Bevy=0.x라 3개월마다 API 파괴적 변경(성능·코드중심 매니아용).
- **근거**: lexaloffle.com · unity.com · bevy.org — 현행.
- **적용**: 초보=Godot/PICO-8, 대형/모바일=Unity.

### 무료 에셋 (라이선스 명시 — 상업 주의)
- **정의**: 스프라이트·사운드·폰트 소스.
- **핵심**: **Kenney(kenney.nl)=CC0(출처표기 불필요)·6만+·상업자유·최우선** · OpenGameArt(혼합 라이선스, **에셋별 개별 확인 필수**, GPL 상업주의) · Freesound(효과음, CC0 필터) · itch.io Game Assets(팩별 확인) · AI 에셋(Retro Diffusion 픽셀아트 등 — 저작권·상업권 툴별 약관 확인, `unverified` 품질).
- **근거**: kenney.nl 등 — 현행.
- **적용**: CC0(Kenney) 우선, 나머지 라이선스 개별 확인.

### 입문 워크플로 + 학습경로
- **정의**: 완주 우선 경로.
- **핵심**: ①**Godot 2D 플랫포머→itch.io 배포**(HTML5 export, 무료 즉시 플레이) ②Phaser 웹게임→itch.io ③PICO-8 미니게임 완주. 학습 = Godot 공식 "Your first 2D game"+GDQuest · Phaser 공식 "Making your first game".
- **근거**: 각 공식 docs — 정본.
- **적용**: 작게 완성→배포 반복.

## 기존 aibrain 매핑
- 완전 신규 도메인(기존 없음). LLM NPC는 [../../ai/models](../../ai/models/README.md) 로컬 LLM(ollama) 연계.
