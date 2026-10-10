---
name: investigate
description: "웹·논문·GitHub·X/유튜브/레딧을 훑어 근거를 모으고 교차검증할 때(리서치·팩트체크·시장/도구 조사·'정석이 뭐냐'). 여러 소스를 봐야 하면 가벼워 보여도 이 스킬. 단일 문서 1회 확인엔 불필요."
---

# 자료조사의 정석 (investigate) — 루트는 라우터, 상세는 references/

> **완료 정의**: 주장별 verdict(CONFIRMED/단일출처/반증됨/미확인) + 근거 등급(P1~P4) + 출처 인용 종합을 냈을 때. 지식형 결과는 sources 파이프(§7)에 적재해야 종결.

> 이 무브의 절차·도구·호출 계약은 이 폴더(루트 + [references/](references/))에 있다. 다른 컴퓨터로 옮길 때 이 폴더(+`main/agents/`·`main/installed.yaml`)만 있으면 재현된다.

## 1. 언제
"X가 뭐지/최신 상태/근거 자료" · 경쟁·도구 조사 · 팩트체크. 웹·소셜·논문·repo를 fan-out한다. 예: `invest/crypto × investigate`(코인 자료수집), `ai/models × investigate`(무료 API 조사). 내부 코드 구조·"이 동작 이미 있나"는 이 스킬이 아니라 Explore·`researcher` 에이전트 담당.

## 2. 절차 골격 (상세 = [references/procedure.md](references/procedure.md))
0. **도구 가용성 먼저** — `moli --version`·`agent-reach doctor --json`. 없는 도구는 없다고 인정하고 폴백. Windows는 `$env:TEMP`·`python`·PowerShell 파이프.
1. **질문 구체화** — 범위·판정기준, 넓으면 하위 질문 분해.
1.5. **aibrain 자체 지식 먼저** — `rg -i "<핵심어>" ~/database/domains ~/database/guide/LEDGER.md -l` → `~/database/llms.txt`(책→장→문서 목록)와 해당 장의 항목 문서 정독. 있으면 1차 근거, 외부는 빈 곳·최신성만.
2. **다모달 스윕(병렬)** — 웹 검색(`moli-websearch`)·repo·논문·소셜·**영상(1급 채널)**. 한 각도 0건 ≠ 부재. 창의적 소싱 3채널(인접 분야·1차 목소리·아무도 안 보는 곳).
3. **정독** — 1차 출처 본문을 `moli-webfetch`로 실제로 가져와 읽는다(요약 금지). 빈 본문이면 크롤러 UA 재시도 1회(robots·약관 범위 — procedure.md).
4. **적대 교차검증** — 주장별 CONFIRMED(≥2 독립출처)/단일출처/반증됨/미확인 + 증거 1줄. 수치는 1차 페이지 재확인. **판정 기준(출처 등급 P1~P4·독립 출처 정의·강등/승격 사유·반증 탐색 의무·수치 재현 3단계·벤더 벤치 6검사) = [references/procedure.md §6](references/procedure.md)** — 이 등급 체계가 aibrain 전 스킬의 근거 등급 정본이다. verdict만 붙이고 등급을 안 적으면 미완이다.
5. **인용 종합** — 결론 + 주장별 출처·근거, 미확인은 `unverified`. 주장 1줄 형식 = `[verdict] [P1~P4] 주장 — URL(수집 시각) — 반증 탐색 결과`. 비교·최상급 주장은 **조회 날짜 없이 쓰지 못한다**(§6-5).

## 3·4. 장비 — 호출 계약만 여기, 상세는 참조
```
⓪ 내 뇌 먼저(aibrain rg) → ① moli-websearch(검색) → ② moli-webfetch(본문) → ③ blocked면 승인된 브라우저 · X/레딧/유튜브/RSS = agent-reach 채널
```
- 도구별 호출 1줄·언제·폴백·agent-reach 채널 상태·진단·서브에이전트 구성 = [references/tools.md](references/tools.md)
- 영상/YouTube 4단계 레시피(§4-A) · 국내 소비자 pain 채널 팩(§4-B) = [references/channels.md](references/channels.md)
- 설치·경로 SSOT = [../../installed.yaml](../../installed.yaml) · 장비표는 스냅샷일 뿐 — 스텝 0 실측이 권위.

## 5. 가드
- read-only 기본. 쓰기/로그인/쿠키 채널은 task-specific + 대표님 승인.
- 외부 LLM에 repo 코드 전송 금지(검수는 로컬 `<indep-model>`). 리서치 결과는 가설 → 실코드/공식문서 대조.

## 7. 조사 결과의 축적 (sources 파이프)
조사 결과 → [sources/inbox](../../../sources/README.md) 덤프 → 선별은 그 파일 안에서 지우며 → **지식형은 `domains/<주제>/` 장의 항목 문서에 병합 졸업**(같은 주제 문서가 있으면 업그레이드, 없으면 새 항목 문서 — [KNOWLEDGE_FORMAT](../../instructions/KNOWLEDGE_FORMAT.md)), **실행형은 `sources/final/<주제>.md`** 구현 계획으로 종결. 규약 = [guide/GUIDE.md §4](../../../guide/GUIDE.md).

## 8. 새 컴퓨터/프로젝트 채택
설치 경로(`moli`·`~/.local/bin/agent-reach`·`~/.claude/skills/moli-*`)는 머신 전역 — 프로젝트별 배선 없음. 채택 시 [LEDGER](../../../guide/LEDGER.md) §1 `adopted_by`에 프로젝트명 추가.
