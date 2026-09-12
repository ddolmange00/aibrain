# investigate — 영상/YouTube 서브플로우(§4-A) · 국내 pain 채널 팩(§4-B)

> [`../SKILL.md`](../SKILL.md) 의 참조 파일 — 2026-09-13 루트 라우터화로 **원문 그대로 이동**(내용 삭제 0). 새 팁은 이 파일의 해당 절에 머지(중복이면 기존 절 업그레이드·출처 접붙이기). 루트는 판정·절차 골격·포인터만.

### 4-A. 영상/YouTube 서브플로우 (2026-07-09 — 유튜브를 1급 채널로)
**언제 주력인가**: 실무 노하우·툴 사용법·how-to·트레이더/개발자 구술지식·최신(논문/블로그 지연) 등 **텍스트 1차자료가 얇은 도메인**. 이럴 땐 웹·논문과 **병렬로** 반드시 영상 스윕(웹만 보고 스킵 금지 = 유튜브 저활용 근본).
**4단계 레시피** (검색 → 랭크 → 자막 정독 → 인용 종합):
```bash
# ① 검색: 관련도순 후보 (조회수·업로더로 신뢰 1차 필터, --flat 로 메타만 빠르게)
yt-dlp --flat-playlist --dump-json "ytsearch10:<질의>" \
  | python3 -c "import sys,json;[print(d.get('view_count'),'|',d.get('channel') or d.get('uploader'),'|',d.get('id'),'|',(d.get('title') or '')[:70]) for d in (json.loads(l) for l in sys.stdin)]"
# ② 랭크: 상위 3~5개를 조회수 × 관련도로 (클릭베이트·얕은 홍보 배제)
# ③ 자막 정독 (수동자막 우선, 없으면 auto-sub) — 자막이 1차출처
yt-dlp --write-sub --write-auto-sub --sub-lang "en,ko" --skip-download -o "/tmp/%(id)s" "https://youtu.be/<ID>"
cat /tmp/<ID>.*.vtt      # 타임스탬프 포함 → 근거 인용 시 mm:ss 명시
# ④ 무자막 폴백: agent-reach transcribe "<URL>"   # groq Whisper — 설치·검증완료(2026-07-09)
```
- **인용**: 종합 시 영상 제목·업로더·타임스탬프(mm:ss)를 웹 URL과 동급 근거로 명시. 자동생성 자막은 행간중복 후처리.
- **적대검증**(절차 4)은 영상에도 적용 — 한 유튜버 주장 ≠ 합의. 다채널 교차 + 텍스트 1차자료 대조(원칙 A).
- ✅ **무자막 Whisper 폴백 설치·검증완료**(2026-07-09): groq 키 설정 + `agent-reach install --channels xiaoyuzhou` + agent-reach venv yt-dlp 2026.07.04 업그레이드(구 2025.05.22 는 transcribe 가 쓰는 `--js-runtimes` 미지원 → 크래시). end-to-end 검증 = 자막없는 영상 실전사 성공. ⚠️ agent-reach 는 `~/.agent-reach-venv/` 격리 yt-dlp 를 쓴다 — transcribe 깨지면 `~/.agent-reach-venv/bin/pip install -U yt-dlp`(시스템 yt-dlp 아님).

### 4-B. 국내 소비자·제품·기업 pain 리서치 채널 팩 (2026-07-10 — 카페증 해커톤 실전 검증)
**언제**: 한국 기업/제품/앱의 실제 **고객 불만·초보 질문·pain**을 "한 번에 깊이" 조사할 때(제품 문제입증·경쟁 UX·고객 목소리). 아래 채널을 **병렬 fan-out(3~5 researcher, 채널-orthogonal)**로 동시에 판다 — 한 채널 0건 ≠ 부재(원칙 E). 리뷰는 "수집"이 아니라 **채널 교차 + 진위 판정**까지 간다.

| 채널 | 무엇 | 호출·도구(실측 검증) | 함정(실측) |
|---|---|---|---|
| App Store 리뷰 | iOS 불만 | `itunes.apple.com/kr/rss/customerreviews/id=<앱id>/sortby=mostrecent/json`(JSON·WebFetch OK) | 최신순=불만편향, 전체 별점과 괴리 |
| **Google Play 리뷰** | Android 불만(가장 풍부) | `npx -y google-play-scraper` NEWEST·RATING·HELPFULNESS 정렬×N페이지 → 수천건 덤프 | Play 웹은 JS라 WebFetch 실패 → **scraper 필수** |
| YouTube | 후기·단점 영상+댓글 | yt-dlp 검색+자막+`--write-comments`(§4-A) | 소규모 채널 댓글 얇음·auto자막 오탈자 |
| 지식iN | 초보 질문 | ❌ `kin.naver` 크롤러 차단 → **a-ha.io로 대체** | 직접 크롤 불가 |
| a-ha.io | Q&A 초보 질문(지식iN 대체) | WebFetch(본문 열림) | 작성시점 미표시(현행 UI와 시점차 가능) |
| 네이버 블로그·카페 | 후기·비교 | WebSearch 색인 → 되는 것 WebFetch | 카페 본문 로그인벽·블로그 부분만 |
| 국내 커뮤니티 | 불만·단점 스레드 | 디시·클리앙·뽐뿌·보배·펨코·리멤버·루리웹 WebFetch | 디시 본갤·나무위키 흔히 403 → 다른 스레드/캐시 우회 |
| 공식 FAQ·공지 | **회사가 인정한 pain·정책** | **브라우저 렌더링**(claude-in-chrome `get_page_text`) | JS라 WebFetch 실패 · 일부(support.kakaopay 등) 브라우저 안전차단 → 법인 도메인으로 · 이미지 표는 텍스트 추출 불가→보도로 교차 |
| 뉴스 | 장애·통계·제재 | WebSearch+WebFetch | 절대수치는 1차 페이지 재확인 |

**팩트체크 규율(수집으로 끝내지 말 것)**: 진위 판정 = ✅사실(1차확인)/◐부분/❌거짓·오해/❓미확인. **"많이 언급됨 ≠ 사실"** · **이미 있는 기능을 "부재"로 오해한 불만**은 그 회사 공식 FAQ·공지로 대조해 골라낸다 · 수치는 1차 페이지 재확인(aggregator 절대값 불신).
