# The three shop fronts

`pov/shop_<shop>_<language>.webp` (`bait` the local shop, `chain` the big outdoor store, `pro` the shop on the docks) are drawn by a path tracer. The local shop is modeled on photos of a mountain tackle shop. All names, signs and posters are our own. No real shop or brand is on them.

1. `node cut.mjs` and `node cut2.mjs` cut the game's own fish, lures, rods and reels out for the windows
2. `python signs.py`, `python signs2.py` and `python tank.py` paint the boards, banners, posters, neon and the fish tank, in both languages (letters from npm: `@fontsource/yellowtail alfa-slab-one oswald ma-shan-zheng noto-serif-sc zcool-qingke-huangyou`)
3. `python front.py en bait_en.png 1400 64` draws the local shop, `chain.py` and `pro.py` the other two (they borrow walls, trees and light from `front.py`, and `pro.py` borrows from `chain.py`). Needs `pip install bpy` with Python 3.11 and takes three to ten minutes a picture on two cores
4. `python grade.py bait_en.png ../../../pov/shop_bait_en.webp` scales to 1200 by 558, lifts the middle tones and saves. The big store used `.9`, the dock shop `.84`

The scripts expect to live in `/root/bl`. Change the paths at the top if they do not.
