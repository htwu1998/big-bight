# The places where pairs of pictures (000a.png, 000b.png) differ most, cut out three times as large: a | b | difference times four. differ.py folder [how many]. Needs Pillow and numpy
import sys, glob, os
import numpy as np
from PIL import Image, ImageDraw
d = sys.argv[1].rstrip('/'); n = int(sys.argv[2]) if len(sys.argv) > 2 else 12; R = []; B = 60
for f in sorted(glob.glob(d + '/*a.png')):
    a, b = (np.asarray(Image.open(g).convert('RGB')).astype(int) for g in (f, f.replace('a.png', 'b.png'))); q = np.abs(a - b).max(2) > 24; H, W = q.shape
    c = q[:H // B * B, :W // B * B].reshape(H // B, B, W // B, B).sum((1, 3)); R += [(c[y, x], f, x * B + B // 2, y * B + B // 2) for y, x in zip(*np.nonzero(c))]
R.sort(reverse=True); O = []
for v, f, x, y in R[:n]:
    a, b = (Image.open(g).convert('RGB') for g in (f, f.replace('a.png', 'b.png'))); W, H = a.size; x0 = min(max(0, x - 50), W - 100); y0 = min(max(0, y - 40), H - 80); A, C = (i.crop((x0, y0, x0 + 100, y0 + 80)) for i in (a, b))
    D = Image.fromarray(np.clip(np.abs(np.asarray(A).astype(int) - np.asarray(C)) * 4, 0, 255).astype(np.uint8)); r = Image.new('RGB', (900, 240)); [r.paste(i.resize((300, 240), Image.NEAREST), (300 * k, 0)) for k, i in enumerate((A, C, D))]; ImageDraw.Draw(r).text((6, 4), f'{os.path.basename(f)[:3]} at {x},{y}: {v} points', fill=(255, 255, 0)); O.append(r)
if not O: sys.exit('no point differs')
S = Image.new('RGB', (1800, 240 * ((len(O) + 1) // 2))); [S.paste(r, (i % 2 * 900, i // 2 * 240)) for i, r in enumerate(O)]; S.save(d + '.jpg', quality=88); print(len(O), 'places on', os.path.relpath(d + '.jpg'))
