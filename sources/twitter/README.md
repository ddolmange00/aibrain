# sources/twitter — 좋아요 수집·분류

사용자(@ddolmange00)는 **북마크 없이 좋아요만** 사용. 북마크 수집은 비활성.

## 파일

| 파일 | 역할 |
|---|---|
| `fetch_likes.sh` | twitter-cli 로 좋아요를 `raw/likes-<날짜>.json` 에 저장 |
| `classify.py` | `sources/taxonomy.json` + manual_map 으로 분류 |
| `raw/` | 원본 JSON 스냅샷 (수집 시 생성 → 분류·분배 **완료 후** `sources/archive/twitter-raw-likes.tar.gz`로 압축 이동, INTAKE_STANDARD §5) |
| `classified/likes-<날짜>.md` | 카테고리별 그룹 (자동 생성) |
| `classified/likes-<날짜>.index.json` | 기계용 색인 (도메인 key 부여) |
| `classified/likes-<날짜>.curated.md` | 사람이 다듬은 풍부본 |
| `classified/manual_map-<날짜>.json` | 사람 검수 분류(인덱스→카테고리). keyword 추정보다 우선 |

## 워크플로우

```bash
# 1) 수집 (twitter status 로 로그인 확인됨)
./fetch_likes.sh ddolmange00 200

# 2) (선택) 새 스냅샷용 manual_map 작성 — 없으면 keyword 자동분류만 적용
# 3) 분류
python3 classify.py raw/likes-<날짜>.json \
  --map classified/manual_map-<날짜>.json \
  --out classified/likes-<날짜>
```

## 분류 정확도

- manual_map 있는 항목 = 사람 검수(정확). 없으면 keyword 추정(초안 C급).
- 새로 수집하면 자동분류 결과를 훑어보고 틀린 것만 manual_map 에 덮어쓰면 됨.
- 카테고리/키워드 조정은 `../taxonomy.json` 에서.
