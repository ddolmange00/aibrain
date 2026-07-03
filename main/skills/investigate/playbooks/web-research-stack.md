---
type: playbook
status: active
origin: external
maturity: A
updated: 2026-06-27
tags: [webtools, search, research, agent-reach, exa, cross-project]
---

# 플레이북: 웹 리서치 검색 스택 (cross-project)

> 어느 프로젝트든 동일한 웹/소셜/논문 리서치 역량을 그대로 쓰는 표준 스택. 설치·경로 = [main/installed.yaml](../../../installed.yaml).
> CRYPTO_PROJECT 실전 검증(2026-06-16~27). read-only 기본 — 로그인/쿠키/post 채널은 task-specific + 대표님 승인.

## 체인 (이상적 순서)
```
① Exa 시맨틱 검색  →  ② 전문 fetch  →  ③ blocked 폴백  →  ④ 다출처 종합  +  소셜/영상/코드 = agent-reach 채널
```

| 단계 | 도구 | 호출 | 언제 |
|---|---|---|---|
| ① 후보 발굴 | **Exa**(mcporter) | `mcporter call 'exa.web_search_exa(query: "이상적 페이지를 묘사", numResults: 8)'` | 키워드 아닌 "이런 페이지를 원한다" 시맨틱 검색 |
| ② 전문 추출 | **Exa fetch** / **Jina** | `exa.web_fetch_exa(urls:[…])` 또는 `curl -s https://r.jina.ai/<URL>` | 후보 URL 본문 읽기 |
| ③ blocked 폴백 | **insane-search** | (Codex skill) | ②가 402/403/WAF/빈 SPA 로 막힐 때 |
| ④ 종합 | **deep-research** | `/deep-research` (Claude skill) | 다출처 fan-out + 적대 교차검증 + 인용 리포트 |
| 소셜/영상/코드/RSS | **agent-reach** | `agent-reach <channel> ...` | 아래 채널표 |

## agent-reach 채널 (2026-06-27 `agent-reach doctor --json` 라이브)
| 채널                                           | 상태   | 용도                                                                                                              |
| -------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------- |
| exa_search · web                             | ok   | 웹 검색 + Jina 전문추출                                                                                                |
| twitter                                      | ok   | `feed`/`search`/`user-posts`/`article`/`likes ddolmange00`(자기것만). ⛔ post/like/follow/retweet/bookmark/delete 금지 |
| github                                       | ok   | `gh search` 코드/레포                                                                                               |
| youtube                                      | ok   | `yt-dlp --write-subs` 자막                                                                                        |
| reddit · bilibili · xiaohongshu · v2ex · rss | ok   | 커뮤니티/영상/피드                                                                                                      |
| linkedin · xiaoyuzhou                        | off  | 미설정                                                                                                             |
| xueqiu                                       | warn | 불안정                                                                                                             |

> twitter-cli search 404(ClientTransaction 깨짐)일 때 **opencli + Chrome 확장**(installed.yaml)으로 브라우저 세션 재사용 폴백. ⚠️ 확장 권한 광범위 — 사용 후 회수 고려.

## 검증 / 진단
- `agent-reach doctor --json` — 채널별 ok/off/warn.
- `mcporter list` — 등록 MCP 서버 헬스(Exa 등).
- Exa 괄호문법 깨지면: `mcporter call exa.web_search_exa --query "..." --numResults 8`.

## 가드
- read-only 기본. 쓰기/로그인/쿠키 채널은 task-specific + 승인.
- Exa = 공유 호스티드(rate limit 가정) — 남용 금지.
- 외부 LLM 코드전송 금지(검수는 로컬 `/indie-review` deepseek-r1). 리서치 결과는 가설 → 실코드/공식문서 대조.

## 새 프로젝트 채택
설치 경로(`~/.local/bin/agent-reach`·`~/.codex/skills/*`·`/opt/homebrew/bin/mcporter`)는 머신 전역 = 이미 가용.
프로젝트별로 필요한 것 = `<project>/config/mcporter.json`(Exa MCP) 배선뿐. 채택 시 [[LEDGER]] §1 adopted_by 에 프로젝트명 추가.
