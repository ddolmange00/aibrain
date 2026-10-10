---
type: domain
status: active
updated: 2026-09-15
tags: [aibrain, domain, ai-coding, engineering, review, judgment]
parent: ai/coding
title: ai/coding — 시니어 엔지니어링 판정 기준 (조건 → 결정 → 수치)
summary: 코드·설계를 무엇으로 판정하는가 — 시니어 엔지니어링 판정 기준 11종(coding·independent-review 팀 대상).
---
# ai/coding — 시니어 엔지니어링 판정 기준 (조건 → 결정 → 수치)

> 대상 팀 = coding · independent-review. [README.md](README.md)가 "에이전트를 어떻게 굴리나"를 담는다면 이 파일은 **"코드·설계를 무엇으로 합격/불합격 판정하나"**를 담는다.
> 분리 근거: README 24.8KB(2026-09-15 `wc -c` 실측)에 본문 병합 시 39KB — README 자신이 등재한 규칙("루트 문서 = 라우터, 팁 누적 시 라우터 기능 상실", README "스킬 설계 3원칙")에 걸린다. 그래서 README에는 항목 1개 + 링크만 둔다.
> 형식 규약: 모든 행은 **조건 → 결정 → 수치 → 근거**. 형용사·"적절히" 금지. 1차 출처로 확인 못 한 값은 `미확인`.
> 출처·수집시각 전량 = §12.

## 1. 코드 리뷰 우선순위 — 무엇을 먼저 보나

Google eng-practices가 제시하는 검토 순서(문서 목차 순서 = 중요도 순서, 원문 "The most important thing to cover in a review is the overall design of the CL").

| 순위 | 축 | 불합격 조건 | 결정 |
|---|---|---|---|
| 1 | 설계(Design) | 변경이 이 코드베이스가 아니라 라이브러리에 속함 · 나머지 시스템과 통합되지 않음 · 지금 넣을 기능이 아님 | 라인 코멘트 전에 설계 반려 |
| 2 | 기능(Functionality) | 의도대로 동작하지 않음 · 엣지케이스 미처리 · **병렬 실행 경로에 deadlock/race 가능** | 반려. race·deadlock은 "테스트가 통과했다"가 합격 근거가 될 수 없음 — 리뷰어가 코드로 추론해야 함 |
| 3 | 복잡도(Complexity) | "코드 읽는 사람이 빠르게 이해 못 함" 또는 "호출·수정 시 버그를 넣기 쉬움" · **과공학**(현재 필요 없는 일반화·기능) | 반려. 원문 규정 = 지금 풀어야 하는 문제만 풀게 하고 미래 문제는 형태가 보일 때 푼다 |
| 4 | 테스트 | 프로덕션 코드와 **같은 CL에 테스트가 없음**(예외: 장애 대응 CL) · 코드가 깨져도 실패하지 않는 테스트 · assert가 약함 | 반려 (§10) |
| 5 | 네이밍·주석 | 주석이 *무엇을* 설명(코드가 설명해야 함) · *왜*가 없음 | 수정 요구. 코드가 자기설명 못 하면 주석이 아니라 코드를 단순화 |
| 6 | 스타일·일관성 | 스타일 가이드 위반 | 가이드 필수 항목 = 차단, 개인 취향 = `Nit:` 접두사로 비차단 |
| 7 | 문서 | 빌드·테스트·릴리스·사용법이 바뀌었는데 README/문서 미갱신 | 수정 요구 |

- **전 라인 판독 의무**: 배정받은 CL은 모든 줄을 읽는다. 데이터 파일·생성 코드·대형 자료구조만 훑기 허용. 읽어도 이해 못 하면 승인하지 않고 저자에게 설명을 요구한다(원문 근거: 내가 이해 못 하면 미래 개발자도 이해 못 한다).
- **스타일 변경과 기능 변경 혼합 금지**: 전체 포맷팅은 별도 CL. 근거 = 무엇이 바뀌었는지 안 보이고 merge·rollback이 복잡해짐.
- **응답 속도 수치**: 집중 작업 중이 아니면 즉시, **최대 1영업일**. 개별 응답 속도 > 전체 완료 속도(원문 강조). 시간대가 다르면 상대 근무 시작 전까지.
- **LGTM with comments 허용 조건**(셋 중 하나): ①저자가 남은 코멘트를 반영할 것이 확실 ②반영 의무 없는 코멘트 ③사소(import 정렬·오타·미사용 dep 제거).

## 2. 변경 크기 판정 (리뷰 가능성의 하한)

| 조건 | 결정 | 수치 |
|---|---|---|
| 한 CL이 **자기완결 변경 1개**가 아님 | 분할 요구 | 100줄 = 통상 타당 · **1000줄 = 통상 과대** |
| 줄 수는 작지만 파일 수가 많음 | 분할 요구 | 1파일 200줄 = 허용 가능 · **50파일 분산 200줄 = 통상 과대** |
| 새 API만 추가하고 사용처가 없음 | 반려 | 같은 CL에 사용처 1곳 포함(미사용 API 체크인 방지) |
| 파일 전체 삭제 · 신뢰하는 자동 리팩터 도구 산출물 | 대형 허용 | 삭제는 1줄 변경으로 계산 |

리뷰어는 **"너무 크다"만을 이유로 반려할 재량**을 가진다(원문 명시). 분할 방식 = 스택(앞 CL 위에 다음 CL) · 파일 그룹(예: proto CL / proto 사용 코드 CL) · 코드 CL과 설정·실험 CL 분리(설정이 코드보다 먼저 프로덕션에 나가므로 롤백도 쉬움).

## 3. 동시성·경합 상태 점검

- **data race 정의(1차)**: 두 실행 흐름이 같은 변수에 동시 접근하고 그중 **최소 1개가 쓰기**일 때. 결과는 크래시·메모리 손상 포함(Go 문서 예시 = map 동시 쓰기).
- **판정 규칙**: race·deadlock 가능성이 있는 diff는 "실행해 봤더니 문제없다"로 합격시키지 않는다 — eng-practices 명시("very hard to detect by just running the code", 저자와 리뷰어가 **읽어서** 판정해야 함).
- **탐지 도구 수치**: Go = `go test -race` / `go run -race` / `go build -race`. 보고서에는 충돌 접근 양쪽의 스택과 goroutine 생성 스택이 포함된다. 다른 언어 detector의 성능 오버헤드 수치는 이번 수집 범위에서 `미확인`.
- **설계 결정**: race·deadlock이 성립 가능한 동시성 모델 자체를 피한다 — 리뷰·이해 비용 상승이 원문의 반대 근거.
- **리뷰 체크 4항목**: ①공유 가변 상태의 소유자가 1개인가 ②락 획득 순서가 전 경로에서 동일한가(순서 역전 = deadlock) ③check-then-act 구간이 원자적인가 ④취소·타임아웃이 잡은 자원을 반납하는가.

## 4. 에러 처리 계약

| 조건 | 결정 | 수치·근거 |
|---|---|---|
| 프로세스 경계를 넘는 호출 | **연결 타임아웃 + 요청 타임아웃 양쪽 설정 의무** | Amazon 관행: 같은 장비 안의 프로세스 간 호출에도 설정 |
| 타임아웃 값 선정 | 다운스트림 지연 분포에서 역산 | 허용 오탐율을 먼저 정하고(예 0.1%) 그에 대응하는 백분위(예 **p99.9**)를 타임아웃으로 |
| 타임아웃이 과소 | 금지 | 재시도 폭증 → 백엔드 부하·지연 증가, 작은 지연 상승이 전면 장애로 전이 |
| 재시도 도입 | 부작용이 있는 호출은 **멱등 설계 후에만** | 타임아웃·실패 ≠ 부작용 미발생 |
| 재시도 간격 | 지수 백오프 + **jitter** 의무 | jitter 없으면 클라이언트가 동시에 재시도해 버스트 생성 |
| `x or {}` · `except: pass` · 빈 결과 폴백 | S1 이상 결함 | 실패를 "정상적 빈 결과"로 둔갑시킴 — aibrain 기존 규칙(PRINCIPLES §1-8, code-reviewer 렌즈)과 동일 축 |

## 5. 관측 가능성 심기

- **최소 계기 4종(four golden signals)**: latency · traffic · errors · saturation. 사용자 대면 시스템에서 4개만 잴 수 있다면 이 4개.
- **latency 규칙**: 성공 요청과 실패 요청의 지연을 **분리해서** 잰다. 근거 = HTTP 500이 매우 빨리 반환되면 전체 지연 지표가 좋아 보이는 왜곡이 생김. 동시에 "느린 에러가 빠른 에러보다 나쁘다"이므로 에러를 지연 집계에서 빼기만 해서도 안 됨.
- **errors 규칙**: 명시적 실패(500)·암묵적 실패(200인데 내용이 틀림)·정책상 실패(1초 약속인데 1초 초과)를 모두 에러로 센다. 로드밸런서의 500 집계로는 "틀린 내용을 서빙 중"을 못 잡는다 → end-to-end 검사가 필요.
- **saturation 규칙**: 100% 이전에 성능이 저하되므로 **목표 사용률(utilization target)을 명시**한다. **지연 상승이 포화의 선행지표** — 1분 창의 p99 응답시간이 조기 신호.
- **SLO·에러예산 판정**: 가용성은 "나인"으로 표기하고 시간 기반으로는 **99.99% = 연간 52.56분** 다운타임까지 허용(1차 명시 수치). 글로벌 분산 서비스에서는 uptime 대신 **요청 성공률**(롤링 창)로 정의.
- **에러예산 방식 채택 조건 4가지(전부 충족해야 성립)**: ①전 이해관계자가 승인한 SLO ②통상 상황에서 달성 가능하다고 책임자가 동의 ③에러예산을 의사결정·우선순위에 쓰기로 조직이 약속(=에러예산 정책 문서화) ④SLO 정련 프로세스 존재. 미충족이면 SLO는 결정 도구가 아니라 KPI 보고용에 그침.

## 6. 데이터 마이그레이션 안전 (PostgreSQL 18 1차 문서 기준)

| 작업 | 테이블 rewrite | 잠금·부하 | 결정 |
|---|---|---|---|
| `ADD COLUMN` + **non-volatile DEFAULT** | 없음 | 기본값을 카탈로그 메타데이터에 저장, 기존 행 접근 시 반환 | 대형 테이블에도 허용 |
| `ADD COLUMN` + **volatile DEFAULT**(`clock_timestamp()` 등) · stored generated column · identity column · 제약 있는 domain 타입 | **전체 테이블+인덱스 rewrite** | 장시간 | 라이브 테이블 금지, 별도 창구·배치로 |
| 컬럼 타입 변경 | 통상 **전체 rewrite**. 예외 = `USING`이 내용을 바꾸지 않고 구타입이 신타입으로 binary coercible | 인덱스는 논리적 동일성이 검증되지 않으면 재구축. collation 변경 시 재구축 필수, text↔varchar는 정렬이 같아 재구축 불필요 | 예외 조건 충족을 문서로 확인한 뒤에만 |
| 임의의 rewrite·인덱스 재구축 | — | **디스크 공간이 일시적으로 최대 2배** 필요 | 여유 공간 확인이 선행 조건 |
| `CHECK` / `NOT NULL` 추가 | 없음 | 전체 스캔 필요, `ADD CONSTRAINT` 커밋까지 **다른 갱신이 잠김** | 대형 테이블은 `NOT VALID`로 즉시 커밋 → 이후 `VALIDATE CONSTRAINT`. 검증 단계는 **SHARE UPDATE EXCLUSIVE**만 잡아 동시 갱신을 막지 않음(FK면 참조 테이블에 ROW SHARE 추가) |
| `DROP COLUMN` | 없음(물리 삭제 아님) | 빠름 | 디스크는 즉시 회수되지 않고 이후 갱신으로 점진 회수. 즉시 회수하려면 rewrite 형태의 ALTER 필요 |
| 인덱스 생성(기본) | — | 테이블을 **쓰기 잠금**, 1회 스캔. 대형 테이블은 수 시간 | 프로덕션 금지 |
| `CREATE INDEX CONCURRENTLY` | — | 쓰기 잠금 없음. **2회 스캔** + 선행 트랜잭션 종료 대기 → 총작업량·소요시간 증가, CPU·I/O 추가 | 프로덕션 기본값. **실패 시 INVALID 인덱스가 남아 갱신 오버헤드만 소비** → 복구는 DROP 후 재실행(또는 `REINDEX INDEX CONCURRENTLY`) |
| 같은 테이블의 다중 변경 | — | 한 `ALTER TABLE`에 넣으면 스캔·rewrite를 1회 패스로 병합 | 한 문장으로 |

**판정 규칙**: 마이그레이션 diff는 위 표의 어느 행에 해당하는지 리뷰 코멘트에 명시하지 못하면 승인하지 않는다. 다른 DB 엔진(MySQL·SQLite 등)의 잠금 동작은 이 표에 없으며 `미확인` — 해당 엔진 1차 문서로 재확인이 필요하다.

## 7. API 하위호환 판정

- **버전 결정(SemVer 2.0.0 MUST 조항)**: 공개 API를 먼저 선언해야 성립. PATCH = 하위호환 버그 수정만 · MINOR = 하위호환 기능 추가, **공개 API를 deprecated로 표시하면 MINOR 증가 의무** · MAJOR = 하위호환을 깨는 변경. MINOR 증가 시 PATCH는 0으로, MAJOR 증가 시 MINOR·PATCH 모두 0으로 리셋. 0.y.z는 초기 개발 구간이라 공개 API를 안정으로 보지 않음. **릴리스된 버전의 내용 변경 금지** — 수정은 새 버전으로만.
- **깨는 변경의 실행 절차 = parallel change(expand-migrate-contract) 3단계**: ①**expand** — 구·신 인터페이스를 동시에 지원(기존 코드 미변경) ②**migrate** — 소비자를 점진 이전(외부 소비자가 있으면 이 단계가 가장 김) ③**contract** — 구버전 제거 및 내부 자료구조 정리. 근거: 인터페이스 변경과 전 소비자 갱신을 동시에 하면 사고가 난다는 것이 패턴의 전제.
- **리뷰 결정**: 공개 인터페이스를 바꾸는 diff가 expand 단계 없이 한 번에 교체하면 반려. aibrain 기존 규칙(PRINCIPLES §2⑦ 호출자·생산자·소비자 전수 대조)이 migrate 단계의 집행 수단이다.

## 8. 성능 회귀 판정

| 표면 | 기준값 | 근거 |
|---|---|---|
| 웹 로딩 | **LCP 2.5초 이하** | Core Web Vitals |
| 웹 상호작용 | **INP 200밀리초 이하** | Core Web Vitals |
| 웹 시각 안정성 | **CLS 0.1 이하** | Core Web Vitals |
| 백엔드 포화 | 1분 창 **p99** 응답시간 상승 = 포화 선행지표 | SRE 4 golden signals |
| 가용성 | 99.99% = 연 52.56분 | SRE Embracing Risk |

- Core Web Vitals의 집계 백분위(통상 75퍼센타일로 알려진 값)는 이번 fetch 본문에서 확인되지 않음 → `미확인`. 임계 3종만 1차 확인.
- **배포 성능 판정 = DORA 5지표**: 처리량 = change lead time(커밋→프로덕션) · deployment frequency · failed deployment recovery time / 불안정성 = **change fail rate**(배포 후 즉시 개입[롤백·핫픽스]이 필요한 배포 비율) · **deployment rework rate**(프로덕션 사고로 발생한 계획 외 배포 비율). 원 4지표의 MTTR은 failed deployment recovery time으로 대체됨.
- **판정 규칙 2개**: ①속도와 안정성은 트레이드오프가 아니다 — 상위 수행 팀은 5개 지표 전부에서 양호(DORA 반복 관측). "빨리 가려고 안정성을 깎았다"를 근거로 채택하지 않는다. ②지표는 **애플리케이션·서비스 1개 단위**로 적용. 여러 팀·조직 단위로 섞으면 맥락 차이 때문에 왜곡된다.

## 9. 의존성 위험 판정

OpenSSF Scorecard 20개 체크와 위험 등급(1차 문서 원문 등급 그대로):

| 등급 | 체크 |
|---|---|
| **Critical** | Dangerous-Workflow · Webhooks |
| **High** | Binary-Artifacts · Branch-Protection · Code-Review · Dependency-Update-Tool · Maintained · Signed-Releases · Token-Permissions · Vulnerabilities |
| **Medium** | Fuzzing · Packaging · Pinned-Dependencies · SAST · SBOM · Security-Policy |
| **Low** | CI-Tests · CII-Best-Practices · Contributors · License |

- **Binary-Artifacts가 High인 이유(원문)**: 리포지터리에 생성 실행물이 들어 있으면 리뷰가 불가능해 구버전·악성 치환을 검출할 수 없고, 빌드 절차가 퇴화한다. → aibrain 규칙 "저장소에 바이너리 추가 금지"와 같은 근거.
- **Branch-Protection이 High인 이유(원문)**: 리뷰어 1인 강제만으로도 침해된 기여자가 악성 코드를 주입할 위험이 크게 감소한다.
- **판정 규칙**: 외부 의존성·도구 도입 심사(AGENTS.md §5 9범주)와 이 표를 함께 적용한다. **Critical 2종 해당 = 즉시 거부**, High 해당 = 고정·대안 확보 후 대표님 승인.

## 10. 테스트 판정

- **본문 1차 주장**: 팀마다 조합은 다르되 **피라미드 형태를 유지**해야 한다(unit > integration > e2e). e2e는 느리고 불안정하며, 실패해도 원인 지점을 특정하지 못한다 — 여러 구성요소를 동시에 태우기 때문. unit 테스트는 문제 지점 근처에서 실패해 진단이 빠르다.
- **70/20/10 수치는 본문이 아니라 댓글 인용**이다(2026-09-15 본문 재확인). 목표 비율로 단정하지 않는다. 대신 측정 가능한 대리 지표를 쓴다: **전체 테스트 실행시간 증가**와 **flake 건수 증가**가 피라미드 이탈의 부산물(구글 측 답변).
- **테스트 동반 규칙**: 테스트는 프로덕션 코드와 **같은 CL**. 예외는 장애 대응 CL뿐.
- **리뷰어가 테스트에 대해 판정할 4문항**: ①코드가 깨지면 이 테스트가 실제로 실패하는가 ②코드가 바뀌면 거짓양성을 내기 시작하는가 ③각 테스트의 assert가 단순하고 유용한가 ④테스트 메서드가 적절히 분리되어 있는가. 테스트도 유지보수 대상 코드이므로 "본 바이너리가 아니다"를 이유로 복잡도를 봐주지 않는다.
- 기존 규칙과의 관계: test-auditor의 거짓위안 5종(약한 assert·위험경로 못 타는 fixture·tautology·이름보다 적게 검증·mock 행위테스트)은 위 4문항의 구현체다. **기존 규칙 유지 + 이번에 ①②가 1차 출처로 확인됨**.

## 11. 리팩터 착수·중단 기준

| 조건 | 결정 | 근거 |
|---|---|---|
| 레거시를 "같은 기능으로 새로 만들어 교체"하는 계획 | 기각 | 전면 교체는 대개 실패한다(Fowler). 교체는 오래 걸려 사용자가 신규 기능을 기다리지 못하고, 기존 동작의 세부를 알아내기 어려우며, 그 동작의 상당 부분은 애초에 필요 없던 것이라 재구현이 낭비 |
| 레거시 현대화 | **Strangler Fig** = 점진 교체 | 신규 기능을 레거시 위에·옆에 분리해 얹고, 동작을 조금씩 새 코드베이스로 옮긴다 |
| 인터페이스 변경 | parallel change 3단계(§7) | 변경과 소비자 갱신을 동시에 하지 않음 |
| 요청 범위 밖의 개선을 "하는 김에" | 중단 | eng-practices 과공학 항목 + aibrain PRINCIPLES §2② 범위 준수. 발견 사항은 코멘트·후속 제안으로만 |
| 대형 포맷팅·이동 | 기능 변경과 분리된 별도 CL | §1 스타일 규칙 |

## 12. 출처 (전량 1차 · fetch 시각 = 2026-09-15 07:02~07:10 KST · 도구 = wigolo fetch / WebFetch)

| § | URL | 이번에 확인한 것 |
|---|---|---|
| 1 | google.github.io/eng-practices/review/reviewer/looking-for.html | 검토 7축 순서·전 라인 판독·과공학·테스트 4문항 원문 |
| 1 | google.github.io/eng-practices/review/reviewer/speed.html | 1영업일 상한·개별 응답 우선·LGTM with comments 3조건 |
| 2 | google.github.io/eng-practices/review/developer/small-cls.html | 100줄/1000줄·1파일200줄/50파일·미사용 API 금지·분할 전략 |
| 3 | go.dev/doc/articles/race_detector | data race 정의·`-race` 플래그·보고서 구성 |
| 4 | builder.aws.com — Amazon Builders' Library, "Timeouts, retries, and backoff with jitter" | 타임아웃 의무·오탐율↔백분위 역산(0.1%→p99.9)·멱등성 전제·jitter 근거 |
| 5 | sre.google/sre-book/monitoring-distributed-systems/ | 4 golden signals·성공/실패 지연 분리·에러 3종·포화 선행지표 p99 |
| 5 | sre.google/workbook/implementing-slos/ | 에러예산 성립 4조건 |
| 5,8 | sre.google/sre-book/embracing-risk/ | 99.99% = 연 52.56분·요청 성공률 정의 |
| 6 | postgresql.org/docs/current/sql-altertable.html (18) | ADD COLUMN 기본값 동작·rewrite 조건·NOT VALID/VALIDATE 잠금 등급·DROP COLUMN·디스크 2배 |
| 6 | postgresql.org/docs/current/sql-createindex.html (18) | CONCURRENTLY 2회 스캔·쓰기 비잠금·INVALID 인덱스 잔존·복구 절차 |
| 7 | semver.org (2.0.0) | MUST 조항 6~8·deprecated=MINOR·릴리스 불변 |
| 7,11 | martinfowler.com/bliki/ParallelChange.html | expand-migrate-contract 3단계 |
| 8 | web.dev/articles/vitals | LCP 2.5s·INP 200ms·CLS 0.1 |
| 8 | dora.dev/guides/dora-metrics/ | 5지표 정의·MTTR→failed deployment recovery time·속도/안정성 비트레이드오프·서비스 1개 단위 적용 |
| 9 | github.com/ossf/scorecard/blob/main/docs/checks.md | 체크 20종 + 위험 등급·Binary-Artifacts·Branch-Protection 근거 원문 |
| 10 | testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html | 피라미드 형태 유지(본문)·70/20/10은 댓글(본문 아님)·이탈의 측정 가능한 부산물 |
| 11 | martinfowler.com/bliki/StranglerFigApplication.html | 전면 교체 실패·점진 교체 절차 |

**미확인으로 남긴 것**: Core Web Vitals 집계 백분위 · Go 외 언어 race detector 오버헤드 수치 · PostgreSQL 외 DB 엔진의 DDL 잠금 동작 · Fowler "Workflows of Refactoring" 본문(2026-09-15 fetch에서 본문 미추출).
