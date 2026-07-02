# main/cli — CLI 커넥터 (전 프로젝트 공용)

> 두 프로젝트가 실사용하는 CLI/MCP 커넥터. 설치·검증·경로 SSOT = [../installed.yaml](../installed.yaml). 도입 전 8범주 Vetting([agents/AGENTS.md](../agents/AGENTS.md) §4).

## 리서치·수집 스택 (webtools → crafts/investigate)
| 커넥터                        | 용도                                                                            | 검증                                        |
| -------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------- |
| **agent-reach**            | 멀티플랫폼 웹/소셜/영상/RSS 검색 라우터(read-only 기본; twitter·github·youtube·reddit·rss·exa) | `agent-reach doctor --json`               |
| **exa** (MCP, mcporter 경유) | 시맨틱 웹검색 + 전문 fetch(`web_search_exa`/`web_fetch_exa`)                          | `mcporter call 'exa.web_search_exa(...)'` |
| **mcporter**               | MCP 서버를 셸에서 호출하는 진입점                                                          | `mcporter list`                           |
| **insane-search**          | 402/403/WAF/빈 SPA blocked URL 폴백(guarded)                                     | (스킬)                                      |
| **opencli**                | 브라우저 세션 재사용 트위터 검색(⚠️ 광범위 권한 — informed 승인 필요)                                | `opencli doctor`                          |
| **yt-dlp**                 | 유튜브 자막·메타                                                                     | `yt-dlp --version`                        |

## 독립검증 채널 (agents/AGENTS.md §4)
- **codex** (MCP, `mcp__codex__codex`) — 두 프로젝트 모두 sunset(비용). 재도입 시 `<indep-model>` 슬롯.
- **로컬 ollama** (`deepseek-r1:7b` narrow) — 모델독립·저역량·zero-exfil. 라벨 말고 추론 읽기.

## 규약
- read-only 기본. 로그인/쿠키 채널은 task-gated + 승인. "referenced ≠ installed" 명확히. 상세=installed.yaml.
