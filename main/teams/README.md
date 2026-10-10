---
title: Team Room 연결 색인
summary: Team Room 연결 색인 — 팀 본문을 복사하지 않고 정본에 연결한다.
tags: [agents/team-room]
status: active
updated: 2026-09-26
---
# Team Room 연결 색인

이 폴더는 팀별 HTML 본문이나 지식 복사본을 저장하지 않습니다.

- 팀 ID·이름·목적·역량: `~/orca/agent-os/config/teams.json`(아카이브)
- 역할 지침: `main/agents`, `main/instructions`, `main/skills`
- 검증 지식: `domains`
- 실제 배치·작업·근거: 각 작업의 커밋과 이 폴더의 교훈·피드백 기록
- 이 폴더: 위 정본을 Team Room에 연결하는 작은 색인

`role-links.v1.json`은 역할 슬롯과 지침 파일을 연결합니다. `assignmentStatus=unassigned`는 실제 모델이나 에이전트가 아직 배정되지 않았다는 뜻입니다.

`lessons.v1.jsonl`은 팀이 작업에서 얻은 교훈의 누적 SSOT입니다(데스크톱 앱 팀 룸 "교훈" 탭이 `read_source`로 읽음). 1행은 `{"schemaVersion":"aibrain-team-lessons/v1"}`, 이후 한 줄에 교훈 하나:
`{"id":"<teamId>-<yyyymmdd>-<slug>","teamId":"coding","roleSlotId":"implementation-worker","workId":"<작업 id 또는 null>","project":"aibrain","date":"2026-09-14","lesson":"<1줄>","evidenceRef":"<커밋 해시 또는 aibrain 루트 기준 경로>","status":"approved"}`
기록 시점 = 대표님 OK 후(PRINCIPLES §3). 승인 전 교훈은 `status:"proposed"`로 두고 성장으로 세지 않습니다.

`resource-links.v1.jsonl`은 한 줄에 한 자료를 기록합니다. 본문을 복사하지 말고 AIbrain 루트 기준 `canonicalRef`를 사용합니다. 새 자료는 후보로 연결하고, 별도 검증 없이 팀 성장으로 계산하지 않습니다.

UIUX 팀의 시각 진입점은 `apps/uiux-archive/`의 Frontend Atlas이고, 에이전트 적용 계약은 `apps/uiux-archive/AGENT_USAGE.md`입니다. Atlas는 외부 디자인 근거 10,726건을 탐색하며, 내부 승인 컬렉션은 초기 0건에서 시작해 대표님이 프로젝트 중 저장을 승인한 항목만 누적합니다. 자동 생성·자동 승격은 금지합니다.

외부 디자인 예시와 권리 확인 자료는 기존 `impeccable` 카탈로그와 팀 아카이브를 근거 보관함으로 사용합니다. 원격 미디어는 로컬 보유 자산이 아니며, 화면에서도 외부 출처로 표시합니다.
