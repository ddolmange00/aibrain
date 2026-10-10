---
name: motion-video
description: "코드로 모션 영상을 만드는 정석 — 런칭·홍보 영상, 로고·타이틀 애니메이션, 3D 제품 샷, 모션그래픽, 루프 GIF, 쇼릴, 데이터·설명 애니메이션을 HTML/three.js/Remotion/HyperFrames 코드로 짜서 프레임 단위로 렌더·검수·사운드·X용 내보내기까지. '모션 영상 만들어줘/런칭 영상/인트로 애니메이션 영상/로고 애니메이션/3D 제품 영상/루프 GIF/모션그래픽/영상으로 뽑아줘/mp4로 렌더' 류면 이 스킬. 경계: 앱·웹 화면 안의 UI 모션 다듬기는 improve-animations·review-animations·apple-design, 장면 연출 기획만이면 specify(T11 장면 비트표), 촬영본 편집·자막·컷은 create/video README 도구(ffmpeg·Auto-Editor), 슬라이드는 present."
---

# 모션 영상의 정석 (motion-video) — 누적 앵커

> 이 파일 = **절차·도구·경계**. 수치·근거·사례 지식은 [create/video](../../README.md) 장의 항목 문서가 정본이다 — [HyperFrames·엔진 선택](../../09-hyperframes.md) · [렌더 계약](../../10-코드-구동-모션-렌더-계약.md) · [지시형 모션 프롬프트](../../11-지시형-모션-프롬프트.md) · [모션 수치표](../../12-모션-수치표.md) · [랩 루프](../../13-랩-루프.md) · [사운드·루프·X 내보내기](../../14-코드-합성-사운드-루프-x-내보내기.md). 여기에 다시 베끼지 않고 링크한다.
> **누적 규칙**: 작업에서 얻은 새 함정·수정 지시는 해당 항목 문서(지식) 또는 이 파일 해당 절(절차)에 머지한다. 새 파일 금지. 성공한 수정은 렌더 계약 줄로 승격한다.
> 핵심 명제: 모델의 기본 룩은 형용사에 산다. 형용사를 수치로 바꾸고, 프레임 번호로 고친다. "원 프롬프트"는 결과가 아니라 초안이다.

## 0. 착수 게이트 — 브리프를 수치로 고정
작업 전에 아래를 확정해 작업 폴더의 `SPEC.md`(또는 HTML 상단 주석)에 적는다. 대표님이 안 준 항목은 기본값을 쓰고 보고에 명시한다. 영상의 목적(GOAL)과 소재(제품·문구·브랜드 자산)만은 추측하지 말고 묻는다.

| 항목 | 기본값 |
|---|---|
| GOAL — 시청자가 느끼거나 할 일 한 문장 | 필수(질문) |
| 용도·플랫폼 | X 게시물 |
| 캔버스 | 16:9 1920×1080 · 1:1 1080×1080 · 4:5 1080×1350 · 9:16 1080×1920 중 선택. 첫 프레임 전에 고정 |
| 길이 × fps = 총 프레임 · 루프 여부 | 6초 × 60fps = 360, 루프 |
| 사운드 | 있음(코드 합성). 피드는 무음 재생이 기본이라 그림만으로 성립해야 함 |
| 브랜드 | hex 팔레트 + 강조색 1개, 서체·굵기·크기·자간 |

## 1. 엔진 판정
[HyperFrames](../../09-hyperframes.md) 항목의 엔진 선택 규칙을 따른다. 요약: 10초 미만 단일 아이디어 = 순수 HTML(+Canvas/WebGL), 시리즈·템플릿·데이터 = Remotion, GSAP식 웹 사고 = HyperFrames, 3D = three.js(버전 고정 importmap). **이 스킬의 렌더러(§3)는 순수 HTML/three.js 경로용**이다. Remotion·HyperFrames는 각자의 CLI로 렌더하고(`npx remotion render`, `npx hyperframes render`), 설치는 대표님 승인 후에 한다.

## 2. 스펙 → 구현
1. **SHOTS부터 쓴다**: 프레임 구간 · 샷당 주연 동작 1개 · 넘김(기본 = 비트 위 하드컷). 연출 기획이 따로 필요하면 [specify](../../../../../main/skills/specify/SKILL.md) T11 장면 비트표를 먼저 쓰고 그것을 SHOTS로 옮긴다.
2. **템플릿을 전부 채운다**: [지시형 모션 프롬프트](../../11-지시형-모션-프롬프트.md)의 GOAL·OUTPUT·TIME·LOOK·MOTION·SHOTS·BANNED·QA(+3D면 MODEL·CAMERA). 형용사가 남아 있으면 수치로 바꾼다. BANNED에는 같은 문서의 금지 목록을 넣고 시작한다.
3. **렌더 계약을 지켜 구현한다**([렌더 계약](../../10-코드-구동-모션-렌더-계약.md)): 자체완결 HTML 1개, `window.renderAt(t)` 순수함수, `?t=`이면 rAF 루프 시작 금지, 비동기 준비가 있으면 끝에 `window.__ready = true`, 시드 PRNG만, 라이브러리 버전 고정.
4. **수치는 토큰 파일에서만**: [assets/motion.js](assets/motion.js)를 작업 폴더에 복사해 import한다(이징 cubic-bezier 함수형, 닫힌식 `spring(t, ζ, f)`, `seg`, `beatFrame`, 시드 `rng`, 루프 `phase`). 인라인 매직넘버 금지.
5. **이터레이션 보조**: `?debug`일 때 구석에 프레임 번호를 표시한다. 최종 렌더에서는 끈다. 캐릭터·로고는 비율 고정 줄을 둔다.

## 3. 렌더 — `scripts/render.mjs` (의존성 0)
설치된 Chrome을 DevTools 프로토콜로 직접 구동한다. npm 설치가 없고, 실제 GPU를 쓰고, 프레임을 정확하게 찍는다.

```bash
R=~/.claude/skills/motion-video/scripts/render.mjs
node $R anim.html 6 60 --size 1080x1080 --stills 0,84,85,180   # 검수 스틸 -> out/stills
node $R anim.html 6 60 --size 1080x1080 --range 80-90          # 구간만 -> out/frames
node $R anim.html 6 60 --size 1080x1080 --mp4 out/anim.mp4     # 전체 + H.264 High yuv420p CRF18 faststart
```
- 출력 첫 줄의 `GPU =`를 확인한다. 소프트웨어 렌더(SwiftShader 등)면 중단된다. 듀얼 GPU 노트북은 `--force_high_performance_gpu`로 외장 GPU를 쓴다(실측: 플래그 없으면 내장 AMD, 있으면 RTX 5070 Ti).
- `--workers K`(기본 4)는 Chrome 프로세스를 병렬로 띄운다. 실측(1080², 144프레임, RTX 5070 Ti): 1개 11.6fps · **4개 41fps** · 8개 21.5fps. 탭 병렬은 백그라운드 탭의 rAF가 멈춰서 hang이 나므로 쓰지 않는다. 워커 수와 무관하게 프레임은 바이트 동일하다(검증됨).
- 계약 위반은 크게 실패한다: `renderAt`도 CSS 애니메이션도 없으면 종료, 프레임이 `--timeout`(기본 30초) 안에 안 끝나면 종료. 임시 프로필·프로세스는 실패 시에도 정리된다.
- **셋업 확인**: `node $R ~/.claude/skills/motion-video/examples/loop.html 2 24 --out /tmp/mv-check`로 48프레임이 나오고 GPU 줄이 외장 GPU면 정상. 확인 후 출력은 지운다.

## 4. 랩 루프 — 렌더·관찰·수정 (보통 2~4라운드)
1. **스틸**: 샷 경계·히트 프레임마다 `--stills`로 뽑고 Read로 직접 본다. 각 스틸을 시청자 시점 한 문장으로 기술해 SHOTS와 대조한다.
2. **콘택트시트**: `ffmpeg -framerate 60 -i out/frames/%04d.png -vf "select='not(mod(n\,30))',scale=400:-1,tile=4x3" -frames:v 1 out/contact.png`. 간격은 총 프레임/12로 맞춘다. 두 개가 동시에 움직이는 프레임을 표시해서 위계를 고친다.
3. **노트는 프레임 번호와 수치로**: "84에서 피크가 늦음 → 2프레임 앞당김". "느낌" 피드백은 [모션 수치표](../../12-모션-수치표.md)의 번역 규칙으로 바꾼다. 한 라운드에 고칠 것은 1~2개로 제한한다.
4. **안 잡히는 버그**: 문제 프레임 앞뒤(예: 83·85)를 스틸로 뽑아 나란히 놓고 차이를 열거한 뒤 원인 줄만 고친다.
5. **측정 검수**(복잡한 작품): 장면 상태를 모든 프레임에서 읽어 SPEC 수치와 대조하는 감사 스크립트를 작품 옆에 둔다. 예: 레이블이 지정 프레임에 켜지는지, 착지 프레임에 발이 패드에 닿는지. 픽셀 수 차이 같은 측정이 감보다 정확하다.
6. 고친 부분만 다시 렌더한다(`--range`). 마지막에 전체를 렌더한다.

## 5. 사운드 — 들을 수 없으니 측정한다
[코드 합성 사운드](../../14-코드-합성-사운드-루프-x-내보내기.md) 항목의 규칙을 따른다(Web Audio 합성, 소리는 그림 +1프레임, 48kHz WAV, 약 -14 LUFS / -1 dBTP, 히트는 베드보다 3~6dB 위, 폰 대역 별도 측정).
- 이벤트 목록은 SPEC의 프레임 번호에서 만든다. 샘플 인덱스 = (프레임 + 1) × 48000 / fps.
- 라우드니스·true peak 측정: `ffmpeg -i mix.wav -af ebur128=peak=true -f null -` (요약의 I·True peak 확인).
- 먹스: `ffmpeg -i out/anim.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/final.mp4`. AAC가 true peak를 올리므로 WAV는 -2 dBTP 근처로 제한한다.
- 싱크 검증은 먹스된 MP4를 다시 디코딩해서 히트 피크와 프레임을 맞춰 본다. 귀로 판단하지 않는다.
- ⚠️ 오프라인 렌더(OfflineAudioContext → WAV 저장) 경로는 이 스킬에서 아직 실측하지 않았다. 첫 사운드 작업 때 검증하고 결과를 이 절에 머지한다.

## 6. 루프·내보내기
- 루프: 프레임 0~N-1만 렌더, `phase = frame/N` 정수 사이클, 프레임 0은 완성된 구도. 이음매 확인: `ffmpeg -stream_loop 2 -i out/anim.mp4 -c copy out/loop_check.mp4`를 만들어 이음매 앞뒤 스틸을 본다.
- X용 MP4 = render.mjs `--mp4` 출력 그대로(H.264 High·yuv420p·faststart).
- GIF(X Article·인라인 루프): `ffmpeg -framerate 24 -i out/frames/%04d.png -vf "scale=1200:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 out/anim.gif`. GIF는 24fps로 렌더한다. 실측(ffmpeg 9.0): 6초 144프레임 → 7.1MB, 지연 40ms×120 + 50ms×24로 자동 분배되어 정확히 6.000초(1/100초 반올림 함정은 이 버전에서 자동 해결). 15MB·350프레임 한도는 [14](../../14-코드-합성-사운드-루프-x-내보내기.md) 참조.

## 7. 영수증과 마감
- 작업 폴더 `RECEIPTS.md`에 첫 프롬프트(SPEC), 라운드별 수정 지시 원문, 사운드 지시를 그대로 남기고 창작 수정 횟수와 소요 시간을 적는다. 게시할 때 첫 답글에 붙일 수 있게 한다.
- 보고: 최종 파일 경로·해상도·프레임 수(ffprobe 실측)·GPU·라운드 수·남은 이슈. 렌더 중간 산출물(`out/frames`, 검수 스틸)은 최종본 확정 후 지운다(작업 재료 정리).

## 8. 경계 (오발동 방지)
- 앱·웹 화면 안의 인터랙션 모션(호버·전환·시트) → improve-animations(감사) · review-animations(diff 리뷰) · apple-design(스프링·제스처). 이 스킬은 **렌더된 영상 산출물**용이다.
- 장면 연출만 기획 → specify T11. 이후 제작하면 이 스킬로 넘어온다.
- 촬영본·화면녹화 편집, 무음컷, 자막 → create/video의 [ffmpeg](../../01-ffmpeg.md)·[Auto-Editor](../../02-auto-editor.md)·[whisper](../../03-mlx-whisper-whisper-cpp.md) 워크플로.
- 발표 슬라이드 → present. 차트 정지 이미지 → dataviz.
