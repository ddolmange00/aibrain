# 다국어·RTL·포용적 설계 계약

번역은 마지막에 문자열을 바꾸는 일이 아닙니다. **국제화(i18n)**는 언어·지역·문화가
달라도 제품을 현지화할 수 있게 만드는 설계·구현이고, **현지화(l10n)**는 특정 locale에
맞춰 언어·형식·콘텐츠·규칙을 실제로 적응시키는 일입니다.

## 1. 설계 전에 고정할 것

- 지원할 language·script·region 조합과 fallback 순서를 적습니다. `en`과 `en-GB`,
  `zh-Hans`와 `zh-Hant`는 같은 결정이 아닙니다.
- 번역 대상뿐 아니라 날짜·시간대·달력·숫자·통화·단위·정렬·주소·전화·이름·법적 문구를
  locale 계약에 넣습니다.
- permanent disability만 persona로 만들지 않습니다. 시각·청각·인지·문해·손 사용·언어의
  permanent/temporary/situational mismatch에서 주 과업이 계속 가능한지 봅니다.
- 화면별로 `locale × direction × text length × zoom × input method` 테스트 조합을 정합니다.

## 2. 문자열과 콘텐츠 구조

- 보이는 문구를 코드·이미지·CSS에 박지 않고 메시지 리소스로 분리합니다.
- 문장 조각을 이어 붙이지 않습니다. 언어마다 어순·복수·성·격이 달라 번역자가 완성 문장과
  맥락을 가져야 합니다.
- 버튼 폭을 원문 길이에 맞춰 고정하지 않습니다. 긴 번역, 줄바꿈, CJK 무공백 문자열,
  큰 글자에서 container가 늘거나 안전하게 wrap되게 합니다.
- placeholder를 label로 쓰지 않고 icon·색·관용구만으로 뜻을 전달하지 않습니다.
- 스크린샷·일러스트 속 텍스트는 분리하거나 locale별 asset과 대체 텍스트를 제공합니다.

## 3. 언어와 문자 방향

```html
<html lang="ar" dir="rtl">
<textarea dir="auto" dirname="comment-direction"></textarea>
```

- document의 실제 언어를 `lang`으로, base direction을 HTML `dir`로 지정합니다. 전체 RTL
  문서는 `html[dir="rtl"]`에서 시작하며 CSS `direction`으로 대신하지 않습니다.
- 사용자 생성 텍스트처럼 방향을 미리 모르면 `dir="auto"`를 검토합니다. 서버가 재표시해야
  한다면 `dirname`으로 입력 방향도 함께 보냅니다.
- spacing·inset·alignment는 `margin-inline-start`, `padding-inline`, `inset-inline-end`,
  `text-align: start` 같은 logical property/value를 우선합니다.
- layout은 RTL에서 미러링하되 text cursor, media controls, 시간축, 숫자, 상표처럼 의미상
  방향이 고정된 요소는 무조건 뒤집지 않습니다.
- 혼합 방향의 이름·URL·전화·코드·숫자와 punctuation을 실제 데이터로 검증합니다.

## 4. Form과 사람 데이터

- 이름을 왜 쪼개야 하는지 먼저 묻습니다. 식별만 필요하면 사용자가 제공한 full name 하나가
  더 안전할 수 있습니다. `first/last` 순서, family name 존재, 두 글자 이상, ASCII만 허용 같은
  가정을 validation에 넣지 않습니다.
- 호칭·성별·결혼 여부를 서로 추론하지 않습니다. 이름의 대소문자·공백·하이픈·apostrophe와
  native script를 보존하고, 별도 표기·발음·호칭이 필요하면 그 목적을 설명해 별도로 묻습니다.
- 날짜·시간·숫자·통화는 locale에 맞게 보여 주되 저장·전송은 canonical value로 분리합니다.
  `01/02/03` 같은 모호한 숫자 날짜는 month name, 형식 힌트, 네 자리 연도, 입력값 재확인으로
  의미를 확인시킵니다.
- 주소·전화·우편번호는 한 국가의 필드 수와 정규식으로 세계를 모델링하지 않습니다. 배송·세금
  등 실제 업무상 필요한 최소 구조만 요구하고 locale별 입력 구조를 허용합니다.

## 5. 포용적 상호작용

- exclusion을 개인의 결함이 아니라 사람의 필요와 제품·환경 사이 mismatch로 기록합니다.
- 표준 control과 platform setting을 우선해 keyboard, screen reader, high contrast, text scaling을
  상속합니다. custom control은 동일한 의미·상태·focus·입력 계약을 직접 책임집니다.
- 소리·색·gesture·hover 하나만 성공 경로로 쓰지 않습니다. 자막, text label, keyboard/button
  대안, undo·resume을 제공합니다.
- 실제 기능적 필요가 있는 사람을 초기부터 조사와 테스트에 포함합니다. 장애를 흉내 내는
  blindfold 체험이나 demographic persona만으로 사용 경험을 안다고 주장하지 않습니다.

## 6. 검증 매트릭스

최소한 아래를 실제 렌더링과 주 과업으로 검사합니다.

| 축 | 최소 표본 | 실패 신호 |
| --- | --- | --- |
| language | 원문, 가장 긴 번역, CJK | 잘림, 버튼 겹침, 번역 불가 조각 |
| direction | LTR, RTL, mixed bidi input | 순서·punctuation·focus 이동 오류 |
| locale | 서로 다른 날짜·숫자·통화·주소 | 모호한 입력, 잘못된 parsing·sorting |
| ability/context | keyboard, screen reader, high contrast, 200% zoom, reduced motion | 과업 차단, 의미 소실, focus 유실 |
| state | loading, empty, validation, error, offline, resume | 번역 누락, live status 누락, 복구 불가 |

자동 번역과 pseudo-locale은 overflow·누락을 찾는 도구이지, 문화적 적합성과 이해도를
증명하지 않습니다. 최종 판단은 해당 locale 사용자와 기능적 필요가 있는 사용자의 과업
테스트로 닫습니다.
