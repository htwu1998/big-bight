# Tools for looking at the game

They open the built game in a real browser, bring it to one situation, and leave pictures and a sheet of all of them in `test/out/`. Build first: `sh src/build.sh`.

Once on a new machine: `sh test/look/setup.sh`, then `. test/out/env` in every shell. It sets where Playwright (`PW`), the browser (`CHROME`) and the game's fonts (`FONTS`) are, also for `test/play.mjs`. `DIR=/another/build` looks at another build.

| Tool | Shows | For example |
|---|---|---|
| `landing.mjs` | net or gaff, frame by frame, and how far fish and tool are apart | `node test/look/landing.mjs a party yellowtail:18,calico:3` |
| `photo.mjs` | the card after the catch and the photos, any boat, any fish | `node test/look/photo.mjs b skiff,yacht bluefin:160` |
| `people.mjs` | how people stand and move, by themselves | `node test/look/people.mjs a m,f rod,an,walk .6 0,.2,.4` |
| `board.mjs` | everything on the screen from "Cast off" to fishing | `node test/look/board.mjs c sport 1` |
| `screens.mjs` | the buttons on phones, in both languages, and which lie on each other | `node test/look/screens.mjs d skiff 844x390,390x844` |
| `same.mjs` | whether the lighter copies change the picture | `node test/look/same.mjs e party:catalina:10` |
| `versus.mjs` | whether two builds draw the same picture, with the clock and the dice held still | `node test/look/versus.mjs f /tmp/old skiff:catalina:10` |
| `heavy.mjs` | the heaviest shapes, for the picture and for the shadows | `node test/look/heavy.mjs party` |
| `speed.mjs` | how long a picture takes, scene by scene, on a computer with a real graphics chip | `node test/look/speed.mjs 844x390 3` |
| `start.mjs` | how long until you can play, and what stops the picture after boarding, on a computer with a real graphics chip | `node test/look/start.mjs board yacht` |
| `signal.mjs` | two games on one boat, and what each sees while one has no signal. Needs the boat server on this computer | `node test/look/signal.mjs captain 110` |
| `pace.mjs` | how many minutes and fish each rank takes, played by itself | `node test/look/pace.mjs learner catalina 1` |
| `snap.mjs` | the start screen and the view aboard, the same camera every time, and whether the page threw an error. Part of `test/verify.sh` | `node test/look/snap.mjs a skiff,yacht` |
| `flicker.mjs` | where two surfaces lie in one plane and flicker, on the boat and the rod and reel, from aboard and from 7, 20 and 45 m. `CONTROL=1` adds a copy that must flicker | `node test/look/flicker.mjs b skiff,yacht` |
| `yard.mjs` | makes the pictures of the nine boats for "My boat" again, after a change to a hull | `node test/look/yard.mjs` |

`lib.mjs` opens the game (`game`), goes aboard (`aboard`) and stops the clock (`still`), for a tool of your own. Without a graphics chip a picture takes a second or more, so take few and look at them properly.
