#!/usr/bin/env bash
# git hooks는 .git/ 밖에 있으면 버전관리가 안 되므로, tools/hooks/*를 실제 .git/hooks/*로 설치하는 1회성 스크립트.
# 사용: bash tools/install_hooks.sh   (aibrain를 새로 clone할 때마다 1회)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
mkdir -p .git/hooks
for hook in tools/hooks/*; do
  name="$(basename "$hook")"
  cp "$hook" ".git/hooks/$name"
  chmod +x ".git/hooks/$name"
  echo "✅ 설치: .git/hooks/$name"
done
