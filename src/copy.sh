#!/bin/sh
# The page for a test copy somewhere else: the game as it is in src/, without what only its own address needs (home-screen icons, offline copy).
#   sh src/copy.sh /some/folder      writes index.html there, and files.txt: size, sha256 and name of every file the game fetches.
# Left out on purpose: voice/radio (the songs may be played by the game but not handed on as files) and the note beside the belly dancer
set -e; case "$1" in /*) T=$1;; *) T="$PWD/$1";; esac; cd "$(dirname "$0")"; W=$(mktemp -d); mkdir -p "$T" $W/game/build/node_modules/three/build $W/game/out; cp map.json $W/game/build/; cp ../three.min.js $W/game/build/node_modules/three/build/; ln -s "$PWD/game" $W/game/v3
HOME=$W sh make.sh live | tail -1; cp $W/game/out/index.html "$T/index.html"; [ -d $W/game/out/casino ] && mkdir -p ../casino && cp -r $W/game/out/casino/. ../casino/; rm -rf $W
cd ..; find three.min.js people fish pov voice maps casino -type f ! -path 'voice/radio/*' ! -path 'people/belly/README.txt' | sort | while read -r f; do printf '%s %s %s\n' "$(wc -c < "$f" | tr -d ' ')" "$(sha256sum "$f" | cut -d' ' -f1)" "$f"; done > "$T/files.txt"; wc -l < "$T/files.txt"
