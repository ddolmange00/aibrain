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
| **3. 2차 큐레이션** curate | manual_map 작성(AI 1패스 또는 대표님 검수) → `classify.py ... --map manual_map-<date>.json` | 정확도↑ index |
| **4. 분배** distribute | classifier_key → 새 3버킷 위치로 라우팅, 각 카테고리 `material/from-likes-<date>.md` 생성 | 도메인 material 갱신 |

## 왜 2단계(1차+2차)인가
1차 키워드는 빠르지만 **오분류**(예: "Claude=coding" 트윗이 stocks로). manual_map(idx→key)이 **정확도의 핵심** — 사람 검수 우선(`classify.py`가 manual 있으면 최우선 적용, 없으면 키워드). AI 큐레이션 1패스로 대량 교정 후 대표님 최종 확인.

## classifier_key → 분배 위치 (2축 구조)
| key | 위치 |
|---|---|
| stocks · crypto | `domains/invest/{stocks,crypto}/material/` |
| ai-coding · ai-models · **ai-agents** | `domains/ai/{coding,models,agents}/material/` |
| research · webtools | `main/skills/investigate/resources/` (조사=크래프트) |
| reference | `sources/reference/resources/` |
| misc | 미분배(classified 잔류, 재검토) |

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
# 분배: classifier_key → material (수동/스크립트)
```
