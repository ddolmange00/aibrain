---
title: Team Archives v1
summary: 팀별 아카이브 프로필(profiles.v1.json)과 탐색 구조.
tags: [agents/team-room]
status: active
updated: 2026-08-29
---
# Team Archives v1

`profiles.v1.json`은 8개 기능팀의 탐색 구조를 정의합니다. 공통 React shell은 재사용하지만 팀별 taxonomy와 자료 연결은 서로 분리합니다.

- UIUX 제작팀만 기존 디자인 카탈로그 10,726건을 `uiux-membership.v1.jsonl`의 사전 분류 membership으로 탐색합니다. 화면에서 검색어를 만들어 카탈로그 검색 API를 호출하지 않습니다.
- 시각 검증팀은 실제 프로젝트 render, screenshot, diff, 접근성 판정만 다룹니다.
- 다른 팀은 해당 팀의 문서·방법론·도구·증거만 보여줍니다.
- 외부 URL은 미디어가 아닙니다. 권리와 해시가 검증되어 content-addressed 저장소에 들어간 파일만 `localMediaUrl`을 가질 수 있습니다.
- 자동 분류는 `heuristic-v1/candidate`입니다. 카탈로그에 `visual-reviewed`로 기록된 자료는 `catalog-reviewed`로 표시하지만, 검토자·검토 시각·검토 증거가 없으므로 사람 검수 완료로 주장하지 않습니다.
- 외부 원본 URL은 provenance에만 남기며 원격 fallback이나 외부 원본 열기 버튼을 제공하지 않습니다.

대용량 파일은 Git에 넣지 않습니다. `ingest-team-archive-assets.mjs`는 `media-policy.v1.json`에서 권리·호스트·경로가 승인된 소스만 `%LOCALAPPDATA%\aibrain\team-archives\media\sha256` 아래에 불변 blob으로 기록합니다. 현재 자동 수집 허용 소스는 공식 사이트가 CC BY 4.0으로 공개한 Projects by IF 67개 SVG뿐이며, 수집할 때 사이트의 권리 문구와 해시를 다시 검증합니다. 공식 GitHub 저장소는 CC BY-SA 4.0이므로 사이트 파일의 권리 근거와 혼용하지 않습니다. 60fps는 공식 약관상 bulk download/mirror/cache가 금지되어 수집하지 않습니다. 나머지 외부 미디어도 권리가 확인될 때까지 `metadata-only`입니다.

`archive-links.v1.jsonl`은 비 UIUX 팀 자료의 명시적 `teamId + nodeIds` membership입니다. `kind OR tag` 추론으로 한 문서를 여러 무관한 분류에 자동 승격하지 않습니다. Visual Validation에는 우리 프로젝트의 render/screenshot/diff/a11y 증거만 연결하며 외부 디자인 영감이나 일반 방법론 문서를 연결하지 않습니다.
