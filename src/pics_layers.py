# takes one person's pictures apart: skin, clothes (inner and outer), hair. Glasses and necklaces are painted out: the game makes real ones.
# Numbers are places in the 1500 x 1500 picture. Read by pics.py after A (pictures) and LM (landmarks)
from PIL import ImageDraw
import warnings;warnings.filterwarnings('ignore')
def poly(*P):
    m=Image.new('L',(N,N));d=ImageDraw.Draw(m)
    for p in P:d.polygon([tuple(q) for q in p],fill=255)
    return np.asarray(m)>0
def line(P,w):
    m=Image.new('L',(N,N));ImageDraw.Draw(m).line([tuple(q) for q in P],fill=255,width=w,joint='curve')
    for q in P:ImageDraw.Draw(m).ellipse([q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2],fill=255)
    return np.asarray(m)>0
box=lambda x0,y0,x1,y1:poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
def curve(P,n=12):
    # a smooth line through a few points
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for t in np.arange(n)/n:o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
SH=[(0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
def grow(m,k):
    # k steps, square and diamond in turn
    a=m.copy()
    for i in range(k):
        if i%2:a=cross(a);continue
        o=a.copy();o[1:]|=a[:-1];o[:-1]|=a[1:];a=o.copy();a[:,1:]|=o[:,:-1];a[:,:-1]|=o[:,1:]
    return a
def cross(a):
    o=a.copy();o[1:]|=a[:-1];o[:-1]|=a[1:];o[:,1:]|=a[:,:-1];o[:,:-1]|=a[:,1:];return o
def reach(seed,m):
    # all of m that hangs together with the seed: found on a coarse picture, then a few fine steps
    q=np.asarray(Image.fromarray((m*255).astype('u1')).resize((N//3,N//3),Image.BOX))>170;e=np.asarray(Image.fromarray((seed*255).astype('u1')).resize((N//3,N//3),Image.BOX))>0;e&=q
    while 1:
        g=grow(e,1)&q
        if (g==e).all():break
        e=g
    o=np.asarray(Image.fromarray((e*255).astype('u1')).resize((N,N),Image.NEAREST))>127
    for _ in range(4):o=grow(o|seed,1)&m
    return o
shrink=lambda m,k:~grow(~m,k)
def fill1(a,known,it):
    # unknown places take the colour of their nearest known neighbours, ring by ring
    a=np.where(known[...,None] if a.ndim==3 else known,a,0).astype('f4');k=known.copy();ex=lambda q:q[...,None] if a.ndim==3 else q
    ys,xs=np.where(~k&grow(k,min(it,60)));
    if not len(ys):return a,k
    y0,y1,x0,x1=max(ys.min()-2,0),ys.max()+3,max(xs.min()-2,0),xs.max()+3;s=a[y0:y1,x0:x1].copy();q=k[y0:y1,x0:x1].copy()
    for _ in range(it):
        c=np.zeros(q.shape,'f4');t=np.zeros_like(s)
        for u,v in SH:
            w=.7 if u and v else 1.;c+=w*np.roll(q,(u,v),(0,1));t+=w*np.roll(s*ex(q),(u,v),(0,1))
        n_=~q&(c>0)
        if not n_.any():break
        s[n_]=t[n_]/(c[n_][:,None] if a.ndim==3 else c[n_]);q|=n_
    a[y0:y1,x0:x1]=s;k[y0:y1,x0:x1]=q;return a,k
def fill(a,known,it):
    # the same at half the size, which is soft enough for what is only made up
    f=a.astype('f4');e=(lambda q:q[...,None]) if a.ndim==3 else (lambda q:q);w=known.astype('f4');b=lambda q:q[0::2,0::2]+q[1::2,0::2]+q[0::2,1::2]+q[1::2,1::2];c=b(w);v=b(np.where(e(known),f,0))/np.maximum(e(c),1);v,k=fill1(v,c>0,it//2)
    up=lambda q:np.asarray(Image.fromarray(q.astype('f4')).resize((N,N),Image.BILINEAR));o=np.stack([up(v[...,i]) for i in range(3)],-1) if a.ndim==3 else up(v);k=np.repeat(np.repeat(k,2,0),2,1);g=known|k;return np.where(e(known),f,np.where(e(k),o,0)),g
gb=lambda m,r:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype('f4')/255
def erase(v,m,al=None,hold=None):
    a=np.asarray(A[v]).astype('f4')/255;op=a[...,3]>.5;b,_=fill(a[...,:3],shrink(op,3)&~m&(~hold if hold is not None else True),90);s=np.stack([gb(b[...,i],3) for i in range(3)],-1);w=gb(m.astype('f4'),1.5)[...,None];w=np.where(m[...,None],1,w*op[...,None]);c=a[...,:3]*(1-w)+(b*.35+s*.65)*w
    A[v]=Image.fromarray((np.concatenate([c,a[...,3:] if al is None else al[...,None]],-1)*255).clip(0,255).astype('u1'),'RGBA')
rgbv=lambda v:np.asarray(A[v]).astype('f4')[...,:3]/255
# ── painted things out
NECK={}
if n=='redstripe':
    c=rgbv('front');m=(c.mean(-1)<.42)&box(684,158,812,206);erase('front',hold=c.mean(-1)<.60,m=grow(shrink(grow(m,2),2),5)|box(683,162,700,182)|box(800,162,812,180))
if n=='pinkromper':
    yy,xx=np.mgrid[0:N,0:N].astype('f4')
    for v in('front','back'):
        c=rgbv(v);a=np.asarray(A[v])[...,3]/255.;e=np.abs(xx-750)<78*np.sqrt(np.clip(1-((150-yy)/82)**2,0,1));top=yy<128;al=np.where(top,np.where(e,1.,0.),a);al=np.where(yy<150,gb(al,1.5),al)
        g=((c.max(-1)-c.min(-1)<.10)|(c.mean(-1)<.13))&box(676,40,824,135);g=grow(g,3)&box(676,40,824,135);erase(v,g|(top&(a<.6))|(top&~shrink(a>.5,4)),al)
    ch=curve([(700,296),(707,314),(727,336),(748,352),(770,334),(791,314),(800,296)]);erase('front',line(ch,9)|line([(750,358),(751,359)],22));NECK=dict(k='chain',f=ch[::4],p=(750,358))
if n=='whitedress':
    ch=curve([(709,318),(718,328),(735,340),(752,345),(768,338),(784,324),(800,306)]);erase('front',line(ch,7)|line([(752,346),(753,348)],12));NECK=dict(k='chain',f=ch[::4],p=(752,347))
if n=='gold':
    i_=curve([(702,300),(704,325),(712,355),(728,384),(748,398),(768,392),(784,370),(794,335),(797,300)]);o_=curve([(695,310),(695,350),(699,400),(706,460),(715,505),(728,535),(748,546),(767,536),(778,510),(787,460),(796,400),(803,350),(802,310)])
    erase('front',(line(i_,13)|line(o_,15))&poly([(660,290),(840,290),(840,560),(660,560)]));erase('back',box(706,288,792,304));NECK=dict(k='pearl',f=i_,g=o_)
if n=='blackcap':NECK=dict(k='button',q=[(861,545),(866,606),(873,666),(877,717)])
if n=='nautical':
    # the pattern in the middle of the top stays plain
    c=rgbv('front');m=box(722,494,782,532)&(c[...,0]-c[...,2]>.06);erase('front',grow(m,4))
# ── what is skin, what is cloth, what is hair
def tone(v):
    c=rgbv(v);L=LM[v];P=[]
    for s in('left_','right_'):
        for p,q,t in(('leg','foot',.5),('leg','foot',.75),('forearm','hand',.5),('shoulder_1','forearm',.7)):P.append(L[s+p][0]*(1-t)+L[s+q][0]*t)
    if n in('blackcap','gold'):P=[F0['nose'][:,:].mean(0)+(s*32,8) for s in(-1,1)]+[(735,290),(750,290)]
    S_=np.array([c[int(y)-4:int(y)+5,int(x)-4:int(x)+5].reshape(-1,3).mean(0) for x,y in P]);f=lambda c:np.stack([np.log(c[...,0]+.03)-np.log(c[...,1]+.03),np.log(c[...,1]+.03)-np.log(c[...,2]+.03)],-1);med=np.median(f(S_),0);lm=np.median(S_.mean(1));lum=c.mean(-1);d=f(c)-med;e=np.log((lum+.03)/lm)
    return np.exp(-((d[...,0]+e*.12)/.10)**2-((d[...,1]+e*.16)/.24)**2)*(lum>.2),lum,c
F0=LM['front'];chin_=F0['contour'][:,1].max();CL={};SK={}
AUTO=dict(bluestripe=dict(front=[(380,535),(630,860)],back=[(385,545),(630,860)]),blackdress=dict(front=[(285,1015)],back=[(300,1015)]),polkadot=dict(front=[(285,530),(610,925)],back=[(280,540),(610,925)]),whitedress=dict(front=[(292,992)],back=[(292,1010)]),redstripe=dict(front=[(285,552),(612,875)],back=[(270,552),(612,875)]),blackcap=dict(front=[(290,1400)],back=[(290,1400)]),pinkromper=dict(front=[(300,885)],back=[(300,885)]),gold=dict(front=[],back=[]),nautical=dict(front=[(385,645),(640,862)],back=[(430,600),(636,862)]))
# hair: where to look, and how light it may be
HAIR=dict(bluestripe=((620,560,880),.40),blackdress=((620,560,880),.40),polkadot=((640,275,860),.50),whitedress=((600,450,900),.50),redstripe=((620,400,880),.60),blackcap=((620,480,880),.36),pinkromper=((620,515,880),.50),gold=((650,285,850),.52),nautical=((610,545,890),.45))[n]
for v in('front','back'):
    sk,lum,c=tone(v);SK[v]=sk;op=np.asarray(A[v])[...,3]>127;inn=shrink(op,4);yy,xx=np.mgrid[0:N,0:N];ch=c.max(-1)-c.min(-1)
    (hx0,hy1,hx1),hl=HAIR;h=(lum<hl)&((sk<.45)|(lum<hl*.86)|(yy<LM['front']['leye'][:,1].mean()-14))&(c[...,0]>=c[...,2]-.012)&(xx>hx0)&(xx<hx1)&(yy<hy1);
    if n=='pinkromper':h&=~((lum>.40)&(ch<.16))
    if n in('redstripe','polkadot'):h&=(c[...,0]-c[...,1]<.30)&((yy<300)|(c[...,1]-c[...,2]>.015))
    if n=='redstripe':h&=(yy<296)|((xx>770)==(v=='front'))&((v=='front')|(xx<712))
    if n not in('nautical','blackcap'):h&=(yy<375)|(np.abs(xx-750)<112)
    if n=='nautical':h&=(yy<330)|(((xx<712)==(v=='front'))&((v=='front')|(xx>852)))
    if n=='bluestripe' and v=='front':h&=yy<340
    if n=='blackdress':h&=(poly([(600,40),(900,40),(900,296),(845,318),(800,300),(792,250),(705,250),(700,300),(655,318),(600,296)]) if v=='front' else poly([(600,40),(900,40),(900,300),(848,312),(842,400),(826,440),(790,470),(750,478),(705,470),(676,440),(660,400),(652,312),(600,300)]))
    if n=='blackcap':h&=(poly([(640,170),(690,170),(720,300),(655,322),(630,322)],[(860,170),(810,170),(790,300),(845,322),(870,322)]) if v=='front' else poly([(640,176),(715,182),(780,184),(860,176),(870,320),(842,330),(836,390),(815,440),(780,468),(745,474),(705,466),(672,430),(655,390),(650,330),(630,320)]))
    if v=='back':h|=op&(yy<{'gold':226,'redstripe':240,'nautical':262,'polkadot':262}.get(n,255))&(n!='blackcap')
    else:h|=op&(yy<F0['leye'][:,1].mean()-70)&(lum<hl+.12)&(n!='blackcap')
    if v=='front':
        fc=np.zeros((N,N),bool)
        for k in('leye','reye','lips'):fc|=grow(poly(F0[k]),7)
        for k in('lbrow','rbrow'):fc|=grow(poly(F0[k]),4)
        e_=F0['contour'];cc=e_.mean(0);fc|=poly((e_-cc)*.86+cc)&(yy>F0['leye'][:,1].mean()-6)
        fc|=poly([(712,chin_-34),(788,chin_-34),(797,chin_+10),(797,360),(706,360),(706,chin_+10)])
        h&=~fc
    h=grow(shrink(grow(h&inn,5),6),1);seed=shrink(h,6)
    h=reach(seed,h)
    if n=='nautical' and v=='front':h&=(yy<425)|(xx<664)
    # hair that goes on behind her shoulders ends there in the front view
    if n not in('nautical','redstripe','whitedress') and v=='front':h&=yy<290
    # cloth
    if n=='pinkromper':
        with np.errstate(all='ignore'):t=np.log(c[...,1]+.03)-np.log(c[...,2]+.03)
        k_=(gb(np.clip(t*2+.3,0,1),1.5)<.3+2*.075)&(lum>.30)&(xx>560)&(xx<940)
    elif n=='gold':k_=np.zeros((N,N),bool)
    else:k_=(sk<.42)&((n=='redstripe')&(c[...,0]-c[...,1]>.24)&(c[...,1]<c[...,2]+.08)|(lum>.36)|(c[...,2]>c[...,0])|(n in('blackdress','blackcap'))|((n=='polkadot')&(ch<.09)))
    m=np.zeros((N,N),bool)
    for y0,y1 in AUTO[n][v]:m|=k_&(yy>=y0)&(yy<=y1)&(((xx>540)&(xx<960))|(n=='blackcap'))
    if n=='pinkromper' and v=='front':m&=~box(673,296,831,374)
    if n=='blackcap' and v=='front':m&=~poly([(664,296),(697,300),(697,333),(680,364),(646,424),(650,385),(658,345)],[(806,300),(836,296),(843,345),(852,385),(857,424),(830,370),(806,333)],[(703,280),(799,280),(799,334),(750,346),(703,334)])
    if n=='nautical' and v=='front':m|=box(668,418,836,560)&inn
    if n=='whitedress' and v=='back':m|=box(838,300,868,600)&inn&~h
    m&=inn&~h;m=grow(shrink(m,1),1);seed=shrink(m,8)
    if n=='redstripe' and v=='front':seed|=(line([(703,299),(747,392)],9)|line([(794,302),(753,392)],9))&~h;m|=seed
    if n=='polkadot':seed|=m&box(690,285,810,420)
    seed=reach(seed,m)
    m=shrink(grow(seed,5),5)&~h;o=np.zeros((N,N),bool);sl=[(250,700),(300,960)]
    if n=='gold':
        if v=='front':
            o=poly([(697,296),(692,312),(668,328),(672,360),(676,400),(672,450),(676,500),(680,560),(682,600),(682,652),(660,658),(572,660),(565,700),(520,760),(300,960),(250,700),(560,280)],[(880,322),(890,345),(893,355),(885,380),(872,405),(862,425),(850,450),(845,480),(838,505),(832,530),(828,560),(822,590),(818,620),(815,650),(925,660),(935,700),(980,760),(1200,960),(1250,700),(940,280)]);m=poly([(600,402),(676,402),(695,412),(720,422),(750,425),(780,421),(810,410),(835,393),(842,385),(846,400),(852,420),(900,440),(960,1352),(540,1352)],[(836,324),(844,324),(843,392),(835,394)])
        else:o=poly([(560,280),(700,303),(720,304),(750,312),(780,304),(800,302),(940,280),(1250,700),(1200,960),(980,760),(930,700),(922,655),(870,662),(628,662),(580,655),(570,700),(520,760),(300,960),(250,700)]);m=box(540,440,960,1352)
        o&=~h
        if v=='back':o&=~((xx<676)&(yy<330))
    if n=='blackcap':
        o=(poly([(668,300),(668,312),(662,335),(655,370),(648,400),(644,425),(642,470),(647,520),(650,560),(648,600),(645,640),(640,680),(636,739),(560,742),(520,760),(300,960),(250,700),(560,290)],[(832,300),(842,320),(848,360),(855,400),(858,430),(860,470),(858,520),(857,560),(860,600),(864,650),(868,700),(871,739),(940,742),(980,760),(1200,960),(1250,700),(940,290)]) if v=='front' else poly([(560,290),(940,290),(1250,700),(1200,960),(980,760),(920,742),(750,733),(580,742),(520,760),(300,960),(250,700)]))&~h
        m&=~shrink(o,45);cap=poly([(640,40),(860,40),(828,176),(812,160),(790,143),(750,132),(710,143),(688,160),(672,176)]) if v=='front' else poly([(640,40),(860,40),(826,174),(790,184),(715,182),(674,177)]);m=(m&~cap&(yy>200))|cap;h&=~cap
    # holes are closed, and under hair that lies on it the cloth goes on
    def shut(m,r):
        q=np.asarray(Image.fromarray((m*255).astype('u1')).resize((N//4,N//4),Image.BOX))>127;e=np.zeros_like(q);e[0]=e[-1]=1;e[:,0]=e[:,-1]=1
        while 1:
            g=grow(e,1)&~q;g|=e
            if (g==e).all():break
            e=g
        big=np.asarray(Image.fromarray((~e*255).astype('u1')).resize((N,N),Image.BILINEAR))>127;return m|(big&grow(m,r))
    if n!='blackcap':m=shut(m,40)&~o
    if n=='whitedress' and v=='front':wd_=poly([(630,296),(690,296),(722,330),(734,560),(636,560),(626,420)])&inn;m|=wd_
    if n=='nautical' and v=='front':m|=box(634,398,720,560)&inn
    if v=='back':
        y_=dict(bluestripe=462,blackdress=304,pinkromper=452,blackcap=300,whitedress=9999).get(n,9999);um=h&(yy>y_)
        if n=='blackcap':o|=um
        else:m|=um
    # hair is grown by the game (75m-hair): here the cloth under it is made whole, line by line, from what is left and right of it
    un=grow(h,7)&(m|o)&(yy>270)
    if n=='whitedress':un|=m&(yy>270)&(((yy<640)&((lum<.52)|(sk>.55)))&((xx>800)|(v=='front')&(xx<740))|(lum<.46)|(yy>600)&(c[...,0]-c[...,2]>.10))
    if n in('bluestripe','pinkromper'):un|=grow(m&(yy>270)&(yy<700)&((lum<.56)&(c[...,0]>c[...,2]+.02)|(n=='bluestripe')&(c[...,0]>c[...,2]+.03))&(v=='back'),4)&m
    if n not in('blackcap','blackdress','gold','polkadot','redstripe'):un|=grow(m&(yy>270)&(yy<340)&(lum<.55),3)&m
    if n=='whitedress' and v=='front':un|=wd_&((lum<.62)|(sk>.4))
    if n=='nautical' and v=='front':un|=box(620,398,720,560)&m&((lum<.40)&(c[...,0]>c[...,2]))
    if un.any():
        if n=='whitedress':un=grow(un,6)&m
        a_=np.asarray(A[v]).astype('f4')/255;okc=(m|o)&~un&inn;okc=shrink(okc,2);mid=np.array([np.median(a_[...,i][okc&(o if n=='blackcap' else m)]) for i in range(3)])
        for y in np.where(un.any(1))[0]:
            kx=np.where(okc[y])[0];ux=np.where(un[y])[0]
            if len(kx)<=50:a_[y,ux,:3]=mid
            else:
                for i in range(3):
                    sm_=np.convolve(np.pad(a_[y,kx,i],4,mode='edge'),np.ones(9)/9,'valid');a_[y,ux,i]=np.interp(ux,kx,sm_)
        bl=np.asarray(Image.fromarray((a_[...,:3]*255).clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(2.2))).astype('f4')/255;a_[...,:3]=np.where(un[...,None],bl,a_[...,:3]);A[v]=Image.fromarray((a_*255).clip(0,255).astype('u1'),'RGBA')
    # below the head no hair is left in the picture: where there is no cloth it is skin
    a_=np.asarray(A[v]).astype('f4')/255;sk_=np.median(a_[(sk>.7)&inn&(yy>chin_+30)&(yy<700)&~grow(h,8)][:,:3],0);q_=grow(h,10)&(yy>262)&~(m|o);w_=(gb(q_.astype('f4'),2)*~(m|o))[...,None];a_[...,:3]=a_[...,:3]*(1-w_)+sk_*w_;A[v]=Image.fromarray((a_*255).clip(0,255).astype('u1'),'RGBA')
    h&=yy<266
    # the face goes on as skin under the hair; what colour the hair is goes along as a number
    if v=='front':
        a_=np.asarray(A[v]).astype('f4')/255;q_=h&inn;HCOL=np.array([np.median(a_[...,i][q_]) for i in range(3)]) if n!='blackcap' else np.array([.115,.105,.105]);ho=grow(h,9)&(yy>90)&(yy<330)&~m&~o;fm_=F0['contour'][:,0].mean();ey_=F0['leye'][:,1].mean();fw_=np.ptp(F0['contour'][:,0])/2;edge=((yy<ey_-34)|(np.abs(xx-fm_)>fw_*.80))&(yy<chin_-8);bad=grow(edge&inn&((sk<.55)|(lum<.50)),4)&(yy>90);ho|=bad&~m&~o;hh_=ho|h;ck_=inn&~grow(hh_,6)&(yy>ey_+10)&(yy<chin_-22)&(np.abs(xx-fm_)<fw_*.62)&~m&~o;b_=np.median(a_[...,:3][ck_],0) if ck_.sum()>200 else np.median(a_[...,:3][inn&~hh_&(yy>120)&(yy<330)&~m&~o],0);print('cheek',(b_*255).round(),int(ck_.sum()));w_=gb(grow(ho,2).astype('f4'),3)[...,None];a_[...,:3]=a_[...,:3]*(1-w_)+b_*w_;A[v]=Image.fromarray((a_*255).clip(0,255).astype('u1'),'RGBA')
    if n not in('gold','blackcap'):
        hy0=int(LM[v]['root'][0][1])+40;L_=np.where(m,yy,0)[hy0:].max(0);cx_=np.where(L_>0)[0]
        if len(cx_):
            h_=L_[cx_].astype(float);k=25;pp=np.pad(h_,k,mode='edge');med=np.array([np.median(pp[i:i+2*k+1]) for i in range(len(h_))]);med=np.convolve(np.pad(med,12,mode='edge'),np.ones(25)/25,'valid');hem=np.zeros(N);hem[cx_]=med;col=np.zeros(N,bool);col[cx_]=1;bd_=col[None]&(yy>hem[None]-34-46*(np.abs(xx-750)<60))&(yy<=hem[None]+22)&(yy>hy0);a_=np.asarray(A[v]).astype('f4')/255;m=(m|(bd_&(yy<=hem[None])&(a_[...,3]>.5))|(bd_&(yy<=hem[None])))&~(col[None]&(yy>hem[None])&(yy>hy0));new=bd_&(a_[...,3]<.6);cc_,_=fill(a_[...,:3],shrink(a_[...,3]>.98,3)&m,46);a_[...,:3]=np.where(new[...,None],cc_,a_[...,:3]);a_[...,3]=np.where(new,1,a_[...,3]);A[v]=Image.fromarray((a_*255).clip(0,255).astype('u1'),'RGBA');inn=shrink(a_[...,3]>.5,4)
    # past the edge of the figure each layer goes on
    q=[fill(np.where(p,1.,0.).astype('f4'),inn,11)[0]>.5 for p in (m,o,h)]
    CL[v]=np.stack([gb(p.astype('f4'),2.4) for p in q],-1)
if '--layers' in sys.argv:
    o=[]
    for v in('front','back'):
        c=rgbv(v)*(np.asarray(A[v])[...,3:]/255.)+.35*(1-np.asarray(A[v])[...,3:]/255.);r=c*.45;k=CL[v]
        for i,q in enumerate(((0,1,.2),(1,.5,0),(.4,.5,1))):r=np.where(k[...,i:i+1]>.5,r*.6+np.array(q)*.4,r)
        o+=[c[40:1460,400:1100],r[40:1460,400:1100]]
    Image.fromarray((np.concatenate(o,1)*255).clip(0,255).astype('u1')).save(f'{S}shots/lay_{n}.png')

# ── the side picture: the ear, the hairline and the cheek come from here. SD: her left side, SM: where hair is, SDR/SMR: her right side
def side():
    c=rgbv('side').copy();al=np.asarray(A['side'])[...,3]>127;yy,xx=np.mgrid[0:N,0:N];(_,hl)=HAIR;lum=c.mean(-1);w=np.where(al[60:420].any(0))[0];x0,x1=w.min(),w.max()
    # glasses, and the cap
    G_=np.zeros((N,N),bool)
    if n=='redstripe':ex_=LM['side']['leye'][:,0].mean();G_=grow((lum<.34)&(c[...,0]-c[...,2]<.10)&(yy>140)&(yy<212)&(xx<ex_+150),4)&(yy>132)&(yy<216)&(xx<ex_+154)
    if n=='pinkromper':G_=grow((c.max(-1)-c.min(-1)<.09)&(lum<.45)&(yy<150),4)&(yy<156)
    if G_.any():c,_=fill(c,shrink(al,2)&~G_,60)
    lum=c.mean(-1);h=al&(lum<hl)&(yy<620)
    if n=='gold':h&=(yy<285)
    if n in('redstripe',):h&=(c[...,0]-c[...,2]>.12)
    if n in('blackdress','blackcap','polkadot','whitedress','bluestripe','nautical','pinkromper'):h&=(yy<300)|(xx>x0+(x1-x0)*.45)
    # eyes and brows are not hair, nor is the shade under the jaw
    ex=LM['side']['leye'][:,0].mean();ey=LM['side']['leye'][:,1].mean();h&=~((np.hypot((xx-ex)/46.,(yy-ey+8)/36.)<1))
    h=grow(shrink(grow(h,3),5),2);lo=yy>ey+30;h=np.where(lo,grow(shrink(h,7),7)&h,h);s=shrink(h,5)&(yy<200)
    s=reach(s,h)
    ys_=LM['side']['leye'][:,1].mean();sl_=np.median(lum[(s==0)&al&(yy>ys_+20)&(yy<ys_+80)]);dk_=al&~s&(yy>ys_+24)&(yy<chin_+90)&(lum<sl_*.80)&(xx>LM['side']['leye'][:,0].mean()+40);c,_=fill(c,shrink(al,2)&~grow(dk_,3),40)
    return c,al,s
SC,SA,SH_=side()
# side and front are matched by the eyes and the mouth
_sl,_fl=LM['side']['lips'][:,1].mean(),LM['front']['lips'][:,1].mean();_se,_fe=LM['side']['leye'][:,1].mean(),(LM['front']['leye'][:,1].mean()+LM['front']['reye'][:,1].mean())/2;SA_=(_sl-_se)/(_fl-_fe);SB_=_se-SA_*_fe;print('side match',round(SA_,3),round(SB_,1))
if '--layers' in sys.argv:
    r=SC*.45;r=np.where(SH_[...,None],r*.6+np.array((.4,.5,1))*.4,r);Image.fromarray((np.concatenate([SC[40:540,520:980],r[40:540,520:980]],1)*255).clip(0,255).astype('u1')).save(f'{S}shots/lsd_{n}.png');sys.exit()
