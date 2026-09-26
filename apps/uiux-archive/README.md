# AIBRAIN Frontend Atlas

외부 UIUX 근거 10,726건을 탐색하고, 대표님이 프로젝트 중 저장을 승인한 디자인만 별도 컬렉션에 누적하는 로컬 아카이브입니다.

## 실행

```powershell
cd C:\Users\ddolm\orca\database\apps\uiux-archive
npm run dev
```

브라우저에서 `http://127.0.0.1:4174`를 엽니다. 서버가 실행 중이면 `data/`, `public/`, 원본 catalog 변경이 SSE로 전달되어 페이지가 자동 갱신됩니다.

데스크톱 앱의 **Frontend Atlas HTML 열기**는 이 서버를 자동 실행합니다. 이 연결 버튼을 포함한 앱은 한 번 설치해야 하지만, 그 뒤 승인 컬렉션과 원본 catalog 변경은 앱을 다시 설치하지 않아도 반영됩니다.

Mac에서 Tailscale을 통해 볼 때는 Windows에서 `npm run dev:tailscale`을 실행하고 Windows의 Tailscale IP와 `:4174`로 접속합니다. 이 모드는 모든 네트워크 인터페이스에 바인딩하므로 Windows 방화벽 범위는 Tailscale 네트워크로 제한해야 합니다.

## 승인 저장 후 ID 지시 예시

- 대표님이 프로젝트 결과를 확인한 뒤 “이 디자인 저장”이라고 승인합니다.
- 승인된 항목은 영구 ID, 출처, 구현 계약, 실제 HTML을 함께 기록합니다.
- 이후 에이전트는 해당 승인 ID의 계약만 읽고 대상 제품 토큰으로 응용합니다.

에이전트가 ID 규격을 읽는 명령:

```powershell
npm --prefix apps/uiux-archive run get -- <approved-id>
npm --prefix apps/uiux-archive run get -- <approved-id> --html
```

자세한 적용 계약은 `AGENT_USAGE.md`를 따릅니다.

## 데이터 경계

- 원본 10,726건 정본: `domains/create/web/skills/impeccable/reference/encyclopedia/catalog/`
- 승인 컬렉션 정본: `data/specimens.v1.json` + `public/renderers.js` — 초기 0건, 자동 생성·자동 승격 금지
- 원격 미디어는 자동 다운로드하거나 임베드하지 않습니다.
- 외부 catalog 항목은 참고 근거이고, 승인 컬렉션 항목만 AIBRAIN 내부 구현 자산으로 취급합니다.
