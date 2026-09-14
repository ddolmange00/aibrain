---
name: safe-probe
description: "돌고 있는 봇·서비스·운영 DB·broker·state store·kill switch를 진단·조회·직접 호출하기 전 필수 가드('라이브인데 확인해봐/운영 DB에서 조회만/실제로 한번 호출해봐'). read-only·temp dir·persist-off 격리. 순수 계산·read-only 함수 확인엔 불필요."
---

# safe-probe — 라이브 오염 없는 진단 probe

> **완료 정의**: probe가 read-only·temp dir·persist-off 중 하나로 격리됐음을 확인한 뒤 실행하고, 라이브 상태 파일 변경 0을 확인했을 때.

> 장애 대응 중의 증거 보존(로그·상태 파일 스냅샷)도 이 격리로 한다 — 순서·등급·역할은 [domains/ai/agents/README.md "장애 관제 규율"](../../../domains/ai/agents/README.md).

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
3. **probe 후 검증:** 아래 "probe 사후 검증" 절 — 격리했다는 *믿음*이 아니라 라이브 아티팩트 불변을 실측한다.
4. **프로세스 가동 중이면** 추가 주의 — 공유 파일 write-write race. 가능하면 정지 후 또는 (a) read-only.

## probe 사후 검증 (격리는 선언이 아니라 실측으로 증명한다)

격리 probe를 **돌린 뒤** 라이브 아티팩트가 그대로인지 확인해야 격리가 성립한다. 환경변수 오타 하나, 기본 경로 폴백 하나면 격리는 조용히 무효가 되고 — probe는 성공했다고 보고한다.

1. **probe 전 baseline 캡처** — 라이브 아티팩트(운영 DB·상태 파일·데이터 디렉터리)의 **mtime + 크기**(필요시 해시)를 먼저 기록.
2. **격리 경로를 검증된 임시 디렉터리로 지정** — data dir·config dir 류 경로 오버라이드는 **존재를 확인한 temp 경로**로. 지정만 하고 실제로 그 경로가 쓰였는지 확인하지 않으면 기본 경로 폴백을 놓친다.
3. **probe 성공 판정에 "라이브 불변"을 포함** — 파이프라인이 임시 DB의 모든 필수 테이블에 행을 넣었는지 확인하는 것과 **동시에**, 라이브 DB의 **mtime·크기가 불변**임을 assert 한다. 둘 중 하나라도 어긋나면 실패다.
4. **바뀌었으면 즉시 백업 복원 + 보고** — 되돌렸다고 침묵하지 말 것(§3-O⑤ 숨김 금지).

**데스크톱 앱 특수 규칙:** 빌드 검증은 **인스톨러 산출물까지만**이다 — 빌드 명령을 돌려 산출물(`dist/<앱>-Setup-<버전>.exe` 등)의 타임스탬프가 갱신됐는지 확인하는 것으로 끝낸다. **설치 중인 앱을 덮어쓰거나 그 DB를 마이그레이션하는 것은 명시 승인 후**에만(설치 = 비가역 실세계 변경, PRINCIPLES §4-4 red line). "빌드했으니 설치해서 확인" = 사용자의 운영 데이터를 실험대에 올리는 것.

*근거*: origin=project:coupangwings-ai — 계획서가 격리 DB probe 스텝에 "실 앱 DB의 mtime·크기 불변 확인"을, 빌드 스텝에 "설치본 미덮어씀·DB 미마이그레이션(승인 전)"을 성공조건으로 못박아 실행.

## 한 줄
**상태-영속 컴포넌트는 라이브 data dir에 절대 probe하지 말 것. read-only 계산 / temp dir / persist-off 중 하나.**
