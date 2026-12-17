#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  for runtime in "$HOME"/.cache/codex-runtimes/*/dependencies/node/bin; do
    if [ -x "$runtime/node" ]; then PATH="$runtime:$PATH";export PATH;break;fi
  done
fi
if ! command -v node >/dev/null 2>&1; then echo "Для репетиции нужен Node.js 24.";exit 2;fi
echo "Репетиция на локальных тестовых данных. Вход без пароля. Используй только вымышленные данные."
node tools/previews.mjs
node tools/review.mjs
exec node tools/serve.mjs --rehearsal
