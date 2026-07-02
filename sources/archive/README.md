# archive — 완료된 원천의 압축 보관소

> **분류·흡수가 끝난 raw는 여기로**([guide/GUIDE.md](../../guide/GUIDE.md) §4 수명주기). live 표면(domains material)에는 요약 카드만 남는다.
> 각 tar.gz의 정체·흡수 사유 = LEDGER 해당 행 + 카드(`domains/**/material/<이름>.md`).

| 파일 | 내용 | 카드/산출물 |
|---|---|---|
| `twitter-raw-likes.tar.gz` | 좋아요 raw JSON (06-26 100건 · 07-02 200건) | `sources/twitter/classified/` + 각 도메인 `material/from-likes.md` |
| `daily_stock_analysis.tar.gz` | 멀티마켓 자동분석 repo (940 파일) | `domains/invest/stocks/material/daily_stock_analysis.md` |
| `Finance.tar.gz` | 150+ 퀀트 스크립트 repo (200 파일) | `domains/invest/stocks/material/Finance.md` |
| `UZI-Skill.tar.gz` | 66인 평가단 스킬 repo (472 파일) | `domains/invest/stocks/material/UZI-Skill.md` |
| `awesome-freellm-apis.tar.gz` | 무료 LLM API 목록 repo (20 파일) | `domains/ai/models/material/awesome-freellm-apis.md` (본문 인라인) |

풀기: `tar -xzf sources/archive/<파일> -C <목적지>` · 무결성: `tar -tzf <파일> | wc -l`
