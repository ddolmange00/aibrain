# stocks PIPELINE — 분석 크래프트의 주식 오버라이드

> 실행법(스캔→점수화→등급화) SSOT = `../../../../crafts/analyze/PIPELINE.md`. **이 파일 = 주식 도메인 오버라이드**(채점 입력·컷오프·grade playbook).
> 메모 원칙: "스캔 결과를 점수 1줄로 끝내지 말고, 점수화 후 **등급화**해서 등급별로 접근 방식을 나눈다."

## 1. Inputs / Sources
- 스캔 결과 데이터 (종목 리스트 + 지표)
- 보조 자료: 수출입 동향 보도자료, 차트 셋업, 퀀트 스크립트(좋아요 stocks 28건 참고)

## 2. Stages
1. 스캔 — 후보 종목 수집
2. 지표 종합 — 여러 지표를 한 종목 레코드로 병합
3. 점수화 — 가중합 점수 산출 (가중치는 T2 튜닝 대상)
4. 등급화 — 점수 컷오프로 A / B / C 부여
5. 분기 — 등급별 playbook 실행

## 3. Decision model
- 단일 점수로 판단 금지. 점수 → 등급 컷오프 → 등급 라벨.
- 컷오프 예(초안, 조정 가능): A ≥ 80 / B 60–79 / C < 60.

## 4. Per-grade approach (playbooks)
| 등급 | 접근 | playbook |
|---|---|---|
| A | 집중 검토·진입 후보 | [playbooks/grade-A.md](playbooks/grade-A.md) |
| B | 관찰·조건부 대기 | [playbooks/grade-B.md](playbooks/grade-B.md) |
| C | 제외·모니터만 | [playbooks/grade-C.md](playbooks/grade-C.md) |

## 5. Assets used
- AI 투자 시스템·퀀트 스크립트: `resources/` (좋아요 stocks 분류본에서 승격)
- 분류 원천: `../../../sources/twitter/classified/likes-2026-06-26.index.json` 의 `stocks` key (28건)
