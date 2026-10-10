---
title: 로컬 AI 스택 운용 (Windows / RTX 5070 Ti Laptop 12GB)
summary: 이 머신에서 이미지 생성(ComfyUI) 과 로컬 LLM(ollama) 을 굴리는 실무 매뉴얼.
tags: [mcp/install-record]
status: active
updated: 2026-09-26
---
# 로컬 AI 스택 운용 (Windows / RTX 5070 Ti Laptop 12GB)

> 이 머신에서 **이미지 생성(ComfyUI)** 과 **로컬 LLM(ollama)** 을 굴리는 실무 매뉴얼.
> 설치 현황·버전은 [installed.yaml](installed.yaml) `env.win` 이 SSOT. 이 파일은 **쓰는 법과 한계선**만 다룬다.
> 모든 수치 = 2026-08-08~09 실측. 추정치는 "미측정"으로 표기했다.

## 0. 하드웨어 한계선 (모든 판단의 기준)

| 항목 | 값 |
|---|---|
| GPU | RTX 5070 Ti Laptop, **VRAM 12,227 MiB** (Blackwell sm_120) |
| torch 가 보는 VRAM | 11.94 GB |
| **모델 가중치에 실제 쓸 수 있는 공간** | **약 9,530 MiB** |
| RAM / 디스크 | 31.3 GB / C: 여유 770GB+ |

⚠️ **"12GB 카드니까 12GB 모델이 들어간다"가 이 판정의 대표적 오류다.** CUDA 컨텍스트·활성값·VAE 가 약 2.4GB 를 먼저 먹는다.
모델 선택은 카드 용량이 아니라 **9,530 MiB** 기준으로 한다. 초과하면 ComfyUI 가 `loaded partially` 로 떨어지고,
스텝마다 초과분이 PCIe 를 왕복하면서 **시스템 전체가 멈춘다**(2026-08-08 실사고: Q4_K_S 11,578 MiB → 2.1GB 오프로드 → 프리즈).

## 1. ComfyUI (이미지 생성)

**실행** — `~/ComfyUI_windows_portable` 폴더에서 배치파일 더블클릭:

| 파일 | 용도 |
|---|---|
| `run_nvidia_gpu.bat` | 기본 |
| `run_nvidia_gpu_fast_fp16_accumulation.bat` | `--fast fp16_accumulation` |

> `--fast` 효과는 **미검증**이다. warm 3회 평균 22.7초 vs 기준선 23.1초인데, 편차 범위(16.7~33.2초)가
> 차이보다 훨씬 커서 유의미하다고 말할 수 없다. 둘 중 아무거나 써도 무방하다.

접속 = http://127.0.0.1:8188 · 산출물 = `ComfyUI/output/`

**모델별 판정 (실측)**

| 모델 | 크기 | 판정 | 속도 |
|---|---|---|---|
| **SDXL base** | 6,617 MiB | ✅ 완전 적재 — **일상 주력** | 1024², 25steps → **warm 17~33초** |
| **Qwen-Image Q3_K_M** | 9,231 MiB | ✅ `loaded completely` (여유 265 MiB) | 1024², 20steps → **414초** |
| Qwen-Image Q4_K_S | 11,578 MiB | ❌ **쓰지 말 것** — 2.1GB 오프로드, 시스템 프리즈 | — |

Qwen-Image 는 `.gguf` 라서 **ComfyUI-GGUF 커스텀 노드**가 필요하다. 노드 구성:
`UnetLoaderGGUF`(qwen-image-Q3_K_M.gguf) + `CLIPLoader`(qwen_2.5_vl_7b_nvfp4.safetensors, type=**qwen_image**)
+ `VAELoader`(qwen_image_vae.safetensors) + **`EmptySD3LatentImage`**(EmptyLatentImage 아님).

**한국어 텍스트 렌더링 = 부분 성공.** "녹조 탐지" 요청에 4글자 중 3글자만 맞았다(첫 글자 녹→루).
한글 형태는 갖추지만 **정확한 글자 재현은 신뢰할 수 없다**. 원인은 Q3 양자화로 추정하나 미확정
(스텝·cfg 영향 미분리). 정확한 글자가 필요하면 이미지 생성 대신 후처리로 텍스트를 얹는 편이 확실하다.

**작업 분업** — 12GB 의 제약은 이 분업으로 대부분 사라진다:
- **빠른 단(SDXL)**: 프롬프트 반복·구도 탐색. 수십 장 뽑는 자리.
- **느린 단(Qwen-Image)**: 구도 확정 후 최종 1~2장. 장당 7분이므로 **탐색에 쓰면 안 된다**.

## 2. ollama (로컬 LLM)

**보유 모델과 역할** (판단은 Claude 몫 — 로컬은 아래 3가지에만 쓴다)

| 모델 | 역할 |
|---|---|
| `deepseek-r1:14b` | **모델-독립 REFUTE** (모델 독립 검수 — Claude 계열 맹점 회피) |
| `qwen3.5:9b` | **한국어 대량 1차처리** — 256K 컨텍스트. 뉴스·로그 요약/분류 |
| `gemma4:12b` | REFUTE 다양성(Google 계열) + 멀티모달 |
| `gemma4:26b-a4b-it-qat` | 최고품질. MoE(활성 4B)라 VRAM 초과 오프로드에도 실용 — **오래 걸려도 되는 심층 분석용** |
| `minimax-m3:cloud` | 일상 질문·간단 코드. 로컬 가중치 없음 — `m3` 한 단어로 실행(`~\.local\bin\m3.cmd`) |

**최적화 (User 환경변수 — 영구 설정, 칠 명령 없음)**

```
OLLAMA_KV_CACHE_TYPE     = q8_0   # KV 캐시 양자화
OLLAMA_MAX_LOADED_MODELS = 1      # 동시 적재 1개로 제한
OLLAMA_FLASH_ATTENTION   = 1      # ※ 실측상 무의미 — 이미 --flash-attn auto 가 기본
```

측정된 트레이드오프 (`qwen3.5:9b` @ 32K 컨텍스트):

| | KV f16 | KV q8_0 | 차이 |
|---|---|---|---|
| KV 캐시 | 1,024 MiB | 544 MiB | −480 MiB |
| GPU 총 사용 | 7,464 MiB | 7,048 MiB | −416 MiB |
| 생성 속도 | 63.9 tok/s | 56.3 tok/s | **−12%** |

공짜가 아니다. 켜두는 근거 = 12GB 에서는 VRAM 여유가 "다음 모델이 들어가느냐"를 결정하고,
긴 컨텍스트일수록 절감폭이 커진다. 속도는 되돌릴 수 있지만 VRAM 부족은 작업 자체를 막는다.

끄려면 (되돌리기):
```powershell
[Environment]::SetEnvironmentVariable('OLLAMA_KV_CACHE_TYPE',$null,'User')
```
※ 환경변수 변경은 **새로 시작하는 프로세스에만** 적용된다. 이미 떠 있는 ollama 는 §3 으로 재기동해야 반영된다.

## 2.5 이미지 해석(vision) — 실측 벤치마크

**결론: 별도 OCR 전용 모델을 받을 이유가 없다. 범용 모델이 더 정확하고 빠르다.**

정답을 아는 한국어 테스트 카드(측정소코드·층별 Chl-a 수치·좌표·NDCI 식·세포수 = 채점 토큰 13개)로 전수 비교:

| 모델 | 정확도 | 속도 | 판정 |
|---|---|---|---|
| **qwen3.5:9b** | **13/13** | **10.3초** | ✅ **주력** |
| gemma4:12b | 13/13 | 14.8초 | ✅ 교차확인용 |
| qwen3-vl:8b | 13/13 | 29.2초 | 정확하나 3배 느림 |
| glm-ocr | 12/13 | 38.7초 | ❌ **한글 약함** |

`glm-ocr` 오독 예: 녹조→"농조" · 측정소→"충정소" · 대청댐5→"대청담5" · 층→"충" · 탁도→"택도" · 밴드→"번드".
ㄱ/ㄴ/ㅊ 계열을 체계적으로 틀린다. **"OCR 전용이니 낫겠지"라는 통념이 한국어에서는 틀렸다**(2026-08-09 실측).

일반 사진 해석도 확인 완료 — 항공사진의 촬영각·수면상태·녹조 위치와 색조를 정확히 서술
(qwen3.5:9b 15초 / gemma4:12b 51초).

⚠️ **이 벤치마크의 한계**: 깨끗하게 렌더링된 한글 텍스트 1장이다. **스캔 문서·손글씨·차트 속 글자·
사진에 박힌 표지판은 미검증**이다. 난이도가 올라가면 `qwen3-vl:8b`(최신 세대 VLM)가 역전할 수 있으므로
보유는 유지한다. 새 유형을 만나면 같은 방식(정답 아는 카드 → 토큰 채점)으로 다시 재고 이 표를 갱신할 것.

**호출법 (실측 확인)**

CLI — ⚠️ **`--image` 플래그는 존재하지 않는다.** 이미지 경로를 **프롬프트 문자열 안에 그대로** 넣으면
ollama 가 `Added image '...'` 로 잡는다:

```powershell
ollama run qwen3.5:9b --think false "이 이미지의 표를 그대로 옮겨줘 C:\경로\문서.png"
```

`--think false` 를 빼면 **추론 과정이 중국어로 출력된다**(질문·이미지가 한국어여도 — 2026-08-09 실측:
`用户想要从图像中提取…`). 토큰 낭비이므로 OCR·추출 용도에는 항상 끈다.

API — `POST /api/generate` 에 `images: [base64]` + `"think": false`. 벤치 스크립트는 `keep_alive` 를 짧게 두고
모델 전환 사이에 §3 정리를 넣는다(안 하면 VRAM 경합으로 측정이 오염된다 — 실제로 당함).

## 2.6 WSL2 Ubuntu — 쓸 수 있으나 지금은 보류

GPU 패스스루는 **정상 작동 확인**(WSL 안 `nvidia-smi` → RTX 5070 Ti, 610.88, 12227 MiB · `/dev/dxg` 존재).
별도 리눅스 드라이버 불요 — Windows 드라이버가 그대로 통과한다.

- ❌ **VRAM 은 늘지 않는다.** 같은 12GB 를 공유하고, Windows ollama 와 동시 사용 시 §3 경합이 그대로 재현된다.
- ✅ **얻는 것 = 리눅스 전용 ML 도구**: `triton`(ComfyUI 가 Windows 에서 `No module named 'triton'` 로 못 씀)·
  **vLLM**(installed.yaml 에 "CUDA 필요, mac 불가"로 등록만 돼 있던 것 — 이 머신 WSL2 에서는 실행 가능)·
  flash-attention·bitsandbytes.
- ❌ **비용**: 모델 파일 이중 저장 · `/mnt/c` 경유 I/O 지연 · WSL RAM 별도 점유.

**판정 = 보류.** ollama 로 실제 작업을 해보고 "이미지 수백 장 배치 처리가 느리다"는 병목이 **실측으로 확인된 뒤**
vLLM 으로 넘어간다. 검증 안 된 이득을 위해 복잡도를 먼저 늘리지 않는다.

## 3. 🔴 VRAM 경합 — 12GB 에서 가장 자주 터지는 문제

**ComfyUI 와 ollama 를 동시에 켜두면 안 된다.** 둘 다 GPU 를 물면 어느 쪽도 제대로 못 올라온다.

그리고 **`ollama app` 을 종료해도 자식 프로세스 `llama-server.exe` 는 살아남아 VRAM 을 계속 붙든다.**
실사고: 유령 llama-server 2개가 11,783 MiB 를 점유해 측정값이 오염됐다.

**무거운 GPU 작업 전에 항상 이걸 먼저 실행한다:**

```powershell
Get-Process ollama, "ollama app", llama-server -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep 4
nvidia-smi --query-gpu=memory.used --format=csv,noheader   # 0 MiB 나와야 정상
```

ollama 다시 켜기 = `Start-Process "$env:LOCALAPPDATA\Programs\Ollama\ollama app.exe"`

## 4. 재발 방지 — 이번에 밟은 함정 5개

| 함정 | 증상 | 해결 |
|---|---|---|
| **드라이버 하한** | `cudaGetDeviceCount() returned cudaErrorNotSupported` | ComfyUI 번들 torch 가 cu130 → 드라이버 **580번대 이상** 필요. `_cu126` 로 내리는 건 오답(sm_120 미지원), 대안은 cu128/cu129 채널 |
| **빠른 시작(Fast Startup)** | 드라이버 설치했는데 `nvidia-smi` 버전 그대로 | "종료 후 전원 켜기"는 커널을 새로 안 올린다 — 반드시 **"다시 시작"** |
| **NVIDIA App ≠ 드라이버** | 앱만 갱신되고 드라이버는 그대로 | NVIDIA App 안에서 **드라이버 탭**으로 따로 진행 |
| **커스텀 노드 의존성** | `ModuleNotFoundError: No module named 'gguf'` | clone 만으로 부족. `python_embeded\python.exe -m pip install -r custom_nodes\<노드>\requirements.txt` |
| **ComfyUI 노드 캐시** | 두 번째 실행이 비현실적으로 빠름 | 동일 파라미터는 재실행 없이 캐시 반환. **속도 측정 시 seed 를 매번 바꿀 것** |

## 5. 진단 순서

1. `nvidia-smi` — 드라이버 버전, VRAM 점유, 누가 잡고 있나
2. `python_embeded\python.exe -c "import torch; print(torch.__version__, torch.cuda.is_available())"`
3. ComfyUI 로그에서 `loaded completely` vs **`loaded partially`** — partially 면 모델이 너무 큰 것이다
4. ollama 는 `%LOCALAPPDATA%\Ollama\server.log` 의 `llama_kv_cache: ... K (q8_0)` 로 설정 반영 확인
