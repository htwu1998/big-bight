# the painted boards and the things in the windows
import glob,io,os,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
from fontTools.ttLib import TTFont
F='/root/bl/fonts/node_modules/@fontsource/';T='/root/bl/tex/'
def ttf(pat,chars,out):
    fs=[]
    for f in glob.glob(F+pat):
        t=TTFont(f);c=t.getBestCmap()
        if any(ord(x) in c for x in chars):fs.append((t,set(c)))
    return fs
def one(f):
    o=T+os.path.basename(f)[:-6]+'.ttf'
    if not os.path.exists(o):
        t=TTFont(f);t.flavor=None;t.save(o)
    return o
YT=one(F+'yellowtail/files/yellowtail-latin-400-normal.woff2');SL=one(F+'alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2');OS=one(F+'oswald/files/oswald-latin-700-normal.woff2')
def zfont(pat):
    m={}
    for f in glob.glob(F+pat):
        t=TTFont(f)
        for c in t.getBestCmap():m.setdefault(c,f)
    return m
MS=zfont('ma-shan-zheng/files/*400-normal*.woff2');ZH=zfont('noto-serif-sc/files/*900-normal*.woff2');ZQ=zfont('zcool-qingke-huangyou/files/*400-normal*.woff2')
def text(s,font,size,track=0):
    # returns an L mask, drawn letter by letter so mixed font files work
    gl=[];x=0;hh=int(size*1.7)
    for c in s:
        p=font if isinstance(font,str) else one(font.get(ord(c),font[ord('一')]))
        f=ImageFont.truetype(p,size);w=f.getlength(c);gl.append((c,f,x));x+=w+track
    im=Image.new('L',(int(x+size),hh),0);d=ImageDraw.Draw(im)
    if isinstance(font,str) and not track:d.text((size*.3,size*.15),s,font=ImageFont.truetype(font,size),fill=255)
    else:
        for c,f,X in gl:d.text((X+size*.3,size*.15),c,font=f,fill=255)
    return im.crop(im.getbbox())
def put(im,m,cx,y,col,w=None):
    if w and m.width>w:m=m.resize((int(w),int(m.height*w/m.width)),Image.LANCZOS)
    im.paste(Image.new('RGB',m.size,col),(int(cx-m.width/2),int(y)),m);return m
def worn(im,seed,amt=.5):
    # chalky paint and small chips
    r=random.Random(seed);w,h=im.size;n=Image.effect_noise((w//3,h//3),60).resize((w,h)).filter(ImageFilter.GaussianBlur(3));veil=Image.new('RGB',(w,h),'#8a9196')
    im=Image.composite(veil,im,n.point(lambda v:int(max(0,(v-120))*amt)));d=ImageDraw.Draw(im)
    for _ in range(int(160*amt)):
        x,y=r.random()*w,r.random()*h;s=r.random()**3*7+1;d.ellipse((x,y,x+s*r.uniform(.5,2),y+s),fill=(70,66,60) if r.random()<.5 else (150,152,150))
    return im
def border(im,m,col,wd,notch):
    d=ImageDraw.Draw(im);w,h=im.size;p=[(m+notch,m),(w-m-notch,m),(w-m,m+notch),(w-m,h-m-notch),(w-m-notch,h-m),(m+notch,h-m),(m,h-m-notch),(m,m+notch)]
    d.line(p+[p[0],p[1]],fill=col,width=wd)
    for x,y in((m,m),(w-m,m),(m,h-m),(w-m,h-m)):
        d.arc((x-notch,y-notch,x+notch,y+notch),0 if x==m and y==m else 90 if y==m else 270 if x==m else 180,90 if x==m and y==m else 180 if y==m else 360 if x==m else 270,fill=col,width=wd)
AQ=(74,196,206);WH=(238,240,234);BK=(17,20,22)
def shadowed(im,m,cx,y,w=None,off=7):
    if w and m.width>w:m=m.resize((int(w),int(m.height*w/m.width)),Image.LANCZOS)
    put(im,m,cx+off,y+off,AQ);put(im,m,cx+off*.5,y+off*.5,AQ);put(im,m,cx,y,WH);return m.height
def scrolls(d,w,h,m,col):
    for sx,sy in((1,1),(-1,1),(1,-1),(-1,-1)):
        ox=m if sx>0 else w-m;oy=m if sy>0 else h-m
        for a,b,r in((52,34,22),(92,26,13),(30,72,13),(128,22,8)):
            X,Y=ox+sx*a,oy+sy*b;d.arc((X-r,Y-r,X+r,Y+r),20 if sx>0 else 200,320 if sx>0 else 500,fill=col,width=5)
def rodx(d,cx,y,s,col):
    # two crossed rods with their reels under the name
    for q in(-1,1):
        d.line([(cx-q*s,y+s*.20),(cx+q*s*.2,y-s*.06),(cx+q*s*1.05,y-s*.30)],fill=col,width=5,joint='curve');d.ellipse((cx-q*s*.86-15,y+s*.17-1,cx-q*s*.86+15,y+s*.17+29),outline=col,width=6)
def main(l):
    W,H=2048,560;im=Image.new('RGB',(W,H),BK);d=ImageDraw.Draw(im);border(im,26,WH,7,46);scrolls(d,W,H,40,WH);rodx(d,W/2,392,560,(170,176,176))
    if l=='en':
        shadowed(im,text('Harbor',YT,250),W/2-150,52,off=6);h=shadowed(im,text('BAIT & TACKLE',SL,176,6),W/2,236,1560,9)
    else:
        shadowed(im,text('码头',MS,205),W/2-330,44,off=6);h=shadowed(im,text('渔具小店',ZH,190,30),W/2+20,196,1500,9)
    f=Image.open(T+'yellowtail.png').convert('RGBA');f.thumbnail((400,150));im.paste(f,(W//2-f.width//2,H-f.height-22),f)
    worn(im,3,.55).save(T+f'main_{l}.png')
def board(l):
    W,H=1000,1180;im=Image.new('RGB',(W,H),(66,128,140));d=ImageDraw.Draw(im);d.rectangle((26,26,W-26,H-26),fill=BK);border(im,50,WH,6,44)
    if l=='en':
        shadowed(im,text('Harbor',YT,170),W/2-70,92,off=5);shadowed(im,text('BAIT & TACKLE',SL,104,3),W/2,238,790,6);put(im,text('LIVE BAIT DAILY',SL,72,6),W/2,470,WH,740);put(im,text('LICENSES',SL,122,8),W/2,952,WH,760)
    else:
        shadowed(im,text('码头',MS,176),W/2-90,86,off=5);shadowed(im,text('渔具小店',ZH,128,12),W/2,244,790,6);put(im,text('每天有活饵',ZH,92,10),W/2,462,WH,740);put(im,text('代办钓鱼证',ZH,122,8),W/2,952,WH,760)
    f=Image.open(T+'rainbow.png').convert('RGBA');f.thumbnail((800,330));im.paste(f,(W//2-f.width//2,612),f);worn(im,8,.4).save(T+f'board_{l}.png')
def poster(n,w,h,bg,lines,fish=None,fy=.5,fw=.8,edge=None):
    im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im)
    if edge:d.rectangle((8,8,w-9,h-9),outline=edge,width=8)
    if fish:
        f=Image.open(T+fish).convert('RGBA');f.thumbnail((int(w*fw),h));im.paste(f,(int(w/2-f.width/2),int(h*fy-f.height/2)),f)
    for s,f,z,y,c in lines:put(im,text(s,f,z,2),w/2,y,c,w*.86)
    im.save(T+n+'.png')
def L(l,a,b):return a if l=='en' else b
for l in('en','zh'):
    main(l);board(l);S=L(l,SL,ZH);O=L(l,OS,ZQ)
    poster(f'p_ice_{l}',520,560,(232,228,212),[(L(l,'BLOCK ICE','冰块'),O,130,50,(30,60,90)),(L(l,'SQUID','鱿鱼'),S,120,220,(170,50,34)),(L(l,'SOLD HERE','有售'),O,96,400,(30,60,90))],edge=(30,60,90))
    poster(f'p_rod_{l}',900,330,(34,40,30),[(L(l,'RODS & REELS','鱼竿渔轮'),S,120,60,(236,228,200)),(L(l,'SPOOLED WHILE YOU WAIT','现场上线'),O,64,216,(226,168,70))],edge=(236,228,200))
    poster(f'p_cal_{l}',520,420,(244,196,60),[(L(l,'CALICO','海带鲈'),S,96,28,(180,40,28)),(L(l,'IS ON','正开口'),S,84,310,(30,50,60))],'calico.png',.53,.86)
    poster(f'p_bait_{l}',860,250,(20,74,96),[(L(l,'FROZEN BAIT','冰鲜鱼饵'),S,120,52,(240,240,232))],edge=(240,240,232))
    poster(f'p_hrs_{l}',360,460,(240,238,228),[(L(l,'OPEN','营业'),O,96,36,(170,50,34)),(L(l,'4 AM','4 点'),O,120,150,(30,40,50)),(L(l,'TO DARK','到天黑'),O,80,320,(30,40,50))])
    im=Image.new('RGB',(640,300),(4,4,6));m=text(L(l,'OPEN','营业中'),L(l,OS,ZQ),190,16);m=m.resize((int(520 if l=='en' else 500),170),Image.LANCZOS);m2=Image.new('L',(m.width+20,m.height+20),0);m2.paste(m,(10,10));m=m2;e=ImageChops.subtract(m.filter(ImageFilter.MaxFilter(7)),m.filter(ImageFilter.MinFilter(5)));put(im,e,320,56,(255,60,40));d=ImageDraw.Draw(im);d.rounded_rectangle((24,24,616,276),40,outline=(60,120,255),width=11);im.save(T+f'neon_{l}.png')
o=Image.new('RGB',(2100,1650),'#777')
o.paste(Image.open(T+'main_en.png').resize((1040,284)),(0,0));o.paste(Image.open(T+'main_zh.png').resize((1040,284)),(1050,0));x=0
for n in('board_en','board_zh'):i=Image.open(T+n+'.png').resize((560,660));o.paste(i,(x,300));x+=570
for k in('ice','rod','cal','bait','hrs'):
    i=Image.open(T+f'p_{k}_en.png');i.thumbnail((400,300));o.paste(i,(1150+(300 if k in('cal','hrs') else 0),300 if k in('ice','cal') else 620 if k in('rod','hrs') else 860))
y=980;x=0
for k in('ice','rod','cal','bait','hrs'):i=Image.open(T+f'p_{k}_zh.png');i.thumbnail((380,300));o.paste(i,(x,y));x+=i.width+10
o.paste(Image.open(T+'neon_en.png').resize((480,225)),(0,1320));o.paste(Image.open(T+'neon_zh.png').resize((480,225)),(500,1320));o.save('/root/ui/signs.jpg',quality=85)
