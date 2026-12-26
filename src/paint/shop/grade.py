# lifts the middle tones a little, adds a touch of color, and saves the size the game shows
#   python grade.py in.png out.webp [lift] [color]
import sys
from PIL import Image, ImageEnhance
a,b=sys.argv[1:3];g=float(sys.argv[3]) if len(sys.argv)>3 else .88;k=float(sys.argv[4]) if len(sys.argv)>4 else 1.10
im=Image.open(a).convert('RGB').resize((1200,558),Image.LANCZOS)
im=im.point([round(255*(i/255)**g) for i in range(256)]*3)
ImageEnhance.Color(im).enhance(k).save(b,'WEBP',quality=84,method=6)
