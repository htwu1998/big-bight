# From the raw drawing to the game's picture: a little more sun, 1200 by 558, webp
import sys
from PIL import Image,ImageEnhance
for l in sys.argv[1:] or ('en','zh'):
    im=Image.open(f'/root/bl/{l}.png').convert('RGB').resize((1200,558),Image.LANCZOS)
    # lift the middle, keep the blacks
    im=im.point([min(255,round(255*(1.06*((v/255)**.88)-.018*(1-v/255)))) if v else 0 for v in range(256)]*3);im=ImageEnhance.Color(im).enhance(1.10)
    o=f'/home/claude/bb-front/pov/shop_bait_{l}.webp';im.save(o,quality=84,method=6);import os;print(o,os.path.getsize(o))
