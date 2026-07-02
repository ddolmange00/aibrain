---
type: idea
status: promoted (from-likes 2026-07-02 A급 승격) — 검증 전
maturity: B
---

# TimesFM 변동성 예측 feature — 검증 계획 (2026-07-02)

> Google TimesFM(zero-shot 시계열 예측, 오픈소스)을 CRYPTO_PROJECT 변동성/regime feature로 쓸 수 있는지 백테스트로 판정한다.
> 출처: @TugserOkur·@nicos_ai (from-likes, 크립토 변동성 예측 명시). 관련 기보유 자산: HMM regime 논문(LEDGER §1-b)·IMP-021 regime_preset.

## 검증 설계 (P0 정밀 게이트 — 선언 아닌 실행 가능 기준)
1. **데이터**: CRYPTO_PROJECT 기존 캔들 저장분(신규 수집 불필요). 대상: BTC/ETH 1h, 최근 18개월.
2. **과제**: t 시점에서 t+24h realized volatility 예측.
3. **베이스라인 2개**(이겨야 채택): ① EWMA realized vol (현행 유사) ② HMM 4-state regime 조건부 vol.
4. **지표**: MAE + 방향(상승/하락) 정확도 + rank IC. **walk-forward**(6개월 학습창 롤링, lookahead 금지 — 엔진 S0 항목).
5. **채택 기준**: 두 베이스라인 대비 IC 유의 개선(p<0.05) + 최근 6개월 구간에서도 유지(과적합 가드, 원칙 G).
6. **경계**: feature 추가는 관측(observe)층까지만 — 포지션 로직 변경은 별도 item + 리스크 게이트.

## B급 병기 (검증 후)
- **Open Interest 리버설/브레이크아웃** (@KoroushAK) — 기존 CVD·펀딩 신호와 결합할 OI 축. observe feature 후보(무료 소스: Coinalyze, LEDGER §1-b 기배선).
