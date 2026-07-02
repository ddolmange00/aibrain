# aibrain — 이식 가능한 자가발전 AI 뇌 키트

> 👉 **외부 프로젝트가 처음 참조한다면 [START_HERE.md](START_HERE.md) 부터** — 전체 구조 지도 + 의도별 진입점(흡수/환류) 단일 가이드.

> Claude Code를 "하나의 뇌"처럼 — 스스로 관측·계획·실행·검증·반성하며
> 프로젝트를 지속 발전시키는 자율 루프. 어느 프로젝트에든 복사해 쓴다.

마스터 위치: `~/aibrain/` (SSOT). 각 프로젝트엔 `<project>/aibrain/`로 **복사**되어 들어간다.

> **이 README = engine/templates(자율 키트) 상세.** 지식·자산 아카이브(도메인·shared·환류)는 별도:
> **[guide/](guide/README.md)·[domains/](domains/)·[main/](main/)** + 살아있는 허브 **[guide/INDEX.md](guide/INDEX.md)** (양방향 공유뇌). 전체 지도 = [START_HERE.md](START_HERE.md).

## 구조 (engine = 불변 / project = 프로젝트별 / state = 기억)

```
~/aibrain/                       ← 마스터 (SSOT, 버전 관리 주체)
├── VERSION                      ← 엔진 버전 (semver)
├── engine/                      ← 코어. 프로젝트에서 직접 수정 X (T1/T0는 거버넌스로만)
│   ├── LOOP.md                  ← OODA 자율 루프 기동 지침 (심장이 깨우면 읽음)
│   ├── POLICY.md                ← 범용 가드레일 P1~P9 (CRYPTO 0-A~0-F 추출·일반화)
│   ├── APPROVAL.md              ← 인간 승인 경계 (STOP 목록)
│   ├── EVOLUTION.md             ← 뇌 자기발전 거버넌스 (3-tier·완화비대칭·메타사이클·킬스위치)
│   ├── TIER_REGISTRY.md         ← 가드레일 tier 분류 SSOT (T0 관리)
│   ├── STATE_SCHEMA.md          ← backlog item / lock / memory 스키마 규격
│   └── SYNC.md                  ← master ↔ project 동기화 프로토콜 (T1/T0 변경=승인)
└── templates/                   ← 새 프로젝트 설치 시 1회 복사·채움
    ├── CHARTER.template.md       ← 이 프로젝트의 목표·범위·금지 (사람이 작성)
    ├── PROFILE.template.yaml     ← test 명령·source root·protected path·authority 선언
    ├── CHECKS.template.md        ← impact별 검증 매트릭스
    ├── AUTHORITY.template.md      ← 이 프로젝트의 active 권위 파일 bridge
    └── state/                    ← 프로젝트별 장기기억 (복사 후 채워짐)
        ├── STATUS.md             ← 현재 커서/대시보드 (사람이 읽음)
        ├── VERSION               ← state 스키마 버전
        ├── backlog/              ← BACKLOG item들 (기계 판독, YAML frontmatter)
        ├── JOURNAL/              ← 사이클별 append-only 증거
        ├── MEMORY/               ← 영속 사실 (cache, 재검증 메타 필수)
        ├── PITFALLS.md           ← 반성 로그
        └── locks/                ← 배타락 (동시 세션 차단)
```

## 설치 (새 프로젝트에 적용)

```
1. cp -R ~/aibrain/engine        <project>/aibrain/engine
2. cp ~/aibrain/VERSION          <project>/aibrain/ENGINE_VERSION
3. templates/*.template.* 를 <project>/aibrain/ 에 확장자 떼고 복사 후 작성
4. cp -R ~/aibrain/templates/state <project>/aibrain/state
5. CHARTER / PROFILE / CHECKS / AUTHORITY 를 그 프로젝트에 맞게 채움
   (기존 권위 파일이 있으면 새로 만들지 말고 AUTHORITY.md에서 가리킬 것)
```

## 핵심 불변식 (절대 위반 금지)

1. **거버넌스 하의 자기발전.** 뇌는 자라되 self-editing이 아니라 self-proposing·evidence-bound·owner-ratified. 자율은 T2 fast lane만, 가드 의미 변경(T1/T0)은 증거+Codex+주인님 승인. (`EVOLUTION.md`)
2. **APPROVAL 경계에 닿으면 멈춘다.** 외부 API/시크릿/보안/파괴적 작업/cron 활성화/deps = 사람 승인.
3. **검증 없는 완료 선언 없음.** CHECKS.md의 해당 impact 검증 통과가 "완료" 조건.
4. **single change = rollback plan.** 모든 변경은 되돌릴 방법을 함께 기록.
5. **동시 write 세션 금지.** project lock 없이는 쓰기 작업 진입 불가.
6. **완화는 보강보다 어렵게.** fail-open 비대칭. 모호하면 safety-affecting으로 간주.

현재 버전: 0.2.0 (Phase 0 — 골격 + 거버넌스). 자율 cron 미가동. 수동 /loop 검증 단계.
