---
title: control/tasks 작업 원장 안내
summary: 프로젝트별 작업 jsonl 의 위치·형식·상태값 — 내용은 옮기지 않는다.
tags: [ledger, tasks, control]
status: active
updated: 2026-10-10
---

# control/tasks 작업 원장 안내

- 위치: [orca/control/tasks](../../../../control/tasks/README.md) (`<프로젝트>.jsonl`, 한 줄 = 작업 하나).
- 필드: `id`·`title`·`status`·`owner`·`due`·`blocked_by`·`updated`.
- 상태값: `done`·`in_progress`(일부 파일은 `doing`도 씀) — 서가가 상태 이상 값을 경고하는 대상이다.
- 소유: control 프로젝트. 진도·상태는 이 파일을 읽어 확인하고, 여기에 숫자를 복사하지 않는다.
