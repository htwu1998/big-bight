# Plan for the next iteration

Two Claude sessions work on this game: one on Nick's Mac, one in the cloud. This file says who does what, so they stop colliding. Read it before starting, and update the status lists when something is finished.

- **Mac session:** how the game looks, and how it runs on a real phone
- **Cloud session:** how the game plays, testing, and releases

## Rules

1. Pull `main` before starting anything.
2. The Mac session works on a branch named `mac/<topic>` and pushes that. It does not push to `main`.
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
- Everything else in `src/game/`: the page, data, ocean years, tackle, saves, sound and voices, fights, friends, sonar, trips, mini games, menus, shops and offline play

A new file belongs to whoever adds it. Both sessions add it to the list in `src/make.sh`.

## This iteration

**Mac session**

- [x] Bug fixes from the Mac's findings (reel button, side views, deck map, stripes): rebuilt and released by the cloud session on Dec 23. Pull `main` instead of pushing the Mac's version
- [ ] Play on a plugged-in iPhone and report frame rate, memory, heat, two-finger control and sound
- [ ] Fix what that turns up in its own files
- [ ] Water, sky and islands
- [ ] First-person view: rod, reel, hands and boats

**Cloud session**

- [ ] Automatic checks on every push: build, fight rules, a normal trip, and all nine mini games in Chrome and in Safari's engine
- [ ] Friends on the same boat from the public link. Today this works only on the Claude copy. It needs a small online service, so Nick chooses from the options first
- [ ] Money and pacing: simulate many trips, then fix prices and progress that feel off

**Done when**

- The game holds a steady 30 frames a second on Nick's phone for 15 minutes
- All nine mini games pass on every push
- A friend can join a boat from the public link without signing in

## Party yacht

A yacht trip with no fishing. You walk the decks and join whatever is going on. In code it is `partyyacht`, because `party` is already the 80-foot fishing boat. Work happens on `mac/party-yacht`.

- [x] **Yacht model:** drawn in code (`73c-partyyacht`), after a reference the user chose, in the style of our other boats
- [x] **Clothes:** staff wear a red hooded holiday uniform (`75f-santa`); guests wear swimsuits with a wrap, sundresses, or trunks and an island shirt (`75g-yachtwear`), on the game's own anglers. A Renderpeople scan was offered and left out: its terms forbid files the public can download Two cooks wear whites, an apron and a tall hat; five guests outside wear the holiday outfit
- [x] **Music:** slow midnight jazz written for the yacht and played by the browser (`79r-lounge`), only while on board. The user pointed at a YouTube mix for the mood; none of its audio is used
- [x] **Look around:** 23 places on the yacht you can jump between (`79p-yacht`). The tables are only scenery so far
- [x] **Off Catalina:** the yacht lies at anchor off to one side while you fish there. You can turn right round on your boat, and Nick only speaks once you have turned and the yacht is in view; there is no button. `79t-invite`. Boarding costs $500 each time (`PYFEE`)
- [x] **Guard:** checks you at the stern and tells you no audio or video recording on board (`79u-walk`)
- [x] **Walk around:** stick, drag, or W A S D, all decks and stairs. Walls come from the model itself, so a new table or wall needs no extra work (`79u-walk`)
- [x] **Two jet skis** behind the stern: `73e-jetski` (models), `79s-jetski` (riding, wake, spray, Nick alongside)
- [x] **Other boats:** your own boat stays where you left it and 3 or 4 empty ones lie at anchor, same places seen from both sides (`79v-traffic`). They are scenery, not real players
- [x] **Dance floor:** the five guests in two-piece swimwear dance in the middle, on one shared beat, feet lifted and set down. The stern bench, wheel and shade stay, empty
- [x] **Rooms:** the galley rebuilt (`73f-yachtrooms`): range, hood, tiles, ovens, fridge, island, coffee side, a real window in the hull. Walnut, carpet, lamps, pictures, plants and shelves in the casino, card room and bridge
- [x] **Guard:** walks to his post step by step; each foot stays put until it is lifted
- [ ] **Voices:** guard and one guest recorded in Chinese (`79w-yachtvoice`, `voice/yacht-zh.json`). The rest are being made; lines are in `游艇台词.html`
- [ ] **Boat and guests:** walking the decks, dusk and night light, music, men and women in party clothes who talk, dance and drink. All adults
- [ ] **First activities:** pool, barbecue with fish you caught, a stargazing deck on top
- [ ] **Card room:** Sichuan mahjong, Dou Dizhu, Guandan and Texas hold'em against the guests
- [ ] **Casino room:** roulette, craps, slots, pinball and Casino Hold'em, brought over from Rick's casino page
- [ ] **Galley and board games:** cooking shares its food and heat with the barbecue
- [ ] **Later:** bring a cat or a dog

Every table uses play chips only, never real money. One player first; friends on the same boat wait for the cloud session's online work.

## Fishing kayak

- [x] A 10-foot sit-on-top, free from the start, for the sea and the lakes: `26c-kayak` (numbers), `73d-kayak` (model), `79q-kayak` (hooks)
- [ ] Sit in the chair and paddle: the angler stands for now when seen from outside

## Later

- The iPhone app, which needs Xcode on the Mac, then Android

## Requests

Write them as: what is needed, in which file, and why.

- Nothing open for the yacht: it shows up under "More trips" by itself
- `80-ui`: how far you can turn comes from `lookMax()` in `79t-invite` (a full circle with no line out). Please keep it
- Small edits the Mac session made in cloud files for the kayak, please keep them when merging: `26b-fleet` (hulls, myHull, wearOfBoat), `52-save` (a save code keeps the kayak), `54-ocean` (wind does not shorten its range), `80-ui` (trip panel offers it on lakes), `79-title` (names it under Start). For the yacht: `80-ui` (`kindOf` leaves taps on `#pytalk` and `#wk` alone, or the talk can not be tapped on)
