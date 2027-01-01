# Big Bight

Read `NOTES.md` before you change the game, and in `PLAN.md` the rules, who owns which files and the last entries. They win where they differ from this page. This page is the short list of what has gone wrong before and how to check your own work.

## Check your own work: one command

```
sh test/look/setup.sh     # once on a new machine
sh test/verify.sh         # before every push
```

It builds, runs the rules, plays only the parts of the game your change can touch (`test/pick.mjs`), takes the same pictures aboard every time (`test/look/snap.mjs`) and says `verify: good` or which step failed. Look at `test/out/verify.jpg` before you say a change is done. A change to how something looks also gets a picture before and after from the same camera (`test/look/versus.mjs`); a change to a 3D model gets `test/look/flicker.mjs` before and after.

## Checks: only what you changed

Rick, Dec 28: checks of the whole game on every change used up the credit. So:

- Play only what your change can touch: `node test/play.mjs chromium $(node test/pick.mjs)` (verify.sh does this). No output from `pick.mjs` means there is nothing to play
- Never play all the parts, here or on GitHub, unless Rick or Nick asks for it
- Once is enough. After a push, do not wait for or read the GitHub run unless it fails, and do not start it again
- A part that fails and was not picked for your change is not your task: put one line in `PLAN.md` and go on

## Rules learned the hard way

- `index.html`, `version.json` and `files.json` are built by `sh src/build.sh`. Never edit them and never commit them on a branch: `git checkout -- index.html version.json files.json` before a commit
- A new file in `src/game/` does nothing until its name is in the one long list in `src/make.sh`, behind whatever it builds on. The order of that list is the order of the wraps
- All files share one global scope. Every name at the top of a file must be unique in the whole game (`node --test test/names.test.mjs`): give a new file a prefix of its own. A clash between two lazy packs shows only when both are loaded in one visit: the hotel, then the Olympic (Dec 31, `BNK`), so try places one after the other too
- Change older behaviour by wrapping it in a later file, not by editing someone else's file. Hand a function over by name later (`()=>hear()`), never the function itself
- Merging main: built files, take either side. `src/make.sh` and `PLAN.md`, run `node src/join.mjs`, which keeps both sides ("redirection unexpected" from the build means a conflict is still in `make.sh`). Any other file: read both sides and keep both intentions. Rick's work is never dropped to make a merge easy
- A 3D file in `pov/`, `people/`, `fish/` is a `.json` with a packed `.pk` beside it: change them only through `src/blend.py` (or `src/pack3d.py`) and commit both together. Phones load the `.pk`
- Pictures for the start screen's news are 640 x 360 webp in `pov/news/`, taken in the game. Songs in `voice/radio/` are never handed on as files. Anything from outside gets its licence checked for a public, worldwide game and a line in `CREDITS.md`
- Every text and voice in both languages: `tr('English','中文')`
- Whatever stands, lies or leans on a boat is checked at every place of every hull (`HULLS`, `BOATS[k].st`), in the boat's own frame
- Never buy speed with something you can see: cut what cannot be seen and prove it with pictures. Longer loading at the start beats a stutter in the middle of a trip
- Decided by Nick, do not undo: the +$1,000 head start repeats; our own names for shops, boats and brands; whole numbers for depths and money on screen; no island picked when the chart opens; the gun button only near a seal or sea lion. The full list is in `NOTES.md`, "Decided, do not undo"
- Rick (`rick5790`, branches `mac/…`) also releases to main. Take his work in, never undo it, and do not fix his failing checks unless Nick asks
- No finger can slide a list over the game view (`#miniv`) until it is named in the two rules under "the lists over the game view" in `10-page.html`; the mouse wheel works all the same, so it looks fine on a computer. `test/slide.test.mjs` knows every list that slides (Dec 31: the luxury shop stood still on Rick's iPhone)
- A check that only finds a possible problem is not yet a problem: look in the game first. Dec 28 the Blender check flagged surfaces that "may flicker" on every boat; on Dec 31 `test/look/flicker.mjs` showed none of them flicker in the game (most face down under the deck, or belong to engines that never show together), so nothing was changed

## After every mistake, one line here

When a change of yours broke something, a check caught you, or Nick had to tell you twice, add one line to the list above (or to `NOTES.md`, "What went wrong before", if it needs more room) in the same push as the fix: what happened and the rule that keeps it from happening again. That is how the next session learns it. (Haotian, Dec 31, from Boris Cherny's habit: every mistake becomes a line the agent reads.)

## Say the outcome, measure it

- Write a task, a plan or a brief as the outcome and how it will be checked ("a fish on the yacht's deck never lies through her side: `box` passes with forty fish"), not as a list of steps
- Targets the project can measure today (Dec 31). Hold a change against them, and say so when one gets worse:
  - **The page:** `index.html` is 4,804 KB (2,325 KB on Dec 24). verify.sh prints it against main. It should not grow without a reason the player sees
  - **Checks on GitHub:** the slowest play job of the last ten green runs on main took 16 minutes, most took 5 to 10. Aim for under 12. `gh api 'repos/htwu1998/big-bight/actions/runs?branch=main&per_page=10'` and the jobs of each run give the times
  - **Ready to play:** `node test/look/start.mjs board skiff` measures how long until you can fish and what stops the picture after boarding. It needs a real graphics chip (Nick's Mac), so it is measured there, not in the cloud
  - **No flicker:** `node test/look/flicker.mjs` on the five boats finds 20 to 40 single stray points in 35 views, which is noise; a real flicker shows thousands (try `CONTROL=1`)

## For graphics work later

How to brief and judge work on the look of the game is in `NOTES.md`, "Words for realism, and water". In short: one flaw per round, named in game-making words, with a picture from the same camera before and after.
