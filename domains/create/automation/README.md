---
type: domain
status: active
updated: 2026-08-16
tags: [aibrain, domain, create, automation]
parent: create
---
# create/automation — 자동화 (워크플로·브라우저·OS·RPA)

> 반복작업·데이터파이프·알림 자동화 검증 스택. **로컬-우선**(외부 전송 최소) — 2026-07-12 조사분은 mac 전제. 조사방법 = [investigate](../../../main/skills/investigate/SKILL.md). ⚠️ 자동화=권한 광범위 → vetting 주의. 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

### 워크플로 엔진 — n8n · Activepieces · Windmill (A·self-host)
- **정의**: n8n(400+ 노드·AI 통합) · Activepieces(Zapier식 선형·비개발자 친화, **MIT**) · Windmill(코드-우선, Python/TS/Go 스크립트를 스텝으로, AGPLv3).
- **핵심**: **로컬-우선 노코드 = n8n 1순위**(Community Ed 무료·무제한 워크플로, self-host) ⚠️ n8n=fair-code(재판매/호스팅만 금지, 내부용 무료)·커뮤니티 노드는 임의코드 실행→신뢰 노드만 · 제약 없는 MIT = Activepieces · 스크립트를 워크플로로 = Windmill.
- **근거**: github.com/{n8n-io/n8n, activepieces/activepieces, windmill-labs/windmill} — 현행.
- **적용**: 로컬 워크플로 자동화 기본 = n8n/Activepieces(Docker).

### 브라우저 자동화 — Playwright (A·로컬)
- **정의**: 코드 기반 브라우저 자동화(헤드리스 크롤·E2E, MIT).
- **핵심**: 완전 로컬·버전관리 · **무인 배치 크롤 = Playwright**, 즉흥 대화형 조작 = claude-in-chrome(기존 MCP) — 상보.
- **근거**: github.com/microsoft/playwright — 현행.
- **적용**: 반복 스크래핑·수집 파이프.

### OS 자동화 — 머신별 (A·로컬)
- **정의**: **win(주력)**: 작업 스케줄러(Task Scheduler)·PowerShell 7·AutoHotkey(핫키/매크로) · **mac 전용**: Hammerspoon(창/키/이벤트, Lua)·cron/launchd·macOS Shortcuts(`shortcuts run`).
- **핵심**: win 스케줄 = Task Scheduler + pwsh 스크립트 · win 핫키/매크로 = AutoHotkey(v2) · mac 조작 = Hammerspoon(`hs.shortcuts` 양방향). 전부 로컬·무료. ⚠️ 구 조사(2026-07-12)의 launchd/Hammerspoon 레시피는 win에서 실행 불가 — 이식 시 Task Scheduler/AutoHotkey 등가물로 치환.
- **근거**: github.com/Hammerspoon/hammerspoon(mac) · AutoHotkey v2 공식 — 현행.
- **적용**: 핫키 매크로·스케줄 작업(머신 라벨 확인 후).

### 클라우드 SaaS — Make · Zapier (B·전송 주의)
- **정의**: 노코드 SaaS 커넥터(Make 1500+앱, Zapier 이미 연결됨).
- **핵심**: ⚠️ **데이터 외부 전송** · Make 무료(1000 ops/월)가 Zapier(100 tasks·단일스텝)보다 관대 · **로컬-우선이면 n8n으로 대체 권장** · 수치는 `unverified`(공식 pricing 재확인).
- **근거**: make.com · zapier.com — 현행.
- **적용**: SaaS 커넥터가 꼭 필요할 때만.

### 핵심 워크플로 + 도구 선택
- **정의**: 실제 되는 흐름 + 언제 뭘.
- **핵심**: ①**n8n 로컬 RSS→요약→알림**(Docker, 데이터 로컬) ②**Playwright 스크래핑→DuckDB 적재**(duckdb 스킬 연계) ③**Hammerspoon+Shortcuts** 핫키 매크로. 선택: 코드·크롤=Playwright · 노코드 로컬=n8n/Activepieces · 스크립트 워크플로=Windmill · Mac 조작=Hammerspoon · 스케줄=cron.
- **근거**: 조사팀 검증(2026-07-12).
- **적용**: 작업 성격에 매핑.

## 기존 aibrain 매핑 (중복 회피)
- **claude-in-chrome**(MCP)=대화형 브라우저(Playwright와 상보) · **loop/schedule 스킬**=반복·크론(경량 대안, 신설 불요) · **Zapier**(연결됨·미사용)=로컬-우선이면 n8n 대체 · **duckdb 스킬**=스크래핑 데이터 적재.

## 2026-07-26 좋아요 관찰 (미등재·게이트)
- **OpenShip**(셀프호스트 배포) — [ai/coding OpenShip 항목](../../ai/coding/README.md)에 B 후보로 기록. 여기 중복 항목 신설 안 함.
- **데스크톱 로컬 조작 에이전트**(Microsoft Fara 등 주장) — 권한 표면 큼 · Playwright/Hammerspoon으로 충분할 때까지 보류.
- **Codex 브라우저 확장으로 Colab/Drive 조작** 일화 — 흥미, 보안·약관 미검증 → 도입 금지.
