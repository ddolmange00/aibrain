---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, video]
parent: create
---
# create/video — 영상편집·제작 (백과사전 표지)

> 코드/CLI·AI 영상 도구. 로컬-우선(무료·미전송) A급 우선, 클라우드·유료는 명시. ⚠️ 2026-07-12 조사분은 mac(M4) 전제 — mlx-whisper 는 **mac 전용**, win 주력 머신은 whisper.cpp(CUDA)·faster-whisper 경로. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). 도구 설치 = 승인 후([installed.yaml](../../../main/installed.yaml)).

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### ffmpeg — 편집 핵심 (A·로컬)
- **정의**: 자막 번인·자르기·인코딩·리사이즈·크롭의 만능 CLI.
- **핵심**: 모든 영상 워크플로의 백본 · 로컬·안전 · 자막 번인 `ffmpeg -i in.mp4 -vf "subtitles=sub.srt" out.mp4`.
- **근거**: `brew install ffmpeg` — 현행.
- **적용**: installed.yaml 등록 후보. 짧폼·자막·합성 최종 단계.

### Auto-Editor — 무음·정지 자동컷 (A·로컬)
- **정의**: 긴 영상의 무음·정지 구간을 자동 제거하는 CLI(v31.2.0, 2026-07).
- **핵심**: 로컬·public domain · ⚠️ **pip 지원 중단**(Nim 재작성) → `brew install auto-editor`.
- **근거**: github.com/WyattBlue/auto-editor — 현행.
- **적용**: 긴 영상→짧폼 1단계.

### mlx-whisper · whisper.cpp — 자막·트랜스크립트 (A·M4)
- **정의**: 로컬 음성→자막. mlx-whisper=M4 GPU 가속, whisper.cpp=크로스플랫폼 native.
- **핵심**: 로컬·미전송 · **mlx-whisper가 M4서 whisper.cpp보다 빠름**(수치는 블로그 벤치 `unverified` — 실기 벤치 권장).
- **근거**: pypi `mlx-whisper`(ml-explore) · github.com/ggml-org/whisper.cpp.
- **적용**: 기존 agent-reach transcribe(설치됨)가 자막 커버 → mlx-whisper는 **M4 가속 대안**으로만(속도 우위 시 승계, 중복 신설 아님).

### 키프레임 추출 → 시각 분석 (A·로컬)
- **정의**: 영상에서 장면전환·대표 프레임을 이미지로 뽑아 멀티모달 분석(자막만으론 못 읽는 화면 정보 확보).
- **핵심**: ffmpeg로 장면전환 추출 `ffmpeg -i in.mp4 -vf "select='gt(scene,0.4)'" -vsync vfr frames/%04d.png` 또는 N초 간격 샘플 → 프레임을 자막과 **병행 분석**. 다운로드(yt-dlp)·자막(mlx-whisper)은 기보유 → **프레임추출이 신규 갭**.
- **근거**: bradautomates/claude-video(★8.7k `/watch` 패턴의 프레임추출 아이디어, 2026-07-17 흡수) · ffmpeg scene filter.
- **적용**: 자막+프레임 병행 영상분석. ⚠️ `/watch` 통합 커맨드 신설은 과설계 — investigate 영상모드([references/channels.md](../../../main/skills/investigate/references/channels.md) §4-A)+ffmpeg 조합으로 충분(중복 신설 아님).

### Remotion — React 코드→영상 (A·로컬 렌더)
- **정의**: React 코드로 영상을 프로그래매틱 생성(데이터·자막·모션 배선).
- **핵심**: 앱 홍보영상·데이터 영상 최적 · Effects(v4.0.464+) 50+ 효과를 Claude Code로 제어 · ⚠️ **유료 라이선스**(회사 규모별 — 실사용 전 공식 약관 확인). 로컬 렌더는 안전.
- **근거**: github.com/remotion-dev/remotion · `npx create-video`.
- **적용**: 프로그래매틱 인트로·모션. MoviePy(B, 파이썬 합성)는 대안(유지보수 인력 부족 주의).

### AI 클라우드 급행 — Opus Clip · Descript · CapCut (⚠️유료·전송)
- **정의**: 롱폼→바이럴 짧폼 자동추출(Opus Clip)·텍스트기반 편집/더빙(Descript)·짧폼 캡션(CapCut).
- **핵심**: 빠르지만 **유료+영상 클라우드 업로드(데이터 전송)** · CapCut은 ToS 주의. 로컬로 되면 위 무료 스택 우선, 급하면 이쪽.
- **근거**: opus.pro · descript.com · capcut.com — 현행.
- **적용**: 로컬 스택으로 부족한 바이럴 편집만 선택적.

### 핵심 워크플로
- **정의**: 실제 되는 3개.
- **핵심**: ①**긴영상→짧폼(로컬·무료)**: yt-dlp/녹화→Auto-Editor 무음컷→mlx-whisper 자막→ffmpeg 번인+9:16 크롭. ②**앱 홍보영상**: OBS 녹화→Remotion 모션 렌더→ffmpeg 합성. ③**AI 급행**: 롱폼→Opus Clip 클립추출→CapCut 캡션(유료 감수 시).
- **근거**: 조사팀 검증(2026-07-12).
- **적용**: 화면녹화=OBS Studio(A·로컬·GPL-2.0).

## 기존 aibrain 매핑
- **yt-dlp**(설치됨)=소스 다운로드=워크플로 1 진입점 · **agent-reach transcribe**(설치됨)=자막 기본 커버. 이 문서=그 위 *편집·제작* 스택.
