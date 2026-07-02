---
type: instruction
status: active
updated: 2026-07-02
tags: [aibrain, intake, sources, classify, distribute, pipeline]
---

# 자료 분배 파이프라인 (INTAKE_STANDARD — 원천 수집→분류→분배)

> 트위터 좋아요 등 외부 원천을 수집→분류→**카테고리별 material로 분배**하는 aibrain 전용 프로세스.
> 도구: `sources/twitter/{fetch_likes.sh,classify.py}` · 분류규칙 `sources/taxonomy.json`. 위치 규약 = [CATEGORY_STANDARD](CATEGORY_STANDARD.md).

## 4단계
| 단계 | 명령/작업 | 산출 |
|---|---|---|
| **1. 수집** fetch | `sources/twitter/fetch_likes.sh ddolmange00 <N>` (twitter CLI 인증 필요) | `sources/twitter/raw/likes-<date>.json` |
| **2. 1차 분류** classify | `classify.py raw/... --out classified/likes-<date>` (taxonomy 키워드 점수) | `classified/likes-<date>.{md,index.json}` |
| **3. 2차 큐레이션** curate | manual_map 작성(AI 1패스 또는 대표님 검수) → `classify.py ... --map manual_map-<date>.json` + **A/B/C 등급화** | 정확도↑ index |
| **4. 분배** distribute | classifier_key → 3버킷 위치로 라우팅, 각 카테고리 `material/from-likes.md`에 **배치 섹션(`## 배치 <date>`, 최신이 위) 추가** — 날짜별 새 파일 생성 금지 | 도메인 material 갱신 |
| **5. 압축 보관** archive | 분배 완료된 raw JSON → `sources/archive/twitter-raw-likes.tar.gz`에 추가(`tar` 갱신) 후 `raw/`에서 제거. LEDGER status=absorbed 확인 | live 표면 = 큐레이트 산출물만 |

## 왜 2단계(1차+2차)인가
1차 키워드는 빠르지만 **오분류**(예: "Claude=coding" 트윗이 stocks로). manual_map(idx→key)이 **정확도의 핵심** — 사람 검수 우선(`classify.py`가 manual 있으면 최우선 적용, 없으면 키워드). AI 큐레이션 1패스로 대량 교정 후 대표님 최종 확인.

## classifier_key → 분배 위치 (2축 구조)
| key | 위치 |
|---|---|
| stocks · crypto | `domains/invest/{stocks,crypto}/material/` |
| ai-coding · ai-models · **ai-agents** | `domains/ai/{coding,models,agents}/material/` |
| research · webtools | `main/skills/investigate/resources/` (조사=크래프트) |
| reference | `sources/reference/` |
| misc | 미분배(classified 잔류, 재검토) |

## A~B급만 보존 (대표님 정책 2026-07-02)
- 분배 시 material에는 **A(즉시 사용 도구/데이터)·B(가이드·방법론·검증 필요)만** 기재한다.
- **C급(인용·티저·미검증 수익주장·하이프)은 브레인에 남기지 않는다** — 분배 생략(raw가 `sources/archive/`에 있으므로 무손실, 필요 시 복원 가능).
- 판정 기준: 직접 산출물(코드·데이터·문서)이 있는가? 없으면 C. 수익 주장은 검증 전 항상 C(base-rate: 생존편향 기본 가정).

## 카테고리 거버넌스 (신설 = 검수 필수)
- **기존 강제끼워맞추기 금지.** 좋아요가 기존 카테고리에 안 맞고 **한 테마로 N건(대략 ≥10) 반복**되면 **새 카테고리 후보** — 근거(건수·예시)와 함께 **대표님께 제안→승인 후** `taxonomy.json` 키 추가 + 폴더 생성([CATEGORY_STANDARD](CATEGORY_STANDARD.md) 양식).
- taxonomy.json 키는 신중히(classify.py·기존 분배 영향). 승인된 키만 추가.

## 재실행
```bash
export PATH="$HOME/.local/bin:$PATH"
sources/twitter/fetch_likes.sh ddolmange00 200
python3 sources/twitter/classify.py sources/twitter/raw/likes-<date>.json \
  --map sources/twitter/classified/manual_map-<date>.json \
  --out sources/twitter/classified/likes-<date>
# 분배: classifier_key → material/from-likes.md 배치 섹션 추가 (수동/스크립트)
# 완료 후: raw JSON을 sources/archive/twitter-raw-likes.tar.gz 에 편입, raw/ 정리 (§5)
```

## §6 자동 루프 (2026-07-02 신설 — Loop Engineering 파일럿)
- **주간 cron**(월 09:00): `sources/twitter/intake_loop.sh` — 수집→**기존 전 배치 dedup(신규만)**→1차 분류→`classified/PENDING_CURATION.md` 마커. 신규 0이면 조용히 종료. 로그 = `sources/twitter/loop.log`.
- **세션 픽업**: aibrain 세션 시작 시 `PENDING_CURATION.md`가 있으면 3~5단계(큐레이션→분배→archive)를 제안·수행 후 마커 삭제. AI 큐레이션은 무인 실행하지 않는다(권한·품질 — 세션 내에서만).
- 배치명은 유니크 보장(`likes-<date>[-HHMM]`) — 같은 날 재실행이 기존 분류본을 덮어쓰지 않는다.

## 수명주기 (완료물 정리 규약 — 2026-07-02 신설)
- **원천 raw**(트위터 JSON, vendored repo clone 등)는 분류·흡수 **완료 후 live 표면에 두지 않는다** → `sources/archive/<이름>.tar.gz` 압축 + live에는 **요약 카드**(`material/<이름>.md`: 무엇/왜 흡수/핵심 참고 지점/archive 경로/풀기 명령)만.
- **상태 SSOT = LEDGER**(absorbed/pending/context/rejected × maturity A~D). 카드 frontmatter `status: archived`는 "원본이 압축 보관됨" 표시.
- **중복 배치 파일 금지** — 같은 산출 유형은 파일 하나에 배치 섹션으로 누적(예: `from-likes.md`).
