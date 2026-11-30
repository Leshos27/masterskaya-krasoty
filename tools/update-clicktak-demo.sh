#!/usr/bin/env bash
# Обновить демо-версию ClickTak внутри сайта (папка public/clicktak) — для презентации без сервера.
#
#   bash tools/update-clicktak-demo.sh ../okoshko
#
# Аргумент — папка с репозиторием ClickTak (Leshos27/okoshko). Скрипт собирает демо-версию
# (npm run build:demo), копирует её и виджет записи в public/clicktak и запускает сборку сайта,
# которая подкладывает данные салона (услуги, цены, мастера) в preset.js.
set -euo pipefail
CT="${1:?Укажите папку с репозиторием ClickTak, например ../okoshko}"
SITE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$SITE_DIR/public/clicktak"

(cd "$CT" && npm ci --silent && npm run build:demo --silent)
rm -rf "$OUT"
mkdir -p "$OUT"
cp -r "$CT/web/dist-demo/assets" "$CT/web/dist-demo/icons" "$CT/web/dist-demo/manifest.webmanifest" "$OUT/"
sed 's|<head>|<head>\n    <meta name="robots" content="noindex">|' "$CT/web/dist-demo/index.html" > "$OUT/index.html"
cp "$CT/server/static/widget.js" "$OUT/widget.js"
(cd "$SITE_DIR" && python3 build.py)
echo "Готово: демо-версия ClickTak обновлена в public/clicktak"
