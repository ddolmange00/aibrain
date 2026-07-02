#!/usr/bin/env bash
# 트위터 좋아요를 받아 raw/ 에 날짜별로 저장한다.
# 의존: agent-reach 로 활성화된 twitter-cli (twitter status 로 로그인 확인)
# 사용: ./fetch_likes.sh [handle] [max]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
HANDLE="${1:-ddolmange00}"
MAX="${2:-100}"
DATE="$(date +%F)"
OUT="$HERE/raw/likes-$DATE.json"
# 같은 날 재실행 시 덮어쓰기 방지 (intake_loop.sh와 동일 가드)
[ -e "$OUT" ] && OUT="$HERE/raw/likes-$DATE-$(date +%H%M).json"

twitter status >/dev/null || { echo "Twitter 미인증. agent-reach doctor 확인"; exit 1; }
twitter likes "$HANDLE" -n "$MAX" --json -o "$OUT"
echo "saved: $OUT"
echo "다음: python3 $HERE/classify.py $OUT --out $HERE/classified/likes-$DATE"
# 북마크도 쓰면(현재 0건):
# twitter bookmarks -n "$MAX" --json -o "$HERE/raw/bookmarks-$DATE.json"
