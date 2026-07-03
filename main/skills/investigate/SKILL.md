---
name: investigate
description: 다출처 조사·자료수집·검증. 웹/소셜/논문/코드를 fan-out 검색 → 정독 → 적대적 교차검증 → 인용 종합. 리서치·팩트체크·경쟁조사·자료조사가 필요할 때. (aibrain — research 크래프트, web-research-stack + deep-research 통합)
---

# investigate — 다출처 조사·리서치

> 조사 크래프트. 도구 = `../../cli/README.md`(agent-reach·exa·insane-search·yt-dlp). 스택 = [playbooks/web-research-stack.md](playbooks/web-research-stack.md). 스킬 라우팅 = [ROUTING.md](ROUTING.md).

## 언제
"X가 뭐지/최신 상태/근거 자료"·경쟁·도구 조사·팩트체크. 도메인(재료)에 대해 조사할 때 이 기계를 쓴다.

## 절차 (fan-out → 정독 → 검증 → 종합)
1. **질문 구체화** — 모호하면 범위·판정기준 먼저. 넓으면 하위 질문으로 분해.
2. **다모달 스윕**(병렬, 채널별 조사원): 웹 시맨틱(exa `web_search_exa`) · 코드/repo(gh search) · 논문 · 소셜/영상(agent-reach: twitter·youtube·reddit·rss) · blocked URL 폴백(insane-search). 한 각도 0건 ≠ 부재(원칙 E).
3. **정독** — 후보를 실제로 fetch·정독(exa `web_fetch_exa`/Jina). 요약이 아니라 1차 출처.
4. **적대적 교차검증** — 주장마다 반증 시도(다출처 합의 확인, 단일출처 단정 금지). `deep-research` 빌트인 하니스 활용.
5. **인용 종합** — 결론 + 각 주장에 **출처 링크·근거**. 미확인은 `unverified` 표기(DOCTRINE §1).

## 서브에이전트 팀 (표준 = `../../agents/`)
채널별 병렬 조사원(web/source/social-analyst) + fact-critic → lead 통합. 팀 산출 내부용, 최종물만 노출. 원형·규율 = main/agents.

## 원천 축적
조사 결과 재사용 가치 있으면 해당 `../../../domains/<주제>/material`(1차자료) 또는 `ideas`(적용)로 승격. (트위터 좋아요 분류 원천 파이프 `sources/`는 2026-07-03 제거 — 재구축 대기.)
