---
type: reference
status: active
updated: 2026-10-10
tags: [create, web, scrollytelling, motion, webgl, 3d, portfolio, vocabulary]
parent: create/web
maturity: C
title: 스크롤리텔링 연출 어휘·설계 원칙·웹 3D 사실감 도구 (2026-10-10)
summary: 스크롤리텔링 시네마틱 쇼케이스의 연출 어휘·설계 원칙·웹 3D 도구 (C등급 초안).
skills: [animation-vocabulary, impeccable]
---
# 스크롤리텔링 연출 어휘·설계 원칙·웹 3D 사실감 도구 (2026-10-10)

> terdien.com 포트폴리오 리뉴얼 기획(대표님과 2026-10-10)에서 나온 지식. 어휘와 설계 원칙은 **대표님 결정·세션 판단**(제품 적용 전), 도구 사실은 공개 문서로 대조했고 **불일치·미검증을 그대로 표시**했다. 표지 항목 = [README "스크롤리텔링 시네마틱 쇼케이스"](README.md). 기존 모션 항목(Kinetics·Emil Kowalski 스킬, 같은 README "웹 모션·애니메이션")과 겹치는 모션 토큰·reduced-motion 규칙은 거기를 따른다 — 여기서 다시 쓰지 않는다.

## 1. 연출 vs 체험 — 지시 어휘 (AI에게 이 단어로 말한다)

- **정의**: 스크롤에 따라 장면이 화면에 고정된 채 진행되며 제품 이야기를 보여주는 것 = **스크롤리텔링(scrollytelling)**, 완성 형태 = **시네마틱 프로덕트 쇼케이스**(애플 제품 소개 페이지식). 기법 이름 = **pinned scroll scene(고정 스크롤 장면)** + **scroll-scrubbed animation(스크롤 위치가 재생 위치가 되는 애니메이션)**. 구현 도구 예 = GSAP ScrollTrigger(`pin`·`scrub` 옵션).
- **구분**: 사용자가 단계 버튼·슬라이더를 눌러 조작하는 **체험형 데모(interactive demo)** 와 다르다. 연출은 사용자가 스크롤만 하고 작성자가 장면을 감독하며, 체험은 사용자가 조작을 주도한다.
- **실제 사례(세션 기록)**: 이전 시안 4종이 체험형으로 만들어져 콘셉트를 폐기했다. 의도가 "연출"이었는데 지시에 이 어휘가 없어 AI가 "인터랙티브"로 해석한 것이 원인으로 보인다(원인은 세션 판단 — 프롬프트 원문 대조는 하지 않았다).
- **지시 문형 예**: "pinned scroll scene 으로, 스크롤 scrub 애니메이션, 단계 버튼·슬라이더 없는 시네마틱 프로덕트 쇼케이스". 다른 모션 용어 사전 = `animation-vocabulary` 스킬([skills/animation-vocabulary](skills/animation-vocabulary/SKILL.md)).
- **근거**: 대표님·세션 합의(2026-10-10, P4 — 용어 정의는 업계 관용어, 공식 표준 없음). GSAP ScrollTrigger 옵션명은 공식 문서 미재확인(`미검증`).

## 2. 연출 설계 원칙 (세션 합의 — 효과 미측정)

1. **섹션당 시그니처 모션 1개.** 한 구간에 모션을 겹겹이 쌓지 않는다.
2. **다시 그리기보다 실제 화면·녹화 위에 모션을 얹는다.** 제품 UI를 일러스트로 재작성하지 않는다.
3. **시연 데이터는 시연임을 표시한다.** 실제 운영 값으로 오해시키지 않는다(특히 거래·수치 화면).
4. **모바일(카카오톡 공유 등 인앱 브라우저)에서는 무거운 WebGL을 영상 루프로 대체**하고 `prefers-reduced-motion` 에서는 정지 장면으로 바꾼다. 인앱 브라우저 성능은 실기기 미측정(`미검증`).
5. **수직 슬라이스로 역량을 보인다.** 여러 페이지를 반쯤 만들지 말고 **홈 + 대표 페이지 1개를 끝까지** 만든다.
- **적용**: terdien.com 리뉴얼 기획(미착수, `미적용`).

## 3. 웹 3D 사실감 도구 체계

**경계**: 코드만으로 사실적으로 갈 수 있는 영역 = PBR 재질·HDRI 조명·후처리(블룸·피사계 심도 등)·GLSL 셰이더로 만든 물/구름/지형·입자. **자산이 필요한 영역** = 특정 기종의 정확한 기체 형상처럼 실물 모델링이 필요한 것(셰이더로 만들 수 없다).

| 도구 | 용도 | 확인한 것 | 불일치·미검증 |
|---|---|---|---|
| **Spark** (World Labs) | three.js용 3D 가우시안 스플래팅 렌더러. 드론 실촬영 → 3D 실사 장면을 웹에서 재생 | GitHub README: MIT, npm `@sparkjsdev/spark`, three.js 파이프라인에 합성(메시와 스플랫 혼합), WebGL2, PLY·SPZ·SPLAT·KSPLAT·SOG 지원. README의 시작 코드는 **2.3.1** 을 불러옴 | "2.0 = 2026-04-14 스트리밍 LoD" 는 **미검증**: radiancefields 기사의 바이라인은 2026-02-20, 페이지 메타는 2026-10-09로 서로 다르고 기사는 2.0을 **개발자 프리뷰**로 소개함. LoD 트리·`.RAD` 포맷(HTTP Range 점진 로딩)·"수억~수십억 스플랫" 은 기사의 개발사 설명이라 실측 아님 |
| **BlenderMCP** | Claude가 Blender를 조작. Poly Haven·Sketchfab·Hyper3D Rodin 연동 | 커뮤니티 통합이며 Blender 재단 제품이 아님. 기능: 객체·재질·조명·카메라 조작, 뷰포트 캡처, 임의 Python 실행(위험 — 작업 저장 후 사용), Poly Haven(키 불필요), Sketchfab·Hyper3D(API 키 필요) | glama 목록(`glama.ai/mcp/servers/ldxme3gss4`)은 **`wenyen-hsu/blender-mcp` 포크**의 페이지이고 릴리스 노트 **1.2.0**. 요청에 있던 1.5.5 는 어느 쪽에서도 못 봄 — 버전 출처 불일치 `미검증`. 원작자 저장소 `ahujasid` 계열은 페이지 요약이 패키지명이 `mcp-for-blender` 로 바뀐 듯 적었으나 요약기 출력이라 **설치 전 저장소에서 직접 확인**. 비공식 미러 주의 |
| **Hunyuan3D 2.1** (Tencent) | 오픈소스 이미지 → 3D(형상 + 질감) | 공식 README(P1): **형상 10GB · 질감 21GB · 형상+질감 합계 29GB VRAM**, 2025-06-13 공개, 가중치·학습 코드 공개 | "형상+질감 약 12GB" 는 **공식 수치와 다름 → 사용 금지**. codersera 블로그(2차)는 한 페이지 안에서 29GB·10/21GB(공식과 일치)와 6/8GB(최소 요구, 저VRAM 변형 포함)를 섞어 적음. 2.0 이하·커뮤니티 저VRAM 포크(Hunyuan3D-2GP 등)의 실측은 `미검증`. RTX 12GB 환경 실행 가능 여부는 이 머신에서 안 돌려 봄 |
| **Poly Haven** | CC0 HDRI·질감·모델 | BlenderMCP README가 "무료 CC0, 키 불필요" 로 소개(2차). 사이트 라이선스 문구 직접 확인은 안 함 | `미검증` — 사용 전 polyhaven.com 라이선스 페이지 확인 |

- **근거** (수집 2026-10-10): [github.com/sparkjsdev/spark](https://github.com/sparkjsdev/spark) README(P1) · [radiancefields.com/world-labs-previews-spark-2.0](https://radiancefields.com/world-labs-previews-spark-2.0) (P3, 날짜 모순) · [glama.ai/mcp/servers/ldxme3gss4](https://glama.ai/mcp/servers/ldxme3gss4) (P3, 포크 목록) · [github.com/ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) (P1이어야 하나 페이지 요약이 불안정 → 기능 목록만 채택) · [github.com/Tencent-Hunyuan/Hunyuan3D-2.1](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1) (P1) · [codersera.com Hunyuan3D 설치 글](https://codersera.com/blog/set-up-hunyuan3d-2-on-windows-a-step-by-step-guide/amp/) (P4 — 한 글 안에서도 수치 상충, 인용 금지). 모든 페이지는 요약 도구를 거쳐 읽었고 원문 전체 대조는 아니다.
- **적용**: 미적용. 설치는 대표님 승인 후([installed.yaml](../../../main/installed.yaml) 등록 절차). `stale` 기준: 도구·버전 90일 → 재검증 2027-01-08.

<!-- skills:start -->
관련 스킬: [animation-vocabulary](skills/animation-vocabulary/SKILL.md), [impeccable](skills/impeccable/SKILL.md)
<!-- skills:end -->
