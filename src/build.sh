#!/bin/sh
# Puts the files in src/game together into ../index.html. Run from anywhere: sh src/build.sh
set -e; cd "$(dirname "$0")"; W=$(mktemp -d); mkdir -p $W/game/build/node_modules/three/build $W/game/out; cp map.json $W/game/build/; cp ../three.min.js $W/game/build/node_modules/three/build/; ln -s "$PWD/game" $W/game/v3; HOME=$W sh make.sh live; for d in people fish pov voice maps; do cp -r ../$d $W/game/out/; done
sed -e "s#^O=.*#O='$W/game/out/';R='$(cd .. && pwd)/'#" site.py > $W/site.py; cp sw.js preview.jpg $W/; python3 $W/site.py; rm -rf $W
