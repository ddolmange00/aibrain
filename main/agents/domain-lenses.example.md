# deep-review 도메인 렌즈 — 주입 예시 (프로젝트가 자기 red-team 렌즈 공급)

> `deep-review.js`는 generic 렌즈(correctness·contract_lie·concurrency·data_integrity·resource_state·error_handling·coverage_critic·boundary·inert_claim)를 내장.
> **도메인 고위험 렌즈는 프로젝트가 `args.domain_lenses`로 주입**한다(표준=구조, 프로젝트=내용). 아래는 실사용 프로젝트에서 추출한 참고 템플릿.

## 호출 예
```js
Workflow({ scriptPath: "main/agents/deep-review.js", args: {
  files: ["/abs/path/a.py", "/abs/path/b.py"],
  context: "이 변경이 하는 일 + 지켜야 할 계약/불변식 한 단락",
  focus: "critical-path",              // high_risk 자동(2라운드 + CRITICAL/MAJOR 3인 다수결)
  domain_lenses: {                     // ↓ 프로젝트별 red-team 렌즈
    mainnet_leak: `실주문/실계좌 발주 경로 누수? 킬스위치·심볼제한 우회? (공개 read-only GET은 허용=오탐 금지) 정확한 트리거 시퀀스.`,
    stop_loss: `SL이 보호 반대로 넓혀지나? 보호 SL 없이 보유되는 창? 사이징이 잘못된 가격으로? 재시작으로 손실 게이트 우회? 정확한 상태.`,
  },
}})
```

## 투자/트레이딩 도메인 렌즈 (CRYPTO·STOCKBOT_V3 추출 — 참고)
- **mainnet_leak / policy_break**: 실거래 주문·실계좌 서명 경로 누수, 킬스위치·심볼제한 우회. 공개 마켓데이터 GET은 carve-out(오탐 금지).
- **stop_loss / risk**: SL no-retreat 위반, naked position 창, 사이징 오산, reduce-only 갇힘, 손실/연속손실 게이트 재시작 우회.
- **lookahead_learning**: 미래/동일봉 데이터 참조, 학습 입력 net-of-cost 위반·이중카운트·venue 혼합 → 잘못된 라벨로 전 엔진 오염.
- **inert_claim(원칙 G)**: "observe-only/forward edge 전 무효과" 주장 증명·반증 — ranking/entry로 write-back edge 있나.

## 렌즈 작성 규칙
- 한 렌즈 = **하나의 뚜렷한 실패모델**(중복 "리뷰해라" 금지). 반드시 **정확한 트리거(입력/상태/시퀀스)** 요구.
- carve-out(오탐 방지)을 명시(예: 공개 GET 허용). 심각도 게이트(DOCTRINE §6)는 4티어 통일 — 도메인 임계 내용만 프로젝트가 정의.
