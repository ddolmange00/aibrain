# investigate — 조사/리서치 크래프트

> 다출처 조사·수집·지식관리 실행법(기계). 구 도메인 `research`(STORM·Obsidian·리서치에이전트) + `webtools`(웹/소셜/논문 검색 스택)를 **작업형으로 통합**.
> 주제 무관 — 도메인(재료)에 대해 조사할 때 이 기계를 쓴다. 예: `invest/crypto × investigate`(코인 자료수집), `ai/models × investigate`(무료 API 조사).

## 구성
- `playbooks/web-research-stack.md` — ⭐ cross-project core: Exa 시맨틱검색 → 전문 fetch → insane-search 폴백 → deep-research 종합 + agent-reach 채널(twitter·github·youtube·reddit·rss…)
- `skills/ROUTING.md` — 조사·지식관리 작업형 스킬 단일 집
- `resources/` — 원천 분류 발췌(research·webtools 좋아요)

## 장비 (도구 = installed.yaml)
agent-reach·exa-mcp·mcporter·insane-search·deep-research·opencli·firecrawl·yt-dlp·knowledge-storm — 설치·경로 = [_registry/installed.yaml](../../_registry/installed.yaml).

## 원천 (분류기 키 매핑)
트위터 좋아요 분류: `../../sources/twitter/classified/*.index.json` 의 `research`·`webtools` key.

## 서브에이전트 팀 (내부용)
다모달 스윕(채널별 병렬 조사원) → 메인 통합·적대 교차검증 → 최종물만 노출. deep-research 하니스와 정합.
