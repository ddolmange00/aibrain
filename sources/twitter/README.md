# X 좋아요·조사자료 자동 유입

`intake.py`는 현재 aibrain Obsidian 볼트에 원천 자료를 멱등 적재합니다. 정본은
`sources/inbox/items/<source>/<stable-id>.md`이며 SQLite는 로컬 재생성 색인입니다.

## 명령

```powershell
# 기본: 설치된 twitter-cli로 좋아요 동기화
aibrain sync

# 최초 1회 — Cookie-Editor에서 로그인된 본인 x.com의 auth_token·ct0를
# 각각 복사해 숨김 프롬프트에 입력
aibrain auth-x-cli --screen-name ddolmange00

# Cookie-Editor JSON 파일을 쓸 수도 있음(가져온 뒤 임시 파일은 직접 삭제)
aibrain auth-x-cli --screen-name ddolmange00 --cookie-file <cookies.json>

# 쿨다운 무시 / CLI 안전 상한 200건
aibrain sync --force
aibrain sync --full --force

# 공식 유료 API는 선택형 backend — 자동 fallback 없음
aibrain auth-x --client-id <X_CLIENT_ID>
aibrain sync --backend api --max-pages 1

# X 공식 아카이브 ZIP 또는 data/like.js 초기 이관
aibrain import-x-archive <archive.zip>

# 조사 산출물 가져오기
aibrain ingest <research.md>
aibrain ingest <research.md> --category ai/coding

# 외부 프로젝트용 읽기 인터페이스
aibrain search "agent memory" --format json
aibrain get x:post:<id> --format json
```

## 계약

- 기본 수집은 `twitter-cli`의 읽기 전용 `likes` 명령입니다. API 크레딧을
  사용하지 않지만 private GraphQL에 의존하므로 X 변경 시 깨질 수 있고,
  고빈도 호출은 계정 제한 위험이 있습니다.
- 자동 실행은 12시간 쿨다운, 1회 100건이며 `--full`도 200건으로 제한합니다.
  실패하면 오류를 표시하고 중단하며 공식 유료 API로 자동 fallback하지 않습니다.
- 브라우저 쿠키 자동 추출은 하지 않습니다. 사용자가 명시적으로 제공한
  `auth_token`·`ct0`만 Windows DPAPI로
  `%LOCALAPPDATA%\aibrain\secrets.bin`에 암호화하고, `twitter-cli` 자식
  프로세스의 환경변수로만 전달합니다.
- 공식 `GET /2/users/{id}/liked_tweets`는 `--backend api`를 지정할 때만
  실행하며 사용량 과금 가능성을 실행 전에 표시합니다.
- 동일 source ID는 같은 파일을 갱신합니다. 다른 ID라도 의미 내용 해시가 완전히
  같으면 source provenance를 합쳐 한 항목으로 유지합니다.
- 임베딩/유사도는 자동 병합 판정에 쓰지 않습니다.
- 자동 분류는 기존 taxonomy를 우선합니다. 없는 분류는 로컬 Ollama가 제안하고
  신뢰도 0.8 이상으로 3회 반복돼야 활성화됩니다.
- 자동 원천은 비공개 로컬 자료입니다. 검증된 지식만 `domains/<주제>/README.md`
  `⭐ 핵심`에 중복 확인 후 승격합니다.

X와 twitter-cli 모두 정확한 좋아요 누른 시각을 제공하지 않으므로
`captured_at`/`last_seen_at`은 aibrain이 관측한 시각입니다.
