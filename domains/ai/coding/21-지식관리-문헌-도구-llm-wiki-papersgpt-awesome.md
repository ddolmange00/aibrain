---
title: 지식관리·문헌 도구 — llm_wiki · PapersGPT(Zotero MCP) · awesome-rss-feeds (도구, 미설치)
summary: 읽을거리를 "쌓이기만 하는 PDF"에서 "질의 가능한 근거층"으로 바꾸는 로컬 우선 도구 3종 + 방법론 교과서.
tags: [ai-coding]
status: active
updated: 2026-09-13
related: [README.md]
---

# 지식관리·문헌 도구 — llm_wiki · PapersGPT(Zotero MCP) · awesome-rss-feeds (도구, 미설치)

> 장: [ai/coding — AI 코딩·에이전트 도구 (백과사전 표지)](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 읽을거리를 "쌓이기만 하는 PDF"에서 "질의 가능한 근거층"으로 바꾸는 로컬 우선 도구 3종 + 방법론 교과서.
- **핵심**:
  - **llm_wiki**(`nashsu/llm_wiki`, 19k★) — Karpathy "LLM Wiki" 방법론(문서→자가갱신 위키) 데스크톱 구현. 한국어 교과서 = chaek.org "LLM-Wiki for scientists"(@joonomics, 무료 — 연구실 온보딩용). aibrain 자체가 이 방법론의 수동 구현이므로 **도구 도입보다 방법론 대조**(문서 승격·중복 갱신 규칙)가 쓸모.
  - **PapersGPT for Zotero**(`papersgpt/papersgpt-for-zotero`, AGPL-3.0, 2.6k★) — Zotero 라이브러리 전체를 로컬 색인해 "이 폴더 논문들의 표본수·p-value 표로" 같은 질의에 **인용 클릭→원문 페이지 이동**. **MCP 플러그인이라 Claude Code에 직결** 가능. ⚠️ "네이티브 C++ 엔진·1,000편 수 분" 주장은 리포 언어 통계와 불일치(@sexyguy 자체 지적) — 속도 주장 미검증.
  - **awesome-rss-feeds**(`plenaryapp/awesome-rss-feeds`, CC0, 2.8k★) — AI·엔지니어링·연구기관 RSS 718개 + 핵심 200 OPML. `investigate` 외부 조사의 고정 피드 후보(agent-reach RSS 채널로 소비).
- **근거**: @sexyguy·@joonomics·@AI_Caffeine·@charliejhills (2026-09-13 배치, gh api 확인)
- **적용**: `미적용` — 논문 조사 파이프가 필요할 때 PapersGPT MCP를 Vetting Gate 후 1순위 · RSS OPML은 investigate 스텝 1.5 고정 소스 후보.
