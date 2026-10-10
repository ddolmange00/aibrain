---
type: domain
status: active
updated: 2026-07-12
tags: [aibrain, domain, create, slides]
parent: create
title: create/slides — PPT·슬라이드 생성 (도구 갭 채움)
summary: 슬라이드 제작 장비·도구 — 구조·원칙은 present 스킬, 차트는 dataviz 스킬.
skills: [present]
---
# create/slides — PPT·슬라이드 생성 (도구 갭 채움)

> 스토리라인·구조·발표 원칙은 [present 스킬](../../../main/skills/present/SKILL.md)(SSOT) 상속 — 이 문서는 present §4 "장비" 칸의 **구체 도구 갭**을 채운다. 차트는 dataviz(전역), 디자인 다듬기는 Figma/Canva/Goodnotes 커넥터. 설치 = 승인 후.

## ⭐ 핵심 (양식 = [../../_TEMPLATE/ITEM.md](../../_TEMPLATE/ITEM.md))

**큰 정리.** 슬라이드 생성은 코드 기반(Marp·python-pptx·Slidev)과 AI 생성(Presenton 셀프호스트·Gamma)으로 나뉜다. 코드 기반은 버전관리와 재현성이 강하고, AI 생성은 속도가 빠르지만 lock-in을 확인해야 한다. 어떤 요청에 어느 도구를 쓸지는 present 스킬 라우팅 항목에, Office 파일을 에이전트가 직접 조작하는 방법은 OfficeCLI 항목에 있다.

## 목차

<!-- toc:start -->
<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->
- [코드 기반 — Marp · python-pptx · Slidev (A·무료 MIT)](01-코드-기반-marp-python-pptx-slidev.md) — Marp(마크다운→PDF/PPTX/HTML) · python-pptx(데이터→PPTX 프로그램 생성) · Slidev(개발자 기술 덱, Vue).
- [AI 생성 — Presenton(셀프호스트) vs Gamma (⚠️lock 확인)](02-ai-생성-presenton-vs-gamma.md) — 프롬프트→덱 AI. Presenton=셀프호스트(자체 API키 Claude/Ollama, PPTX 편집가능) · Gamma=빠른 웹 덱 SaaS.
- [언제 뭘 (present 스킬 라우팅)](03-언제-뭘.md) — 도구 선택 규칙.
- [Office 파일 에이전트 조작 — OfficeCLI (B·로컬 바이너리)](04-office-파일-에이전트-조작-officecli.md) — AI 에이전트가 자연어로 Word/Excel/PPT를 read/edit/automate하는 단일 바이너리(Apache-2.0·Office 설치 불요).
- [슬라이드 — 기존 aibrain 매핑 (중복 회피)](05-기존-aibrain-매핑.md) — present 스킬(스토리라인·구조·발표 SSOT)과 이 장 도구 항목의 역할 구분.
<!-- toc:end -->
