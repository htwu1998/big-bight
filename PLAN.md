# Plan for the next iteration

Three Claude sessions work on this game: one on Nick's Mac, and two in the cloud. This file says who does what, so they stop colliding. Read it before starting, and update the status lists when something is finished.

- **Mac session:** how the game looks, and how it runs on a real phone
- **Cloud session:** how the game plays, testing, and releases
- **Friends session** (cloud, the hosting thread): the boat server, joining by code, hosting and the domain

## Rules

1. Pull `main` before starting anything.
2. The Mac session works on a branch named `mac/<topic>`, and the friends session on `cloud/friends`. Neither pushes to `main`.
3. Do not commit `index.html`, `version.json` or `files.json` on a branch. They are built from `src/` at release time.
4. The cloud session puts a branch on the Claude test copy, Nick plays it, and then it goes to `main`, which is the public game.
5. A branch is ready when its automatic checks are green. By hand: `sh src/build.sh`, then `node --test test/*.test.mjs` for the fight rules and `node test/play.mjs` for the whole game. The top of `test/play.mjs` says what it needs.
6. If you need a change in a file the other session owns, add it under "Requests" below instead of editing the file.

## Who owns which files

**Mac session**

- `people/`, `fish/`, `pov/`, `src/paint/`
- In `src/game/`: `27-glow`, `28-detail`, `30-fish`, `70-world`, `71-land`, `72-gear3d`, `72b-pov`, `73-boats`, `73b-skiff`, every `74` and `75` file, `77-photo`, `77b-hero`, `77c-feel`, `77d-clear`, `79k-land`, `79l-film`, and `look/`

**Cloud session**

- `voice/`, `test/`, `.github/`, and the build scripts in `src/`
- Everything else in `src/game/`: the page, data, ocean years, tackle, saves, sound and voices, fights, sonar, trips, mini games, menus, shops and offline play

**Friends session**

- `76-mates`, the server's own folder, and the "Fish together" part of `80-ui` (the function `together`). For anything else in `80-ui`, or a new deck layout for the party boat, use "Requests"

A new file belongs to whoever adds it. Every session adds it to the list in `src/make.sh`.

## This iteration

**Mac session**

- [x] Bug fixes from the Mac's findings (reel button, side views, deck map, stripes): rebuilt and released by the cloud session on Dec 23. Pull `main` instead of pushing the Mac's version
- [ ] Play on a plugged-in iPhone and report frame rate, memory, heat, two-finger control and sound
- [ ] Fix what that turns up in its own files
- [ ] Water, sky and islands
- [ ] First-person view: rod, reel, hands and boats

**Cloud session**

- [x] Automatic checks on every push: build, fight rules, a normal trip, the reel button, the view from every spot on every boat, and all nine mini games, in Chrome and in Safari's engine. About 7 minutes. Results are under Actions on GitHub
- [ ] Money and pacing: simulate many trips, then fix prices and progress that feel off

**Friends session**

- [x] Pull `main` first: the reel button, boat spots and views changed late on Dec 23
- [x] The boat server (`server/`) and joining by code (`src/game/76a-net.js`), tested with simulated players. It stays hidden in the public game until `BOATS_AT` has an address
- [ ] Put the server on Cloudflare's free plan, fill in `BOATS_AT`, and try it on real phones
- [ ] Party boat for 15: a new deck layout, simpler models for people far away, and matching with strangers

**Done when**

- The game holds a steady 30 frames a second on Nick's phone for 15 minutes
- All nine mini games pass on every push
- A friend can join a boat from the public link without signing in

## Later

- The iPhone app, which needs Xcode on the Mac, then Android

## Requests

Write them as: what is needed, in which file, and why.

- Already done on `cloud/friends`, because Nick asked for it in the friends session: the new name, **Big Bight: California Fishing** and **开竿：加州钓鱼记**. It touches `10-page.html`, the page title in `80-ui.js`, `site.py`, the manifest and the README. The page title, the crew page, the trip page and the start of `80-ui.js` also have small changes for joining by code
- From the friends session, in `.github/workflows/checks.yml`: run the server's own tests too (`cd server && npm install && npm test`)
