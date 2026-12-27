# All pictures of a folder on one sheet: sheet.py folder [columns] [width of one]. Needs Pillow. The names are the lines of list.txt
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1].rstrip('/'); c = int(sys.argv[2]) if len(sys.argv) > 2 else 6; w = int(sys.argv[3]) if len(sys.argv) > 3 else 300
F = sorted(glob.glob(d + '/*.jpg') + glob.glob(d + '/*.png')); T = open(d + '/list.txt').read().split('\n') if os.path.exists(d + '/list.txt') else [os.path.basename(f) for f in F]
if not F: sys.exit('no pictures in ' + d)
a = Image.open(F[0]); h = round(w * a.height / a.width); S = Image.new('RGB', (c * w, ((len(F) - 1) // c + 1) * h))
for i, f in enumerate(F):
    q = Image.open(f).convert('RGB'); q.thumbnail((w, h), Image.LANCZOS); m = Image.new('RGB', (w, h)); m.paste(q, ((w - q.width) // 2, (h - q.height) // 2)); t = T[i][:w // 6] if i < len(T) else ''
    if t: g = ImageDraw.Draw(m); g.rectangle((0, 0, 7 + 6 * len(t), 14), fill=(0, 0, 0)); g.text((4, 2), t, fill=(255, 255, 0))
    S.paste(m, (i % c * w, i // c * h))
S.save(d + '.jpg', quality=88); print(len(F), 'pictures on', os.path.relpath(d + '.jpg'))
