# How Big Bight is made

Read this first, then the rules and the status list in [PLAN.md](PLAN.md). It holds what a new session needs to know to change the game without breaking it: how it is built, where things are, what has been decided, and what has gone wrong before.

## What it is

- A first-person fishing game around the California islands and lakes, in English and Chinese, for the browser. Phones and iPads come first. "Big Bight: California Fishing", in Chinese 开竿：加州钓鱼记
- Live at https://bigbight.app (Cloudflare Workers, with the boat server) and https://htwu1998.github.io/big-bight/ (GitHub Pages, the same page without the server). Both follow `main` by themselves within a few minutes
- Aim: realistic look and feel, few bugs, later the app stores. Free and open tools only

## How it is built

- Plain JavaScript and three.js r159 (`three.min.js`), no framework, no bundler. `sh src/build.sh` puts `src/game/*` together into `index.html` in the order of the one long list in `src/make.sh`, and writes `version.json` and `files.json` (the list for the offline copy)
- `index.html`, `version.json` and `files.json` are built files. Never edit them, and never commit them on a branch: they are made again at release time
- The casinos and the Olympic's decks (`79y…`, `81o…`, `84…`) are packs of their own in `casino/`, fetched when somebody goes aboard (`79a1-lazy`)
- The Olympic's stern: `84p` the stairs, `84p2` the rails round both open decks, their teak and the glass aft (one strip picture per wall, brighter at night), `84r` White Waves' porch at `WWD`. The lift is `84u`: `LFF` lists the floors, the plate hangs at all four doors and can be pressed there or up close (`lfOpen`)
- Everything shares **one global scope**. A name at the top of a file must be unique in the whole game; `test/names.test.mjs` checks it. Give a new file a short prefix of its own (`dfRoom`, `lgPick`, `MRL`) and put it into `src/make.sh` behind whatever it builds on
- The usual way to change what an older file does is to wrap it in a later one: `{const d0=draw3; draw3=dt=>{d0(dt); …}}`. The order in `make.sh` is therefore the order of the wraps. `draw3`, `paint`, `step`, `openFish`, `stand`, `save` and `initWorld` are wrapped many times
- Comments say why, in plain words, and name who asked and when. Keep that up, it is the memory of the project
- 3D files: `people/`, `fish/`, `pov/`, each `.json` with a packed `.pk` beside it (`src/pack3d.py`). Voices in `voice/`, maps in `maps/`

## Where things are

| Files in `src/game` | What |
|---|---|
| `10-page.html` | the page and its styles. Colors come from `:root` (`--deep`, `--ink`, `--foam`, `--buff`, `--soft`) |
| `20` to `26` | data: fish (`SP`), places (`PLACES`), spots (`SPOTS`), boats (`BOATS`, `HULLS`), tackle, languages (`tr(en, zh)`), units |
| `50` to `54` | saved game (`S`), sound, voices, save codes, skills, ocean years, events, luck of a spot, tides |
| `60`, `60b` | the fight in pounds and feet, bites, hookset, why a fish was lost. No drawing in here |
| `70` to `75` | the 3D world, land, boats, hands and rods, fish, people, light and finish, `75d-light` (nothing finer than the screen can show) |
| `76` to `77` | friends on the same boat, the net, anglers at the rail, photos and the catch card |
| `78` | the day on the water: `G`, `draw3`, casting to landing, sonar, depth |
| `79` | title page, mini games, trip and its money, own boat, store, landing (`79k`), film of the ride out (`79l`), captains, the party yacht |
| `80` to `82` | buttons and panels, shops, backpack, fish box, rod racks, tutor, offline copy, accounts, plan page, chart, speed report, tides, daily challenge, diving |
| `83` to `99` | pier, the Olympic, atlas, cabins, kayak seat, deck fish, loading at the start (`99y`), sideways phone (`99x`) |

Names worth knowing: `S` saved game, `G` the running trip (`G.mode`: idle, wind, fly, sink, fight, land, card, off; `G.P` the place), `cam` and `photoCam`, `scene`, `rig` (what moves with the swell), `boatG` the boat, `R3` the renderer, `U` shader values shared by all, `QL` quality watch, `PY` aboard a ship, `FRE` walking free, `HERO` the catch card, `LAN` the landing, `RIDE` the film, `M.mates` friends.

- Metres. Your boat stays at 0,0 with the bow toward -z, and the world moves around it. `G.st` is the place you stand at (`BOATS[k].st`), `G.yaw` and `G.pit` where you look
- A fish photo or landing is staged (`stage`, `lsStart`) and must put back everything it moved (`s.back()`, `lsOff()`)
- Friends: live presence only, 15 on a party boat. The server is in `server/` (a Durable Object per boat). What comes from another phone is not to be trusted
- `QL` lowers the picture on a phone that cannot keep up and brings it back. `75d-light` swaps shapes for lighter copies only while a picture is drawn. A mesh that must stay as it is gets `userData.lgNo=1`
- `82i1-lighter.js` (`PHL`): what this device can carry is kept in `big-bight-pace` (not in the save) and used from the first picture of the next visit. An unknown touch device that is not from Apple starts without the corner shade. Rain costs only a few percent, the finish (`GLOW`) and the number of points cost most. `phlHint` and `phlLine` say it once, only on a device that has been slow. The lesson's slow motion is nearly off there, because it looks like stutter
- `99zk1-lift.js` (`MRLFT`): the hotel's lift. `hlvGo(go, dir)` plays the press, the doors and the step in, then runs `go` (`mrUpTo`, `mrLift`); from far away or with reduced motion it goes at once. A friend standing in the car holds the doors open
- The hallway always begins before your own door, facing it: `mrDoorway(o)`; the lift too, when it is your floor (Rick, Dec 29). `MR.mine` says the room you are in is yours even when your number changed since

## Decided, do not undo

- The "+$1,000 head start" button is meant to be repeatable, for everybody
- Shops, boats and brands that look like something real: our own names and signs only. Real brands appear only as "similar real gear"
- Any tap while the button says "Set it" hooks the fish, and a tap never winds line. So does a click without a finger, and Space or Enter wherever the focus is. The button's name does not change between the bite and its end. A finger still down from winding must not break the line on the first run
- No island is picked when the chart opens. Depths and money are whole numbers on screen
- Every text and every voice in both languages, with separate settings for each
- The gun button shows only while a seal or sea lion is near
- Something new to play is told on the start screen: add it to `NEWS` in `99z6-news.js` with its picture (`pov/news/`) in the same release. Never a note for a repair, and it never opens by itself without one
- Continue goes where you were, not always out to sea (`S.at`, `99z5-continue`)
- What the game says about the real world is checked, not remembered: positions, state records, seasons and protection are in `test/data.test.mjs`, with the source
- Loading belongs at the start: better a longer wait behind the film's last picture than a stutter in the middle of a trip
- Speed is never bought with something you can see. Cut what cannot be seen, and prove it with `test/look/same.mjs`
- The sideways phone keeps one row at the top; what does not fit goes into the list behind the three dots

## What went wrong before

- **A copy that shares.** three.js clones share materials and geometry, and `swimClone` once kept the place of the last photo: a kept tuna lay outside the hull. Start copies at zero
- **Measured in the wrong frame.** Boats heave and turn. Compare positions in the boat's own frame (`boatG.worldToLocal`), never in the world's
- **Works on one boat.** Anything that stands, lies or leans on a boat has to be tried at every place of every hull, the party boat and the kayak (`HULLS`, `BOATS[k].st`)
- **The first picture.** Building a shader or fetching a file at the first bite is a visible stop. Prepare it in `99y-ready`
- **Triangles without a surface.** Cone tips and sphere poles have them, with a normal of zero. Leave them out before simplifying or merging, or neighbours turn black
- **Two clocks.** The hour of the day and the time out were added up in a dozen places and drifted apart. Time moves through `clkAdd` only. A button that can be off needs a reason: `test/play.mjs words` fails without one
- **A timer before the page is complete.** The game is many scripts, and on a slow phone a `setInterval` in an early one fires before a later one exists. Ask `typeof X==='undefined'` first
- **Slow machines are not the game.** Without a graphics chip a picture takes seconds: the quality watch then turns shadows off, and waits run out. Tools and tests hold it off (`QL.hold`)
- **Safari.** Holding a button can select text; long presses and two fingers need pointer events on the button itself; sounds start only after a tap; memory is tighter than on a computer
- **One word for two things.** `G.F` (the fight), `G.bite` and `S.trip` are shared by many files. Before you put a new field on one of them, search for its name: tired arms once used the field that says the fish has given up
- **A test page without a graphics chip draws one picture a second.** Someone who plays there looks, thinks and presses five seconds late. Check what the game did (`hookLog()`) before you change the rules for everybody
- **A browser that has died answers nothing.** Safari's test engine keeps every texture in main memory here, grew to 9 GB on the Olympic and was shut down; the check then waited until GitHub stopped the job after 45 minutes. `ev()` and the fingers in `test/play.mjs` have an end (`HANG`, 300 s) and name the question. A part that visits a whole ship gets a page of its own (`olympic`, `casino`)
- **What one part leaves behind changes the next.** `jetski` failed only after `boatdive`, because that one puts a friend on your list. It looked like a slow machine and was a bug of the game. Before you give a check more time, run it after the parts that come before it on GitHub
- **Merges.** Two sides adding files to the one line in `src/make.sh` is the usual conflict. `node src/join.mjs` joins them
- **People moved like dolls** as long as every pose was written with sines. The Rocketbox library has 417 animations for the very bones we use (MIT); `75s-moves.js` plays seventeen. Put a hand to work after `mvStance`, never before it. How far a figure's arm goes is `r.al`: a fixed .52 or .58 in a pose is wrong since the arms were shortened.
- **A head is shaped twice if nobody looks out**: `partGeo('h_…')` now gives the new face, and `75h-ladies.js` shapes and paints its own over a head. `75t-faces.js` therefore builds `lady` with `FCE.on=0`, and such heads and skins have `|old` in their key. Whatever else draws its own face over a head needs the same.
- A dive from the boat (`DV.bt`, 99x2) is still that trip: `S.trip` stays, `G.on` is off. Whatever ends the dive goes through `DV.bt.end()`, which waits for the picture being drawn: taking the scene away in the middle of one stopped the game. md 7 used to mean "on the yacht": now it is the yacht only without `dv`.

## Tools for 3D, and what we do not use

Nick, Dec 27, sent a list of twenty open source projects for making games. All were held against what the game has. In use:

- **Blender** for the models in `pov/` (boats, hands, reels, rods, lures, lobster). `src/blend.py` takes a file out into Blender, one object for each part, and back in; parts nobody touched keep their exact bytes, new ones get their shade baked. The top of the file has the commands. It runs without a window (`pip install bpy`). Parts named `group@piece_material` in a boat file are drawn by themselves, with the paint of that name in `boatMats`. On a Mac with Blender open, `mcp-for-blender` (GPL, a tool only, nothing of it goes into the game) lets Claude work in the same `.blend`
- **Blender Skills** (EL4CTEO, MIT, v2.1.3, Haotian, Dec 28: use more open source tools): 28 guides and 45 tools in `.claude/skills/blender-*`, as they came, so an update is a copy over them after reading what changed. They are for making models, nothing of them goes into the game. In the cloud run a tool with `src/bskill.py`, on a computer with Blender with `.claude/skills/blender-core/scripts/run_in_blender.py`. Of most use: `mesh_stats` (triangles), `qa_check` (parts in one plane that flicker, faces the wrong way round, loose pieces) and `review_shots` (four sides in one picture; in the cloud first `apt-get install libegl1 libgl1-mesa-dri`), on a file from `src/blend.py out`, before it goes back in. Reading `qa_check`: "no UV map" is normal here, paint without a picture has none; engines 1, 2 and 3 lie on each other because a boat shows only some of them; the rest is a place to look at, not yet a mistake. Where their advice differs from `src/blend.py` (names of parts, GLB files, LODs), the game's way wins
- **Playwright**: `test/play.mjs` and `test/look/`. New: `versus.mjs` tells whether two builds draw the same picture
- **three.js stays r159.** r160 draws the same; r188 runs the game too, but sea and metal change colour (a quarter of all points off by more than 24, against 0.2 in a hundred of noise), and it has nothing the game needs. An upgrade means tuning the light anew, on its own branch, with `versus.mjs`

Not used, and why: React Three Fiber, Drei, PlayCanvas, Babylon.js, Godot, Bevy and the Unity and Godot bridges mean another engine, that is, the game written anew. Rapier: a fight, a swell and a fish on deck follow rules of our own that are tested; a physics engine of four megabytes would replace none of them. postprocessing (needs three r168) and three.quarks (needs r182): the glow, the finish and the spray are there already (`75c-glow`, `79l-film`). Tone.js: all sound is made with the browser's own (`51-sound`). Hunyuan3D-2: its licence forbids showing what it makes in the European Union, the United Kingdom and South Korea, and the game is open to the whole world, so nothing made with it goes in. UniRig: people and hands have their skeletons

## Checking a change

1. `sh src/build.sh`. Once on a new machine also `sh test/look/setup.sh`, and `. test/out/env` in every shell
2. `node --test test/*.test.mjs` (rules, names, a minute)
3. `node test/play.mjs chromium $(node test/pick.mjs)`: plays the built game with touch, **only the parts your change can touch** (`--why` tells the reason, six at most). When it prints nothing there is nothing to play. The top of `test/play.mjs` says what it needs
4. Look at it: `test/look/` has tools that film a landing, take every photo, record the way from the dock to fishing and find buttons that lie on each other. See [test/look/README.md](test/look/README.md)
5. A bug gets a check in `test/play.mjs` that fails on the build before the fix (`DIR=/old/build`)

**Check what you changed, nothing else** (Rick, Dec 28: checks of everything used up the credit). `test/pick.mjs` looks up in `test/covers.json` which parts run the functions you changed. A push plays those in Chrome's and Safari's engine, held against the last green version before it; a commit that has passed on its branch plays nothing again on main. Do not play all the parts, here or on GitHub, unless Rick or Nick asks for it (`gh workflow run checks.yml --ref <branch> -f parts=all`). One run is enough: do not wait for GitHub to say the same thing again, and do not repair a part your change did not pick; write it down in PLAN.md. A new part, or files moved about: play the new parts with `COVER=folder`, then `node test/pick.mjs --table folder` adds them.
- Rays of the renderer (`Raycaster`) against a whole boat cost about 5 ms each on the cloud machine. Never one per picture: make a map once (see `gullMap` in 99b-gulls) and ask that.
- three.js throws when a ray without a camera meets a sprite (a floating name), and the landing scene shoots such rays at the whole boat: a friend beside you broke your landing. `THREE.Sprite.prototype.raycast` does nothing now (73-boats). A check with friends aboard has to send real names over real people, not only numbers.
- Marks on hot spots are saved as numbers (`S.hsp`, and in the save code). Never change how `hsList` (99x3) rolls its places, the order of `HSK`, or the shore shapes it asks (`landOf`): every mark a player has would then point at something else. New kinds go at the end, and only for new spots.
- **Hand over a function by name later, not the function itself** (Dec 28): `NET.hear=hear` kept the version of that moment, and everything later files wrapped around `hear` never ran on the real server, while the checks, which call `hear()`, were green. Write `()=>hear()`. And try friends mode with two real games now and then: `test/look/signal.mjs`
- **Safari drops a click when the thing that was pressed is gone by the time the finger lifts** (Dec 28, 100% in WebKit, never in Chrome). `ui()` writes the labels of the fishing buttons anew at any moment, so what lies on a button must not take the press itself: `pointer-events:none` on it (81j-hud does it for `#hud`, `#ftop`, `.zb`). Or leave the content alone when it has not changed.

## Where dolphins are, the flybridge, spray on the glass (Dec 28)

- `PODS` and `podAt()` in `54b-events.js` say how likely dolphins are at a place and a spot; the event, the pod passing by and the film on the way out all use it. None in a cove, in the kelp, at a pier or on a lake
- A fishing place with `up` (26b-fleet style entry pushed in `88-boatwalk.js`) is on the flybridge: reached by the ladder only, never with a fish on; `up` is also how many meters of deck a short cast has to clear
- `czSea()` in `99z7-cosy.js` turns wind and swell into waves on the glass; every pane that uses `czGlass` shows them. A set to look at (`RDS1`) stands on each big boat; the radio buttons come only near it and facing it
- The wake (`wakeMesh`, `wakeMat`, `wakeUp` in `79l-film.js`) is one for every boat: two jets, a web of foam between them. Its foam is fixed to the water through `uOff`, so whoever moves the world has to set that. `99zb-surface.js` lays eelgrass and foam flecks (`eelMade`) on quiet water: in coves, behind islands, and around a kayak
- What you do aboard besides fishing starts with the rod put down (Rick, Dec 28): new things go into `BW.acts` (88), never beside the cast button. `99zd-helm.js`: the wheel that turns (`hvWheel` takes the one baked into the model out of the picture), your eyes or from behind (`S.hsv`); a new boat needs its helm in `HELM`, and in `HVC` if its model has a wheel. `99ze-divedeck.js`: `DVDK` says on which boats the tanks and the suit stand, and only there can you dive. `82n4-scooter.js`: the scooter, its numbers in `DVSC` (82m2).
- Loose things in a cabin (`99zf-loose.js`, Rick, Dec 28): cups, bowl, fruit, chart, pencil and bottles are not part of the furniture. While a room is made, `lsTop` names the top and `lsAdd` puts a thing on it; `lsPut` hangs them. How hard they are thrown goes with `czSea()`, so a fair day moves nothing. New small things on a table go the same way
- Coffee (`99zg-coffee.js`, Rick, Dec 28): the kettle and the cup are the loose things that stand there (`hold=1` while they are in hand), nothing is drawn twice. `lsApart` keeps two things from standing in one another; the kettle and the radio do not budge.
- A new word between friends (`lvAll`, `pub`) needs its line in `SAY` in `server/src/boat.js`, or the server drops it without a sound: the radio (`dr`) and the television (`tv`) were never heard by anybody until Dec 28. The boat's ring of light (`li`) is the captain's for everybody aboard.
- The old boat model is cut with `cdClip` along the walls of the room (`cbClip`, `88b`; the cuts for the berth in `86e2` follow it), never by taking out whole triangles: that left strips in the open door. Whatever floats or grows on the water uses `HULF` (70) in its shader to stay out of the hull
- `shWx`/`shSea` (`99za`) give the big ships the weather and the swell of your trip, also when you come in from the map while a trip waits
- At the wheel (`99zh-dash.js`, Rick, Dec 28): `HSD.th` is the lever (-1 astern to 1), `HSD.wh` the wheel (-1 to 1); keys, the picture of the wheel and the lever all write those two. `HVA` in `99zd-helm.js` says where each boat's wheel stands so that it clears the console. The dash is one canvas per boat (`dsBuild`, `dsDraw`); the horn is heard by friends (`ho`; `hn` belongs to open boats: whoever has one is shown under a made-up name)
- The rods you brought stand in the tubes on the bridge rail and the hard top (`88h2-rodsup.js`, `RUT` = the tubes, measured on the models), all but the one in your hands; friends' rods come as `rd`. `ruThin` takes a rod from 40,000 triangles to 8,000
- Who comes along is one button on the dock panel, the contacts (`86f-pal.js`, `D.ct`): names never lie open on the panel (Rick, Dec 28)
- Bonus rounds (`84f3-bonus.js`): the eight line machines of the Olympic. The round is settled with the spin (`bnSpin`), `m.pay` holds all of it, so getting up pays the same. Change a number there and run `test/bonus.test.mjs`: 93 to 98.5 of 100 must come back. Every new machine needs a round of its own, lines alone are not enough (Nick, Dec 28)
- Never "my home" on a page: `homeName(k)` = the house and your number in it (`S.hms[k]`, drawn once, the number on your door; `mrDoorNo` settles two of the same). A new home gets its name in `homeHouse`
- `99zi2-rooms` and `server/src/hotel.js`: one room each (Rick, Dec 29). The server gives every player code a room nobody else has (the number already on the door when it is free), keeps it, and tells everybody which numbers are taken, never whose. `S.hms.mdr` is the number, `S.hms.ok` the one the server confirmed. Sixteen rooms a floor: `roomIx(305)=20`, `mrFlr(o)`, `MR.hf` = the floor whose hallway you are in. There is one hallway model, `mrNums()` puts the numbers of the floor on it, so another floor costs nothing. `HTFL` = floors the lift always goes to, more open when somebody lives higher up. `mrBoard()` is the list at the front desk
- `99zo2-doorlock`: four digits (`S.hlk`), friends get only a number made from them (`hr` = [my door from 1 over all floors, that number or 0, the floor I am on from 1]); `dlPad(w)` are the keys. `mrOver(w)` (99zm) puts friends who are out on a balcony or on the quay where you can see them
- Home (Rick, Dec 28): the hotel RITS KARLTON (called LANTERN QUAY until Dec 30; the files still say lantern) at the head of Marina del Rey. `99zi-home.js` is the way in (`mrGo`, the card, the house on the chart), the rest is the pack `marina` (`99zj` building, quay and slips, `99zk` rooms and hallway, `99zl` lobby and the round oyster bar BAYOU PEARL, `99zm` walking, eating, friends, casting off). `MR.fl`: 0 the ground, 1 the hallway, 10 + owner a room. Friends see it as `cs` = [7, …] (91a). `mrSail` keeps the code, so whoever is in the hotel is aboard when the captain casts off (`mrHear`)
- A boat code typed anywhere leads to the captain, also into the hotel or a casino (`netNews` in `91a`)
- Music at home (`99zn-homeradio.js`, Rick, Dec 28): the disc speaker in the room plays the station of the boats (`86i`). `rdHome` is set while you are in the hotel and says when and how it sounds; everybody in the hotel hears one programme, and off is told as row 999 of `RDS`. New songs go to the END of `RDS` (friends tell each other the row), pack them with `src/songs.py`. The map of California on the wall is drawn from `maps/ca`, by Nick Wu at the bottom right. A guest arrives in the host's room (`MR.to`)
- The boats at the slips have paint of their own (`instBoat` in `79l`): a part takes the hull's or the canvas's color if it was built in the color named there
- While real friends are here (`coop()` in `76-mates.js`) nobody of the game's own plays a friend: no Nick on the other jet ski or by the water, no companion, and the deckhand says Nick's lines (Rick, Dec 28). Guests, dealers and staff stay
- The Avalon's slot machines (`79y1e-slotplay.js`): `SLH.L` = what can be tapped on the machine, `SL.auto` plays on. What a machine shows of a friend goes over `cs`, `cm` and `cc` (their money, told only at a machine); an empty machine shows $0. `slAs` draws a machine as its player's
- The card room upstairs on the Avalon (`99zq-cardroom.js`): the doors to the side decks are shut until somebody stands there, the blinds (`bl`) are the same for everybody aboard
- Neon Pulse: without singing (`b5`) for the DJ of the Avalon (`DSN` in `84e`), with singing (`b6`) for the radio. A row of `RDS` that is off the air gets `off:1`, never remove one
- On the ice, act 5 carries the fish itself in the last two numbers of `cs`
- Batch of Dec 28, late (Rick, playing with friends):
  - Pointing (`99zr-point.js`): the hand button or P, everywhere; `pt` is the direction the others see. `ownMe` builds your own body for a view that has none, `miniPaint(p,dt)` (79a) is the one hook after every place's picture
  - Fish on the ice are picked up and stolen (`99z2b-icesteal.js`): `is` says whose fish went, act 7 is somebody walking with a fish
  - Friends stand on deck in the film on the way out (`99zt-filmmates.js`); the button that puts you back on free floor shows after two seconds of pushing without moving (`99zu-unstick.js`)
  - Dancing on the Avalon (`99zv-avdance.js`): numbers 6 and 7 in `ynMe` are the dance. A guest gets up from a seat a friend or you take (`ydSat`)
  - Your own body wears short fine fur (`furFp`, 75r): long shells right before the eye turn into black noise
  - Making coffee you are walked right up to the counter (`cfStand`): the arm reached 1.4 m before. Look at how far a hand has to go before you blame the sleeve
  - At the card tables people sit with number 5 like at mahjong, or their hands go through the edge of the table. `tbRise` finds a place inside the room with a free way there, clear of the curtains
  - The legs of the Avalon's slide stand on the cap of the ship's side, none on the steps (`slBuild`)

## Card hands, roulette on the cloth, friends in the water (Dec 28)

- `81p3-cardhands.js`: hands for Dou Dizhu and Guandan. All cards are one size (`CDS`). `cdArms` holds the fan in the left hand, `cdAct` moves the right one ("draw", "put"). `cdCrown` stands before the landlord. `S.srt` 0/1/2 is how your own hand is sorted
- `81q2-roulettefelt.js`: `S.rlf` 1 = bets on the painted cloth, 0 = board on the screen. On a wide screen the cloth is seen from its long side with its own painting (`rcSide`). Every chip is $5 (`rcStack`, `RC.pile` = what you won). `rc` = my place, my stacks, my bets; `rs` = the ball everybody plays, six seconds after somebody asks for it
- `99-ynwet.js`: `bv` tells friends aboard the Avalon that you are in a tub or pool and what you drink. Friends lie on what is really under them: `ynFeel` asks with three rays once per place
- Swimwear on another build than the plain one: ask for a part with `swmIs(geometry, name)`, never with `PPL.g[name+'|0']`. The women's cuts are drawn on the plain body
- `ybWay` is the way round the ship for the fish outside the lounge: always outside `x` 3.1, `z` 5 to 17, where the stairs are
- `ho` is the horn, from the wheel, the flybridge and the Avalon's bridge
- `wkFit` is slimmer (.10) on the Avalon's foredeck beside the wheelhouse

## How often a phone draws (Dec 28)

- `PACE` in `78-play.js`: a touch screen never gets more than 60 pictures a second. On the Olympic and the Avalon it gets 30 once your fingers have rested for 2.5 s (`paceRest`). `PACE.x` is taken off the time between pictures wherever the game judges how fast the phone is
- The Olympic draws her shadows every third picture, like the Avalon, and on a phone she goes without the shading in the corners. On phones people get thinner from 2.8 m and 6.5 m (`FAR.d`)

## Dinner with friends in White Waves (Dec 29)

- `84r2-wwtable.js`, names start with `wv`/`WV`. Everybody at a table tells the others `wt`: table, chair, the word about the bill, what is owed, their dishes (random number, what, place) and what they ate of which dish. Nobody runs the table: each game adds it up, so every game must reach the same answer from the same `wt`
- `WVT` holds the places on each table. Dishes are at most .12 in radius and no two circles touch; a new table or a bigger plate must keep that. When two people take one place at the same moment, the higher chair moves its dish
- Every game walks its own waiter (`wvServe`). Somebody who was there before you came has their dishes on the table at once
- The bill: the newest word counts (`WV.c[0]` goes up). `wvBillSee` moves the money, and only on the game of the person who pays. Leaving the table pays your own part
- The kitchen door in the end wall swings; the free tables are laid by `wvLay`, the others by `wwBuild`

## Your hotel room (Dec 29)

- `99zo-suite.js`: `S.mrd` = [wallpaper, floor, curtains, sofa], the wall color stays `S.mrc`; friends get `S.mrd` as `rm`. The numbers are places in `MRDP`, `MRDF`, `MRDC`, `MRDS`: only add at the end
- The wallpaper is drawn by the shader of the walls (`MR.wl`), above the panelling only
- Changing clothes opens the ordinary panel `me` as a drawer beside the picture (`body.mrdr`, `PACE.side=1` keeps the room drawn). `mdMirror` draws the room once more, only while the wardrobe is in sight

## The phone camera (Dec 29)

- `99zv2-camera.js` (`PHC`). It borrows the camera of the place for the length of one picture (`phcLend`) and gives it back, so no place has to know about it. `phcOk` says where it can be used. On your own fishing boat the older lens stays (`freSelf`)

## Buttons on the things (Dec 29)

- `99zw-onthing.js` (`THG`). The rows of buttons (`#acb`, `#dnb`, `#jsb`, `#msb`, `#prwb`, on a boat `#cbb` and `#bwb`) still decide what can be done. Each button there gets a twin that floats on its object; the one in the row is hidden (`.onth`) while the twin is in sight and comes back when the object is out of the picture
- A new action needs the place of its object: `[x, z, height above the floor]`. Aboard the Avalon by the spot's `k` in `THGA`, on the Olympic in `THGS`/`thgStar`, in the hotel `o` on the spot (or `at` on the function), on a boat `th` on the function in `BW.acts` or as the fourth entry in `cbBar`. Without it the button simply stays in its row
- Buttons keep clear of what `thgKeep` lists. Rows for somebody seated (`.sit`, `MS.act`) are left alone

## The yacht's aft wall (Dec 29)

- `cdHole` takes the old hull's whole aft bulkhead away; what you see from outside is the wall and glass of `cbParts`, the same as from inside. A strip on top closes it to the roof

## Curtains, the Avalon's table, one harbor, one source of music (Dec 29)

- `99zy2-hide` (`HID`, `body.hui`): "Hide the buttons" in the list behind the three dots. A tap, Esc, a bite or an open page bring them back (`hidWant`)
- `99zy-plus` (`PLU`): on a phone (`pluSmall()`) three or more buttons within reach become one, the rest go into the + (`#fra`, `#frb [data-pl]`); on foot as many float as the height holds (`pluMax`), the rest are in `#acts`, a + that goes away when it is empty; three buttons of one thing are never folded. The wheel is in the + too (`#fr-h`, `99zd-helm`), its own button only shows beside the wheel
- `99zx-curtains`: every cabin's windows (`curWin(k)`) get cloth that folds, hangs from a rod and sways with the roll. The pattern belongs to the boat (`boatSet(k).cur`) and is chosen on the page of the boat, not in the cabin. `CUR.v` = drawn + 2 * pattern, saved as `S.cur`, told to friends in `hl[2], hl[3]` (the higher count wins, as with the hatch)
- `79x6-avtable` is the Avalon's dining table with friends, built like White Waves' (`84r2`). What both need (who sits there, what is left on a plate, the contest for the bill) is in `79x0-tablemates`. Pick with `avPick`, send with `avOrder`, `AV.v` is what stands on the table
- The hotel, its quay and the slips are in `79l1-lantern`, in the main file: `harbor()` builds them for the departure film, the dock of the wait, the way home and the arrival, so all of them are the Marina del Rey you walk into. `harbor(k, own, few)`: own = the caller adds hotel and quay itself, few = without the two fingers where the waiting dock lies
- `99zo3-valet`: the front of the hotel, on the land side: canopy, fountain, valets with their guests' cars. You get there on foot through either parking lot (`MRA[0]` holds the ground you may walk on). The water of the fountain moves on the graphics card (`vlWater`)
- `99zo7-gameroom`: the room behind the opening beside the sofa (Rick, Dec 29): table, cabinet, chairs (`grSeat`, chair 0 on the +z side). `MRGM` `cv` says what is on the table: 0 mahjong, 1 and 2 the property game, 3 the railway. The room has eight lamps in all, in here five of them are lent to it (`mrLamps`)
- `99zo5-deeds`, `99zo6-rails`: pure rules, a whole game is one list of numbers (`dpPack`, `rlPack`), played through in `test/boardgames.test.mjs`. Names, map and cards are our own, never those of a shop game
- `99zo8-bgtable`: one game for everybody in the room, sent as `gb`. Only whoever's turn it is changes it and counts `v` up; the lowest line number in the room moves for computer players and for people who left. `99zo9-railtable` draws the railway, turned towards your own chair
- Computer players only when somebody asks for them (Rick, Dec 29). Alone the game waits for friends; whoever sits down in the middle of a game gets a Join button (`bgJoin`: a computer player's place first, else an empty chair) and whoever leaves gives the deeds or tracks back (`bgQuit`, rules `dpJoin/dpLeave`, `rlJoin/rlLeave`)
- At the wardrobe everybody gets a spot of their own (`MDDS`); a friend within .42 m of your eyes in the hotel is not drawn
- `99zo12-holo`: holograms over the board games (Rick, Dec 29). It only listens to `G.e`, so everybody at the table sees the same and nothing extra is sent; `S.holo=0` turns it off. `holAdd({life,veil,hold,wait,make,go})` runs one, `holBusy()` keeps computer players waiting while it plays. Landmarks in `HOLM`, which square gets which in `HOLS`, fish in `HOLF`. What a player has built is NOT a hologram: houses and towers (`DW.hs`, `DW.ht`) and trains and ships (`rwStock`) stand on the board all game
- `99zo14-bgdress`: spare pieces round the board, the arrow at whoever's turn it is, hands of friends on the table edge (`bgHands`). `99zo15-railrun`: tracks of one owner that join up become a line with a train on it, engines smoke now and then; only with the hologram on, without it everything stands still (Rick, Dec 29). `99zo16-bgzoom`: two taps, the wheel or two fingers go closer to the board. `99zo17-bgmoves`: bang the table, hurry up, applaud, oh no, laugh; it goes out as `cg=[9,when,which]`
- `99zo6a-railmaps`, `99zo6b-railwords`, `99zo9a-mapart`: the railway game has three maps, 3 California, 4 China by land and sea, 5 Xinjiang (Rick, Dec 29). `rlEd(k)` swaps the tables of rules (`RLED[k]`) and the painting (`RWE[k]`), so read `RLXC`, `RLXT` fresh and never keep them. A new map needs towns, tracks, tickets, a line of food for each town (`S`), its look, a box on the shelf and a lid (`99zo7`). Tracks are sent twelve to a number (`rlZip`), a list may hold 230 numbers
- `99zo9b-railcards` draws the train cards (`rkArt(c, width)`, one drawing for the small and the large card, the land behind changes with `RLEK`); press and hold a `.tc` for `rkShow`. `99zo15a-railglow` lays the owner's colour (`RGLC`) under every owned line and over its wagons, with or without the glasses. `99zo15b-railscore` (`RPT`) is the score ring of a hundred spaces round every railway map, pawns that walk to `G.pts`, and the hovering numbers with the glasses on; `bgHalf` counts the ring in
- `99zo12a-glasses`: the hologram switch is a pair of glasses; who has it on wears them, friends see it (`MR.me()[5] % 100` is 1 at the game table). Every body and face gets its own fit from the place of the game's own sunglasses (`arEye`)
- `99zo18a-mapshow`: what walks about on maps 4 and 5 with the hologram on: Great Wall, junks, dragon; caravan that haggles at the market, trucks, yurts
- The game room has two tables: mahjong and a folding one for all board games, folded in the corner while mahjong is out (`grPose`)
- `99zo18-mapfx`: with the hologram on the sea of the map moves, the land has weather, now and then a sandstorm, dolphins, snow (`MFX[edition]`). `99zo19-bgwin`: how to win (trophy button), the last round is called out, and the count at the end (`bgwSum`). In the railway game your hand folds away (`S.hf`); on a phone the tickets and open cards go with it. A ferry needs no locomotive and is worth 2 more: before, nobody ever built one (Rick, Dec 29)
- `99zy5-leave`: "Leave" at the top left asks where to: get up, out of the room, away from the friends, home (Rick, Dec 29: people pressed it to get up and were thrown out to the front page). A new place that people sit in or walk out of adds its row in `lvaRows`
- The boat server takes up to 400 waiting messages at once (`HEAP`): a phone that had no signal for a quarter of a minute was thrown off as a flood. If it does hang up, the game calls again by itself
- The lakes on the front map are their real outlines, larger than life, and are their own marks
- The hand of deeds (`dwHand` in `99zo8-bgtable`): one column a colour, missing squares left open with their owner. The button beside the board opens it whoever's turn it is, a player's name opens theirs
- `99zo11-furniture`: what stands in the suite and can be changed (Rick, Dec 29): sofa, bed, chairs, floor lamps. `FURS` holds every piece with its price and how it is made (K wood and metal, F what takes the cloth, E what glows). `S.fur` = what you own and what stands where, friends get `fu`. Buying is a tab of the decorating bar (`mdBar`): a tap tries the piece in the room, the button on the floor before it pays. Prices follow a real furniture store, the names and shapes are ours
- `99zo10-mjroom`: mahjong there is the Avalon's own (`81p`, in the pack `mj` with its rules), with `MJT.hr` set while its tiles lie on this table; on leaving everything is put back for the ship
- Two files with `function x` of the same name do not complain, the later one silently wins: look before you name one
- `99zo4-desk`: the gaming desk in the corner of the hotel room (Rick, Dec 29). The computer is a stage: it starts, shows a way in, signs you in, nothing is typed. `MRGM` holds what stands on or off in a room for whoever is in it (`gm`: computer and when, card table and when; the newest word counts). The two pictures are your own newest catches, in your own room only. A seat with `ob:1` lets its buttons float on the thing and puts the stick away
- `99zy4-clock` (`PCK`): the clock of the fishing screen on foot, beside the way out (hotel, both ships, pier): `pckSet(h)` sets the light of the place. The old button `#pyh` is still made by each place (it says there is a light to set) but never shown
- `99zo13-weather`: the hotel, the quay and the slip have one sky, that of `wxFor('catalina')`, or the host's when you are a guest (`hw`). Rain is kept off everything under a roof by a picture from above (`mrRoof`, as on the ships); ask `mrDry(x,y,z)`. Never give the quay a weather of its own again (Rick, Dec 29)
- The weather button (`mwUi`, `mwCard` in `99zo13-weather`, Rick, Dec 29): beside the watch at home, sets `S.sky`, the same setting as on the trip page, so the sea has it too. Hidden for guests and at a board game
- A list over the game view only slides under a finger when it stands in the two `touch-action` lists at the top of `10-page.html` (Rick, Dec 30). A mouse wheel works without, so test with a finger
- The game room is bought (`99zo7c-bmazon`, Rick, Dec 29): `S.gro` bit 0 is the room with mahjong, bit k the game k of `GRN`; prices in `GRS`. The owner's counts for everybody in the room (`wb.g`, `grHas`). Tests that play there set `S.gro=255`. The door (`99zo7b-gamedoor`, `GDR`) slides into the wall; shut, the room is not drawn
- The wall of the game room (`99zo7a-winboard`): `S.gwl` 0 a slate of wins, 1 the chart. The owner keeps `S.wb`, visitors only report what they saw end (`wc`), each game counts once (`S.wbi`)
- The game cabinet (`99zo7-gameroom`) fills the wall. `GRB` says which boxes make up a kind and in which bay it stands, `GRN` names the boxes in the order of `cv`, `gbLid(k,…)` paints the lids (English and Chinese). `99zo7d-stacks` (Rick, Dec 30): the boxes of a kind lie on one another, `gkSpine` paints the side with the name; a tap on the stack spreads them out before the eye (`gkOpen`, `GRK.o`), a tap on one takes it to the table or, when it is not bought yet, opens Bmazon. Cards of missing games stand on the shelf below; once a kind is complete a little show stands there. A new box needs a name, a lid, a colour in `GKC` and a place in `GRB`
- L.A. Deeds (`cv` 8, Rick, Dec 30): the words of its board and cards are in `99zo5a-ladeeds` (edition 2 of `DPXE`), its lid, pictures, pieces and holograms in `99zo25-laart`. Real parts of the city, made-up buildings, no brand and no famous sign; jokes about rents and parking, never about people without a home. `bgDp()` says whether a property game lies on the table; do not compare `BGT.k` with 3 for it. The middle of a property board (`DW.mg`: picture, piles, dice) turns to whoever looks, the squares do not
- `99zo18b-relief` (`RLF`, Rick, Dec 30): with the glasses on the railway maps get standing hills (from `E.M`, noted while the paper is painted), pines, a landmark for every town (`LMK4`, `LM5`, `LM3`) and one thing at a time in the sky (`RSK`: rain, birds, a plane, snow, a rocket), which only passes where there are no tracks. Nothing may cover a track, a town or a name: `rlfKeep` lists what to keep clear of. Less motion on the phone: no sky
- The table is bare until somebody takes a box: `grCv()` gives 0 mahjong, 1 to 8 the boards, 9 nothing; on the wire and in the save `cv` 0 is nothing and 9 mahjong
- Names on the railway maps (`rwLay`, `rwPlates` in `99zo9a-mapart`) never cover a track (Rick, Dec 30): many places round each town are tried, one that stands off gets a thin line. The tickets to choose from come up large (`rwTkBig`), `S.tks` 1 keeps them small
- Rent (`99zo24-rent`, Rick, Dec 30): `S.rnt` `{t kind of room 0-4, d day of the last rent, o owed, pc computer, k told}`, kinds and prices in `RMT`. A real day is a month, never more than one is taken at a time. Not enough money: it is owed, `rnOff()` is true, no lamp, no computer, and `mrSpots` leaves only the door, the bed and the phone (`tel`, `bd`). Saves from before keep the suite and the computer, a new one (`S.nb`) starts in the king room with a plain desk. Friends see it by `rt` on the wire. Tests that need the suite set `S.rnt`
- The smaller rooms (`99zo26-rooms`, `RMR`) stand where the living room of the suite is, `mrK()` 3, drawn into `MR.g3` the first time one is entered. `mrK()` 2 is only the executive suite, which alone has the game room. Furniture goes by `rmSlots`, the views for decorating by `rmViews`. The bike is ours, no brand
- Pier View (`99zo27-pier`, `mrK()` 4, `MR.fl` 2): the restaurant on the west side of the second floor. The building part is `mrWing` in `79l1-lantern`, seen from outside too, there with simple tables (`MR.wgo`). Its dishes are in `MRF` with `pv`, always added at the end because a dish goes over the wire as its number
- `99zo23a-xmastree`: the Christmas tree in the lobby and the small ones at the ramp and the slips. To take them away: out of `make.sh`
- New board games plug into `99zo8-bgtable` with `BGE[k]` (rules: `nw op pk who go th jn lv`) and `BGV[k]` (table: `bd tk tap ui win end how dress` and more, listed there). A state sent as `gb` holds at most 230 numbers
- `99zo20-xqrules`, `99zo21-xqtable`: xiangqi (`cv` 6). The computer thinks in a worker, three strengths. The board is rosewood with gold lines, clasps and a cord, the pieces ebony with red and green characters (Rick's second picture, Dec 29), so the two sides are called red and green. No hologram and no glasses button here (`na` in `BGV[6]`): Rick found it ugly and had it switched off (Dec 29), do not switch it on unasked. The code of the carved set is still there, `XQG` (Rick's picture, Dec 29): foot of rings, hollows, lattice over a core, `xqStone` is their stone
- `99zo22-isrules`, `99zo23-istable`: Harbor Isles (`cv` 7), our own island game with our own name and pictures. The repository Rick sent for it has no license, so nothing was taken from it; keep it that way. `h` is who holds what, so every trade must keep 19 of each kind (the test counts them)
- `99zy3-slip`: aboard in the slip without going to sea (Rick, Dec 29). A hidden place `slip`, like the pier: `slOn()`, `S.trip.slip` marks a trip without clock, bill, events or drift, `S.place` stays the water you were last on. `slBoard` from the quay, `slBack` onto it, `slSail` to the page of the trip; the line to friends stays up through all three. In the hotel a friend who is aboard shows as their boat in slip 1 (`MR.sl`, `MR.sb`). `enter` turns it into a real trip for a guest when the captain sails. `slLines` ties a boat to the dock: it finds the corners of her stern on the hull itself, so a new boat needs nothing
- `73l-wraps`: twenty drawings for a hull (`WRP`, saved as `boatSet(k).wr`, 0 = plain paint), drawn on a canvas and laid on by the position of the hull, so every boat takes them. `mdFit` in `99zo-suite` opens the boat's page beside the slip and `mdSlips` builds the boats there again after a change
- `boatLook(k)` is how a boat is drawn, `boatSet(k)` what you own: aboard a friend's boat `boatLook` is the captain's paint and name (`bp`, `bn`). Never save what `boatLook` gives
- `79l2-cars`: cars on land and the two parking lots beside the hotel, part of `mrQuay`, so every harbor has them. `CVM` holds the makes (`work` is the captain's truck, `crew`, `sedan`, `cross`), `ctRoad` (99z2f) is the wagon of the ice on road wheels. `cvPark` puts all parked cars into a few meshes and their plates on one sheet. Own shapes, no maker's mark, invented plates
- `85b-loadup`: what the captain does before you leave the sea dock. `RIDE.dp.ph` = 1 at the truck, 2 on the way past the hotel, 0 loading, 3 off the boat and talking. One camera, no cut: behind the wall of the hotel (`LUP.hid`) he skips a part of the way. Lakes have no lot and only get the talk. The home's own two windows are open in `mrHotel` only when you walk in (`shut` closes them)
- `84e1-avmusic`: the Avalon's music comes from the DJ. `avoAt(x, y, z)` gives loudness and the highest pitch for an ear there; nothing else sets the volume on board
- The cabin boat has no bunk and no hatch any more, one long bench instead (her house is 2.3 m long). Loose gear (`dkwProps`) is never placed inside a cabin
- The card of a fish asks where to: on the deck (`#ondk`) or straight into the box (`#keep`, `DF.str`), alone and with friends. With a deckhand, or with the setting `sdk` off, it always goes into the box (`dfOn`)
- The reel lever is on the reel only; the second one at the upper right is gone and stays gone

## Ice fishing on two lakes (Dec 29)
- `IBS` in `82p-icebay` holds what differs between Emerald Bay (`tahoeice`, `cs[0]` 6) and Caples Lake (`caplesice`, 8). `ibSet(k)` before `miniIn('ice')`, `ibK()` for the one you are on, `S.icl` remembers it. The camp (red tent, big tent, grill, first holes) stands at the same place on both
- The land of Caples Lake follows photos Rick sent of the real one: `CPR` holds its ridges (x, z, height, width of each crest), `CPG` the black crag, `cpL(x,z,o)` the height and what grows there (forest, rock, scrub), `CPB` the boulders, which `ibOk` keeps clear. A ring mesh goes on where the grid ends. `uCl` is its clear air (hard sun, blue shade), `uFc` the colour of the distance; both stay as they were on Emerald Bay
- `99z2c-icehut`: the big tent and its pool. Six places in `IGP` with `pool:1`; nobody drills there. `99z2d-icegrill`: the grill, and `BTI`, the buttons that float on things out on the ice. A fish put on the grill gives its money back out of `S.ico`; left there when you go, it is paid as usual
- `99z2e-icewild`: bear and wolves. When and from where follows from the boat code and the clock (`bsPlan`), so friends see the same animal; `bw` says who drove it off. It takes what lies open, never what is in a cooler or a tent. Nothing dies and there is no blood
- The gun and the drone are the sea's, with the eye of the ice (`GUN.ice`, `DRN.at === 'ic'`). `icmMe()[4]` 8 is a gun, 9 the drone
- `99z2f-icecar`: the snow car. `CT` is its state, one car for everybody on a lake, standing at `CTH` until somebody drives. Whoever drove last says where it is (`vc`, the newest stamp wins, `ctStamp` is always newer than what was heard), the others follow with `ctFollow`. `icmMe()[4]` 10 is a seat, `[5]` which one: 1 drives. `IC.mode` is `car` while you sit in it. `ctWhy` says what it cannot drive through; tracks hold the ice, tires are faster and slide `S.cesp` 1 is the ESP off: then `ctSlide` drives her, the stick sets the angle of the slide. The horn is `ctHornAt(who, how far)` and goes on for as long as it is told again. `ctSeats` is the plan of the four seats. To put real players on one lake: one calls `csnRoom()`, the others `csnGuestIn(code)`
- `99z2g-snowmobile`: four snowmobiles. `SNM.L` is where each is, `sm` what friends hear (the newest stamp wins, eight numbers for each that was moved), `icmMe()[4]` 11 a seat on one, `[5]` 2 × which + 1 in front or + 2 behind. `IC.mode` is `smo`. The basket everybody pulls is `igSled` (82q): `igLoad` leaves out what is in use, `icbO` is the place of the fish box in it, `99z2g2-tow` pulls it behind anything that drives. A friend's basket is drawn under their box (`io`)
- `99z8b-anchor`: the anchor you see and hear (Rick, Dec 29). `DRF.anc` stays the one switch and the one thing friends are told; `ANC` only watches it, so theirs falls too. `ANB` is the bow of each boat (stem, height, windlass, its deck, size): a new hull needs a line there, or it has the old thin line only. The hulls that came with an anchor in the picture lose it (`anStrip`)
- `99z8-triprig`: the card on top of the rig page (Rick, Dec 29). `trrFish` is what bites where and when you are going, `trrPick` the outfit that suits most of it, `planGear` (79c) puts it on: also what the plan for a fish uses. A real outfit you lack is replaced by the closest you own (`planNear`)
- A big hull comes later than the game does, and the skiff stands in for her. Whatever is measured on `boatG` and kept (`HLF`, `HLW`) must be thrown away when `hullLoad` brings the real one
- `99zt-bank`: the top-up counter (Rick, Dec 29), a joke: there is no way to pay in it and there must never be one. `S.bank` holds what was taken, each pack once. Its pictures come from `src/bank-pics.js`
- `99z2g2-tow`: the basket behind a car or a snowmobile hangs on a stiff bar, which turns on the ball of the hitch (`twBall`, car .505 high and 2.42 back, snowmobile .467 and 1.74: the same numbers in the models and in `twTick`). `twTrain` works out one machine with the baskets of all who sit in it, for friends' machines too (their `io` is too slow for it); `twHit` is what stops the driver who backs up. On foot it is still a rope (`icSled`)
- The row on the right folds on the ice as on the boat (88c). What is done to one thing, a hole or fish on the ice, floats on it instead (`BTI.src`)
- `99z2h-snowcover`: snow on the car, the snowmobiles, the baskets and the fish boxes. `swBake` makes a map from above once for each kind, `swOn` lays the snow on a thing, `swTick` lets it grow with `uSf` (how hard it snows) and shakes it off with the speed, down to `floor`. Nothing goes to friends: everybody works it out from how the things move. Something new on the ice gets its snow in `swAll`
- `icCooler(t)`: the box you own at its size, `ICBX`; the sixth number of `io` tells friends which
