#!/bin/bash
# Собирает index.html (полноценное PWA) из src/app.html.
# src/app.html — «голое» содержимое страницы: <title>, <style>, разметка, <script>.
set -e
cd "$(dirname "$0")"
{
cat <<'HEAD'
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1">
<meta name="description" content="to do planner — минималистичный планировщик дня с временной шкалой.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#CFCABC">
<meta name="format-detection" content="telephone=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="to do planner">
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" sizes="180x180" href="icons/icon-gold-180.png">
<link rel="icon" href="icons/icon-gold-192.png">
<title>to do planner</title>
<style>
  html{-webkit-text-size-adjust:100%}
  body{margin:0;background:#CFCABC;color-scheme:light dark;font:14px system-ui}
  img{max-width:100%}
  [hidden]{display:none!important}
</style>
</head>
<body>
HEAD
echo '<script>'; cat src/i18n.js; echo '</script>'
grep -v '^<title>to do planner</title>$' src/app.html
cat <<'TAIL'
<script>
if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js').catch(function(){});
  });
}
</script>
</body>
</html>
TAIL
} > index.html
# штамп сборки — видно в Настройках приложения
BUILD_STAMP=$(date '+%d.%m %H:%M')
python3 - "$BUILD_STAMP" <<'PYEOF'
import sys
p='index.html'; s=open(p).read()
open(p,'w').write(s.replace('__BUILD__', sys.argv[1]))
PYEOF

echo "index.html собран ($(wc -c < index.html) байт, сборка $BUILD_STAMP)"

# dist/ — ровно то, что уезжает на сервер
VER=$(date +%Y%m%d%H%M%S)
rm -rf dist && mkdir -p dist
cp index.html manifest.json dist/
# PC widget page (widget.html) and its own manifest, so it installs as a separate small app window
cp widget.html widget.webmanifest dist/
# single-file variant without <html>/<head> (used for claude.ai artifacts), kept out of dist/
mkdir -p .build
{ echo '<script>'; cat src/i18n.js; echo '</script>'; cat src/app.html; } > .build/artifact.html
printf '%s' "$BUILD_STAMP" > dist/version.txt
# widget.html knows which build it is, and reloads itself when version.txt says a newer one is out
python3 - "$BUILD_STAMP" <<'PYEOF'
import sys
p='dist/widget.html'; s=open(p, encoding='utf-8').read()
open(p, 'w', encoding='utf-8', newline='\n').write(s.replace('__WBUILD__', sys.argv[1]))
PYEOF
sed "s/planly-v2/planly-v2-$VER/" sw.js > dist/sw.js
cp -R icons dist/icons
# заголовки Cloudflare Pages: manifest, sw.js и иконки браузер каждый раз перепроверяет
cp _headers dist/
echo "dist/ готов, версия кэша planly-v2-$VER"
