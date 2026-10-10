---
type: domain
status: active
updated: 2026-07-12
tags: [invest, agents, templates]
origin: project:aibrain
maturity: B
---

# invest 도메인 에이전트 템플릿 (aibrain 보관 → 프로젝트 pull)

> **정책(대표님 2026-07-12)**: 전역/프로젝트 배포 판정은 [스킬 데크 README의 프로젝트 배포 매핑](../../../main/skills/README.md)이 정본 — 도메인 특화 자산(이 템플릿들)은 전역 배포하지 않고 보관, 매매 프로젝트가 pull. 규율 SSOT = [main/agents/AGENTS.md](../../../main/agents/AGENTS.md) §1·§2. 도메인 구체값(지표·컷오프·데이터 소스)은 **각 프로젝트 SSOT가 주입** — 템플릿은 방법론·적대 규율만 담고 특정 지표를 날조하지 않는다(§3-A).

## 로스터
| 에이전트 | 계열 | 무엇 | 적용 도메인 | model | Bash |
|---|---|---|---|---|---|
| [quant-analyst](quant-analyst.md) | ANALYZE | 팩터·시그널·지표 채점·등급화(base-rate 우선·과최적화·꼬리위험 의심) | stocks·crypto 공통 | opus 기본 | ✗(needs-run) |
| [onchain-analyst](onchain-analyst.md) | ANALYZE | 온체인 시그널 해석(반사성·노이즈 적대 필터) | crypto 전용 | opus 기본 | ✗(인젝션 표면 차단) |
| [strategy-reviewer](strategy-reviewer.md) | VERIFY -reviewer | 매매전략 적대 반증(과최적화·룩어헤드·레짐·비용·**사이징 파산**) | stocks·crypto 공통 | opus 하한 | ✗ |

> 세 에이전트 모두 **read-only(Bash 없음)** — 실거래 인프라 근처 실행 표면을 원천 차단. 계산·백테·온체인 쿼리는 `needs-run`으로 lead에 반환해 safe-probe 준수 하에 실행(ANALYZE 티어 read-only 계약, AGENTS §2·§4).

## 매매전략 생성팀 (team = 편성, 단일 에이전트 아님)
"전략 하나 만들어줘"는 한 명이 아니라 **생성→접지→검증**의 팀으로 돈다. 표준 편성(lead 지휘):

```
① 발산   brainstorming 스킬 ③경험·불확실형 트랙(base-rate 먼저 — "대개 아웃오브샘플서 실패"에서 출발)
② 접지   quant-analyst ∥ onchain-analyst(crypto)  — 검증된 팩터만 실데이터로 채점
   [lead: 전략 스펙 확정 — 진입·사이징·리스크·청산]
③ 백테   backtester(프로젝트 실행형 — OOS·walk-forward)   ※ 프로젝트가 배선(백테 엔진)
④ 반증   strategy-reviewer — 과최적화·룩어헤드(전략+엔진)·레짐·비용·사이징파산 적대 검수(S0 미해소=라이브 금지)
   [lead: 판정 — CRITICAL 0 + OOS 통과 + 홀드아웃 예산 미초과만 채택]
```

**팀 불변식(라이브 게이트 — 하나라도 깨지면 채택 금지)**:
- **생성/검증 분리**: 발산(brainstorming)과 반증(strategy-reviewer)은 fresh-context 별 에이전트 — 자기 산출 자기검증 금지.
- **홀드아웃 예산(파이프라인 p-hacking 차단)**: OOS/홀드아웃은 무한 재사용 금지. lead가 **이 홀드아웃을 이번 사이클에 몇 번째 평가하는지** 추적하고, 전략 조정→재백테 반복 시 세그먼트를 회전/차감한다. 예산 초과 시 "OOS 통과"는 무효(반복 세탁된 과적합). ④ strategy-reviewer의 필수 입력.
- **엔진 룩어헤드 감사**: backtester 엔진의 시점정렬·데이터 조인·체결 로직을 **프로젝트 pull 시 1회 적대 감사**(strategy-reviewer가 엔진 코드 직독) — 엔진 룩어헤드는 모든 전략 백테를 일괄 부풀리는 공통 실패.
- **아웃오브샘플 통과 전 어떤 전략도 안 믿는다** · novel≠유용(참신할수록 과적합 의심) · 라이브 진입은 red line(실거래 차단·kill_switch)이 제약(교체 대상 아님).
- backtester는 프로젝트마다 백테 엔진이 달라 **템플릿화하지 않는다**(프로젝트가 실행형으로 배선) — 여기 3종은 방법론이 프로젝트 독립인 것만.

> "검증된 팩터"의 정의: 프로젝트 SSOT의 팩터 화이트리스트(문헌·자체 OOS로 이미 통과한 것)를 뜻한다 — 출판편향·팩터감쇠 유입 방지 위해 "그냥 있어 보이는 팩터"가 아니라 SSOT 등재분으로 한정(정의는 프로젝트가 명시).

## Pull 레시피
매매 프로젝트에서 필요한 것만 복사(전역 아님):
```bash
cp ~/database/domains/invest/agents/quant-analyst.md      <project>/.claude/agents/
cp ~/database/domains/invest/agents/onchain-analyst.md     <project>/.claude/agents/   # crypto만
cp ~/database/domains/invest/agents/strategy-reviewer.md   <project>/.claude/agents/
```
- 프로젝트 사본은 cp이므로 이 SSOT 수정 후 재복사 필요(전역 symlink과 다름). 채택 시 [LEDGER](../../../guide/LEDGER.md) `adopted_by`에 프로젝트명 추가.
- 각 프로젝트는 자기 SSOT(README ⭐핵심·PIPELINE)에 **지표·컷오프·데이터 소스·홀드아웃 정책**을 정의해 템플릿에 주입한다.
- (선택) quant/onchain 계산 속도를 위해 Bash를 붙이려면, **PreToolUse Bash 게이트(파괴적·네트워크 DENY)를 배선한 뒤에만** — 기본은 needs-run.
