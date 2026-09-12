---
type: instruction
status: active
updated: 2026-08-31
tags: [aibrain, agent-os, team-os, operations, archive, verification]
---
# AIBrain Team OS v1 운영 가이드

## 무엇이 완성되었는가

Team OS v1은 작업을 무조건 잘한다고 선언하는 프롬프트 묶음이 아닙니다. 작업 계약, 팀 배정, 제작자와 독립 검수자, 산출물 바이트, 검증 기록, 지식 승격을 서로 결합해 품질 주장을 증거로 제한하는 로컬 운영 기반입니다.

- **Agent OS**: WorkPacket, 결정적 라우팅, append-only 이벤트 원장, 증거 봉인과 독립 검수의 실행 정본
- **aibrain**: 신뢰 상태가 있는 지식·검색 색인, 팀별 아카이브, 운영 화면의 소비자
- **operations projection 소비자**: 향후 차단 작업, 검수 대기, provider 배정 스냅샷과 봉인 증거를 읽기 전용으로 연결할 수 있는 백엔드 경계. 현재 앱 메인에는 노출하지 않음
- **단일 완료 게이트**: `pwsh .\scripts\verify-team-os.ps1`

`S+`는 모델 이름이나 자기평가 점수가 아닙니다. 이 시스템에서는 요구사항 충족, 재현 가능한 검증, 독립 검수, 실제 렌더 확인과 바이트 결합 증거가 모두 있어야 높은 품질을 주장할 수 있습니다. 어떤 모델도 모든 분야에서 50년 경력 전문가와 같은 결과를 보장할 수는 없습니다.

## 권한과 데이터 흐름

```text
요청
  ↓
불변 WorkPacket ── SHA-256 digest
  ↓
팀·기능·provider registry + 실제 inventory 관측
  ↓
제작팀 ───────────────┐
  ↓                   │ 서로 다른 principal/lineage
바이트 기반 증거 봉인  │ 고위험·independent 정책은 provider family도 분리
  ↓                   ↓
Agent OS append-only 원장 → 독립 검수팀
  ↓                         ↓ 승인된 증거만
operations/archive projection
  ↓
aibrain 엄격 소비자 → 커맨더센터 / 팀 HTML / 신뢰 기반 RAG
```

| 정본 | 책임 | 하지 않는 일 |
|---|---|---|
| Agent OS SQLite 원장 | 작업 상태, 라우트, actor, 증거, 검수, 승인, 승격 이력 | Markdown 지식을 직접 수정하지 않음 |
| content-addressed artifact 저장소 | 실제 파일 바이트와 SHA-256 결합 | 호출자가 제출한 해시를 신뢰하지 않음 |
| aibrain Markdown | 장기 지식 정본 | 미검수 inbox를 기본 RAG에 노출하지 않음 |
| aibrain SQLite | 재생성 가능한 색인과 검증 캐시 | 원본 Markdown을 대체하지 않음 |
| operations/archive JSON·HTML | 특정 원장 cutoff에서 만든 읽기 모델 | 실행 승인이나 지식 승격 권한으로 사용하지 않음 |

## 11개 전문팀

팀 ID와 기능 정본은 `..\..\agent-os\config\teams.json`과 `..\..\agent-os\config\capabilities.json`입니다.

| 팀 | 담당 범위 | 대표 산출물 |
|---|---|---|
| PM·전략팀 (`pm-strategy`) | 목표, 요구사항, PRD, 로드맵, PMO, 인력·위험·승인 게이트, GTM | 작업 계약, 계획, 의사결정 기록 |
| 리서치팀 (`research`) | 다출처 조사, 근거 검증, 시장·경쟁·데이터 분석 | 출처가 있는 보고서와 반증 |
| 코딩·AI 엔지니어링팀 (`coding`) | 백엔드, 프론트엔드, API, 자동화, 보안, CV·ML·LLM·RAG·임베딩 | 코드, 테스트, 모델·데이터 검증물 |
| 시장·데이터 검증팀 (`market-data-validation`) | 시장 구조, 데이터 품질, 백테스트, 실행·재무 위험, 거래 실행 계약 | 재현 가능한 분석과 위험 판정 |
| UIUX·크리에이티브 제작팀 (`uiux-production`) | UIUX, 디자인 시스템, 웹·대시보드·위젯, 이미지·영상, PPT·영업 자산 | 구현 화면과 미디어 산출물 |
| 독립 검수팀 (`independent-review`) | 코드·아키텍처·보안·테스트·모델·증거·재무 위험 검수 | 제작자와 분리된 판정 및 반증 |
| 시각 검증팀 (`visual-validation`) | 실제 렌더, 접근성, 시각 회귀, 문서·PPT·미디어 품질 | 해상도별 화면·문서 검증 결과 |
| 운영·문서·지식관리팀 (`operations-knowledge`) | 문서·스프레드시트, 아카이브, 백업·복구, MLOps·미디어·셀러 운영 | 운영 기록, 팀 아카이브, 복구 증거 |
| 신뢰성·관제팀 (`reliability-operations`) | 24시간 자율 가동 감시, incident 탐지·격리·복구, kill switch 관제 | 장애 근본원인 보고, 검증된 복구 훈련 증거 |
| 콘텐츠·에디토리얼팀 (`content-editorial`) | 장문 콘텐츠(대중/전문/영문 톤 분기), SEO 구조화, 한/영 현지화 | 톤 계약이 지켜진 발행 초안 |
| 그로스·수익화팀 (`growth-monetization`) | 수익 지표 소유, 가격·퍼널·광고·레퍼럴 실험, 마켓플레이스 운영 | 킬 기준이 달린 실험 제안과 실측 성과 보고 |

실행 가능한 모든 라우트에는 독립 검수팀이 포함됩니다. 제작팀과 검수팀은 같은 principal 또는 delegation lineage를 사용할 수 없고, `high`·`critical` 위험도 또는 `independent-*` provider 정책은 서로 다른 provider family까지 요구합니다. `local-only` 또는 network denied 작업은 검수자를 포함한 모든 배정을 로컬로 제한합니다. 검수팀은 제작팀으로 자동 선택되지 않습니다.

## 품질 게이트

1. **WorkPacket 고정**: 목표, 범위, 위험도, 제약, 필수 산출물, 수용 기준과 아카이브 목적지를 정규화하고 digest로 고정합니다.
2. **결정적 라우팅**: registry revision과 provider inventory digest를 기록합니다. 같은 입력과 관측값은 같은 라우트를 만듭니다.
3. **최소 권한**: 외부 쓰기 또는 live-state 작업은 v1에서 fail-closed입니다. 호출자 boolean이나 임의 객체는 승인이 아닙니다.
4. **바이트 증거**: 허용된 루트 안의 실제 파일을 다시 읽어 SHA-256을 계산하며 경로 탈출, hard link, junction/reparse 우회와 봉인 후 변조를 거부합니다.
5. **독립 검수**: 제작자, principal, lineage, 필요 시 provider family를 분리하고 검수 증거를 원래 WorkPacket과 manifest에 결합합니다.
5-b. **채점 주체 기록("누가 채점했나")**: 라우트가 있는 검수 기록은 `reviewerPrincipalId`(누가) 외에 `reviewerProviderFamily`·`producerProviderFamily`·`independentOfProducer`를 필수로 담고, 리듀서가 라우트 배정과 대조해 위조를 거부합니다. 검수 기록 하나만으로 "제작자와 다른 모델 계열이 채점했다"가 원장에서 증명됩니다(`agent-os/src/state-machine.mjs:314-331`·`agent-os/src/domain.mjs:218-224`, Rust 미러 `apps/aibrain-desktop/src-tauri/src/agent_os_operations.rs:413-427,1610-1650`).
6. **신뢰 기반 RAG**: inbox, quarantine, rejected, stale 자료는 점수가 높아도 기본 검색 후보에서 먼저 제외됩니다.
7. **임베딩 정체성**: provider, model, immutable model digest, 차원, pipeline revision이 모두 같을 때만 little-endian `f32` BLOB을 재사용합니다.
8. **원자적 색인 세대**: 부분 재색인이나 차원 변경이 실패하면 직전의 완전한 세대를 유지합니다.
9. **원장·아카이브 결합 검증**: operations projection 직전 같은 SQLite read snapshot에서 이벤트 digest chain과 aggregate replay를 다시 확인합니다. evidence의 전체 artifact manifest를 projection에 포함하고, aibrain이 manifest digest와 archive item membership을 재검증합니다.
10. **원장 버전 호환성**: 저장 이벤트는 `digest_version` 1·2를 명시적으로 구분합니다. populated v1 원장은 당시 reducer 의미로 재생하며, 실제 v1 projection golden을 Node와 Rust가 같은 바이트에서 검증합니다. legacy evidence는 degraded로만 허용하고 현재 projection에서는 v2 봉인 필드를 모두 요구합니다.
11. **동시 캐시 안전성**: aibrain durable receipt는 `BEGIN IMMEDIATE` expected-body CAS로 저장합니다. 경쟁 중 최신 high-water mark가 생기면 새 기준점에 대해 append-only 검증을 다시 하며, 낡은 writer는 정상 상태로 승격되지 않습니다.
12. **표시 정직성**: 앱은 live, cache, file snapshot, stale, unavailable, invalid를 구분하며 provider 배정을 실시간 가용성으로 표현하지 않습니다.
13. **독립 완료 판정**: 테스트, 평가 corpus, 빌드, 실제 브라우저 검수와 Windows 배포 링크를 단일 검증기로 다시 확인합니다.

## provider 정책

정본은 `..\..\agent-os\config\provider-profiles.json`입니다. 현재 로컬 Ollama 프로필과 설치된 호스트 CLI 확장점이 등록되어 있습니다.

WorkPacket 정책은 `dynamic`, `local-preferred`, `cloud-required`, `independent-local`, `independent-cloud`, `independent-dynamic` 여섯 가지입니다. `independent-*`는 위험도가 낮아도 제작자와 검수자의 provider family를 분리합니다.

- `configured`: 프로필이 registry에 존재함
- `installed`: 실행 파일 또는 로컬 서비스가 발견됨
- `reachable`: 제한 시간 안에 응답함
- `authorized`: 실제 실행 권한이 확인됨
- `executable`: 위 조건과 WorkPacket 정책을 모두 만족함

설치됨은 인증됨과 같지 않습니다. `operator-configured` 클라우드 모델은 모델과 권한이 확인되기 전 실행 가능으로 간주하지 않습니다. 비밀값은 registry에 넣지 않고 필요한 경우 환경 변수 이름만 기록합니다.

```powershell
cd C:\Users\ddolm\orca\agent-os
node .\src\cli.mjs providers
node .\src\cli.mjs doctor --read-only
node .\src\cli.mjs evaluate --cases C:\Users\ddolm\orca\aibrain\evals\team-os-v1.cases.json
```

로컬 모델을 실제 호출하는 smoke test는 명시적으로만 실행합니다.

```powershell
node .\src\cli.mjs provider-smoke --local-only --model qwen3.5:9b
# 또는 전체 검증에 포함
cd C:\Users\ddolm\orca\aibrain
pwsh .\scripts\verify-team-os.ps1 -IncludeLocalModelSmoke
```

## 작업 인제스천 (원장에 실제 작업을 기록하는 유일한 경로)

`work` 명령군이 WorkPacket 고정 → 결정적 라우팅 → 바이트 증거 봉인 → 독립 검수 → 완료를 원장 이벤트로 남깁니다. 8787 서버는 여전히 GET 전용이며 쓰기 엔드포인트가 없습니다. 원장에 쓰는 경로는 이 CLI 하나입니다.

- `work submit`: WorkPacket을 정규화해 digest로 고정하고, provider inventory를 실제로 관측해 결정적으로 라우팅한 뒤 `WorkItemOpened`·`WorkRouted`·`WorkStarted`를 append합니다. 라우팅이 거부되면 사유 코드와 함께 fail-closed로 끝납니다.
- `work evidence`: 증거 JSON이 가리키는 절대 경로 파일을 `artifactRoot\staged\<workId>\<bundleId>\<revision>`으로 복사한 뒤 다시 읽어 SHA-256을 계산해 봉인하고 `EvidenceSealed`를 남깁니다. 같은 위치에 다른 바이트가 이미 있으면 거부합니다.
- `work review --verdict accepted`: 라우트에 배정된 독립 검수자 principal만 `ReviewAccepted`를 남기며, 5-b 채점 주체 필드(`reviewerProviderFamily`·`producerProviderFamily`·`independentOfProducer`)가 함께 기록됩니다. `independentOfProducer`는 더 이상 상수 `true`가 아니라 **라우트에 배정된 producer/reviewer의 providerFamily를 실제로 비교한 값**입니다. 같은 계열이면 `false`로 정직하게 남고, `independent-provider-family` 정책이거나 위험도가 high·critical이면 같은 계열 검수는 fail-closed로 거부됩니다.
- `work review --verdict rejected --reason "<사유>"`: `ReviewRejected`를 남기고 작업을 `IN_PROGRESS`로 되돌립니다. 거부를 수락으로 위장하지 않습니다. 되돌아간 작업은 **직전 revision보다 큰 revision**으로만 증거를 다시 봉인할 수 있고(같은 revision 재봉인은 거부), 거부 기록은 `rejection`으로 원장·projection·화면에 남습니다.
- `work complete`: 수락된 검수 뒤에만 `WorkCompleted`를 남깁니다.
- `work propose-promotion --steward <id> --proposal <json>`: knowledge-steward가 봉인된 증거에 묶인 promotion digest를 계산해 `PromotionProposed`를 남깁니다.
- `work approve --representative <id>`: 대표 principal이 그 promotion digest에 `RepresentativeApproved`를 남깁니다(TTL 5분, nonce 1회용).
- `work promote --steward <id>`: 유효한 대표 승인이 있을 때만 `KnowledgePromoted`를 남깁니다.
- `work status`: operations projection의 해당 작업과 aggregate replay 검증 결과를 함께 읽습니다(읽기 전용).

`WorkExecutionApproved`(external-write·live-state 승인) 전용 명령은 두지 않았습니다. 라우팅이 그 제약의 패킷을 `REPRESENTATIVE_AUTHORIZATION_REQUIRED`로 거부하고 상태머신도 그런 패킷의 실행 라우트를 금지하므로, CLI 경로로는 승인 대상 작업 자체가 원장에 생기지 않습니다(`src/routing.mjs:157`·`src/state-machine.mjs:155`).

증거를 다루는 명령은 런타임 설정에 증거 루트가 필요합니다. `"artifactRoot"`는 실존하는 절대 경로 디렉터리여야 하고 다른 런타임 경로(DB·키·manifest·exportRoot·설정 파일)를 포함할 수 없습니다.

```powershell
cd C:\Users\ddolm\orca\agent-os
node .\src\cli.mjs work submit --config C:\absolute\agent-os.json --packet C:\absolute\packet.json --producer producer-a --reviewer reviewer-a
node .\src\cli.mjs work evidence --config C:\absolute\agent-os.json --work <workId> --producer producer-a --evidence C:\absolute\evidence.json
node .\src\cli.mjs work review --config C:\absolute\agent-os.json --work <workId> --reviewer reviewer-a --verdict accepted
node .\src\cli.mjs work review --config C:\absolute\agent-os.json --work <workId> --reviewer reviewer-a --verdict rejected --reason "verification command was never executed"
node .\src\cli.mjs work complete --config C:\absolute\agent-os.json --work <workId> --producer producer-a
node .\src\cli.mjs work propose-promotion --config C:\absolute\agent-os.json --work <workId> --steward steward-a --proposal C:\absolute\proposal.json
node .\src\cli.mjs work approve --config C:\absolute\agent-os.json --work <workId> --representative representative
node .\src\cli.mjs work promote --config C:\absolute\agent-os.json --work <workId> --steward steward-a
node .\src\cli.mjs work status --config C:\absolute\agent-os.json --work <workId>
```

증거 JSON은 절대 경로만 받으며 `artifactId`는 WorkPacket deliverable id와, `kind`는 그 deliverable kind와 같아야 합니다. 여러 파일은 반복 플래그가 아니라 `artifacts` 배열에 나열합니다. CLI 파서가 같은 옵션의 중복을 금지하기 때문입니다.

```json
{
  "bundleId": "bundle-1",
  "revision": 1,
  "artifacts": [
    {
      "artifactId": "result",
      "kind": "test-result",
      "path": "C:\\absolute\\result.json",
      "mediaType": "application/json",
      "environment": "node --test",
      "verificationCommand": "node --test"
    }
  ]
}
```

principal은 `..\..\agent-os\config\principals.json`에 실존하는 주체만 허용하며, 제작자와 검수자는 principal과 delegation lineage가 모두 달라야 합니다.

## 운영 및 아카이브

모든 `--config`, `--output`, `--backup`, `--target` 경로는 정규화된 절대 경로여야 합니다. 복구는 새롭고 비어 있는 대상만 허용하며 기존 런타임을 덮어쓰지 않습니다.

```powershell
cd C:\Users\ddolm\orca\agent-os

# 실제 런타임 설정이 있을 때 전체 무변경 진단
node .\src\cli.mjs doctor --read-only --config C:\absolute\agent-os.json

# 현재 원장을 stdout JSON으로 읽기
node .\src\cli.mjs operations --config C:\absolute\agent-os.json

# operations.json과 팀별 정적 HTML을 같은 cutoff로 생성
node .\src\cli.mjs export-operations --config C:\absolute\agent-os.json --output C:\absolute\team-archive

# 해시 manifest가 있는 백업과 새 대상 복구
node .\src\cli.mjs backup --config C:\absolute\agent-os.json --output C:\absolute\backup
node .\src\cli.mjs restore --backup C:\absolute\backup --target C:\absolute\fresh-runtime
```

정적 HTML은 지식 데이터베이스가 아니라 projection에서 다시 만드는 읽기 모델입니다. 앱의 작업 상세 패널도 URI를 열거나 화면에 적힌 검증 명령을 실행하지 않습니다.

## aibrain 데스크톱

홈 화면은 지식 대시보드 `한눈에 보기`입니다. 이 컴퓨터에는 runtime 설정과 DB(`C:\Users\ddolm\orca\data\agent-os`), 응답하는 8787 listener, 그리고 위의 `work` CLI 인제스천 경로가 있습니다. 아직 없는 것은 작업을 자동 발송하는 scheduler와 provider 실행기이고, 자동 시작 서비스 등록 여부는 확인하지 않았습니다. 따라서 operations projection을 앱 기본 홈으로 노출하지 않고, 실제 실행기와 역할 배정이 검증된 뒤 별도 정보구조로 연결합니다.

```powershell
cd C:\Users\ddolm\orca\aibrain\apps\aibrain-desktop
npm test
cargo test --manifest-path .\src-tauri\Cargo.toml --lib
npm run build
npm run tauri dev
```

## 변경 절차

새 분야를 지원할 때 팀을 먼저 늘리지 말고 다음 순서를 따릅니다.

1. `config/capabilities.json`에 제품명과 분리된 재사용 기능을 추가합니다.
2. 기존 팀 중 책임이 맞는 팀에 기능을 배정합니다.
3. 해당 기능을 실제 수행할 provider 프로필을 연결합니다.
4. `evals/team-os-v1.cases.json`에 정상·충돌·권한 부족 사례를 추가합니다.
5. 독립 검수, 증거 종류와 아카이브 목적지를 WorkPacket에 명시합니다.
6. `pwsh .\scripts\verify-team-os.ps1`가 실패 0인지 확인합니다.

## 현재 v1 경계

- Agent OS v1은 라우팅·원장·증거·검수·projection 기반이고, 작업 기록은 `work` CLI로 사람이 제출합니다. 범용 모델 작업을 자동 발송하는 scheduler나 서비스 인증 실행기는 아직 포함하지 않습니다.
- 외부 게시, 이메일·CRM 변경, 실거래, 운영 배포 같은 write/live 작업은 자동 승인되지 않습니다.
- 클라우드 CLI 설치 여부는 검사하지만 계정 인증과 유료 호출은 이번 검증에서 수행하지 않았습니다.
- 로컬 모델 실제 생성 smoke도 기본 검증에는 포함하지 않았습니다. 모델 설치, 시간과 사용 의도가 명시된 경우에만 선택 실행합니다.
- operations 전체 스냅샷은 현재 8 MiB 소비자 상한이 있습니다. 원장이 장기간 커지면 v2에서 checkpoint/pagination이 필요합니다.
- aibrain의 고정 팀 아카이브 taxonomy가 producer의 최신 registry와 다르면 경고를 표시하며, 해당 작업의 WorkPacket archive target을 우선합니다.
- 운영 projection은 로컬 unsigned read model입니다. 서명된 Team Intelligence replay나 대표 승인, 지식 승격 권한을 대체하지 않습니다.

## 검증 기준

```powershell
cd C:\Users\ddolm\orca\aibrain
pwsh .\scripts\verify-team-os.ps1

# 실제 Agent OS 런타임이 있으면 DB·signer·replay·archive까지 읽기 전용 진단
pwsh .\scripts\verify-team-os.ps1 -RuntimeConfig C:\absolute\agent-os.json
```

성공 기준은 마지막 JSON의 `failed: 0`과 프로세스 종료 코드 0입니다. 현재 검증기는 Agent OS 전체·핵심 계약·라우팅 평가·doctor, React, Rust, production build, UIUX archive, Windows 설치 링크를 포함합니다. `-RuntimeConfig`가 없으면 doctor의 런타임 전용 항목은 `SKIP`으로 투명하게 남고, 동일 경로는 maintenance 테스트의 임시 격리 런타임에서 검증됩니다.
