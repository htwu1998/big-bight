# boards, banners and letters for the big store and the pro shop
exec(open('/root/bl/signs.py').read().split("for l in('en','zh'):\n    main(l)")[0])
GR=(24,58,40);CR=(243,233,207);GO=(226,176,84);NV=(14,34,50)
def tree(d,cx,y,s,c):
    for k in range(4):q=s*(.34+.22*k);d.polygon([(cx,y+k*s*.42),(cx-q,y+k*s*.42+s*.72),(cx+q,y+k*s*.42+s*.72)],fill=c)
    d.rectangle((cx-s*.09,y+s*1.95,cx+s*.09,y+s*2.3),fill=c)
def wavel(d,x0,x1,y,a,c,w):
    import math;d.line([(x,y+a*math.sin((x-x0)/58)) for x in range(int(x0),int(x1),6)],fill=c,width=w,joint='curve')
def lodge(l):
    W,H=2200,760;im=Image.new('RGB',(W,H),GR);d=ImageDraw.Draw(im);d.rounded_rectangle((22,22,W-22,H-22),40,outline=CR,width=12);d.rounded_rectangle((46,46,W-46,H-46),26,outline=GO,width=4)
    tree(d,230,170,150,CR);tree(d,W-230,170,150,CR)
    if l=='en':put(im,text('COAST & TIMBER',SL,270,8),W/2,110,CR,1420);put(im,text('OUTDOORS',OS,170,64),W/2,392,GO,1180)
    else:put(im,text('海岸与山林',ZH,270,40),W/2,92,CR,1440);put(im,text('户外大卖场',ZQ,170,56),W/2,392,GO,1180)
    for k in range(3):wavel(d,430,W-430,618+k*26,9,CR if k!=1 else GO,7)
    worn(im,5,.10).save(T+f'lodge_{l}.png')
def banner(n,l,bg,a,b,fish,fw=.86):
    W,H=600,1100;im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);d.rectangle((16,16,W-17,H-17),outline=CR,width=7);f=Image.open(T+fish+'.png').convert('RGBA');f=f.rotate(34,expand=True,resample=Image.BICUBIC);f.thumbnail((int(W*fw),520));im.paste(f,(W//2-f.width//2,300),f)
    put(im,text(a,SL if l=='en' else ZH,120,4),W/2,90,CR,W*.80);put(im,text(b,OS if l=='en' else ZQ,90,8),W/2,900,GO,W*.80);im.save(T+f'ban_{n}_{l}.png')
def pro(l):
    W,H=1700,260;im=Image.new('RGB',(W,H),NV);put(im,text('RAIL RODS   TWO-SPEED REELS   TUNA JIGS' if l=='en' else '船舷竿    双速轮    金枪鱼铁板',OS if l=='en' else ZQ,112,6),W/2,58,GO,W*.92);im.save(T+f'pro_line_{l}.png')
    W,H=720,980;im=Image.new('RGB',(W,H),(236,230,212));d=ImageDraw.Draw(im);d.rectangle((18,18,W-19,H-19),outline=NV,width=10);put(im,text('KNOTS TIED FREE' if l=='en' else '免费绑线',OS if l=='en' else ZQ,110,2),W/2,70,NV,W*.80);f=Image.open(T+'marlin.png').convert('RGBA');f.thumbnail((620,400));im.paste(f,(W//2-f.width//2,300),f);put(im,text('OPEN TILL THE BOATS LEAVE' if l=='en' else '开到船出海为止',OS if l=='en' else ZQ,80,2),W/2,760,(176,52,30),W*.82);im.save(T+f'pro_post_{l}.png')
for l in('en','zh'):
    lodge(l);banner('a',l,(120,40,24),'BASS' if l=='en' else '鲈鱼','EVERY RIG' if l=='en' else '钓组齐全','largemouth');banner('b',l,(22,64,86),'TROUT' if l=='en' else '鳟鱼','LAKE & RIVER' if l=='en' else '湖与河','rainbow');banner('c',l,(24,58,40),'OCEAN' if l=='en' else '海钓','START HERE' if l=='en' else '从这开始','yellowtail');pro(l)
# one font file with just the letters the big metal sign needs
from fontTools.subset import Subsetter,Options
o=Image.new('RGB',(2200,1500),'#666');y=0
for l in('en','zh'):
    i=Image.open(T+f'lodge_{l}.png').resize((1090,376));o.paste(i,(0 if l=='en' else 1100,0));x=0 if l=='en' else 1100
    for k in 'abc':i=Image.open(T+f'ban_{k}_{l}.png').resize((300,550));o.paste(i,(x,390));x+=310
    i=Image.open(T+f'pro_line_{l}.png').resize((1000,153));o.paste(i,(0 if l=='en' else 1100,950));i=Image.open(T+f'pro_post_{l}.png').resize((290,394));o.paste(i,(0 if l=='en' else 1100,1106))
f=Image.open(T+'bluefin.png');f.thumbnail((700,390));o.paste(f,(320,1106),f);o.save('/root/ui/signs2.jpg',quality=85)
print(one(ZQ[ord('深')]),one(ZQ[ord('蓝')]),one(ZQ[ord('钓')]),one(ZQ[ord('海')]),one(ZQ[ord('专')]),one(ZQ[ord('营')]),one(ZQ[ord('店')]))
