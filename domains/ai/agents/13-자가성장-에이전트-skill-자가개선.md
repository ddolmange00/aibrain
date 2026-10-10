---
title: 자가성장 에이전트 / skill 자가개선 (참고·경계)
summary: 스킬이 스스로 개선된다는 주장의 OSS(skillopt 등) · "자는 동안 에이전트가 돈 번다" 실험 스토리.
tags: [ai-agents]
status: active
updated: 2026-09-15
related: [README.md]
---

# 자가성장 에이전트 / skill 자가개선 (참고·경계)

> 장: [ai/agents — AI 에이전트·루프·오케스트레이션](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: 스킬이 스스로 개선된다는 주장의 OSS(skillopt 등) · "자는 동안 에이전트가 돈 번다" 실험 스토리.
- **핵심**: 방향(교훈→스킬 승격)은 §5와 맞음 · ⚠️ 검증 없는 자기수정=부채 · 수익 실험($ 수치)은 생존편향·일화 → **백과에 수익 숫자 금지** · skillopt 등 설치 전 라이선스·권한 실사.
  - **Hermes 생태계 5종(2026-09-13, 전부 gh api 실존·MIT 위주 — 패턴만 차용)**: **hermes-dojo**(`Yonkoo11/hermes-dojo`) = 성능 모니터 → **약한 스킬 식별** → 자동 반복 개선 + 리포트 — "스킬 성능이 떨어진다"를 감으로 말하지 않고 측정하는 루프(우리 trigger-evals는 *발동*만 재고 *결과 품질*은 안 잰다 → 갭). **hermes-skill-factory**(`Romanescu11/hermes-skill-factory`, 라이선스 미표기) = 워크플로를 조용히 관찰해 반복 패턴을 재사용 SKILL.md로 **제안**(자동 생성 아닌 제안) — §5 Reflect→Triage의 자동 관측판. **super-hermes**(`Cranot/super-hermes`) = 분석 프롬프트를 스스로 작성·맹점 반성(메타 추론층). **hermes-plugins**(`42-evey/hermes-plugins`) = 목표관리·에이전트 간 브릿지·모델 토론·비용 통제 23종. scope-recall은 위 메모리 항목. **판정**: 외부 플러그인 코드는 인젝션 표면 → 미설치, **dojo(품질 측정→약한 스킬 우선 수리)와 skill-factory(관찰→제안, 승인 후 생성)만 §5 루프에 이식**.
- **근거**: @oliviscusAI(skillopt 언급) · @lucas_flatwhite(Codex bounty 일화 — 수치 미등재) · @leafmeta(함정) · @GitTrend0x(Hermes 5종, 2026-09-13 배치)
- **적용**: IDEA-ONLY · §5 수동 승격 유지가 기본
