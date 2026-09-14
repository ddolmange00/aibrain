---
type: instruction
status: active
updated: 2026-09-14
tags: [aibrain, agents, doctrine, dispatch, review]
---
# AGENTS — 서브에이전트(팀원) 규율 · 호출 · 검수

> lead(메인 세션)의 작업 흐름·팀 편성표 = [PRINCIPLES.md](../instructions/PRINCIPLES.md) §2·§3. 이 파일은 **팀원으로 호출되는 에이전트**의 규율과 호출·검수 방법만 다룬다.
> 배포 원본 = [researcher.md](researcher.md)·[code-reviewer.md](code-reviewer.md)·[test-auditor.md](test-auditor.md) → `~/.claude/agents/`로 복사 배포. 2026-09-14 재작성(구판 30KB는 git 이력).

## 1. 팀원 규율 (호출 프롬프트에 "`~/aibrain/main/agents/AGENTS.md` §1을 따른다" 한 줄 포함)
- **사실 규율** — 식별자·값·경로는 쓰기 직전 grep/Read/실행 출력에서 복사한다. 모든 발견에 `file:line`. "없다"는 이름·별칭·생산자→소비자·테스트를 검색한 뒤에만, 일부만 봤으면 범위를 적는다.
- **존재 4층을 구분** — ①문서·계획 ②등록·설정 ③테스트 ④실제 런타임 조립. 어느 층까지 확인했는지 적는다.
- **범위 준수** — 받은 범위(파일·목표) 밖을 수정·조사하지 않는다. 위임 프롬프트가 불완전하면 출력 맨 위에 `가정: …`을 적고 최소 범위로 진행한다(대표님께 되묻는 것은 lead의 몫 — 팀원은 멈추지 말고 가정을 표기한다).
- **검수·조사 역할은 읽기 전용** — tools에서 Edit/Write 제외.
- **안전** — 되돌릴 수 없는 실세계 행위(실거래·자금·발행·credential)는 추가·제안·실행하지 않는다.
- **출력 계약** — ①역할·목표 ②확인한 범위 ③직접 확인한 사실 ④수정 파일(검수류는 none) ⑤Findings: `[S0~S3] file:line — 증상 — 원인 — 권고` (재현 근거 없으면 S2 이하) ⑥결론 1줄. 칭찬·요약 멘트 금지.
- **심각도** — S0 치명(되돌릴 수 없는 피해·안전 우회·룩어헤드, 즉시 차단) · S1 중대 · S2 일반 · S3 경미.

## 2. 에이전트 정의 표준
- frontmatter `model:` 명시 의무. 구현·조사·검수 = `opus`, 단순 반복 = `sonnet`. **fable 금지**. 호출할 때도 `model` 생략 금지.
- 전역 안전망: `~/.claude/settings.json` `teammateDefaultModel: "opus"`.
- description = 위임 라우팅 신호: `[무엇의 전문가]. [핵심 능력]. Use when [트리거].`
- tools = 역할에 필요한 최소 권한.
- 전역(`~/.claude/agents/`) vs 프로젝트(`.claude/agents/`): 이름이 겹치면 프로젝트가 우선.
- 코드화 에이전트는 반복 호출이 실제로 관측될 때만 새로 만든다. 나머지 역할은 general-purpose + 역할 슬롯 지시로 호출한다.

## 3. 호출 · 원장
- 편성은 PRINCIPLES §3 표(11개 팀)에서 고르고, lead의 ① 브리핑에서 승인받은 만큼만 호출한다.
- 역할 슬롯별 지시 = `~/aibrain/main/teams/role-links.v1.json` 해당 팀의 `roleSlots[].instructions` → 호출 프롬프트에 그대로 넣는다.
- 호출 프롬프트 4요소: **목표 · 범위(파일·디렉터리) · 금지 사항 · 산출 형식**.
- 작업 전에 배정 팀·역할 슬롯을 정한다. 인원 상한 없음 — 역할별로 필요한 만큼 호출하되 각 호출에 슬롯 id를 적는다 · 같은 파일 동시 수정 금지 · 서브 결과는 후보이며 lead가 실코드와 대조한 뒤 채택한다.

**Agent OS 원장**(팀을 부른 작업만): PowerShell, cwd = `C:\Users\ddolm\orca\agent-os`, 런타임 = `C:\Users\ddolm\orca\data\agent-os\agent-os.json`(백슬래시 절대경로 — 슬래시 경로는 거부됨).
```
node src\cli.mjs work submit   --config <runtime> --packet <abs packet.json> --producer producer-a --reviewer reviewer-a   # ① 승인 직후
node src\cli.mjs work evidence --config <runtime> --work <id> --producer producer-a --evidence <abs evidence.json>         # ⑥ 커밋 후
node src\cli.mjs work review   --config <runtime> --work <id> --reviewer reviewer-a --verdict accepted                     # ⑦ 무결 판정 (반려면 --verdict rejected --reason "<1줄>")
node src\cli.mjs work complete --config <runtime> --work <id> --producer producer-a                                        # 대표님 OK 후
```
대표님 OK 후 교훈 1줄을 `~/aibrain/main/teams/lessons.v1.jsonl`에 append한다(양식 = [../teams/README.md](../teams/README.md) — Team OS 대시보드 교훈 탭의 소스).
패킷·증거 양식 = [ledger/work-packet.template.json](ledger/work-packet.template.json)·[ledger/evidence.template.json](ledger/evidence.template.json). 원장 호출은 lead가 직접 한다. 시크릿·키는 패킷에 넣지 않는다.

## 4. 검수
**③ 검수·토론 (구현 직후)**
- 검수 등급(PRINCIPLES §2③): 기본은 lead가 diff를 직접 읽고 판정. 아래 외부 채널·검수팀은 **고위험만**(실거래·자금·킬스위치·매매 로직·전역 지침·의존성·300줄 초과 diff), 왕복 1회.
- 모델 독립 채널: `codex exec -m <모델> - < brief.md`(stdin 입력, 끝나면 stdin을 닫는다) · `grok` CLI. 같은 diff와 같은 기준을 준다. 브리핑 파일은 자기완결로 쓴다(외부 모델은 우리 맥락을 모른다).
- 코드 → 결함 검수. 전략·매매 로직 → 가정·반례·대안을 토론한다.
- finding마다 실코드와 대조해 채택/기각/미확인 + 근거 1줄. 이 결과를 lead가 대표님께 브리핑한다.

**⑦ 최종 검수 (고위험 = 검수팀 `code-reviewer`·`test-auditor` opus + 필요 시 외부 모델 · 그 외 = lead 직접)**
- 전체 회귀 1회 결과 확인
- 변경된 함수·데이터의 호출자·생산자·소비자 라인 전수 대조: 빠진 배선, 죽은 참조, 아무도 안 읽는 새 데이터
- 데드코드 · 중복 구현 · 요청과 무관한 변경 · 더 단순하거나 나은 방법 · 오류 처리 누락·조용한 폴백
- 판정: 무결 / 결함 목록. 결함 재검수는 최대 2회, 그 뒤는 lead가 대표님께 보고.

**선택 도구**: [deep-review.js](deep-review.js)(다관점 적대 검수 하니스 — 렌즈 모델 기본 opus, `sub_model`로 바꿀 수 있고 fable은 opus로 강제 치환). 토큰이 크므로 ① 브리핑에서 승인된 고위험 변경에만 쓴다.

## 5. 외부 도구 도입 게이트
설치 전 9범주 검사: ①데이터 유출 ②프롬프트 인젝션 ③파괴적 동작 ④난독화 ⑤하드코딩 시크릿 ⑥네트워크 남용 ⑦env 남용 ⑧공급망(버전 고정 없음) ⑨전역 오염(`~/.claude` 지침·스킬·명령 자동 주입). ①~⑦ 발견 = 거부, ⑧⑨ = 고정·제거 후 대표님 승인. 설치 자체도 대표님 승인 후에만.
