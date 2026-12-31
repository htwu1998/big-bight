#!/bin/sh
# One command that checks a change from end to end, the way the next person will judge it: build, the rules, the parts of the game the change can touch, and one picture.
#   sh test/verify.sh            what you changed since main (test/pick.mjs decides which parts are played)
#   sh test/verify.sh skiff,yacht   the same, with pictures aboard these boats (default: skiff)
# Needs once: sh test/look/setup.sh. Prints each step's time and the size of the page, so that both can be held against the targets in CLAUDE.md.
# Ends with "verify: good" or names the first step that failed. Run it before every push; GitHub runs the same checks after it.
# Dec 31, from the X post of Boris Cherny that Haotian sent: give Claude a way to check its own work, end to end, so it does not make one up each time
set -e; cd "$(dirname "$0")/.."; [ -f test/out/env ] || { echo "verify: run sh test/look/setup.sh once first"; exit 1; }; . test/out/env
t() { date +%s; }; T0=$(t); step() { echo "── $1"; }; took() { echo "   $(( $(t) - $1 )) s"; }
step build; s=$(t); sh src/build.sh >/dev/null; took $s
NEW=$(wc -c < index.html); OLD=$(git show origin/main:index.html 2>/dev/null | wc -c || echo 0); echo "   page $(( NEW / 1024 )) KB, main $(( OLD / 1024 )) KB"
step "rules (node --test)"; s=$(t); node --test test/*.test.mjs > test/out/verify-rules.txt 2>&1 || { tail -30 test/out/verify-rules.txt; echo "verify: the rules failed"; exit 1; }; grep -E '^# (pass|fail)' test/out/verify-rules.txt | tr '\n' ' '; echo; took $s
P=$(node test/pick.mjs); step "play: ${P:-nothing to play}"; s=$(t)
if [ -n "$P" ]; then node test/play.mjs chromium $P || { echo "verify: a played part failed (pictures in test/out)"; exit 1; }; fi; took $s
step "picture"; s=$(t); node test/look/snap.mjs verify "${1:-skiff}" || { echo "verify: the picture is not right"; exit 1; }; took $s
echo "verify: good, $(( $(t) - T0 )) s in all. Look at test/out/verify.jpg before you say it is done."
