---
name: safe-probe
description: "라이브/운영 상태를 건드릴 수 있는 진단·확인 작업 전 필수 가드 — 돌고 있는 봇/서비스 옆에서 상태 확인 스크립트 실행, broker·state store·logger·kill switch·운영 DB 등 상태-영속 컴포넌트의 인스턴스화·직접 호출·조회 전에 반드시 적용(read-only/temp dir/persist-off 격리로 라이브 오염 방지). '라이브인데 확인해봐/운영 DB에서 조회만/실제로 한번 호출해봐' 류 요청이면 이 스킬. 순수 계산·read-only 함수 확인엔 불필요. (aibrain harvest — CRYPTO_PROJECT L-0001 일반화)"
---

# safe-probe — 라이브 오염 없는 진단 probe

## 언제
코드 동작을 확인하려 컴포넌트를 직접 인스턴스화·호출하는 일회성 probe를 짤 때. 특히 **디스크/공유 상태에 영속**하는 컴포넌트(broker·state store·logger·kill-switch·DB).

## 왜 (사고 L-0001)
상태-영속 컴포넌트에 부작용 메서드(예: `submit_order`)를 probe로 호출 → 공유 상태 파일에 영속 → 라이브 프로세스가 그 가짜 상태를 입양·관리. **진단이 라이브를 오염**시킴.

## 절차 (probe 작성 전 체크)
1. **이 컴포넌트가 상태를 영속하나?** grep `_save`/`persist`/`open(`/`.json`/`to_disk`/`append`.
   - 영속 안 함(순수 계산·read-only) → 그냥 실행 OK.
   - 영속함 → 아래 격리 필수.
2. **격리 3선택지(우선순위):**
   - (a) **read-only/정적만** — 부작용 메서드(submit/log/save) 호출 자체를 피하고 계산부만 확인.
   - (b) **temp data_dir 오버라이드** — 설정(data_dir 류)/생성자 path 인자를 `tempfile.mkdtemp()`로.
   - (c) **persist-off 플래그** — 컴포넌트가 지원하면 설정 후 인스턴스화.
3. **probe 후 검증:** 라이브 상태 파일 mtime/내용이 probe로 안 바뀌었는지 확인. 바뀌었으면 즉시 백업복원 + 보고.
4. **프로세스 가동 중이면** 추가 주의 — 공유 파일 write-write race. 가능하면 정지 후 또는 (a) read-only.

## 한 줄
**상태-영속 컴포넌트는 라이브 data dir에 절대 probe하지 말 것. read-only 계산 / temp dir / persist-off 중 하나.**
