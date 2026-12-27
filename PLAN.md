# Plan for the next iteration

Three Claude sessions work on this game: one on Nick's Mac, and two in the cloud. This file says who does what, so they stop colliding. Read it before starting, and update the status lists when something is finished.

- **Mac session:** how the game looks, and how it runs on a real phone
- **Cloud session:** how the game plays, testing, and releases. Nick, Dec 25: what the cloud session has finished and tested goes to `main` by itself, no asking first, unless he says to hold
- **Friends session** (cloud, the hosting thread): the boat server, joining by code, hosting and the domain
- **Rick, with his own Claude:** he also releases to `main`. Nick, Dec 26: a commit or push that is not from the cloud sessions or from Nick's MacBook Air is Rick's. His commits are signed `rick5790`, also on branches that start with `mac/`

## Rules

1. Pull `main` before starting anything.
2. The Mac session works on a branch named `mac/<topic>`, and the friends session on `cloud/friends`. Neither pushes to `main`.
3. Do not commit `index.html`, `version.json` or `files.json` on a branch. They are built from `src/` at release time.
4. The cloud session puts finished work on the Claude test copy and, once its checks are green, on `main`, which is the public game. It waits only when Nick says to hold.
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
- [x] Money and pacing: cheaper boats, bigger boats sell fish for more, tuna over 80 lb need the cabin boat or bigger. Simulated: cabin boat in about 2 to 3.5 hours of play, yacht about 11 more

- [x] Party boat captains and spots with character, on `main` since Dec 24. `54c-luck.js`: what a spot is known for (`FAME` in `26-spots.js`), its luck for the day, schools that thin out, and the chart that fills in. `79p-captain.js`: five captains, their routes, changes of plan and the one request. Their voices are `voice/en-cap.json` and `voice/zh-cap.json`
- [x] Reel sound (`51d-reel.js`), on `main` since Dec 24: winding, drag, free spool and motor, built from measurements of three real reel recordings on Freesound (118973 and 347840, CC0; 328060 by GuntherDorksen, CC BY 3.0). None of their audio is in the game. `reelNow()` says what the reel is doing; the old ticks in `51-sound.js` and `78-play.js` are gone
- [x] Second iteration, from Nick's handoff of Dec 24, on `main`:
  - The strike (`biteOn`, `inPeak`, `rodLoad`, `biteWin`, `earlyTap` in `60b-better.js`): any tap while the button says "Set it" hooks, the full bend is Perfect, a tap never winds line, Space and Enter work, and a slow phone gets longer
  - Every lost fish ends with a card: the reason, the line pull trace with Slack, Safe, Danger and Breaks, and one tip (`lostGraph`). The old first-time lessons for losses are gone
  - Live reel speed, each lure's band and an in-the-zone sign (`spdUi`, `retStep`), and retrieves the game can do for you (`AUTO`). The store lists the sink rate at the top of the water
  - The dock with no fish is a drawn scene (`dockBare` in `79e-trip.js`)
  - "+$1,000 head start" is meant to be repeatable. Leave it
- [x] Captains, on `main` since Dec 24: overnight trips that run on to a second island (`capFar`, `capCross`, `far` in `CPS`), and friends on one captain's boat (`capOut`, `capIn`, `capHear`; `cr` and `rq` in `server/src/boat.js`). On a shared party boat the host picks who runs it: themselves, or a captain

**Friends session**

- [x] Pull `main` first: the reel button, boat spots and views changed late on Dec 23
- [x] The boat server (`server/`) and joining by code (`src/game/76a-net.js`), reviewed by the cloud session, tested with three copies of the game on one boat, and on `main`. It stays hidden in the public game until `LIVE=1` in `76a-net.js`
- [x] bigbight.app: the game and the boat server from one Cloudflare project, and moving saves with photos from the GitHub address (`82b-move.js`). Off until `LIVE=1` in `76a-net.js`. Do not set a custom domain in GitHub Pages: old saves could then never be reached
- [x] bigbight.app is live from Cloudflare, with the game and the boat server. Every push to `main` updates it
- [x] The boat code shows as soon as you pick "Friends can join" (`netWant` in `76a-net.js`), and every way of leaving the dock opens the boat (`netCast`, called from `openFish`)
- [x] Accounts: a username and a UID, no email (`82c-account.js`, `server/src/players.js`). They hook in through `cloud` in `50-state.js`. Only on bigbight.app
- [x] Jet ski, at Nick's request in the Mac session's files (`79s-jetski`, `79u-walk`): it rides with the same stick you walk with, and the buttons along the top sit above the walking layer, which used to cover "Leave the yacht". `node test/play.mjs chromium jetski` checks both
- [x] First run (`82d-license.js`), on `main` since Dec 24: a new player fills in a fishing license at the tackle shop: username, sex, build. Signing makes the account, and the UID is printed on the card. They start in a tee, shorts and boots, and dress on the angler page. `#license` shows the scene to anyone without touching their save
- [x] One page for friends (`82e-friends.js`, panel `friends`): type a code on the bow of a boat, paste an invite, open a boat, see who is aboard. It is on the start screen and on the chart. It writes over `codeHtml`, `codeRow` and `invite` from `76a-net.js`, and wraps `netSay`, `hear`, `panel` and `titleUi`. Invite links open it. The old `together()` and `netPanel()` are no longer shown. Remembered boats and the permanent code from `81m-friends` are drawn here now (`#frw` and the note under your own code), so change them in `82e-friends`
- [x] The trip on one page (`82f-plan.js`): `renderPanel` still writes the trip as plain sections, and each `<h3>` carries `data-p` (where, boat, who, when, len, wx, cash, fish, rig). `planUi` turns them into lines and keeps only the open one. A new section needs a `data-p`, or it stays on top. Set `FPL.open` to open a line
- [x] A clean chart (`82g-map.js`): no island is picked when the chart opens. The folded card from `81l-pack` now means nothing is picked, and `S.place` is only your last place. The Islands and Lakes tabs change the view, not `S.place`
- [x] The chart on wide screens (`wideMap` in `80-ui.js`, styles in `82g-map.js`): the buttons stand in one column on the left (`--mw`), an island's card takes the place of that column, and the chart has the full height. `mapL` reads the column's width from the page, so a new button there needs no other change
- [x] Golden hour on the start screen (`79b-golden.js`, page styles in `10-page.html`): the light follows the real sun over Avalon (`goldSun`, clock time to scene hour), the name is a plane in the 3D sky behind the angler (`goldDraw`), and a multiply plane colors the sky (`GOLD`). The angler stands in the bow of your own boat (`titleStand`), the cabin boat's at the stern. The `h1` stays for screen readers and shows only without 3D. `TT.at` sets the clock for a test
- [x] The chart in evening colors: water, land and halo colors are in `buildChart` (`80-ui.js`), pins, card and buttons in `10-page.html` and `82g-map.js`. `--sil` on a parent sets the color of fish you have not caught
- [x] Number fish steers with a stick that starts under the finger (`steer` in `79o-num.js`), the mouse leads, arrow keys work. Big fish only chase when they are on screen
- [x] First load in the order you see it (`early()` and `late()` in `79b-golden.js`): the start screen and its boat come first, hands, reels and lures after it, sharp pictures last. Measured at 1.2 MB a second: boat and angler after 11.7 s instead of 20.8, 5.0 MB instead of 9.9
- [x] Every page in the evening colors (`:root` in `10-page.html` and the page styles). New pages: use `--deep`, `--ink`, `--foam`, `--buff`, `--soft`, not fixed colors
- [x] "How fast it runs" in Settings (`82i-speed.js`): live frames a second, a bar a minute, an average for each scene, the longest stop, and a button that copies it all
- [x] Tides (`54d-tide.js`, `82j-tide.js`): worked out from eight tide constituents, within 6 minutes and 0.06 ft of the official Avalon table. `tideK()` moves the bite between .79 and 1.31 and averages out to 1, so prices still hold
- [x] Today, for real (`82k-real.js`): one more choice under weather, read from Bite Report's `latest.json`. No line, an old report or no island in it means the ordinary forecast. The Claude copy cannot reach it and shows December 25
- [x] Daily challenge (`82l-daily.js`, `server/src/daily.js`): one island, one fish and one lent rig a day, three heaviest count. The trip puts back your own settings from `S.dcs`, also after a reload. Players you do not know see a boat name, never what you typed
- [x] Diving (`82m-divesea.js` the reef, `82n-dive.js` the trip): one breath, a speargun with 15 feet of range, ten fish on the stringer. The reef is its own scene and is thrown away afterwards. `DVF` holds how deep, how shy and what each fish pays; how close it lets you come is its `c` times .62 when you hold still and 1.5 at full speed
- [ ] Try friends mode and accounts on real phones, then set `LIVE=1` in `76a-net.js` so the GitHub address sends people to bigbight.app
- [x] Party boat for 15, first version. **Places:** `BOATS.party.st` has fifteen, clockwise from the bow; `j` marks seven where a regular from `RAIL` stands until friends need the room (`regulars()`, `crowdFit()` in `76-mates`). Alone you still walk the old eight. **People:** `mateLod` skips whoever is behind you and leaves the smallest parts off beyond 5 m; fourteen friends cost 50 draw calls looking out over the rail instead of 350. **Strangers:** "Open party boat" on the friends page (`76c-open.js`), matched by `server/src/harbor.js`, fullest boat first, one harbor per island. A captain runs the trip, names are made from a number on the server, nobody can write, and gunshots of strangers are not played
- [x] Shops open fast (`81-shops.js`). A room is a job in small pieces (`shopMake` yields after each shelf, `shopStep`, `shopWork`), and the shops page starts on all three before you pick one. Until the room is ready the shop's own picture stands in the door (`#shw`). Surfaces are prepared off to the side with `compileAsync` and stay ready after you leave, so **do not call `dispose()` on a shop material**. Opening a shop also asks for the lures at once (`lureGet` in `72b-pov`). The three storefronts are path-traced pictures, `pov/shop_*.webp`, with our own names and signs; how to draw them again: `src/paint/shop/README.md`
- [x] The catch card (`77-photo`, `77b-hero`, small edits by the cloud session): the gun button is put away while it shows, the skiff behind a fish too big to lift sits in the water and rides the waves (`hullY`, `sink`), and the whole angler fits in
- [x] The gun button (`gunWant` in `81c-guns`) is there only while a seal or sea lion is by the boat, on your fish or on a friend's, and for five seconds after a dive. G on the keyboard follows it. Checked in the `losses` part
- [x] The people at the rail move like anglers (`76b-anglers`, after `78c-depth` in `make.sh`; `anOn(figure, seed)` opts one in, `u.do = {st, k, w, win, left, me}` tells them what is going on, `anGoal` says where rod, hips and hands should be in each act, springs do the rest). They jig, wind, look about, lean on the rail, set the hook, pump and wind, follow a run, swing a small fish over the rail, drop it in the sack, bait up and drop or cast again. The butt rests on the belt or under the arm (`anSeat`), never inside the body, and the rod clears the rail. Friends (`drawMates` calls `anMate` and `anMove`: on foot from place to place), the company of `86f-pal` and the angler beside the gaff use the same code; the title page and the ride film keep the old `poseMate`. The deckhand walks (`handStep`, `dhWay`) and stands by whoever has a fish on
- [x] Net and gaff built again (`79k-land`, with planted feet and hands that close round a pole in `75p-steps`): the fish is pinned to the hook or lies in the bag by construction, the pole is pulled hand over hand and comes back over the shoulder on a high rail, the body follows the hands. `LAN.err` is how far each hand is off the pole, `LAN.gap` how far the fish is from the hook. Small edits: `75c-glow` (no dark ring round a fish at the surface), `81w-flinch` (a flinch starts from what they were doing; no bright spot on caps and beanies), `78-play` (`c.win` is decided at the hookup), `76-mates`
- [x] Two checks for it in `test/play.mjs`: `landing` (every boat, net, gaff, tail rope and alongside) and `people` (two minutes at the rail)
- [x] The map stops at its edges (`85-atlas` `amKeep`, `85b-mapui`, small edits by the cloud session): a finger, a flick, a pinch or the wheel cannot take the chart or an island's map past its edge, and on a tall screen the south edge runs on instead of ending in a line. Checked in the `maps` part of the play test
- [ ] Party boat for 15: try it with real phones and look at the speed report with a full rail. Then decide on simpler bodies for people far away, and on a way to leave somebody out who spoils it

**Done when**

- The game holds a steady 30 frames a second on Nick's phone for 15 minutes
- All nine mini games pass on every push
- A friend can join a boat from the public link without signing in

## Party yacht

A yacht trip with no fishing. You walk the decks and join whatever is going on. In code it is `partyyacht`, because `party` is already the 80-foot fishing boat. Work happens on `mac/party-yacht`.

- [x] **Yacht model:** drawn in code (`73c-partyyacht`), after a reference the user chose, in the style of our other boats
- [x] **Clothes:** staff wear a red hooded holiday uniform (`75f-santa`); guests wear swimsuits with a wrap, sundresses, or trunks and an island shirt (`75g-yachtwear`), on the game's own anglers. A Renderpeople scan was offered and left out: its terms forbid files the public can download Two cooks wear whites, an apron and a tall hat; five guests outside wear the holiday outfit
- [x] **Music:** slow midnight jazz written for the yacht and played by the browser (`79r-lounge`), only while on board. The user pointed at a YouTube mix for the mood; none of its audio is used
- [x] **Look around:** 30 places on the yacht you can jump between (`79p-yacht`). 
- [x] **Off Catalina:** the yacht lies at anchor off to one side while you fish there. You can turn right round on your boat, and Nick only speaks once you have turned and the yacht is in view; there is no button. `79t-invite`. Boarding costs $500 each time (`PYFEE`)
- [x] **Guard:** checks you at the stern and tells you no audio or video recording on board (`79u-walk`)
- [x] **Walk around:** stick, drag, or W A S D, all decks and stairs. Walls come from the model itself, so a new table or wall needs no extra work (`79u-walk`)
- [x] **Two jet skis** behind the stern: `73e-jetski` (models), `79s-jetski` (riding, wake, spray, Nick alongside)
- [x] **Other boats:** your own boat stays where you left it and 3 or 4 empty ones lie at anchor, same places seen from both sides (`79v-traffic`). They are scenery, not real players
- [x] **Dance floor:** the five guests in two-piece swimwear dance in the middle, on one shared beat, feet lifted and set down. The stern bench, wheel and shade stay, empty
- [x] **Rooms:** the galley rebuilt (`73f-yachtrooms`): range, hood, tiles, ovens, fridge, island, coffee side, a real window in the hull. Walnut, carpet, lamps, pictures, plants and shelves in the casino, card room and bridge
- [x] **Guard:** walks to his post step by step; each foot stays put until it is lifted
- [x] **Two decks, evenly filled:** nine things to do on each. Pool and pinball moved to the upper deck aft, the dining table took their place below. The side walkway now lets you reach the foredeck on foot
- [x] **Dinner:** a table by the galley (`79x-dining`): 18 dishes with 3D plates. Fish kept on this trip before boarding costs 10% of the price, one dish per 2 lb, up to 6 per fish. The fish still counts at the scale
- [x] **Strength:** 0 to 100 per trip (`80b-stamina`), shown with the weather. Fights, casts and hours lower it. Under 45, reeling slows by up to 35% and casts shorten by up to 20%. Standing idle brings it back to 40. Dishes restore 15 to 50; past 70 full, more food makes you sleepy and costs strength
- [x] **Your own arms and things to do:** `79y-aboard` holds what the tables and bars share: sitting down, your arms and hands, moving things, the buttons that come up when you stand near something. Leaving in the middle pays out whatever you had already won
- [x] **Slots:** two kinds, two machines each. Lucky Catch (`79y1-slots`, three fish reels: about 46% of pulls win, about 99% comes back) and Lucky Hot Pot (`79y1b-hotpot`, the steamed-bun machine from Rick's casino page with its own pictures: about 55% of pulls pay something, about 99.6% comes back). `hpTry(n)` simulates the second one
- [x] **Hold'em:** Casino Hold'em against the dealer and Texas hold'em against two guests (`79y2-holdem`)
- [x] **Bars:** two bars with ordinary drinks and four Chinese baijiu (`79y3-drinks`). Drink makes the view sway, then turn; too much and you pass out for an hour, and 45% of the time somebody takes some of your cash
- [x] **Upstairs:** both flights of steps work on foot and with a button, binoculars at the rail, and a bait seller aft on the upper deck. The island now lies off the starboard quarter (`PYISLE`), in sight from the bar, the casino and upstairs
- [x] **Guests:** four in bikinis on a square sofa on the foredeck, five new dancers each in an outfit of her own, one in the hot tub, one by the rail. `ywFace` gives every woman aboard her own version of the seven heads, with her own hair and skin tones. Outfits, hair and accessories follow photos the user sent; the faces are original and are not copies of real people
- [x] **Bar bottles:** Moutai and Grey Goose, drawn in code (`79y3-drinks`)
- [x] **Ceilings:** boarded walnut with recessed lamps, speakers and lit trays on every deck, and a star ceiling over the dance floor and the casino tables, with a Milky Way and shooting stars (`73g-yachtceil`)
- [x] **Night aboard:** the light button goes round day, sunset and night (`79u-walk`). Fishing trips already run through day and night by themselves
- [x] **Below deck:** stairs down to a hall, two guest cabins and the owner's suite, and under the waterline a lounge with glass sides, fish, kelp and night lamps (`73h-yachtlower`, `79z-below`). Beds bring strength back to 100 and move the clock to 7:30 or 21:30 without using up the trip. The mirror in the suite shows your own angler
- [x] **Avalon:** the front of Catalina redrawn from photographs (`71b-avalon`): the bay, the Casino, the pier, the ferry mole, the town, moored boats, lights at night
- [x] **Avalon harbor:** dense moorings, the yacht club on piles with its tower, and the jet ski may ride into the bay (`71b-avalon`, `79z3-boats`); plain boats turn into detailed ones when you are close
- [x] **Boats under way:** a ferry, sailboats, cruisers and skiffs with wakes, who give way and wave (`79z3-boats`)
- [x] **Home harbor is Marina del Rey:** the ride out opens from the air over the marina, with the hotel on the mole, both basins and the two towers (`79l-film`, `mdrTown`)
- [x] **Hands that work:** the barman lifts bottle and glass and pours, dealers draw, throw and turn the cards, guests push their own chips (`79x2-hands`). Glasses and the bottle stay on the bar (`79y3-drinks`)
- [x] **Row at the bottom of the yacht:** only names what you have walked up to (`79x3-near`)
- [x] **Santa Monica Pier:** a place to walk and watch other people fish (`79z4-pier`, under More trips): forearms on the rail, spinning rods, cast, bite, fight, fish in the bucket. Rails, benches, lamps, buckets and people are solid
- [x] **Jet ski controls:** the walking stick from the cloud session stays, and a throttle and a brake button join it on the other side (`79s-jetski`): the engine builds up and coasts, reverse is a gear, gear and speed on screen, a floating sign and big buttons at the stern, and you slide off a hull instead of sticking to it
- [x] **The big outdoor store:** the chain shop is now a log hall with a gun wall, shelves of ammunition and a fish tank (`81c-guns`, hooks in `81-shops`)
- [x] **Guns:** a .22 bolt action, a .22 lever gun, a 9 mm pistol, a 12 gauge double and a scoped .308, each with its own cartridges by the box. Aim and fire from the boat to send off seals and sea lions, alone or for a friend (`81c-guns`, after `81b-purse`; it wraps `step`, `tick`, `draw3`, `paint`, `drawMates`, `openMapNow`, `shopTick`, `initLife`). No blood, nothing dies. Shots travel in the shout field `sh` as numbers from 1e9 up, `md` 5 = a sea lion is on my fish, 6 = holding a gun, so the server did not change. A save code (version 13, after the spot notes of version 12) keeps guns and ammunition
- [x] **Dolphins:** a new model (`54b-events`), and pods by your boat, along the yacht and beside the jet ski in daylight (`79z2-dolphins`)
- [x] **Back to fishing:** the top left button says so when you came from a trip, and the bathing platform has a button too
- [x] **View and stick:** look speed, slide direction, stick size and side, under Settings and on the yacht (`80c-view`)
- [x] **Cash and bait:** choose how much cash to take on a trip; the rest is in `S.bank` until you are back. Bait has a limit per trip and can not be bought at sea, except on the yacht (`81b-purse`)
- [x] **Fishing off the yacht:** from the bathing platform, on the same trip (`81d-yachtfish`). To the fishing code the yacht is one more boat, `pyacht`. The $500 fare is paid once per trip (`S.trip.yt`)
- [x] **Hold'em, look direction, jump-back:** real betting rounds and the flop dealt in turn (`79y2-holdem`), look the way your finger goes or the other way (`80c-view`), the top left button gets you up from a table first (`81e-stay`)
- [x] **Menu, wristband, crossing:** Makkie Mua's 53 desserts as pages (names from makkiemua.com, the prices are ours), a wristband once paid (`81f-band`), a ride across and a loading picture (`81g-ride`)
- [x] **Furniture you can use, stars, bridge:** `81h-lounge`, `81i-stars`, and the new helm
- [x] **Fishing screen:** signs and numbers (`81j-hud`), rod away to walk, look far, drink and take a selfie (`81k-free`), the backpack (`81l-pack`)
- [x] **Backpack grid:** `81k1-bag`. Small 4×4, medium 5×6, large 6×7, plus one gun slot. Big things take 1×2 or 2×2; drag, turn, tidy. What does not fit stays home in `S.hm` during a trip and comes back at the dock. The page also shows the license, cash, rod and wristband. The bag and the fish box are for party boats, the barge and the kayak. Your own boat has a locker and a hold, 10×10 on the skiff and longer on bigger hulls (`LKH`), and a rack for every gun
- [x] **License card:** `licFace` in `82d-license`, laid out like an American driver license. `LICST` has one line per state, California first
- [x] **Torch:** `81k3-torch`. After dark, from the barrel with a gun up and from the cap otherwise. The sea and the kelp take its light in their own shaders (`uFlP`, `uFlD`, `uFlI`)
- [x] **Fish box and starter kit:** `81k2-fishbox`. The box has cells too and is bought in the gear store (its size is still `S.bt.cool`; `S.fbs` = 1 for the small one). Party boats ice the fish for you, bigger hulls bring their own hold. The kit is $199, once
- [x] **Friends:** boats you were on are remembered and joined with one tap, everybody's boat keeps its code (`81m-friends`). A shared boat goes to the yacht on one ticket and its people see each other there (`81n-crewyacht`: `md` 7, position packed in the fields the server already lets through). Fishing off the stern is off while a boat is shared
- [x] **Mahjong:** Sichuan rules (`81o-mjrules`, tested in `test/mahjong.test.mjs`), one to four friends, house guests in the empty chairs (`81p-mahjong`). Every phone plays the same game from one seed; `sh` carries the game's number and the last six answers, `r` the seat, stake and who left. Nothing random may enter the rules
- [x] **Roulette, craps, pool, pinball:** `81q-roulette`, `81r-dice`, `81s-pool`, `81t-pinball`. One zero, ordinary odds. Bests are `S.pool` and `S.pinb`
- [ ] **Voices:** guard and one guest recorded in Chinese (`79w-yachtvoice`, `voice/yacht-zh.json`). The rest are being made; lines are in `游艇台词.html`
- [ ] **Boat and guests:** walking the decks, dusk and night light, music, men and women in party clothes who talk, dance and drink. All adults
- [ ] **First activities:** playable pool, a barbecue you cook on, something to see through the telescope
- [x] **Guandan:** two decks, a partner across the table, tribute and levels from 2 to the ace (`81o1-gdrules`, tested in `test/guandan.test.mjs`; `81p1-guandan`). Against the house guests only; it has no shared seed, so friends cannot sit in yet
- [x] **The floor:** five people share four places to dance and the sofa (`81h1-turns`). One of them is a bought model with her own skeleton (`81h3-belly`, `people/belly`). A selfie aboard is `81k4-yachtselfie`; the fridge you reach into is `81h2-fridge`; pictures over the bed are `photo/` and `YPH`
- [x] **Card room:** Dou Dizhu against two guests (`81o2-ddrules` rules and the players' thinking, `81p2-doudizhu` the table): bids of one to three, bombs, the rocket and the clean sweep double the stake, the landlord wins or loses twice. Your hand and the names along the top are the Guandan table's
- [ ] **Casino room:** roulette, craps and pinball, brought over from Rick's casino page
- [ ] **Galley and board games:** cooking shares its food and heat with the barbecue
- [ ] **Later:** bring a cat or a dog

Every table uses the cash you earn in the game, never real money. One player first; friends on the same boat wait for the cloud session's online work.

## The Olympic, and fishing from the pier

A second ship, off Santa Monica, for people who do not want to buy a boat first. The yacht off Catalina is now the Avalon.

- [x] **Santa Monica Pier:** $5 with ten sardines, no boat and no license (`83-shore`). It is a boat called `smpier` at a place called `monica`; both are hidden from every list, so keep them non-enumerable
- [x] **The ship:** three masts that turn, near-black hull, cream decks, lights at night (`84-star`). The look follows the sailing yacht Orient Express is building; no name or logo of theirs is used
- [x] **The boat over:** a float beside the pier, a covered tender, $30 once per trip (`84c-startender`)
- [x] **On deck:** pool and water slide, sails and wheel, light show and concert, spa, sunset dinner, claw machines and a hoop (`84a-stardeck`, `84b-starplay`)
- [x] **The bars:** stone counter, lit shelves and labelled bottles (`73i-barfit`), 21 drinks in nine kinds of glass that fill and empty, fingers that close about what they hold (`79y3-drinks`), shaker, toasts, bar food, a round for everybody, tips (`79y4-barlife`)
- [x] **Talk at the bar:** Ray, Mia and the bartender start a conversation, you pick the answer and they remember it (`S.bt`), and the napkin names the best bite within reach (`79y5-bartalk`, voices in `voice/bar-*.json`). News topics stay general, with a kind answer to either side
- [ ] **Later:** cabins and an indoor bar below, friends aboard together

## Before you cast off

- [x] Your own boat at the dock, two people loading her, friends who typed the code standing beside her, then the bait barge (`85-depart`: two more shots at the head of `79l-film`). Every step can be skipped, and the settings have a switch (`S.prep`)

## Fishing kayak

- [x] A 10-foot sit-on-top, free from the start, for the sea and the lakes: `26c-kayak` (numbers), `73d-kayak` (model), `79q-kayak` (hooks)
- [ ] Sit in the chair and paddle: the angler stands for now when seen from outside

## Live friends, three more boats, and company

- [x] What friends do is seen as it happens: walking, waving, drinks, the fish in their hands (`86-live`), the dock while you wait, with words over your head (`86b-wait`), and a photo together that the captain calls and everybody poses for (`86c-group`)
- [x] Three more boats: `26d-alu` (numbers), `73j-alu` (models). Boats with a cabin can be walked into: fridge, kettle, seats, lights, horn (`86e-cabin`). The skiff and the kayak are open
- [x] Women with their own bodies, clothes and hair (`75h-ladies`), on both yachts, and somebody to meet on the Santa Monica Pier who comes fishing next time (`86f-pal`, voices in `voice/pal-*.json`)
- [x] Nine women made from their three-view pictures (`src/pics.py` with `src/pics_layers.py` makes `people/pic2/*`, `75i-pics` loads them): 15 of the 30 aboard the Avalon, 9 of the 17 on the Olympic, and all nine you can meet on the pier. If a file does not load, the drawn look stands in
- [x] They all stand on the bought dancer's body and bones (`src/ladybody.py` makes `people/pic2/body.bin`), each in her own skin. Clothes, jackets, fur, necklaces, sunglasses and the cap are pieces of their own (`75l-layers`), the hair is ribbons of strands (`75m-hair`). The photograph is only the middle of the face; round it the skin is one colour, the jaw has a line and the throat is a column of its own (`lyThroat`). Cloth edges are soft where the glow gives four samples a pixel (`LYQ`). To rebuild: `BODY=1 zsh pjall.sh` in the working folder, then copy `site/people/pic2` here
- [x] Their fishing gear: rod, tackle box, bucket, stool, ice box, net, bag (`86f-pal`)
- [x] Nobody stands like a statue: weight from leg to leg, steps, looking about, also ashore, on the dock and with a rod in the hands (`81h4-alive`, `lvPose` in `86-live`)
- [x] You pay for her seat ($100, `palPay` in `86f-pal`), she fishes with you, and she follows you around both yachts (`86g-palgo`). One payment is good until you head in from that trip
- [x] Shoes and a padded suit for everybody: ankle boots, tall boots, sneakers, jackets, winter pants (`75k-wardrobe`), sandals cut to the foot (`75j-sandals`). `look.boot` has room for one more
- [x] Their heads are real heads (`lyFace` in `75l-layers`): the scanned head the drawn people wear, with its nose, lids, lips and ears, brought to each woman's own proportions (`PFACE`: face width, eye to chin, foot of the nose, line of the mouth, all measured on her picture; `PSCN` the same on each scan), with her picture on the front of it, the scan's normal map, and its moving shapes, so they blink. The sheet made from the picture now only keeps the scalp under the hair. Until the scan's pictures have loaded the old face stands in
- [x] Hair sways where it hangs free, and its strands have soft edges where the glow gives four samples a pixel (`75m-hair`)
- [x] Their lips move while they are heard (`faceTalk`, see below); one shape for every sound, no words yet
- [x] Songs for the dance floor (`84e-disco`): four disco tunes written for the game beside the jazz, picked at the DJ, on the floor or by the Olympic's stage (`S.song`). Dancers, DJ and floor lights follow the beat that plays (`dsBeat`)
- [x] No guns on the yachts (`gchGun`, `gchStop` in `79u-walk`): without one the guard lets you straight in, with one he finds it, keeps it in his locker (`PY.gh`) and hands it back when you leave. The tender to the Olympic does the same on the pier
- [x] The run to another spot is two short pictures, not a dark screen (`86h-move`), with Skip
- [x] Rod, line and boat (`86j-rail`): the line goes into the water outside the hull (`lineIn`, the outline is `HLW` from `hullFoam`), the bend stops before the tip comes round, a hard fish drags the rod down to the rail, and the rail knocks and rubs (`rodTouch`, on top of `77d-clear`)
- [x] “My boat” is in the row under the map (`#oboat`), and a boat you were on is a row as wide as its column (`.rows.one`)
- [x] The skipper's stereo on boats with a crew (`86i-radio`): a song through a small speaker now and then, with a switch in the settings (`S.rdo`). Four songs from OpenTracks that Rick downloaded (`RDS`; credit in `CREDITS.md`), and one of the game's own when they cannot be loaded. OpenTracks does not allow the songs as sound files anybody can copy and this repository is public, so `src/radio.py` cuts them, makes them one channel and packs them into `voice/radio/sN.bin`, which only the game reads. Do not add the mp3s themselves
- [x] Levels for the nine picture women (`LOD`, `lodOn`, `lyLod` in `75l-layers`): near, from 3.5 m and from 8 m. Body, head, clothes and jacket have two thinner triangle lists each in the files (`src/lod.mjs` runs the game's own `lodThin` from `75n-thin` when `ladybody.py` and `pics.py` build them); the fitted face, sandals and the cap get theirs when they are made; pearls are plain from 3.5 m; nails and the cap's stitches are only drawn near. What was drawn last also goes into the shadow. Nine of them from 2 to 17 m: 1.67 million triangles before, 0.46 after. `LOD.fix=0..2` holds one level for a look
- [x] Levels for the game's own men and women (`75o-far`): they were light already (about 22,000 triangles; only your own figure is the fine one, about 98,000). From 5 m and from 12 m each part is drawn with 42% and 20% of its triangles: the lists are made by `lodThin` one part at a time when the browser is idle, the first time somebody wearing the part stands that far off, and `farPass` (before every picture) swaps a figure's shapes. A thinner shape knows its whole one (`userData.of`), so compare shapes with `lodOf(q.geometry)`, never `q.geometry` itself. `lodThin` keeps hems, folds and outer edges where they are
- [x] The wake boat (`87-wakeboat`, `wakeBoat()`): seven metres, drawn in code with the yacht's kit, about 16,000 triangles: open bow, walk-through windshield, tower with sun top, speakers and board racks, sun pads, swim platform. Red over black, the game's own name on the side, no maker's name
- [x] Water sports off Santa Monica (`87b-watersport`, minis `wake` and `sail`): booked at the desk on the pier (`#wspo`, $40 and $50, back to the pier afterwards) or from Special trips. The boat runs an oval off the beach by itself (`wspPath`); you stay in the middle and the pier's own scene slides past (`WSP.ox`, `oz`), as on the jet skis
  - Wakesurfing: a wave stands to port behind the boat (`wspH`, drawn with the sea's own shader plus a slope, `wspSeaM`, and white water on top). Hold the rope, drop it, and steer across the face: high on the face the wave pushes you toward the boat, low it leaves you behind (`wsfTick`). Points for time in the pocket, a cutback (+30) and a 360 (+80); three falls end it. A life vest is cut from the figure's own chest (`wspVest`)
  - Parasailing: two seats under a round canopy in red, yellow and blue (`wpsCanopy`), the line pays out to 150 m, drag to look round, Higher, Lower and a toe dip
- [x] Santa Monica from the air (`87c-monica`, added to the pier's own scene by wrapping `prBuild`; Rick sent two photographs on Dec 26): a yellow roller coaster with a train round the west side of the fair, a drop tower, a carousel and stalls; people, umbrellas, towels and lifeguard towers on the sand, swimmers, three bands of surf (`smTick`), two car parks; a town of streets, low houses and trees behind the bluff. About 200,000 triangles more in that scene, fewer on phones (`lite`), none of it casts a shadow
- [x] The map of the place, roughly (Rick's two map pictures, Dec 26; in `smMore`): the freeway from inland that goes under the sea front in a tunnel (`fw`), the coast road along the foot of the bluff with its tunnel mouth beside the pier, the bridge from the avenue down to the pier with an arch, a park of winding paths and mounds (`PK`), the school's running track and ball field (`SC`), a walking street, and wider roads up from the shore. Houses and trees keep off them (`clear`). As the pier was drawn, the wheel's side is +x, so the town is the mirror image of the real one
- [x] The row of buildings on the sea front is the detailed one (Rick, Dec 26: “the outermost row finer, the rest as it is”): balconies with glass rails, fins, shops under awnings, parapets, plant, set-back top floors, tiled roofs, names on some roofs, and the avenue with cars. It reads the row from `PR.ap`. The town behind stays plain boxes
- [x] Skin lets light in (`SKSSS` in `75-people`, used by every skin material and by `SKRIM` of the picture women): the light wraps round the edge of a shadow in red, thin and sharply curved parts glow when the sun is behind them, and the warm edge stays
- [x] Lips move while a figure is heard (`faceTalk`, `farVoice` in `75o-far`; the shape is the third of the head's four, in `liveFace`): the record of the line that plays now carries who speaks (`VOX.cur.who`), and the nearest figure in front of you is taken for the speaker. Your own voice and the skipper on the speaker move nobody
- [x] The picture women's hair is left behind when the head moves and swings back (`hrOn` in `75m-hair`, a spring on the head bone, the uniform `uHv`), on top of the sway in still air
- [x] The picture women's files are glTF binary now (`people/pic2/*.glb`, written by `src/glb.py` from `ladybody.py` and `pics.py`, read by `glbRead` in `75i-pics`): one mesh whose primitives share the corners (body: skin, nails, inside of shorts; a woman: head sheet, clothes, jacket, hair mask), the two thinner levels as meshes of their own named by `MSFT_lod`, the game's bones as a skin, pictures by name beside the file, and what else the game needs in the scene's `extras` (`su`, `tone`, `hair`, `neck`, `pendant`, `cover`). Pictures start at the top in a glTF file, so v is turned over on the way in. The old `.bin` files are gone. Checked by reading every file back (sizes, indices, weights); not yet opened in Blender
- [x] Cars are cars (`smCar` in `87c-monica`): a saloon and a wagon with glass and wheels, in the car parks, on the avenue, the coast road and the freeway (Rick, Dec 26: the boxes looked fake)
- [x] Wind and current (`86k-drift`; Rick asked whether the boats drift, Dec 26): a boat you run yourself is carried off her spot, about a fifteenth of the wind plus the tide along the shore. The boat stays the middle of the world and land, kelp and water slide (`DRF.x`, `z`, as in `86h-move`). The button over the deck button (`#banc`) drops or weighs the anchor (not deeper than 250 ft; the choice is kept in `S.anc`), and from 100 m off it motors back. Past 70 m the bites fall off to 40% at 260 m (`drfBite`, in `biteK`); drifting over the spot finds a few more than lying at anchor. Boats with a crew, the pier and the yacht stay put. Lines and lures stay with the boat: they are not left behind in the water yet
- [x] The hot pot slot machines stand in a tall cabinet (Rick's photograph of a casino floor, Dec 26: the shape of the cabinet, with the game's own name and pictures): the black body is in `73c-partyyacht`, the screen that bends forward, the lit sign and the bands of light that change colour in `slTall` (`79y1-slots`)
- [x] You sit in the kayak (`86l-kayaksit`): in the chair with the rod on the title page (`kyLegs` after `poseMate`), and paddling in the film of the ride out (`kyStroke`, a paddle of its own). The film hook was only checked as a still pose, not in a running film
- [x] The wake boat lies at a float of her own on the west side of the pier head, with steps down from the planks and a board (Rick, Dec 26: “do I jump onto it?”)
- [x] Floats off the pier (`87d-docks`, `wspDocks`): a long dock west of the wake boat's float with four fingers, jet skis in two slips, kayaks in the third and on a rack, a hire hut. From the desk a kayak ($15, `wkyTick`: paddle with the stick, `kyStroke`) or a jet ski ($35, `wjsTick`: the yacht's own `skiMove`) is yours to take out; `wspKeep` keeps them off the pier, the floats and the sand. Minis `yak` and `jet`, in the table `WSM`
- [x] Signboards are painted the way a seaside shop paints them (`signArt` in `73-boats`; Rick's photograph, Dec 26): an oval board with a rim, heavy slanted letters with an outline and a shadow, a line in a brush hand under it. The pier's gate, the floats, the tender, the arcade, the bait signs, the visitor dock and the names on the sea-front roofs use it. Names on hulls, bottle labels and the dice puck stay plain (`signTex`). Signboards are in English whatever the game's language (Rick, Dec 26); buttons and hints follow the language
- [x] The Olympic has a casino deck of its own (`84g-casino`; Rick's six photographs of a casino floor, Dec 26): a lit companionway by the stern of the top deck leads down to it (`ocDown`, `ocUp`; `MS.lv` says which deck you are on, `MS.dy` lowers the eye). 53 slot machines after his photograph of two tall ones (`cab`): one long glass on a bend (`ocP`), a lit sign box, bands of light up both sides, a deck with buttons, each with room beside it; the game's own names and pictures (`OCT`, `ocArt`), and the glass you play on lies on the same bend, a round island under a ring sign, purple and green coves, a polished floor that shows the lights again (mirrored copies under a floor you can half see through), a bar with two televisions, nine guests. Every free machine can be played: four kinds with three reels for $10, $20 or $100 at the odds of Lucky Catch, four kinds with five reels and one to ten lines (`84f-fivereel`, tested in `test/fivereel.test.mjs`; a wild of its own for each: crab, squid, pelican, pearl; 95.0% comes back; Rick's link to a five-reel web game showed the kind of play he meant, its code and pictures have no licence and none of them are used). The two lamps of the top deck come down with you, so no light is added; the deck above, the hull and the sea are not drawn meanwhile (about 400k triangles against 1.8M on the top deck)
- [x] **Bay Runner** (`84f2-bayrules`, `84h-bayscreen`, `84i-bayrunner`; Rick's two photographs of a board-game slot machine, Dec 26): a machine that stands alone at the foot of the casino stairs, a place in front and one behind, under a crown with the ring of stops, between two bows of light with etched glass. The kind of play is that of his photographs; name, stops, creatures, skipper and all the numbers are the game's own, nothing of the brand is used. A spin costs $20, $40, $100 or $200: ten lines on five reels, and three coins (more spins, more grounds, more huts) that can start a run round the bay. In a run the skipper lies over 2×2 to 5×5 of 25 pictures and takes what he covers, four bags make him bigger, your piece moves one to six stops round 28, a ground of your own pays three times and more with huts, home and the rip current turn the harbor wheel. A bar that fills gives eight free games at double. A run is worked out whole before it is shown (`brRun`), so getting up early pays the same. 95% comes back (`brRtp`, `test/bayrunner.test.mjs`). `BRC` has every number
- [x] **Dragon Tide** (`84j-dragonrules`, `84k-dragonscreen`, `84l-dragontide`; Rick's two photographs of a row of pearl machines, Dec 26): three machines on the starboard aisle in place of a row of older ones: a tall glass with an S in it, beads of light, a wide sign that leans out. The kind of play is that of the photographs, the name, the dragon, the pictures and the numbers are the game's own. $20, $40, $100 or $200 a spin on ten lines. Six pearls or more stay and the rest spins on, three spins, three again with every new pearl; each pearl pays what is written on it and 15 give the GRAND. Three gongs give five free games in which the dragon covers a reel and walks to the left. 95% comes back (`dtRtp` works it out exactly; `test/dragontide.test.mjs`). `DTC` and `DTV` have every number
- [x] **Lucky Hot Pot on the Olympic** (`84m-ochotpot`; Rick, Dec 26): two of the Avalon's bun machines, one on each side of the aisle past the island, in place of two ABALONE PEARL. Rules, pictures, prizes and stake are those of `79y1b-hotpot`; a spin is worked out whole (`htPlan`) and then shown. The board on the glass reads LUCKY HOT POT on both ships (`hpName`), over the lettering in `pov/hotpot-bg.webp`
- [x] **A little map** (`87f-shipmap`; Rick, Dec 26): floats top right while you walk about the Olympic, her casino, every deck of the Avalon, a fishing boat with the rod away, or her cabin. It follows you, bow up; a tap shows the whole deck with names (`SHP`). The floor is drawn from what your feet use (`MS.box`, `OC.box`, `YWK.R`, `freFloor`), so new furniture shows by itself; a new thing to do needs a line in `SHP`. On a fishing boat it finds its own free place (`shmPut`): on the side away from the icons, never on a button. The plan of places (`deckPlan`) has a title and a cross, and closes with a tap beside it or Escape
- [x] **One button that unfolds** (`87g-actfold`; Rick, Dec 26): on foot on those same boats the rows of buttons are one button with a list. A single thing within reach keeps its own button. The old buttons are still made as before and only hidden, the list presses them, so new ones need nothing
- [x] **The escalators down to the casino** (`84n-escalator`; Rick's photograph of a ship's escalator, Dec 26) in place of the little white house: a well cut into the top deck (`escCut` leaves a hole in the deck's shader, `ESC.cut` is 1 aboard), two moving stairs between glass sides with light along them, a planter, a drifting gold sign and the casino glowing behind the doors. `escRide(1|-1)` carries you down and up, with a button to skip it. The foot of them stands in the casino
- [x] **Looking round from a seat** (`84n-escalator`, `79u-walk`; Rick, Dec 26): at a machine on the Olympic and in any seat on the Avalon a finger on the picture turns your head; two quick taps look straight ahead again. The pool table and the pinball keep the finger for themselves
- [x] **Down to the floats on your own feet** (`87h-gangway`; Rick, Dec 26): a gap in the pier's rail at each of the two signs, the steps, the floats and the fingers between the slips. `prSolve` keeps you on the planks (`GW.R`), `PR.fy` is the height under your feet, and what lies alongside has its button there. After a ride you stand on the float you left from. When you fish from the pier a chain hangs across both gaps
- [x] **When the sound goes away** (`51-sound`, `50-state`; Rick, Dec 26): the game counts as playback, so an iPhone's silent switch does not mute it; a stopped sound is asked to go on every second (`sndCheck`), and one that is stuck is made anew at the next touch (`sndNew`; whatever keeps nodes of `snd.ctx` must be cleared there). Not yet heard on a real phone
- The one button that unfolds is for the Avalon, the Olympic and the pier. The fishing boats keep their column of icons (Rick, Dec 26)
- New casino games take the place of machines that stand there, and every game keeps at least one (Rick, Dec 26; the play check counts them). A machine with rules of its own hangs a set of functions on `m.hx` (`fresh`, `draw`, `btn`, `view`, `go`, `tick`), see `BRH` and `DTH`
- [x] The stair house on the Olympic's top deck stood on a dinner table; the table is three meters further aft now (`MST4`)
- [x] Heading out, and changing sport on the water (`87e-wspout`; Rick, Dec 26). Before the wake boat's two sports there are three shots, with a button to skip them (`WSQ`, `wspSeq`): you walk down the float and step aboard, she backs out of her berth, and she runs for the open bay with the pier astern. `b.at` steers the boat by hand while they last. The rope is tied to an eye low on the port side of the transom (`WKB.tow`), and she pulls you up out of the water (`WSF.gu`); the parachute fills behind the boat and lifts you off the platform (`WPS.la`). **Switch** at the top left asks what next: wave and parachute change over where the boat lies, after a moment on the stern, for the new fare only; kayak and jet ski start at the floats
- [ ] The tender hand's line about guns has no English voice yet: the made one came out badly and was left out. The guard's lines about the gun are in the made voice in both languages; in Chinese his other lines are recorded, so these three want recording too

## Later

- The iPhone app, which needs Xcode on the Mac, then Android

## Requests

Write them as: what is needed, in which file, and why.

- Nothing open for the yacht: it shows up under "More trips" by itself
- `80b-stamina` wraps `step`, `cast`, `fightStep` and `chips`, so it must load after `80-ui`. Strength lives in `S.trip` as `en` and `fu`
- `80-ui`: how far you can turn comes from `lookMax()` in `79t-invite` (a full circle with no line out). Please keep it
- Small edits the Mac session made in cloud files for the kayak, please keep them when merging: `26b-fleet` (hulls, myHull, wearOfBoat), `52-save` (a save code keeps the kayak), `54-ocean` (wind does not shorten its range), `80-ui` (trip panel offers it on lakes), `79-title` (names it under Start). For the yacht: `80-ui` (`kindOf` leaves taps on `#pytalk`, `#wk`, `#dnm`, `#dnb`, `#acm` and `#acb` alone, or the talk can not be tapped on)
- More small edits for cash, bait and the view: `52-save` (a save code counts `S.bank` as cash), `80-ui` (the trip panel shows `purseHtml()` and saves `data-set="carry"`, dragging uses `vwK`, `vwX` and `vwY`, one line under Catalina). `81b-purse` wraps `tripStart`, `closeTrip`, `openMapNow`, `rowItem`, `storeAct` and `shopBuy`, so it must load after `81-shops`
- And for the backpack: `52-save` (a save code counts what waits at home), `78b-sonar` (no sonar on the water unless it is packed), `79e-trip` (`boxFull` asks `fbFits`), `79f-boat` (the fish box row says cells, and the cooler left the boat page), `80-ui` (two lines about a full box)
- Small edits the cloud session made in other sessions' files, please keep them: `72b-pov` (`povGet` waits for `early()` before hands, reels and lures), `75e-hd` (sharp pictures wait for `late()`), `74b-fish` (the garibaldi has no picture to fetch), `54c-luck` (`biteK` counts the tide), and on the server `wrangler.jsonc` (class `Daily`, migration v4) and one line in `boat.js`
- For the cloud session to know: the friends session changed two of its files for the new address, `82-offline` (bigbight.app keeps an offline copy too) and the save page in `79-title` (a moving code)
