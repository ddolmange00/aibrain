---
type: source
status: active
tags: [aibrain, skills, self-improve, observation]
origin: main/skills/skill-creator/scripts/observe_repeats.py
---

# 스킬 제안 후보 (관측 산출 — 자동 갱신 블록)

> 생성기 = `main/skills/skill-creator/scripts/observe_repeats.py`(수동/월간). 이 파일은 **관측**이지 판정이 아니다.
> 후보 → 스킬 신설은 [main/skills/README.md](../../main/skills/README.md) "무브 신설 게이트" 3관문을 전부 통과할 때만.
> `판정` 열은 사람이 적는다(미판정 / 게이트2 중복 / 게이트3 부채 / 채택). 재실행해도 보존된다.

<!-- observe-repeats:start -->

_갱신 2026-09-13 · 창 30일 · 임계 서로 다른 세션 ≥3_
_스캔: 트랜스크립트 124/130개(창 안/전체) · tool_use 28202건_
_범용 셸 원시동작·인라인 스크립트로 제외: 호출 13385건 / 프리픽스 3374종(`--no-filter` 로 포함)_

## 반복 명령 프리픽스 (스킬 제안 후보)

| 프리픽스 | 세션 | 호출 | 최근 | 최초관측 | 예시 | 판정 |
|---|---:|---:|---|---|---|---|
| `curl -s` | 32 | 215 | 2026-09-12 | 2026-09-13 | `curl -s --max-time 5 http://127.0.0.1:9412/api/label/dates / python -c " import ` | 미판정 |
| `Get-CimInstance Win32_Process` | 27 | 104 | 2026-09-11 | 2026-09-13 | `Get-CimInstance Win32_Process -Filter "ProcessId=13988" / Select-Object -ExpandP` | 미판정 |
| `Get-Process |` | 11 | 27 | 2026-09-11 | 2026-09-13 | `Get-Process / Where-Object { $_.MainWindowTitle -ne '' } / Select-Object Id, Pro` | 미판정 |
| `timeout 300` | 10 | 17 | 2026-09-12 | 2026-09-13 | `timeout 300 uvx gdown --folder "https://drive.google.com/drive/folders/1i3u7b2Yn` | 미판정 |
| `Start-Sleep -Seconds` | 10 | 11 | 2026-09-11 | 2026-09-13 | `Start-Sleep -Seconds 2; Set-Location 'C:\Users\ddolm\시연_20260827\녹조누리'; $p = Sta` | 미판정 |
| `until grep` | 9 | 40 | 2026-09-08 | 2026-09-13 | `until grep -q "그대로" "C:\Users\ddolm\AppData\Local\Temp\claude\C--Users-ddolm-orc` | 미판정 |
| `until [` | 9 | 29 | 2026-09-05 | 2026-09-13 | `until [ -f "/c/Users/ddolm/시연_20260827/녹조누리/dataset/_staging/label_propagation_f` | 미판정 |
| `Stop-Process -Id` | 9 | 15 | 2026-09-07 | 2026-09-13 | `Stop-Process -Id 38124 -Force -ErrorAction SilentlyContinue; $env:GATE_HOST = "0` | 미판정 |
| `npm run` | 8 | 139 | 2026-09-11 | 2026-09-13 | `npm run tauri build 2>&1 / tail -40` | 미판정 |
| `until curl` | 8 | 37 | 2026-09-05 | 2026-09-13 | `until curl -s -o /dev/null --max-time 2 http://127.0.0.1:9413/label.html; do sle` | 미판정 |
| `.venv/Scripts/python.exe -m pytest` | 6 | 161 | 2026-09-08 | 2026-09-13 | `.venv/Scripts/python.exe -m pytest tests -q -x 2>&1 / tail -6` | 미판정 |
| `npx vitest run` | 6 | 98 | 2026-09-12 | 2026-09-13 | `npx vitest run packages apps 2>&1 / tail -8` | 미판정 |
| `uv run python` | 6 | 58 | 2026-09-06 | 2026-09-13 | `uv run python - <<'PY' import rasterio, os from _paths import RAW import sys sys` | 미판정 |
| `Get-NetTCPConnection -State` | 6 | 19 | 2026-09-07 | 2026-09-13 | `Get-NetTCPConnection -State Listen / Where-Object { $_.LocalPort -in 8014,8090,1` | 미판정 |
| `.venv/Scripts/python.exe -m py_compile` | 6 | 10 | 2026-09-07 | 2026-09-13 | `".venv/Scripts/python.exe" -m py_compile v8/service/index/zones.py v8/service/in` | 미판정 |
| `curl -sL` | 6 | 9 | 2026-09-08 | 2026-09-13 | `curl -sL "https://docs.github.com/en/authentication/keeping-your-account-and-dat` | 미판정 |
| `.venvScriptspython.exe -m` | 5 | 69 | 2026-08-26 | 2026-09-13 | `.venv\Scripts\python.exe -m trade.observe.providers.krx_ohlcv_cache --env-file e` | 미판정 |
| `python -m py_compile` | 5 | 17 | 2026-09-05 | 2026-09-13 | `python -m py_compile web/api/server.py && echo "server.py compiles" && python -c` | 미판정 |
| `netstat -ano` | 5 | 7 | 2026-09-12 | 2026-09-13 | `netstat -ano / grep :8077 / head -3; PID=$(netstat -ano / grep ":8077" / grep LI` | 미판정 |
| `timeout 240` | 5 | 7 | 2026-09-12 | 2026-09-13 | `timeout 240 .venv/Scripts/python.exe greenalgae/learn/validate_labels.py dataset` | 미판정 |
| `Get-Process -Id` | 5 | 6 | 2026-09-07 | 2026-09-13 | `Get-Process -Id 50836,56424,28824 -ErrorAction SilentlyContinue / Select-Object ` | 미판정 |
| `taskkill //PID` | 5 | 6 | 2026-09-12 | 2026-09-13 | `taskkill //PID 13988 //F >/dev/null 2>&1; sleep 1; cd "C:\Users\ddolm\kwater-alg` | 미판정 |
| `Get-PSDrive C` | 5 | 5 | 2026-09-10 | 2026-09-13 | `Get-PSDrive C / Format-List Name,@{n='FreeGB';e={[math]::Round($_.Free/1GB,1)}},` | 미판정 |
| `ls; echo` | 5 | 5 | 2026-09-11 | 2026-09-13 | `ls; echo "=== 촬영일별 ==="; for d in daecheong_hoenam_2022/*/; do n=$(basename "$d"` | 미판정 |
| `node C:/Users/ddolm/.claude/skills/impeccable/scripts/context.mjs --target` | 5 | 5 | 2026-09-10 | 2026-09-13 | `node "C:/Users/ddolm/.claude/skills/impeccable/scripts/context.mjs" --target web` | 미판정 |
| `PYTHONPATH=00_auto_trade/src .venv-win/Scripts/python.exe` | 4 | 70 | 2026-09-07 | 2026-09-13 | `PYTHONPATH=00_auto_trade/src .venv-win/Scripts/python.exe - <<'EOF' import json,` | 미판정 |
| `npx tsc -p` | 4 | 65 | 2026-09-12 | 2026-09-13 | `npx tsc -p tsconfig.electron.json --noEmit 2>&1 / head -30; echo "=== renderer =` | 미판정 |
| `pnpm test:local-ui` | 4 | 43 | 2026-09-10 | 2026-09-13 | `pnpm test:local-ui 2>&1 / tail -15` | 미판정 |
| `./.venv/Scripts/python.exe -m pytest` | 4 | 27 | 2026-09-05 | 2026-09-13 | `./.venv/Scripts/python.exe -m pytest tests/ -q 2>&1 / tail -25` | 미판정 |
| `n=$(grep -n` | 4 | 19 | 2026-09-08 | 2026-09-13 | `n=$(grep -n "^def _set_autotrade" scripts/ops/crypto_desk.py / cut -d: -f1); sed` | 미판정 |
| `pnpm --filter` | 4 | 14 | 2026-09-10 | 2026-09-13 | `pnpm --filter @chiyu/desktop build 2>&1 / Select-Object -Last 15` | 미판정 |
| `Get-NetTCPConnection -LocalPort` | 4 | 13 | 2026-09-07 | 2026-09-13 | `Get-NetTCPConnection -LocalPort 8031 -State Listen -ErrorAction SilentlyContinue` | 미판정 |
| `ollama list` | 4 | 6 | 2026-09-07 | 2026-09-13 | `ollama list 2>&1` | 미판정 |
| `timeout 900` | 4 | 6 | 2026-09-03 | 2026-09-13 | `timeout 900 uv run python -c " import sys,os; sys.path.insert(0,'src') from alga` | 미판정 |
| `npm install` | 4 | 5 | 2026-09-08 | 2026-09-13 | `npm install docx --no-audit --no-fund 2>&1 / tail -5` | 미판정 |
| `pwd &&` | 4 | 5 | 2026-09-05 | 2026-09-13 | `pwd && ls packaging/` | 미판정 |
| `Get-Process python` | 4 | 4 | 2026-09-05 | 2026-09-13 | `Get-Process python -ErrorAction SilentlyContinue / Select-Object Id,CPU,StartTim` | 미판정 |
| `Get-ScheduledTask |` | 4 | 4 | 2026-09-07 | 2026-09-13 | `Get-ScheduledTask / Where-Object { $_.State -ne 'Disabled' -and ($_.TaskName -ma` | 미판정 |
| `date &&` | 4 | 4 | 2026-09-05 | 2026-09-13 | `date && python -c " import json, runner, director # 1) 검증 거부: 무효 code / 무효 postu` | 미판정 |
| `timeout 120` | 4 | 4 | 2026-09-05 | 2026-09-13 | `timeout 120 uvx gdown --folder "https://drive.google.com/drive/folders/1i3u7b2Yn` | 미판정 |
| `timeout 60` | 4 | 4 | 2026-09-07 | 2026-09-13 | `timeout 60 uvx gdown "https://drive.google.com/uc?id=108e1MQwPKSWNyuVwgLnFAN0DqX` | 미판정 |
| `timeout 90` | 4 | 4 | 2026-09-06 | 2026-09-13 | `timeout 90 uvx gdown --fuzzy "https://drive.google.com/file/d/108e1MQwPKSWNyuVwg` | 미판정 |
| `python -X utf8` | 3 | 28 | 2026-09-05 | 2026-09-13 | `python -X utf8 -c " import json m=json.load(open(r'v6/data/index/recur.json',enc` | 미판정 |
| `npm test` | 3 | 25 | 2026-09-11 | 2026-09-13 | `npm test 2>&1 / tail -15` | 미판정 |
| `timeout 400` | 3 | 13 | 2026-09-11 | 2026-09-13 | `timeout 400 .venv/Scripts/python.exe -m pytest tests -q 2>&1 / tail -18` | 미판정 |
| `cargo test` | 3 | 12 | 2026-09-03 | 2026-09-13 | `cargo test --lib 2>&1 / tail -40` | 미판정 |
| `gh pr` | 3 | 12 | 2026-09-06 | 2026-09-13 | `gh pr create --repo mirae-asset-team/mirae-asset-project --base main --head docs` | 미판정 |
| `Add-Type -AssemblyName` | 3 | 9 | 2026-09-11 | 2026-09-13 | `Add-Type -AssemblyName System.Windows.Forms Set-Clipboard -Value "TESTC-PASTE-OK` | 미판정 |
| `.venv-win/Scripts/python.exe -m ruff` | 3 | 8 | 2026-09-07 | 2026-09-13 | `.venv-win/Scripts/python.exe -m ruff check --select F,E9,B,PLE,PLW0602,PLW0603 -` | 미판정 |
| `npx electron-builder --win` | 3 | 7 | 2026-09-11 | 2026-09-13 | `npx electron-builder --win portable --x64 2>&1 / tail -12` | 미판정 |
| `./ctl bot` | 3 | 6 | 2026-09-08 | 2026-09-13 | `./ctl bot restart 2>&1 / tail -6; sleep 75; ./ctl bot status 2>&1 / grep -E "bot` | 미판정 |
| `PYTHONIOENCODING=utf-8 python` | 3 | 6 | 2026-09-12 | 2026-09-13 | `PYTHONIOENCODING=utf-8 python scripts/check_ncp_credit.py` | 미판정 |
| `codex exec` | 3 | 6 | 2026-09-07 | 2026-09-13 | `codex exec --help 2>&1 / head -60` | 미판정 |
| `npx vite build` | 3 | 6 | 2026-09-11 | 2026-09-13 | `npx vite build 2>&1 / grep -E "ai-agent/error/built in" / head -12` | 미판정 |
| `timeout 600` | 3 | 6 | 2026-09-03 | 2026-09-13 | `timeout 600 python -c " import sqlite3 uri='file:data/derived/disclosure_corpus_` | 미판정 |
| `date; echo` | 3 | 4 | 2026-09-07 | 2026-09-13 | `date; echo ==== sizes:; for w in A_pullback_swing BM1_momentum_burst_scalp BM3_d` | 미판정 |
| `gh api` | 3 | 4 | 2026-09-13 | 2026-09-13 | `gh api "search/repositories?q=vibe-research+stock+in:name,description&per_page=5` | 미판정 |
| `node /c/Users/ddolm/.claude/skills/impeccable/scripts/context.mjs --target` | 3 | 4 | 2026-09-11 | 2026-09-13 | `node /c/Users/ddolm/.claude/skills/impeccable/scripts/context.mjs --target scrip` | 미판정 |
| `opencli doctor` | 3 | 4 | 2026-09-05 | 2026-09-13 | `opencli doctor 2>&1 / head -12` | 미판정 |
| `Get-Date -Format` | 3 | 3 | 2026-09-02 | 2026-09-13 | `Get-Date -Format 'HH:mm:ss' ; [DateTime]::UtcNow.ToString('HH:mm:ss'); Get-Proce` | 미판정 |
| `foreach ($p` | 3 | 3 | 2026-09-03 | 2026-09-13 | `foreach ($p in @("$env:LOCALAPPDATA\Programs\PowerShell\7\pwsh.exe","$env:LOCALA` | 미판정 |
| `pip install` | 3 | 3 | 2026-09-08 | 2026-09-13 | `pip install --quiet paramiko 2>&1 / tail -3; python -c "import paramiko; print('` | 미판정 |
| `timeout 180` | 3 | 3 | 2026-09-07 | 2026-09-13 | `timeout 180 grep -aoE "ORCA_[A-Z0-9_]{2,40}" app.asar 2>/dev/null / sort -u / he` | 미판정 |
| `which opencli` | 3 | 3 | 2026-09-05 | 2026-09-13 | `which opencli 2>/dev/null // ls /c/Users/ddolm/AppData/Local/Programs 2>/dev/nul` | 미판정 |

## Skill 호출 분포 (참고 — 이미 스킬이 덮고 있는 영역)

| 스킬 | 세션 | 호출 | 최근 |
|---|---:|---:|---|
| artifact-design | 15 | 18 | 2026-09-12 |
| impeccable | 12 | 13 | 2026-09-11 |
| artifact-diagramming | 5 | 5 | 2026-09-03 |
| opencli-browser | 3 | 4 | 2026-09-05 |
| anthropic-skills:docx | 2 | 3 | 2026-09-08 |
| investigate | 2 | 2 | 2026-08-26 |
| deep-review | 2 | 2 | 2026-09-03 |
| claude-api | 2 | 2 | 2026-09-09 |
| specify | 1 | 1 | 2026-08-29 |
| anthropic-skills:xlsx | 1 | 1 | 2026-08-29 |
| anthropic-skills:pptx | 1 | 1 | 2026-08-16 |
| safe-probe | 1 | 1 | 2026-09-01 |
| analyze | 1 | 1 | 2026-09-02 |
| agent-reach | 1 | 1 | 2026-09-05 |
| loop | 1 | 1 | 2026-09-08 |
| indie-review | 1 | 1 | 2026-09-03 |
| v3-quant-design | 1 | 1 | 2026-09-03 |

<!-- observe-repeats:end -->
