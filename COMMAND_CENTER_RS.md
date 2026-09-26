---
type: design
status: 초안 — 대표님 승인 대기 (착수 전)
updated: 2026-09-20
owner: 대표님
scope: ~/orca/control (커맨더센터) · web-rs 전환
근거: 이 문서의 모든 수치는 2026-09-20 실측. 미확인은 `미확인`으로 표기.
---

# 커맨더센터 web-rs 재설계

> 대표님 지시(2026-09-20): *"러스트 바이너리 확장을 하자 파이썬으로 하면 너무 구식이다. 너무 느려"*,
> *"web-rs로 아예 설계를 해서 차근차근 바꿔나갈 수 있도록 하자"*.
>
> 이 문서는 **무엇을 어떤 순서로 바꿀지**만 담는다. 시각 규범은 `control/web/design.md`,
> 화면별 내용은 `control/DASHBOARDS.md`가 계속 정본이다.

---

## §0 이 설계를 촉발한 사건 (2026-09-20 실측)

| 시각 | 사건 |
|---|---|
| 13:13 | Claude Code 세션이 턴 중간에 사망. 트랜스크립트에 API 에러 레코드 없음, Windows 이벤트 로그 오류 0건 |
| 15:20 | 원인 계상: 물리 31.3GB 중 **커널 nonpaged pool 9.24GB**(정상 0.3~1GB), 프로세스 귀속분은 **약 3MB** |
| 15:40 | 고아 MCP·코덱스 프로세스 57개 종료 → 커밋 −2.4GB, **물리 여유는 1MB도 안 늘어남** |
| 16:19 | 재부팅 → nonpaged 9.34→**1.39GB**, 물리 여유 2.7→**15.63GB** |

**교훈 셋. 이 설계의 전제다.**

1. **커밋 ≠ 물리.** 커밋만 보면 "프로세스를 지우면 나아진다"는 오판을 한다. 화면은 둘을 분리해 내야 한다.
2. **원인은 프로세스 목록에 없었다.** 상위 프로세스만 보여주는 화면으로는 5일간 이 누수를 못 잡는다. **커널 풀을 1급 지표로 내야 한다.**
3. **기준선이 없으면 판정을 못 한다.** 지금 확정된 기준선 = **nonpaged 1.39GB / paged 0.63GB**(부팅 직후). 이 값 대비 배수로 보여야 의미가 생긴다.

---

## §1 현황 실측

### 1-1. 화면 (7탭)

`control/web/static/app.js:9`
```js
const TABS = { home:'홈', projects:'프로젝트', auto:'자동화', work:'작업', cal:'달력', machine:'머신', talk:'대화' };
```

### 1-2. web-rs 전환 진행도

`web-rs/src/lib.rs` 머리 주석 기준 — **2단계(게이트웨이)까지 완료**.

| 경로 | 현재 처리 주체 |
|---|---|
| 정적 화면 | Rust 직독 (`statics.rs`) |
| `/api/projects` · `/api/project` · `/api/infra` | **Rust 네이티브** (`projects.rs`, 55KB) |
| `/api/machine` | **Rust 네이티브 + Python 백엔드 합성** (`machine.rs`, 20KB) |
| `/api/history` | **Rust + DuckDB** (`db.rs`, 39KB) |
| 그 외 전부 | **Python `server.py`(126KB)로 리버스 프록시** (`proxy.rs`) |

의존성은 이미 갖춰져 있다 — `axum 0.8` · `duckdb`(bundled) · `sysinfo 0.39` · `windows-sys 0.61` · `tokio`.

### 1-3. 호스트 지표의 현재 수준

`machine.rs:4` 주석:
```
host.memory — GlobalMemoryStatusEx(ullTotalPhys·ullAvailPhys)
```
**총량과 여유 두 개가 전부다.** 커널 풀·커밋·standby·프로세스별 기여가 없다. §0의 사고를 이 화면으로는 못 본다.

### 1-4. Ollama 실측

```
적재 중 : gemma4:12b  8.1GB  100% GPU  CONTEXT 20480  UNTIL 4분 후
SSOT    : stockbot/shared/local_llm.py  DEFAULT_LOCAL_LLM_MODEL = "gemma4:12b"
          (2026-09-05 벤치로 qwen2.5:14b 를 교체 — 한국어 JSON 해석·원장 집계 우위)
환경    : OLLAMA_MAX_LOADED_MODELS=1
```

설치된 모델 7종:

| 모델 | 크기 | 코드 참조 |
|---|---|---|
| `gemma4:12b` | 7.6 GB | **SSOT 기본 모델** — stockbot·control·crypto·quant·쿠팡 공용 |
| `qwen3.5:9b` | 6.6 GB | `company_research_advisor.py:48` · `broker_report_intake.py:97` 폴백 |
| `qwen3-embedding:0.6b` | 639 MB | `DEFAULT_LOCAL_EMBEDDING_MODEL` — 임베딩 SSOT |
| `qwen3-vl:8b` | 6.1 GB | **대표님 수동 채팅 전용** — `control/DESIGN.md:31`(*"API 사고 끄기 불가"*) · `agent-os/config/provider-profiles.json:146` · `control/ops/llm_bench.py:39` |
| `aibrain:latest` | 6.6 GB | **aibrain 데스크앱 답변 모델** — `apps/aibrain-desktop/ollama/Modelfile` 산물(qwen3.5:9b 기반), `main/installed.yaml:54` |
| `m3:latest` · `minimax-m3:cloud` | — | 클라우드 별칭, 로컬 VRAM 무관 |

모델별 역할의 정본은 **`control/DESIGN.md:31`("Ollama 6종", 2026-09-05 실측 정리)**다. 이 표는 그 사본이며, 어긋나면 DESIGN.md를 따른다.

**`keep_alive` 가 네 군데로 흩어져 있다 — 이게 상주 시간을 예측 불가능하게 만드는 진짜 원인이다.**

| 위치 | 값 |
|---|---|
| `control/web/server.py:1361` · `:2338` (예열 버튼) | `"1h"` |
| `stockbot/analysis/position_advisor.py:1098` | `"10m"` |
| `stockbot/analysis/company_research_advisor.py:1403` | `"10m"` |
| `stockbot/analysis/knowledge_index.py:58` | `0` (즉시 언로드) |
| `control/web/server.py:2065` | 미지정 — 주석: *"stockbot 분석 워커가 같은 모델을 60초 슬롯으로 쓰므로"* |

> **대표님 판단 검증**: *"qwen을 굳이 상주를 시킬 필요가 없는거같긴하다"* → 방향은 맞으나 **실제 상주자는 qwen이 아니라 gemma4:12b**다. qwen 계열은 폴백·임베딩으로만 남아 있다. 줄일 대상은 ① 예열 버튼의 `1h` ② 참조 없는 모델 2종(12.7GB 디스크).

---

## §2 화면 재설계 — 없앨 것 · 합칠 것 · 남길 것

### 2-1. 없앨 것: **홈 탭**

`app.js` 주석이 스스로 중복을 증언한다.

| app.js 위치 | 주석 |
|---|---|
| `:211` | *"노트북 — 임계를 넘은 것만 낸다. **수치의 정본은 머신 탭**"* |
| `:232` | *"Ollama 는 상태만 — **예열·언로드의 정본은 머신 탭**"* |
| `:237` | *"job 실행의 **정본은 자동화 탭** — 여기서는 마지막 실패를 표시만"* |
| `:254` | *"외 N건 — **작업 탭**"* |

홈은 머신·자동화·작업 세 탭의 **요약 재게시**다. 같은 사실이 두 곳에 있으면 한쪽은 반드시 낡는다.

**대안 — 홈을 탭에서 빼고 "경보 스트립"으로 강등한다.** 모든 탭 상단에 고정되는 한 줄, 임계 초과 항목만. 정상이면 렌더되지 않는다. 폰에서 세로 공간을 안 먹고, 어느 탭에 있든 사고를 놓치지 않는다.

> ⚠️ 근거의 한계: "홈을 실제로 얼마나 여는가"는 **미확인**이다(사용 텔레메트리 없음). 위 판단은 **구조적 중복**을 근거로 하며, 사용 빈도를 근거로 하지 않는다. 대표님이 홈을 진입점으로 쓰신다면 §2-1은 기각하고 홈만 남긴 채 머신·자동화의 중복 카드를 제거하는 역방향이 맞다.

### 2-2. 합칠 것: **작업 + 달력 → 일정**

`app.js:581` 주석: *"작업: 프로젝트 작업원장(상태 변경 가능) — **개인 것(달력·할일·메모)은 달력 탭**"*.

"내가 할 일"이 프로젝트 소속인지 개인인지에 따라 탭이 갈린다. 폰에서 오늘 할 일을 보려면 두 탭을 왕복해야 한다. **하나로 합치고 안에서 필터(전체 / 프로젝트 / 개인)로 가른다.**

### 2-3. 남길 것

| 탭 | 판정 |
|---|---|
| **머신** | **승격.** §3-A로 전면 재설계. 이번 사고가 증명한 최우선 화면 |
| **프로젝트** | 유지. `panels` 선언 체계(`jsonl`/`http`/`md`)가 잘 작동 중, 12개 프로젝트 배선됨 |
| **자동화** | 유지 + §3-B 확장 |
| **대화** | 유지. 단 §3-C의 시간대 정책 적용 대상 |

**최종안: 7탭 → 5탭** (`머신 · 프로젝트 · 자동화 · 일정 · 대화` + 경보 스트립)

---

## §3 기능별 설계

### A. 호스트 실측 — 메모리 · RAM · CPU  **[최우선]**

**수집: 외부 도구 설치 없음.** `windows-sys`에 `Win32_System_ProcessStatus` feature만 더하면 `GetPerformanceInfo`로 아래가 한 번에 나온다.

| 필드 | 출처 | 지금 있나 |
|---|---|---|
| 물리 총량·여유 | `GlobalMemoryStatusEx` | ✅ |
| **커널 nonpaged / paged** | `GetPerformanceInfo` | ❌ **핵심 결손** |
| **커밋 / 한도** | `GetPerformanceInfo` | ❌ |
| 프로세스·스레드·핸들 수 | `GetPerformanceInfo` | ❌ |
| 프로세스별 기여 상위 N | `sysinfo`(이미 사용 중) | ❌ |
| CPU 사용률 | `sysinfo`(`db.rs:865` 이미 사용) | 부분 |

**화면 규칙 — §0의 교훈을 구조로 박는다.**

1. **커밋과 물리를 같은 카드에 나란히, 라벨을 다르게.** 커밋 옆에는 *"약속량 — 실제 점유 아님"*을 항상 병기한다.
2. **커널 풀을 프로세스 목록보다 위에 둔다.** 기준선 대비 배수로 표시: `nonpaged 1.39GB (기준선 ×1.0)`. ×2 경고, ×3 이상 `누수 의심` 배지.
3. **"여유"는 Free가 아니라 Free + Standby로 계산한다.** Standby는 즉시 회수 가능한 캐시다(사고 당시 3.04GB).
4. **누수 의심 시 화면이 처치를 말한다** — *"커널 풀은 프로세스 종료로 회수되지 않습니다. 재부팅이 유일한 수단입니다."* 이 한 줄이 §0에서 두 시간을 아꼈을 것이다.

**히스토리**: DuckDB(`db.rs`)에 1분 1행. `lib.rs`의 `history: Duration::from_secs(60)`이 이미 컴퓨터 상태 이력을 돌리고 있으므로 **열만 추가**한다. 새 테이블·새 타이머를 만들지 않는다.

> 임시 추적기 `stockbot-v3/scripts/mem_watch.ps1`(작업 스케줄러 `orca-mem-watch`, 로그온 트리거, 10분 간격 → `data/observe/mem_watch.csv`)은 이 패널이 설 때까지 병행 유지한다. web-rs 빌드 상태와 무관하게 도는 독립 CSV라 전환 중 공백이 없다.

### B. 자동화 프로세스 관리

지금 `/api/infra`가 Rust 네이티브로 상태를 주고, 조작은 자동화 탭 한 곳에 있다(`app.js:563` — *"조작 지점 중복 금지"*). 이 규율은 옳다. 더할 것은 **소유권 추적**이다.

§0에서 드러난 구멍: **부모가 죽은 자식 프로세스를 아무도 세지 않았다.** wigolo node가 5일간 3.87GB를 물고 있었고, serena 1벌이 7프로세스로 번식했다.

- **고아 프로세스 카운터**를 자동화 탭에 상설한다. 부모 PID가 죽은 orca 관련 프로세스 수 + 합계 커밋.
- `~/.claude/hooks/reap-orphans.ps1`이 이미 `SessionEnd`/`SessionStart`에 회수를 건다. **그 훅의 로그(`reap-orphans.log`)를 이 카드가 읽어** "최근 회수 N건"을 낸다. 훅이 못 잡는 경우(Orca 탭 생존)는 사유를 전문으로 낸다.

### C. Ollama 상주 최소화 + 시간대 집중

**세 줄로 끝난다.**

1. **`keep_alive`를 SSOT 하나로 모은다.** 지금 네 군데(`1h`/`10m`/`10m`/`0`)로 흩어져 있다. `local_llm.py`에 `DEFAULT_KEEP_ALIVE`를 두고 전부 참조하게 한다. **예열 버튼의 `1h`를 없앤다** — 8.1GB를 한 시간 붙잡을 이유가 없다.
2. **시간대 정책.** 대표님 지시 *"자동화는 특정 시간대에 집중"*. 장중(09:00~15:30 KST)에는 LLM 배치를 돌리지 않고, EOD 분석·리포트 인테이크·임베딩 재색인을 **장 마감 후 한 창(window)에 몰아** 모델 적재를 1회로 끝낸다. 창 밖에서는 `keep_alive: 0`.
   - 창 정의는 `control/registry`에 선언하고 오케스트레이터가 읽는다. 코드에 시각을 박지 않는다.
   - ⚠️ 현재 오케스트레이터의 job 스케줄 방식은 **미확인** — 착수 시 `control/orchestrator`를 먼저 읽는다.
3. **모델 삭제로 줄일 것은 없다.** 설치 7종 전부 용도가 배선돼 있다(§1-4). 디스크 회수는 이 설계의 목표가 아니고, **애초에 문제는 디스크가 아니라 적재 시간**이다 — `OLLAMA_MAX_LOADED_MODELS=1`이므로 동시 적재는 언제나 1종, 8.1GB다. 줄일 대상은 **그 1종이 붙어 있는 시간**이지 모델 수가 아니다.

### D. 프로젝트 현황 관리

`panels` 선언 체계(`kind = jsonl | http | md`)가 이미 12개 프로젝트에 배선돼 있고 잘 돈다. **바꾸지 않는다.**

더할 것 하나: **프로젝트 카드에 그 프로젝트가 쓰는 메모리를 붙인다.** `projects.rs`가 이미 `sysinfo`로 프로세스 명령줄을 훑고 있으므로(`projects.rs:1023`), 프로젝트 `root` 경로로 프로세스를 귀속시켜 합산하면 된다. §0에서 "어느 프로젝트가 램을 먹나"에 즉답을 못 한 구멍을 메운다.

### E. 계획과 실행

현재 커맨더센터가 `PLAN.md §1`·`aibrain/state/STATUS.md`를 직게시한다. 이 방향이 맞다 — **문서가 정본이고 화면은 읽기 사본**이라는 규율(`ARCHITECTURE.md §7`).

더할 것: **커서 드리프트 배지.** `STATUS.md`의 `현재:`가 실제 git HEAD·최근 커밋과 어긋나면 표시한다. 검사 스크립트가 이미 있다(`scripts/aibrain/sync_claude_cursor.py --check`). 화면이 그 결과를 읽기만 하면 된다.

### F. 자동매매 관리

**이 절은 경계가 제일 엄하다.** `stockbot-v3/.claude/rules/architecture.md`의 표면 경계가 그대로 적용된다.

- 표면(커맨더센터 포함)은 **주문 능력이 없다**. `stockbot.{execution,risk,app.runtime,app.runner,app.scan.scan_runner}` 를 import하지 않는다. 강제 = `tests/unit/test_process_boundary.py`.
- 커맨더센터가 소비하는 것은 **export 스냅샷(`data/observe`)과 요청 마커 파일**뿐이다.
- 현재 배선(`registry/projects.json`)은 이미 이 규율을 지킨다: `http://127.0.0.1:9101/api/control`(`runner_alive`·`entry_paused`·`kill_active`) 읽기 + `kill_switch` 상태 파일 경로.

**web-rs 전환 시에도 이 경계를 그대로 옮긴다.** Rust에서 읽기가 쉬워졌다는 이유로 주문 경로를 당기지 않는다. 실주문·live 점화·kill 해제는 `PLAN.md §6·§7`에 따라 **대표님 별도 승인 대상**으로 남는다.

### G. 메모 · 일정

§2-2에서 작업 탭과 합친다. 구조는 유지 — `app.js:596` 주석대로 *"전부 대표님이 직접 적는 개인 기록이고, 대화 탭의 LLM 이 이 셋을 그대로 읽는다"*. 이 연결(메모 → LLM 컨텍스트)은 잘 설계돼 있으니 보존한다.

---

## §4 web-rs 전환 로드맵

> 원칙: **한 단계가 끝나도 화면이 계속 돈다.** Python을 한 번에 걷어내지 않는다.
> 각 단계는 독립 커밋 + 그 단계 테스트 1회(`cargo test`).

| 단계 | 내용 | 산출 | Python 의존 |
|---|---|---|---|
| **R1** | `machine.rs` 확장 — `GetPerformanceInfo` + 상위 프로세스 + 기준선 판정. `Cargo.toml`에 `Win32_System_ProcessStatus` feature 1줄 | 머신 탭이 §0 사고를 잡을 수 있게 됨 | 그대로 |
| **R2** | DuckDB 히스토리 열 추가(커널 풀·커밋·프로세스수) + 머신 탭 추이 차트에 반영 | 누수 재발을 재부팅 없이 관측 | 그대로 |
| **R3** | 화면 재편 — 7탭 → 5탭, 홈 → 경보 스트립, 작업+달력 → 일정 | 폰 화면 단순화 | 그대로 |
| **R4** | 고아 프로세스 카운터 + `reap-orphans.log` 판독 | 세션 사망의 2차 피해 가시화 | 그대로 |
| **R5** | Ollama `keep_alive` SSOT 통합 + 시간대 창 선언 | 상주 8.1GB 축소 | stockbot 측 변경 포함 |
| **R6** | 프로젝트 카드에 메모리 귀속 | "어느 프로젝트가 먹나" 즉답 | 그대로 |
| **R7** | 남은 프록시 경로를 네이티브로 이관 (`/api/ask`·원장 쓰기 등) | `server.py` 은퇴 | **여기서 제거** |

**R1~R2가 이번 사고의 직접 대응이다. 나머지는 그 뒤.**

R7은 `/api/ask`(LLM 대화)를 포함하므로 마지막이다 — 여기가 가장 크고, 잘못 옮기면 대화 이력(`control/chats/<id>.jsonl`)이 끊긴다.

---

## §5 바꿀 파일 (R1~R2 기준)

| 파일 | 변경 |
|---|---|
| `control/web-rs/Cargo.toml` | `windows-sys` features에 `Win32_System_ProcessStatus` 추가 |
| `control/web-rs/src/machine.rs` | `memory_value()` 확장 + `GetPerformanceInfo` 바인딩 + 기준선 판정 |
| `control/web-rs/src/db.rs` | 컴퓨터 상태 이력 테이블에 열 추가(새 타이머 만들지 않음) |
| `control/web-rs/tests/` | 커널 풀 파싱·기준선 판정 단위 테스트 |
| `control/web/static/app.js` · `app.css` | 머신 탭 카드 재구성 |
| `control/DASHBOARDS.md` | 화면 설계 반영 |

**검수**: lead 직접. 고위험 아님 — 읽기 전용 지표, 주문·자금·kill 경로 무관.
**편성**: 직접. Rust 파일 2개 + 화면 1개 규모.

---

## §6 대표님 결정 대기

| # | 항목 | 권장 |
|---|---|---|
| 1 | **홈 탭 폐지 → 경보 스트립** | 구조적 중복은 확실하나 사용 빈도는 미확인. 대표님이 홈을 진입점으로 쓰시는지가 갈림길 |
| 2 | **작업 + 달력 → 일정 통합** | 통합 권장 |
| 3 | **`keep_alive` SSOT 기본값** | `10m` 제안(현행 advisor 값과 일치). 창 밖에서는 `0` |
| 4 | **예열 버튼 `keep_alive: 1h` 폐지** | 폐지 권장. 8.1GB를 한 시간 붙잡을 이유 없음 |
| 5 | **LLM 배치 집중 창 시각** | 장 마감 후(15:30 KST 이후) 제안. 구체 시각은 대표님 결정 |

---

## §7 이 문서의 위치에 대한 한 줄

이 파일은 `~/orca/control` 소관 설계인데 대표님 지시로 `aibrain` 루트에 둔다.
`PROJECT_LAYOUT.md §1` 루트 허용 목록 밖이므로, **R1 착수와 동시에 `control/DASHBOARDS.md`로 본문을 승계하고 이 파일은 지운다.** 같은 설계가 두 곳에 남지 않게 한다.
