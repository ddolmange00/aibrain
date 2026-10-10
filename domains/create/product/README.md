---
type: domain
status: active
updated: 2026-09-15
tags: [aibrain, domain, create, product, spec, prd, mvp, growth, metrics, pricing]
parent: create
origin: external
maturity: B
title: create/product — 제품 기획·기능명세·MVP
summary: 무엇을 만들지 정하는 단계의 지식 — PRD·기능명세·MVP 범위·우선순위·성장 지표. 항목은 개별 문서로 분리.
skills: [specify, write, writing-plans]
---

# create/product — 제품 기획·기능명세·MVP (앱/서비스 개발 착수 단계)

> **무엇을 만들지 정하는 단계**의 지식 백과사전: 기능명세서(PRD·요구사항정의서)·MVP 범위 산정·우선순위·spec-driven 오픈소스. 실행 절차·템플릿·에이전트 팀 편성 = [main/skills/specify](../../../main/skills/specify/SKILL.md)(상류) → 스펙 확정 후 구현계획 = [writing-plans](../../../main/skills/writing-plans/SKILL.md)(하류) → 산문 문체 = [write](../../../main/skills/write/SKILL.md). 개발 자체는 coding PIPELINE.
> 조사 = 2026-08-26 3채널 병렬(1차 출처 직접 fetch·repo gh 검증). ⚠️ 이 주제는 AI SEO 콘텐츠팜 오염이 심각 — 아래 항목은 전부 1차 출처 판정 기반, 재조사 시에도 콘텐츠팜(roadmap.one·koji.so 류) 배제.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 문서 파이프라인(어떤 문서를 언제)에서 시작해 PRD·기능명세·클래식 명세·유저스토리를 거쳐 MVP 범위 절단·Lean Canvas·우선순위 프레임으로 가고, 출시 뒤에는 AARRR·PMF 검증과 성장 지표·실험 통계·단위 경제로 이어진다. AI 에이전트용 스펙 규칙과 spec-driven 오픈소스·기획 지원 도구는 별도 항목이다. 이 주제는 AI SEO 콘텐츠팜 오염이 심해 1차 출처 위주로 쓴다.

## 항목 문서

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [문서 파이프라인 — 어떤 문서를 언제 쓰나 (한국 실무 표준 계층)](01-문서-파이프라인.md) — 비즈니스 요구 → PRD/요구사항정의서(무엇을·왜) → 기능명세서(어떻게 동작) → 화면정의서(스토리보드)+IA+API 명세 순의 문서 계층. 상류일수록 독자가 비개발자(대표·기획), 하류일수록…
- [PRD 양식 — Lenny 6문·Amazon PR/FAQ·수렴 코어](02-prd-양식.md) — 현대 PRD의 3대 계보 — ①Lenny 1-pager(질문형 6문) ②Amazon Working Backwards PR/FAQ(보도자료 역산) ③실무형 7~12섹션.
- [기능명세서 표준 — 이벤트 단위 10항목 (한국 실무 최정밀)](03-기능명세서-표준.md) — 기능 1건 = 기능ID·기능명·트리거·사전조건·입력·처리로직·출력·예외·연관API/데이터·우선순위(P0~P2) 10항목. 분해 단위는 화면이 아니라 이벤트(기능ID 1개=테스트 대상 1개).
- [클래식 명세 3종 — SRS·유스케이스·EARS (언제 꺼내나)](04-클래식-명세-3종.md) — ①IEEE 830/ISO 29148 SRS(계약·규제·대형 시스템용 전통 골격) ②Cockburn fully-dressed 유스케이스(액터-목표 중심) ③EARS(요구사항 문장 문법 5패턴 — A…
- [유저스토리·수용기준 — INVEST·Gherkin·AC vs DoD](05-유저스토리-수용기준.md) — 스토리(Who/What/Why) + 수용기준(AC)이 스펙의 최소 단위. INVEST=좋은 스토리 6기준, Gherkin=AC 표준 문법.
- [MVP 정의·범위 절단 — 검증 국면(RAT)과 출시 국면(cupcake)의 분리](06-mvp-정의-범위-절단.md) — MVP(Ries 원문) = "최소 노력으로 검증된 학습을 최대화하는 버전" — 제품이 아니라 학습 장치. 범위 절단의 정석 = 스토리맵 가로 슬라이스.
- [Lean Canvas — 9박스와 "순서 없음"](07-lean-canvas.md) — Ash Maurya가 BMC에서 파생(Key Partners·Resources·Activities·Customer Relationships 제거 → Problem·Solution·Key Metri…
- [우선순위 프레임 5종 — 선택 가이드와 정밀 정의](08-우선순위-프레임-5종.md) — MoSCoW·RICE·ICE·Kano·WSJF — 각각 쓰는 국면이 다르다(만능 없음).
- [출시 후 검증 — AARRR·PMF 서베이 (냉정 단서 포함)](09-출시-후-검증.md) — MVP 출시 후 최소 계기판 — AARRR 5단(McClure)과 Sean Ellis PMF 서베이.
- [AI 에이전트용 스펙 작성 규칙 6종 (2025~26 수렴 합의)](10-ai-에이전트용-스펙-작성-규칙-6종.md) — 사람이 아니라 AI 코딩 에이전트가 실행할 스펙의 추가 요건 — 각 3출처+ 독립 확인.
- [Spec-driven 오픈소스 — OpenSpec·spec-kit A급, BMAD는 패턴만 (2026-08 실측)](11-spec-driven-오픈소스.md) — 스펙을 SSOT로 두고 AI 에이전트를 구동하는 오픈소스 생태계. 전 후보 gh API 실측(스타·push·라이선스).
- [기획 지원 무료·OSS 도구 실측 — "우선순위 도구는 스프레드시트가 정답"](12-기획-지원-무료-oss-도구-실측.md) — 캔버스·스토리맵·우선순위 계산을 돕는 도구의 생존 실측(2026-08).
- [성장 지표 — 선행/후행 분리와 정의 갈림](13-성장-지표.md) — 후행(lagging)=결과 지표(매출·MRR·유지 고객), 선행(leading)=후행을 만드는 사용자 행동. 판정 질문은 하나 — "이번 주에 팀이 직접 움직일 수 있나".
- [온라인 실험의 통계 함정 — 엿보기·p-value·저검정력·SRM](14-온라인-실험의-통계-함정.md) — A/B 테스트가 틀린 결론을 내는 경로는 통계가 어려워서가 아니라, 도구·업체 문서가 퍼뜨린 직관이 틀려서다.
- [단위 경제·가격 — LTV/CAC/회수기간과 PSM](15-단위-경제-가격.md) — 고객 1명이 돈이 되는지 보는 3식과, 가격을 정하는 설문 기법 1종.
<!-- toc:end -->

## 기존 aibrain 매핑
- 실행 절차·템플릿·에이전트 팀 = [main/skills/specify](../../../main/skills/specify/SKILL.md)(이 도메인의 기계). 스펙 확정 후 = [writing-plans](../../../main/skills/writing-plans/SKILL.md)(설계문서 RFC 골격·구현계획) → 개발 = PIPELINE. 아이디어 발산 = brainstorming · 산문 품질 = write · UI 명세의 화면 실물 = create/web(impeccable). 앱 스택 선정 = [create/app](../app/README.md).
