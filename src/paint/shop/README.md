# The local shop's picture

`pov/shop_bait_en.webp` and `pov/shop_bait_zh.webp` are drawn by a path tracer, modeled on photos of a mountain tackle shop: rusty standing-seam roof, cedar shingles, plank skirt. All names, signs and posters are our own. No real shop or brand is on it.

1. `node cut.mjs` cuts the game's own fish and lures out for the windows
2. `python signs.py` paints the boards, posters and neon in both languages (letters from npm: `@fontsource/yellowtail alfa-slab-one oswald ma-shan-zheng noto-serif-sc zcool-qingke-huangyou`)
3. `python front.py en en.png 1400 64` draws it. Needs `pip install bpy` with Python 3.11 and takes about six minutes on two cores
4. Scale to 1200 by 558 and save as webp

The scripts expect to live in `/root/bl`. Change the paths at the top if they do not.
