# Big Bight

Read `NOTES.md` before you change the game.

## Checks: only what you changed

Rick, Dec 28: checks of the whole game on every change used up the credit. So:

- Play only what your change can touch: `node test/play.mjs chromium $(node test/pick.mjs)`. No output from `pick.mjs` means there is nothing to play
- Never play all the parts, here or on GitHub, unless Rick or Nick asks for it
- Once is enough. After a push, do not wait for or read the GitHub run unless it fails, and do not start it again
- A part that fails and was not picked for your change is not your task: put one line in `PLAN.md` and go on
