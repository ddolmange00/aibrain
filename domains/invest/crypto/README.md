# crypto

> 코인·크립토 — 코인선물 자동매매(CRYPTO_PROJECT) 자료. 점수화→등급화 PIPELINE 적용 도메인.
> 갱신: 2026-06-27 (멀티소스 스윕 1차 수집 — GitHub/Twitter/논문/YouTube/사이트 5채널).

## 수집 자산

- **[resources/CRYPTO_RESEARCH_INTAKE_2026-06-27.md](resources/CRYPTO_RESEARCH_INTAKE_2026-06-27.md)** — 5채널 멀티소스 스윕 종합. CRYPTO 5-컴포넌트(①시장분석~⑤포지션관리) 매핑 + novel/hype 판정 + 무료 데이터소스 후보 + 백로그 연결.

## ⭐ 교차수렴 핵심 (여러 채널 독립 합의)

1. **CVD/OI order flow = S/R 컨펌 레이어**(standalone 아님). transitory/permanent 2성분 — lagged return 통제 필수.
2. **Funding/basis = 가격 앵커 deviation**(crowding 아님). 단 funding-arb는 95% 청산 함정(base-rate).
3. **HMM 4-state regime**(대각공분산·VIX covariate, soft 유지).
4. **Factor parsimony > ML factor-hunt**(0-A·fee_edge 게이트 실증 지지).
5. **유동성 sweep-reclaim + VPVR S-R**.

## 🔌 즉시 배선 가능 무료 데이터소스

- **Coinalyze** `api.coinalyze.net/v1` — OI/funding/predicted-funding/liquidation/LSR history(무료, 키 필요).
- **Coin Metrics Community** `community-api.coinmetrics.io` — reference rates·on-chain(무료·키불요).
- → observe feature 갭(netflow/basis-deviation/liquidation-cluster) 메움. 정책1 read-only 경계 안.

## 수집 도구·재실행

```bash
# GitHub:   gh search repos "<query>" --sort stars --limit 12
# 논문/웹:  mcporter call 'exa.web_search_exa(query: "...", numResults: 6)'   # cwd=CRYPTO_PROJECT
# YouTube:  yt-dlp --extractor-args "youtube:player_client=android,web_safari,tv" --write-auto-sub --skip-download -o "/tmp/%(id)s" "<URL>"
# Twitter:  opencli twitter search "<q>" --product top --limit N -f yaml   # ✅복구(OpenCLI 브리지, 2026-06-27). twitter-cli search는 여전히 404
```

- 큐레이션 자산: instructions/ skills/ resources/ playbooks/ 에 정리.
- 원천(트위터 좋아요 등) 분류 결과: ../../../sources/ 의 *.index.json 에서 "crypto" key 로 조회.
