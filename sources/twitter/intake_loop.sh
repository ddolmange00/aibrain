#!/usr/bin/env bash
# intake 자율 루프 (주간 cron) — 좋아요 수집→기존 배치 대비 신규만 분류→큐레이션 대기 마커.
# INTAKE_STANDARD §6. 결정론 구간만 무인 실행; AI 큐레이션·분배(3~5단계)는 다음 세션이 마커를 보고 수행.
# 수동 실행: ./intake_loop.sh [handle] [max]
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
HERE="$(cd "$(dirname "$0")" && pwd)"
HANDLE="${1:-ddolmange00}"
MAX="${2:-200}"
DATE="$(date +%F)"
LOG="$HERE/loop.log"

log() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }

log "루프 시작 (handle=$HANDLE max=$MAX)"

# 1. 수집 (인증 없으면 기록 후 종료 — 무인 환경에서 조용히 실패하지 않기)
if ! twitter status >/dev/null 2>&1; then
  log "SKIP: twitter 미인증 — agent-reach doctor 확인 필요"
  exit 0
fi
# 배치명: 같은 날 재실행 시 기존 분류본을 덮어쓰지 않도록 유니크 보장 (버그 교훈 2026-07-02)
BATCH="likes-$DATE"
if [ -e "$HERE/classified/$BATCH.index.json" ] || [ -e "$HERE/raw/$BATCH.json" ]; then
  BATCH="likes-$DATE-$(date +%H%M)"
fi
RAW="$HERE/raw/$BATCH.json"
mkdir -p "$HERE/raw"
twitter likes "$HANDLE" -n "$MAX" --json -o "$RAW" >/dev/null

# 2. 기존 전 배치(index.json) 대비 신규만 남기기 (dedup)
NEW_COUNT=$(python3 - "$RAW" "$HERE/classified" <<'EOF'
import json, sys, glob, os
raw_path, classified_dir = sys.argv[1], sys.argv[2]
seen = set()
for p in glob.glob(os.path.join(classified_dir, "*.index.json")):
    for items in json.load(open(p, encoding="utf-8")).values():
        for it in items:
            if it.get("id"):
                seen.add(str(it["id"]))
tweets = json.load(open(raw_path, encoding="utf-8"))
data = tweets.get("data", tweets) if isinstance(tweets, dict) else tweets
fresh = [t for t in data if str(t.get("id")) not in seen]
if isinstance(tweets, dict):
    tweets["data"] = fresh
    out = tweets
else:
    out = fresh
json.dump(out, open(raw_path, "w", encoding="utf-8"), ensure_ascii=False)
print(len(fresh))
EOF
)
log "수집 완료: 신규 $NEW_COUNT 건 (중복 제외)"

if [ "$NEW_COUNT" -eq 0 ]; then
  rm -f "$RAW"
  log "신규 0 → raw 제거, 종료"
  exit 0
fi

# 3. 1차 분류 (keyword 자동 — manual_map 없는 C급 초안)
python3 "$HERE/classify.py" "$RAW" --out "$HERE/classified/$BATCH" >/dev/null
log "1차 분류 완료: classified/$BATCH.{md,index.json}"

# 4. 큐레이션 대기 마커 — 다음 aibrain 세션이 이걸 보고 3~5단계(큐레이션→분배→archive) 수행
MARKER="$HERE/classified/PENDING_CURATION.md"
{
  echo "# 큐레이션 대기 (intake 루프 자동 생성)"
  echo
  echo "- 배치: $BATCH (신규 $NEW_COUNT 건, keyword 1차 분류만 — C급 초안)"
  echo "- 다음 작업(INTAKE_STANDARD 3~5단계): manual_map 1패스 큐레이션 → 재분류 → material/from-likes.md 배치 섹션 분배 → raw를 sources/archive/twitter-raw-likes.tar.gz 편입 → 이 마커 삭제"
  echo "- 생성: $(date '+%F %T')"
} > "$MARKER"
log "마커 생성: $MARKER — 세션 픽업 대기"
