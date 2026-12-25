import json,math,os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from boxes import *
from spots import SPT
Image.MAX_IMAGE_PIXELS=None
Q=8192;OUT='out/';os.makedirs(OUT,exist_ok=True)
my=lambda l:math.degrees(math.log(math.tan(math.pi/4+math.radians(l)/2)))
def mk(k):
    a,b,c,d=BOX[k];y0,y1=my(d),my(b);S=Q/(c-a);H=(d-b)*S*100/81.9 if k in('ca','socal') else (y0-y1)*S;lake=k in LAKE;big=k in('ca','socal')
    P=(lambda lo,la:((lo-a)*S,(d-la)*S*100/81.9)) if big else (lambda lo,la:((lo-a)*S,(y0-my(la))*S))
    dem=np.array(Image.open(f'raw/{k}_dem.tif')).astype(np.float32);h,w=dem.shape;s=np.asarray(Image.open(f'raw/{k}_sat.jpg').convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32);s0=s
    if big:
        nh=round(H/Q*w);ri=np.clip(np.round([(y0-my(d-(i+.5)/nh*(d-b)))/(y0-y1)*h-.5 for i in range(nh)]).astype(int),0,h-1);dem=dem[ri];s=s[ri];h=nh
    dem=np.nan_to_num(dem);g=Q/w
    load=lambda n:json.load(open(f'raw/{k}_{n}.json')) if os.path.exists(f'raw/{k}_{n}.json') else []
    def dp(p,e):
        if len(p)<3:return p
        p=np.asarray(p,float);keep=np.zeros(len(p),bool);keep[0]=keep[-1]=True;st=[(0,len(p)-1)]
        while st:
            i,j=st.pop()
            if j-i<2:continue
            u=p[j]-p[i];L=np.hypot(*u);q=p[i+1:j]-p[i];D=np.abs(q[:,0]*u[1]-q[:,1]*u[0])/L if L>1e-9 else np.hypot(q[:,0],q[:,1]);m=int(D.argmax())
            if D[m]>e:keep[i+1+m]=True;st+=[(i,i+1+m),(i+1+m,j)]
        return p[keep]
    def path(L,e,close=False,mn=0):
        o=[]
        for p in L:
            p=np.asarray(p,float)
            if mn and max(np.ptp(p[:,0]),np.ptp(p[:,1]))<mn:continue
            if close:  # split a ring in two, or its ends would hold each other
                n=len(p)//2;q=np.vstack([dp(p[:n+1],e),dp(p[n:],e)[1:]])
            else:q=dp(p,e)
            q=np.round(q).astype(int);s=f'M{q[0][0]} {q[0][1]}l';x,y=q[0];t=[]
            for X,Y in q[1:]:
                if X==x and Y==y:continue
                t.append(f'{X-x} {Y-y}'.replace(' -','-'));x,y=X,Y
            if len(t)<(2 if close else 1):continue
            o.append(s+' '.join(t).replace(' -','-')+('z' if close else ''))
        return ''.join(o)
    def contour(A,v):
        """closed rings around everything above v"""
        B=np.pad(A,1,constant_values=-9e9);m=B>v;segs={}
        c4=m[:-1,:-1]*8+m[:-1,1:]*4+m[1:,1:]*2+m[1:,:-1]*1;ys,xs=np.nonzero((c4>0)&(c4<15))
        T={1:[(3,2)],2:[(2,1)],3:[(3,1)],4:[(1,0)],5:[(3,0),(1,2)],6:[(2,0)],7:[(3,0)],8:[(0,3)],9:[(0,2)],10:[(0,1),(2,3)],11:[(0,1)],12:[(1,3)],13:[(1,2)],14:[(2,3)]}
        def pt(x,y,e):
            p,q=[((y,x),(y,x+1)),((y,x+1),(y+1,x+1)),((y+1,x),(y+1,x+1)),((y,x),(y+1,x))][e];u,z=B[p],B[q];t=.5 if min(u,z)<-8e9 else (v-u)/(z-u) if z!=u else .5
            return((p[1]+(q[1]-p[1])*t-.5),(p[0]+(q[0]-p[0])*t-.5))
        def key(x,y,e):return[(0,y,x),(1,y,x+1),(0,y+1,x),(1,y,x)][e]
        for x,y in zip(xs.tolist(),ys.tolist()):
            for s,e in T[int(c4[y,x])]:segs[key(x,y,s)]=(key(x,y,e),pt(x,y,s))
        R=[]
        while segs:
            k0,(n,p)=segs.popitem();r=[p]
            while n in segs:n,p=segs.pop(n);r.append(p)
            r.append(r[0]);R.append(np.array(r)*g)
        return R
    o=dict(b=[a,b,c,d],h=round(H))
    # ── water ──
    mask=Image.new('L',(w,h),0)
    def rings(F):
        for f in F:
            r=[np.array([P(*q[:2]) for q in x]) for x in f['geometry']['rings']]
            yield f,r
    if lake:
        W=[];small=[];name=dict(bigbear='Big Bear Lake',castaic='Castaic Lake',sanvicente='San Vicente',crowley='Crowley',tahoe='Lake Tahoe',clearlake='Clear Lake')[k];main=None
        for f,r in rings(load('wb')):
            at={x.lower():y for x,y in f['attributes'].items()}
            if at['ftype'] not in (390,436):continue
            isM=main is None and at['areasqkm']==max(({x.lower():y for x,y in q['attributes'].items()}['areasqkm'] or 0) for q in load('wb') if {x.lower():y for x,y in q['attributes'].items()}['ftype'] in(390,436))
            if isM:main=r
            else:small+=r
            D=ImageDraw.Draw(mask)
            for q in r:D.polygon([(x/g,y/g) for x,y in q],fill=255)
            if len(r)>1:
                ar=lambda q:sum(q[i][0]*q[i+1][1]-q[i+1][0]*q[i][1] for i in range(len(q)-1))/2
                s0=ar(r[0])
                for q in r[1:]:
                    if ar(q)*s0<0:D.polygon([(x/g,y/g) for x,y in q],fill=0)
        o['w']=path(main,2.2,True);o['w2']=path(small,3,True,14);wm=np.array(mask)>127
    else:
        land=dem>0.3
        if k=='ca' or k=='socal':
            pass
        L=contour(dem,.3);o['l']=path(L,1.6 if big else 2.4,True,10 if big else 16);wm=~land
        lv=[-60,-200,-600,-1200]
        o['d']=[path(contour(np.array(Image.fromarray(dem).filter(ImageFilter.GaussianBlur(3))) if 0 else sm(dem,2 if big else 4),v),5 if big else 4,True,50) for v in lv]
    # ── ground picture ──
    lat=(b+d)/2;res=(c-a)*111320*math.cos(math.radians(lat))/w;zf=(3.2 if big else 1.5 if lake else 1.8)
    dz=sm(dem,1.2);dz=np.where(wm&(dem<0),0,dz);gy,gx=np.gradient(dz,res/zf*(.35 if big else 1));sl=np.arctan(np.hypot(gx,gy));asp=np.arctan2(-gx,gy)
    def sh(az,alt):
        z=math.radians(90-alt);A=math.radians(az);return np.cos(z)*np.cos(sl)+np.sin(z)*np.sin(sl)*np.cos(A-asp)
    hs=.62*sh(315,45)+.23*sh(270,50)+.15*sh(0,50);flat=.62*math.sin(math.radians(45))+.38*math.sin(math.radians(50));hs=np.clip((hs-flat),-.7,.35)
    miss=(s.min(2)>247)|(s.max(2)<7);miss=sm(miss.astype(np.float32),1.5)>.12
    bad=miss&~wm;fill=np.zeros_like(s);W0=np.zeros((h,w),np.float32)
    if bad.any():
        good=(~miss&~wm).astype(np.float32)
        for sg_ in (4,14,45,140):
            q_=8 if sg_>20 else 1;G=good[::q_,::q_];ww=sm(G,sg_/q_);cc=np.stack([sm(s[::q_,::q_,i]*G,sg_/q_) for i in range(3)],2)/np.maximum(ww,1e-4)[...,None]
            if q_>1:
                up=lambda A:np.asarray(Image.fromarray(A.astype(np.float32)).resize((w,h),Image.BILINEAR));ww=up(ww);cc=np.stack([up(cc[...,i]) for i in range(3)],2)
            a_=np.clip((ww-.04)/.10,0,1)*(1-W0);fill+=cc*a_[...,None];W0=W0+a_
        rn=np.random.default_rng(3);tx=sm(rn.normal(0,1,(h,w)).astype(np.float32),2)*14+sm(rn.normal(0,1,(h,w)).astype(np.float32),9)*60
        fill=(fill+np.array([150,132,102.])*(1-W0)[...,None])*(1+np.clip(hs,-.5,.3)[...,None]*.6)+tx[...,None]
        m_=sm(bad.astype(np.float32),1.5)[...,None];s=np.where(bad[...,None],fill,s);s=s.astype(np.float32);miss=miss&~bad
    ss=np.stack([sm(s[...,i],7) for i in range(3)],2);Lm=ss@[.3,.59,.11];gr=1/(1+np.exp(-((ss[...,1]-ss[...,0])*.16+(92-Lm)*.035+(.35 if lake else -.1))))
    rd=Image.new('L',(w,h),0);D=ImageDraw.Draw(rd)
    if not big:
        for f in load('rd8'):
            for p in f['geometry']['paths']:D.line([(x/g,y/g) for x,y in (P(*q[:2]) for q in p)],fill=255,width=2)
    ur=np.clip(sm(np.asarray(rd).astype(np.float32),max(6,130/res if res>4 else 16))/255*3.4-.35,0,1)[...,None]
    pale=np.array([240,238,212.]);green=np.array([199,231,170.]);city=np.array([247,246,241.])
    if k=='crowley':gr=gr*.75
    col=pale+(green-pale)*gr[...,None];col=col+(city-col)*ur*.9;f=1+np.where(hs<0,hs*.62,hs*.42)[...,None]*(1-.45*ur);col=col*f+np.where(hs<0,1,0)[...,None]*np.array([0,2,8])*(-hs[...,None])
    if big:col=col*.6+.4*np.where(True,col,0)
    e=np.clip((dem-2400)/900,0,1)[...,None]*(.55 if lake or big else 0);col=col+(np.array([236,240,238])*f-col)*e
    if not lake:col=np.where((dem<-6)[...,None],pale*1.0,col)
    tw={'ca':1400,'socal':1500,'tahoe':1300,'clearlake':1300}.get(k,1200 if lake else 1100);fe=Image.fromarray(feather(h,w,0 if k=='ca' else .045));im=Image.fromarray(np.clip(col,0,255).astype(np.uint8)).resize((tw,round(tw*h/w)),Image.LANCZOS);im.putalpha(fe.resize(im.size));im.save(OUT+k+'.webp',quality=66,method=6)
    # ── from above ── the sea is painted from its own depth, where no plane has flown
    sg=np.clip(s/255,0,1)**.80*255*1.06
    dep=np.clip(-sm(dem,2.5),0,1500);t=np.clip(dep/1100,0,1)[...,None]**.5;gy,gx=np.gradient(sm(np.minimum(dem,0),2),res/2.2);bs=np.clip((gx*.6+gy*.6),-.5,.5)[...,None]
    sea=np.array([26,86,104.])*(1-t)+np.array([9,33,62.])*t;sea=sea*(1+bs*.55)
    tan=np.array([150,132,102.])*(1+np.clip(hs,-.6,.3)[...,None]*.9);sg=np.where(miss[...,None],tan,sg)
    if lake:
        m=sm(wm.astype(np.float32),1.2)[...,None];lk=np.array([22,58,78.]);sg=sg*(1-m)+(sg*.22+lk*.78)*m
    else:
        m=sm(wm.astype(np.float32),1.5)[...,None];sg=sg*(1-m)+sea*m
    sw={'ca':1500,'socal':1700}.get(k,1600 if lake else 1300);sh2=round(sw*h/w);si=Image.fromarray(np.clip(sg,0,255).astype(np.uint8)).resize((sw,sh2),Image.LANCZOS);si.putalpha(fe.resize(si.size));si.save(OUT+k+'-s.webp',quality=52,method=6)
    # ── roads and streams ──
    def lines(F,keep=lambda t:1):
        return[np.array([P(*q[:2]) for q in p]) for f in F if keep({x.lower():y for x,y in f['attributes'].items()}) for p in f['geometry']['paths'] if len(p)>1]
    if big:o['r1']=path(lines(load('rd1' if k=='ca' else 'rd2')),5,mn=20)
    else:
        o['r1']=path(lines(load('rd2')),3);o['r2']=path(lines(load('rd6')),3);loc=lines(load('rd8'),lambda t:t.get('mtfcc')=='S1400' and t.get('name'));o['r3']=path(loc,5,mn={'tahoe':90,'clearlake':80}.get(k,45))
        if not lake:o['r2']=path(lines(load('rd8'),lambda t:t.get('mtfcc') in('S1200',)),3)
        o['s']=path(lines(load('fl'),lambda t:t.get('ftype') in(460,558)),6,mn=120)
        # ── names ──
        N={};inb=lambda lo,la:a<lo<c and b<la<d
        for l in('gn3','gn5','gn7'):
            for f in load(l):
                t=f['attributes'];n=t['gaz_name'];cl=t['gaz_featureclass'];ge=f['geometry'];pt=ge.get('points',[[ge.get('x'),ge.get('y')]])[0]
                if not n or '(historical)' in n or pt[0] is None or not inb(*pt):continue
                N[(n,cl)]=(pt[0],pt[1])
        lab=[]
        for (n,cl),(lo,la) in N.items():
            x,y=P(lo,la);ix,iy=min(w-1,max(0,int(x/g))),min(h-1,max(0,int(y/g)));z=float(dem[iy,ix])
            ty={'Summit':'s','Cape':'c','Bay':'b','Populated Place':'p','Island':'i','Beach':'h','Lake':'w','Reservoir':'w','Dam':'d','Harbor':'b','Cliff':'c'}.get(cl)
            if not ty:continue
            lab.append([ty,round(x),round(y),n,round(z)])
        o['n']=lab
    if k in SPT:
        er=sm(wm.astype(np.float32),max(3,w*(.0018 if lake else .006)));O=[]
        if lake:
            M=Image.new('L',(w,h),0);D=ImageDraw.Draw(M);D.polygon([(x/g,y/g) for x,y in main[0]],fill=255)
        for n,(la,lo) in SPT[k].items():
            x,y=P(lo,la);x/=g;y/=g;Y,X=np.nonzero(er>.985);j=((X-x)**2+(Y-y)**2).argmin();q=np.hypot(X[j]-x,Y[j]-y);O.append([int(X[j]*g),int(Y[j]*g)])
            if q>4 or not lake:print('  ',k,n,'moved %.1f km'%(q*res/1000),'depth ft',int(-dem[Y[j],X[j]]*3.28) if not lake else '')
        o['sp']=O
    json.dump(o,open(OUT+k+'.json','w'),separators=(',',':'),ensure_ascii=False)
    print(k,w,h,'json',os.path.getsize(OUT+k+'.json')//1024,'K ground',os.path.getsize(OUT+k+'.webp')//1024,'K sat',os.path.getsize(OUT+k+'-s.webp')//1024,'K',{x:len(v)//1024 for x,v in o.items() if isinstance(v,str)},len(o.get('n',[])),flush=True)
def feather(h,w,f):
    if not f:return np.full((h,w),255,np.uint8)
    r=lambda n:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(n*f),0,1);A=np.minimum.outer(r(h),r(w)) if 0 else r(h)[:,None]*r(w)[None];return (A*A*(3-2*A)*255).astype(np.uint8)
def sm(A,s):
    """gaussian blur on floats, in two passes"""
    r=max(1,int(s*2.6));q=np.exp(-.5*(np.arange(-r,r+1)/s)**2);q/=q.sum();A=np.asarray(A,np.float32)
    for ax in(0,1):
        p=[(0,0),(0,0)];p[ax]=(r,r);B=np.pad(A,p,mode='edge');n=A.shape[ax];out=np.zeros_like(A)
        for i,v in enumerate(q):out+=v*(B[i:i+n] if ax==0 else B[:,i:i+n])
        A=out
    return A
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(6) as p:p.map(mk,sys.argv[1:] or list(BOX),chunksize=1)
