---
title: PyTorch(MPS) · fastai — 표준 DL, Metal 가속
summary: PyTorch = 표준 딥러닝 프레임워크(Metal/MPS backend) · fastai = 그 위 고수준 API(강의 짝).
tags: [ai-ml]
status: active
updated: 2026-09-11
related: [README.md]
---

# PyTorch(MPS) · fastai — 표준 DL, Metal 가속

> 장: [ai/ml — 머신러닝·딥러닝·컴퓨터비전](README.md) — 항목 문서. 원래 README의 같은 항목을 그대로 옮겼다.

- **정의**: PyTorch = 표준 딥러닝 프레임워크(Metal/MPS backend) · fastai = 그 위 고수준 API(강의 짝).
- **핵심**: MPS는 **beta** — 소형 학습·추론 OK, 대형 풀파인튜닝은 클라우드. ⚠️ macOS 26(Tahoe) MPS 미탐지 회귀 이슈(#167679) — 설치 시 PyTorch↔macOS 버전 조합 확인.
- **근거**: developer.apple.com/metal/pytorch · fastai v2.8.7(2026-02 유지보수).
- **적용**: 입문·중급 실습 기본 프레임워크.
