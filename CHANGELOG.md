# CHANGELOG — aibrain

> 닫힌 항목 한 줄. 증가만 한다. 열린 작업은 [PLAN.md](PLAN.md), 커서는 [aibrain/state/STATUS.md](aibrain/state/STATUS.md).
> 2026-09-15 신설. 이전 완료 기록은 `README.md` §0 대정리 목록·`guide/LEDGER.md`·`flow/team-os/plan.md` 체크박스·git 이력에 흩어져 있었고, 아래는 그것을 의미 단위로 요약한 것이다(원문 보존 — 지우지 않았다).

## 2026-09

- 2026-09-15 — 11개 팀 전원에 1차출처 기반 시니어 판정 기준 부여 (`f4b5f0b`)
- 2026-09-15 — `PROJECT_LAYOUT.md` 표준 신설: 루트 허용목록·계획 3파일·`docs/research`·커맨더센터 등록 (`342d76a`)
- 2026-09-15 — impeccable 3.12.0 글라스·반투명 재질 규칙 (`37de488`)
- 2026-09-15 — operating-knowledge 표면 + HTML 런처 + 즉답·코드지도 규칙 (`fdd177b`)
- 2026-09-15 — 문서 위생 게이트 `guide/GUIDE.md` §6 신설, 링크 무결성 실측(231파일·237링크·BROKEN 0)
- 2026-09-15 — 디자인 문법 실측판 `domains/create/web/design-grammar.md` 신설(레퍼런스 2장 픽셀 전수 계측)
- 2026-09-15 — **계획 3파일 신설: `PLAN.md`·`aibrain/state/STATUS.md`·`CHANGELOG.md` + 계획 화면 `docs/aibrainplan.html`**
- 2026-09-14 — PRINCIPLES 전면 재작성: 7단계 승인 흐름·11팀 편성·검수 등급·테스트 상한·지침 개정 규칙 (`cfed4e6`·`c3ba073`)
- 2026-09-14 — 데스크톱 Team OS 룸: 완료 작업·자료·교훈·11팀 baseline 표시 (`1568ddb`) + 작업 텍스트 UTF-16 계수 정합 (`2d5206e`)
- 2026-09-13 — Agent OS 인제스천 CLI(`work submit/evidence/review/complete/status`) + 8787 대시보드 재설계
- 2026-09-13 — `ReviewRejected`·promotion 3단 CLI·독립성 실비교 완결(node 111/111 · cargo 98 · 실런타임 18 이벤트)
- 2026-09-13 — 데크 러너 결함 수리(`clean_env`가 `SystemRoot`를 제거해 전량 무발동 오탐) + trigger-evals 62/62
- 2026-09-13 — X likes 2026-09 배치 졸업 + 정석 데크 루트 라우터화
- 2026-09-03 — 통합 검증기 10 PASS / 0 FAIL, exit 0 — pwsh 7 설치로 마지막 실패 해소
- 2026-09-03 — 팀 명부 8→11 미배선 해소: 11팀 서명 export가 전부 거부되던 live break 수리
- 2026-09-01 — **Team OS v1 13 Task 구현 완료** — WorkPacket·결정적 라우팅·CAS/멱등·바이트 증거·projection·doctor/backup
- 2026-09-01 — Team OS / Frontend Atlas 경계 복구: 자동 생성 표본 폐기, 승인 컬렉션 0건 초기화
- 2026-09-01 — Windows 설치 검증 사전결함 11건 근본 수리

## 2026-08

- 2026-08-31 — Team OS v1 기준선 실측 + 라우팅 평가 corpus(21케이스) + 통합 검증기 스캐폴드
- 2026-08-29 — 팀 룸·팀별 로컬 아카이브 + 서명 baseline 검증 + 원장 동시성·원자성 하드닝 (11커밋)
- 2026-08-28 — 증거 기반 Team Intelligence 계약 + 미신뢰 성장 fail-closed (`a0d156c`·`79b7025`)
- 2026-08-27 — 웹 구현 디자인 카탈로그 신설 (`71fd921`)
- 2026-08-17 — X 좋아요 81건 전수 검수 종결(승격 48·폐기 33·보류 0) + unlike 81/81 집행
- 2026-08-17 — invest 실물 정합 + 도메인 색인 스키마 교체(3열 → 파일수 + 슬롯)
- 2026-08-16 — 전 컨텐츠 신선도 감사 + X 좋아요 자동 intake 가동(154건 적재·status 계약)
- 2026-08-16 — aibrain-desktop(Tauri) 출시 + `aibrain-setup.exe` NSIS 설치본
- 2026-08-08 — Windows 2머신 공용화(`setup-windows.ps1`) + 로컬 AI 스택 운용 매뉴얼 실측 등재

## 2026-07 이전

- 2026-07-26 — 모델 정책 2층화(지휘관 / 일꾼) + 배선완결 원칙 신설
- 2026-07-12 — 하네스 정밀화 + 스킬 트리거 실측 도입(74% → 93%) + 전역 표준세트 14종 배포
- 2026-07-04 — 정석화 개편 · `sources/` 2단계 파이프 단순화
- 2026-07-03 — clean slate 대정리 — 4버킷 구조(`guide`·`main`·`sources`·`domains`) 확정
