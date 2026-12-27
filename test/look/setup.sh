#!/bin/sh
# Once on a new machine, for the play test and the picture tools: finds or fetches a browser, Playwright, the game's fonts and what the sheets need. Everything lands in test/out, which is not in the project.
#   sh test/look/setup.sh && . test/out/env
set -e; cd "$(dirname "$0")/.."; mkdir -p out/tools; O="$PWD/out"; cd out/tools; [ -f package.json ] || echo '{"private":true}' > package.json
PW="$PWD/"; if [ -d /opt/npm-tools/node_modules/playwright ]; then PW=/opt/npm-tools/; else npm i --no-audit --no-fund playwright >/dev/null; fi
CHROME=; for c in google-chrome chromium chromium-browser; do [ -n "$CHROME" ] || CHROME=$(command -v $c || true); done; [ -n "$CHROME" ] || (cd "$PW" && npx playwright install --with-deps chromium)
npm i --no-audit --no-fund @fontsource/barlow @fontsource/barlow-condensed @fontsource/yellowtail @fontsource/ma-shan-zheng >/dev/null
node -e '
const fs=require("fs"),F=[["barlow","Barlow",["latin-400-normal","latin-500-normal","latin-600-normal","latin-700-normal"]],["barlow-condensed","Barlow Condensed",["latin-600-normal","latin-700-normal","latin-800-italic"]],["yellowtail","Yellowtail",["latin-400-normal"]],["ma-shan-zheng","Ma Shan Zheng",["chinese-simplified-400-normal"]]];
fs.writeFileSync("fonts.css",F.flatMap(([d,n,L])=>L.map(k=>{const [w,s]=k.split("-").slice(-2);return `@font-face{font-family:"${n}";font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${d}/files/${d}-${k}.woff2`).toString("base64")}) format("woff2")}`})).join("\n"))'
python3 -c 'import PIL, numpy' 2>/dev/null || pip install --break-system-packages -q pillow numpy
printf 'export PW=%s\nexport FONTS=%s\n' "$PW" "$PWD/fonts.css" > "$O/env"; [ -z "$CHROME" ] || printf 'export CHROME=%s\n' "$CHROME" >> "$O/env"; cat "$O/env"
