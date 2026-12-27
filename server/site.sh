#!/bin/sh
# Copies the built game into public/ for bigbight.app. Wrangler runs this before every deploy
set -e; cd "$(dirname "$0")"; mkdir -p public; find public -mindepth 1 ! -name .gitkeep -delete; cd ..
cp -r index.html three.min.js sw.js version.json files.json manifest.webmanifest preview.jpg icon-*.png people fish pov voice maps casino photo server/public/; cd server/public
# link previews name the new address
sed 's#https://htwu1998\.github\.io/big-bight/#https://bigbight.app/#g' index.html > i.tmp; mv i.tmp index.html; grep -q 'content="https://bigbight.app/"' index.html
# Cloudflare sends /index.html on to /, and an offline copy may not keep a page that was sent on, so ask for / itself
sed "s#fetch(at('index.html')#fetch(at('')#g" sw.js > s.tmp; mv s.tmp sw.js; grep -q "fetch(at(''),{cache" sw.js
