# Makes a person for the game out of three cut-out pictures (front, side, back). See 75i-pics.js for how the file is read. PICS is the working folder with send/cut, pj and site
# three pictures of one person -> a mesh in the game's own standing pose, with the pictures on it
import sys,json,re,numpy as np
from PIL import Image,ImageFilter
import os;S=os.environ['PICS'].rstrip('/')+'/';n,scan=sys.argv[1],(sys.argv[2:]+['sky'])[0];N=1500;foot=float(([q for q in sys.argv[3:] if q[:1]=='.']+['.150'])[0])
A={}
for i,v in enumerate(('front','side','back')):
    a=Image.open(f'{S}send/cut/{n}{i}m.png').convert('RGBA');a=a.crop(a.getbbox());s=1380/a.height;a=a.resize((round(a.width*s),1380),Image.LANCZOS);c=Image.new('RGBA',(N,N));c.paste(a,((N-a.width)//2,60));A[v]=c
cur=None;LM={}
for l in open(f'{S}pj/{n}.txt'):
    if l.startswith('FILE'):cur=['front','back','side'][len(LM)];LM[cur]={};continue
    m=re.match(r'(J \S+|contour|leye|reye|nose|crest|lips|lbrow|rbrow) (.*)',l)
    if m:LM[cur][m[1].replace('J ','').replace('_joint','')]=np.array([[float(q) for q in p.split(',')] for p in m[2].split()])*N
if 'mirror' in sys.argv:
    # a loose sleeve hangs from her right arm and tears when the arm goes up: that arm becomes the picture of the other one. +1: the good side is to the right of the picture
    for v,g in (('front',1),('back',-1)):
        c=(LM[v]['neck_1'][0][0]+LM[v]['root'][0][0])/2;im=np.asarray(A[v]).copy();x=np.arange(N);m=np.where((x-c)*g<-98)[0];src=im[:,np.clip(np.round(2*c-m).astype(int),0,N-1)];y0=int(LM[v]['left_shoulder_1'][0][1])-24;y1=1004;im[y0:y1,m[0]:m[-1]+1]=src[y0:y1];im[y0-60:y0,m[0]:m[-1]+1][...,3]=np.where(np.abs(m-c)[None]>135,0,im[y0-60:y0,m[0]:m[-1]+1][...,3]);A[v]=Image.fromarray(im)
        for k in('shoulder_1','forearm','hand'):
            q={z:LM[v][z+k] for z in('right_','left_') if z+k in LM[v]};bad=[z for z in q if (q[z][0][0]-c)*g<0];good=[z for z in q if z not in bad]
            if bad and good:LM[v][bad[0]+k]=np.array([[2*c-q[good[0]][0][0],q[good[0]][0][1]]])
        if '--show' in sys.argv:A[v].save(f'{S}shots/mir_{v}.png')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pics_layers.py')).read())
F=LM['front'];eye=(F['leye'].mean(0)+F['reye'].mean(0))/2;K=1.6125/(1440-eye[1]);cx=(F['neck_1'][0][0]+F['root'][0][0])/2
X=lambda px:(px-cx)*K;Y=lambda py:(1440-py)*K
def blur(a,r):
    k=np.exp(-np.arange(-3*r,3*r+1)**2/(2*r*r));k/=k.sum();a=np.apply_along_axis(lambda q:np.convolve(np.pad(q,3*r,mode='edge'),k,'valid'),0,a);return np.apply_along_axis(lambda q:np.convolve(np.pad(q,3*r,mode='edge'),k,'valid'),1,a)
H=N//2;M={v:np.asarray(A[v].resize((H,H),Image.LANCZOS)).astype('f4')/255 for v in A};mk={v:M[v][...,3]>.5 for v in M}
def runs(r):
    d=np.diff(np.r_[0,r.astype(int),0]);a=np.where(d==1)[0];b=np.where(d==-1)[0];return [(p,q) for p,q in zip(a,b) if q-p>3]
hx=cx/2;J=lambda k,v='front':LM[v][k][0]/2
# ── side: how deep the body is at every height, measured from a line through the joints
sj=[(k,J(k,'side')) for k in LM['side'] if k in('neck_1','root','left_leg','left_foot','right_leg','right_foot')];sd=dict(sj)
ny,ry=J('neck_1')[1],J('root')[1];kn=(J('left_leg')+J('right_leg'))/2;an=(J('left_foot')+J('right_foot'))/2
def row(v,y):
    L=runs(mk[v][int(np.clip(y,0,H-1))]);return (min(a for a,_ in L),max(b for _,b in L)) if L else None
mid=lambda y:sum(row('side',y))/2
ax=lambda k,y,d:np.mean([sd[q][0] for q in k if q in sd]) if any(q in sd for q in k) else mid(y)
AY=[ny,ry,kn[1],an[1]];AX=[ax(('neck_1',),ny,0),ax(('root',),ry,0),ax(('left_leg','right_leg'),kn[1],0),ax(('left_foot','right_foot'),an[1],0)];RZ=[.066,.020,.030,.055]
k2=K*2;ZF=np.zeros(H);ZB=np.zeros(H)
for y in range(H):
    r=row('side',y)
    if not r:ZF[y]=ZB[y]=np.nan;continue
    a=np.interp(y,AY,AX);z=np.interp(y,AY,RZ);ZF[y]=z+(r[0]-a)*k2;ZB[y]=z+(r[1]-a)*k2
ok=~np.isnan(ZF);ZF=np.interp(range(H),np.where(ok)[0],ZF[ok]);ZB=np.interp(range(H),np.where(ok)[0],ZB[ok])
g1=lambda a,r:np.convolve(np.pad(a,3*r,mode='edge'),(lambda k:k/k.sum())(np.exp(-np.arange(-3*r,3*r+1)**2/(2*r*r))),'valid');ZF,ZB=g1(ZF,2),g1(ZB,2)
# ── front and back height of every pixel of the front view
zf=np.full((H,H),np.nan);zb=zf.copy();part=np.zeros((H,H),int);hwid=np.full((H,H),.03);cen=np.zeros((H,H));sh=[J('right_shoulder_1'),J('left_shoulder_1')];el=[J('right_forearm'),J('left_forearm')];wr=[J('right_hand'),J('left_hand')]
dist=np.zeros((H,H));er=mk['front'].copy()
for i in range(40):
    dist+=er;e2=er.copy()
    for a,b in(((0,1),(0,-1),(1,0),(-1,0)) if i%2 else ((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1))):e2&=np.roll(er,(a,b),(0,1))
    er=e2
def armrun(y,a,b):return y>sh[0][1]+20 and y<wr[0][1]+70 and not(a<hx<b) and abs((a+b)/2-hx)>.76*np.interp(y,[sh[0][1],el[0][1],wr[0][1]],[abs(q[0]-hx) for q in (sh[1],el[1],wr[1])])
pit={}
for y in range(int(sh[0][1])+20,int(el[0][1])):
    for a,b in runs(mk['front'][y]):
        if armrun(y,a,b):pit.setdefault(1 if (a+b)/2<hx else 2,(y,a,b))
print('pits',pit)
# the pictures are matched arm to arm and body to body: where one view still shows arm and body as one, it is cut along the arm
def bpits():
    f=lambda k:LM['back'][k][0]/2;q=sorted([(f(s+'shoulder_1'),f(s+'forearm'),f(s+'hand')) for s in('left_','right_')],key=lambda t:t[0][0]);hb=(q[0][0][0]+q[1][0][0])/2;o={}
    for y in range(int(q[0][0][1])+20,int(q[0][1][1])):
        for a,b in runs(mk['back'][y]):
            for i,(s_,e_,w_) in enumerate(q):
                if not(a<hb<b) and abs((a+b)/2-hb)>.76*np.interp(y,[s_[1],e_[1],w_[1]],[abs(t[0]-hb) for t in(s_,e_,w_)]) and ((a+b)/2<hb)==(i==0):o.setdefault(i+1,(y,a,b,(e_[0]-s_[0])/(e_[1]-s_[1])))
    return o
PB=bpits();PF={i:(*q,(el[i-1][0]-sh[i-1][0])/(el[i-1][1]-sh[i-1][1])) for i,q in pit.items()}
def segs(v,y):
    # the figure's runs in one row, in the front view's direction
    R=[(int(a),int(b)) for a,b in runs(mk[v][y])]
    for i,(py,a,b,k) in (PF if v=='front' else PB).items():
        o=(PB if v=='front' else PF).get(i if v=='front' else 3-i) if v=='front' or 1 else None
        if o and o[0]<=y<py:
            x=int(round((b if i==1 else a)+k*(y-py)))
            for j,(c,d) in enumerate(R):
                if c+6<x<d-6:R[j:j+1]=[(c,x),(x,d)];break
    return R if v=='front' else [(H-q,H-p) for p,q in R][::-1]
if n in('redstripe','bluestripe','polkadot','nautical','pinkromper','whitedress'):
    for v,Q_,s_ in(('front',PF,1),('back',PB,1)):
        if 1 in Q_ and 2 in Q_:
            p_=min(Q_[1][0],Q_[2][0])*2;l_,r_=Q_[1][2]*2+2,Q_[2][1]*2-2;g_=np.mgrid[0:N,0:N];up=np.clip((p_-g_[0])/70.,0,1);w_=np.clip(np.minimum(g_[1]-(l_-up*16),(r_+up*16)-g_[1])/5.+.5,0,1);CL[v][...,0]*=np.where((g_[0]<p_+20)&(g_[0]>p_-150),w_,1)
ankz=lambda yy:np.interp(yy,[.10,.499],[.063,.032]);prof=lambda t,e:np.maximum(0,1-np.abs(t)**e)**(1/e)
for y in range(H):
    for a,b in runs(mk['front'][y]):
        c,w=(a+b)/2,(b-a)/2;t=(np.arange(a,b)+.5-c)/w;arm=0
        if armrun(y,a,b):arm=1 if c<hx else 2
        if arm:
            i=arm-1;d=el[i]-sh[i] if y<el[i][1] else wr[i]-el[i];cs=abs(d[1])/np.hypot(*d);h=w*k2*cs*(1.0 if y<wr[i][1] else .6);hwid[y,max(a-6,0):b+6]=w*k2*cs;z=np.interp(y,[sh[i][1],el[i][1],wr[i][1]],[.060,.063,-.031]);p=prof(t,2);zf[y,a:b]=z-h*p;zb[y,a:b]=z+h*p
        else:
            leg=y>ry and not(a<hx<b);fr,bk=ZF[y],ZB[y];e=2.3 if y>ny else 2.0
            if y<ny and y>eye[1]/2+20:e=2.2
            zc=(fr+bk)/2
            dp=(bk-fr)/2;yy=(1440-2*y)*K
            if leg and yy<.30 and foot>.06:
                hwid[y,max(a-6,0):b+6]=w*k2;cen[y,max(a-6,0):b+6]=X(c*2);k=np.clip((.30-yy)/.12,0,1);dp=dp*(1-k)+min(dp,w*k2*1.12)*k;zc=zc*(1-k)+ankz(yy)*k
            if pit and y<max(v[0] for v in pit.values()) and y>ny-14 and a<hx<b:
                # shoulders: a chest as wide as it is between the arms, and round shoulders on its sides
                la=pit[1][2]+3 if 1 in pit else 2*hx-pit[2][1]-8;ra=pit[2][1]-3 if 2 in pit else 2*hx-pit[1][2]+8;pv=pit.get(1) or pit[2];ta,tb=max(a,la),min(b,ra);tc,tw=(ta+tb)/2,(tb-ta)/2;tt=(np.arange(a,b)+.5-tc)/tw;q=np.where(np.abs(tt)<1,dp*prof(np.clip(tt,-1,1),e),0);ra_=(pv[2]-pv[1])/2*.94;d=np.clip(dist[y,a:b],0,ra_);r=np.sqrt(np.maximum(ra_**2-(ra_-d)**2,0))*k2
                zf[y,a:b]=np.minimum(zc-q,.060-r);zb[y,a:b]=np.maximum(zc+q,.060+r)
            else:p=prof(t,e);zf[y,a:b]=zc-dp*p;zb[y,a:b]=zc+dp*p
        part[y,a:b]=arm or 3
def sm(z,r):
    m=~np.isnan(z);q=np.where(m,z,0);return np.where(m,blur(q,r)/np.maximum(blur(m.astype('f4'),r),1e-4),np.nan)
zc_,h_=(zf+zb)/2,(zb-zf)/2
# a hem is open: its depth goes on past the edge below
HL=np.zeros((H,H),int)
for y in range(int(ry)+10,H-1):
    g_=np.isnan(h_[y])&~np.isnan(h_[y-1]);k_=g_&(HL[y-1]<9)
    h_[y,k_]=h_[y-1,k_];zc_[y,k_]=zc_[y-1,k_];HL[y,k_]=HL[y-1,k_]+1
ext=~np.isnan(h_);zc_=sm(zc_,3);h_=np.sqrt(np.maximum(blur(np.where(np.isnan(h_),0,h_)**2,2),0));zf,zb=zc_-h_,zc_+h_
# ── the face: a scanned one from the game, placed by the eyes and chin
hd=json.load(open(S+'pj/head.json'))[scan];P=np.array(hd['p']).reshape(-1,3);I=np.array(hd['i']).reshape(-1,3);chin=F['contour'][:,1].max();sc=np.hypot(*(F['leye'].mean(0)-F['reye'].mean(0)))*K/.0625;sy=(chin-eye[1])*K/.104
D=np.full((H,H),np.inf);U=(P[:,0]*sc/K+eye[0])/2;V=(eye[1]-(P[:,1]-1.6125)*sy/K)/2;W=P[:,2]
for t in I:
    x,y,z=U[t],V[t],W[t];d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
    if abs(d)<1e-6:continue
    a,b=int(np.floor(x.min())),int(np.ceil(x.max()))+1;c,e=int(np.floor(y.min())),int(np.ceil(y.max()))+1
    if e-c>60 or b-a>60:continue
    gx,gy=np.meshgrid(np.arange(a,b),np.arange(c,e));u=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;v=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;k=(u>=-.02)&(v>=-.02)&(u+v<=1.02);q=z[0]+u*(z[1]-z[0])+v*(z[2]-z[0]);sl=D[c:e,a:b];sl[k]=np.minimum(sl[k],q[k])
co=F['contour']/2;top=(eye[1]-.075/K)/2
gx,gy=np.meshgrid(np.arange(H),np.arange(H));fcx=co[:,0].mean();fw=(co[:,0].max()-co[:,0].min())/2;fy0=eye[1]/2;chy=co[:,1].max()
# face region: an oval through the contour, soft at the edge
yy=np.where(gy<fy0,(gy-fy0)/((fy0-top)),(gy-fy0)/((chy-fy0)*1.03));rr=np.sqrt(((gx-fcx)/(fw*.98))**2+yy**2);wt=np.clip((1.08-rr)/.16,0,1);wt=wt*wt*(3-2*wt);wt[~np.isfinite(D)]=0
rgb=M['front'][...,:3];ck=[(int(F['nose'][:,1].mean()/2),int(eye[0]/2+s*.026/k2)) for s in (-1,1)];skin=np.mean([rgb[a-2:a+3,b-2:b+3].reshape(-1,3).mean(0) for a,b in ck],0);dk=(rgb.sum(-1)<skin.sum()*.62)&(gy<fy0-.018/k2);off=blur(dk.astype('f4'),2)*.007
nr=slice(int(F['nose'][:,1].max()/2)-6,int(F['nose'][:,1].max()/2)+3);nz=np.nanmin(np.where(np.isfinite(D[nr]),D[nr],9));dz=ZF[nr].min()-nz;print('nose shift',round(float(dz),3));DD=np.where(np.isfinite(D),D+dz,0);z0=np.where(np.isnan(zf),0,zf)
# the hair beside the face lies where the side picture shows it: behind the ear, or over the cheek. The step between is the side of her head
sz=lambda px:.066+(px/2-AX[0])*k2
HZ=np.full(H,np.nan)
for y in range(20,min(H,int(ny)+30)):
    q=np.where(SH_[int(np.clip(round(SA_*2*y+SB_),0,N-1))])[0]
    if len(q)>4:HZ[y]=sz(q[0])
ok=~np.isnan(HZ);HZ=np.where(ok,HZ,np.nan);hm=CL['front'][::2,::2,2]>.5;hz=g1(np.interp(range(H),np.where(ok)[0],HZ[ok]),2) if ok.any() else np.full(H,.05);last=np.where(ok)[0].max() if ok.any() else 0
for y in range(int(top),min(H,int(ny)+26)):
    r=[q for q in runs(mk['front'][y]) if q[0]<fcx<q[1]]
    if not r:continue
    a_,b_=r[0];yc=min(y,chy-3);u=(yc-fy0)/((fy0-top) if yc<fy0 else (chy-fy0)*1.03);hf=fw*np.sqrt(max(0,1-u*u))
    for d in(-1,1):
        e_=a_ if d<0 else b_-1
        if y<=chy:
            xi=int(round(fcx+d*max(hf*.93,8)));zr=DD[int(yc),xi]
            if not np.isfinite(D[int(yc),xi]):zr=z0[y,xi]
            x0=int(round(fcx+d*hf))
        else:
            # below the chin: where the neck ends and the hair begins
            x_=int(fcx)
            while a_<x_<b_ and not hm[y,x_]:x_+=d
            x0=x_
        X_=np.arange(a_,x0) if d<0 else np.arange(x0+1,b_)
        if len(X_)<2 or y>last+2:
            if y>chy:continue
        if len(X_)<2:continue
        t_=np.clip(np.abs(X_-x0)/max(abs(e_-x0),1),0,1);zm_=(z0[y,int(np.clip(e_,0,H-1))]+np.nan_to_num(zb[y,int(np.clip(e_,0,H-1))]))/2;bk=np.nanmax(zb[y,a_:b_])
        zh=hz[min(y,last)]+(min(bk,max(zm_,hz[min(y,last)]+.02))-hz[min(y,last)])*(1-np.sqrt(np.maximum(1-t_**2,0)));h_k=hm[y,X_]
        if y<=chy:
            # skin beside the oval is the ear and the jaw
            zs=np.where(np.isfinite(D[y,X_]),DD[y,X_],zr+.045*np.sqrt(t_));zz=np.where(h_k,zh,np.minimum(zs,zr+.075))
            DD[y,X_]=zz;D[y,X_]=np.minimum(D[y,X_],9);D[y,X_]=np.where(np.isfinite(D[y,X_]),D[y,X_],0);f=min(1,(y-top)/22);z0[y,X_]=z0[y,X_]*(1-f)+zz*f
        else:
            z0[y,X_]=np.where(h_k,np.maximum(zh,z0[y,X_] if y>ny+10 else zh),z0[y,X_])
    if y>chy and y<=ny+6:
        # the neck is as round as it is wide
        l_=int(fcx)
        while l_>a_ and not hm[y,l_]:l_-=1
        r_=int(fcx)
        while r_<b_-1 and not hm[y,r_]:r_+=1
        if y<=last and (r_-l_)<.8*(b_-a_):
            X_=np.arange(l_+1,r_);t_=(X_-(l_+r_)/2)/max((r_-l_)/2,1);zf_=ZF[y];z0[y,X_]=zf_+min(.06,(r_-l_)/2*k2)*(1-np.sqrt(np.maximum(1-np.clip(t_,-1,1)**2,0)))
z0=np.where(gy<chy+40,sm(np.where(np.isnan(zf),np.nan,z0),2),z0);zf=np.where(np.isnan(zf),np.nan,z0*(1-wt)+(DD-off)*wt);zf=np.minimum(zf,zb)
# ── mesh: two sheets over the front view, sewn at the outline
soft=blur(M['front'][...,3],1)
def lines(lo,hi,cs,ce,f,c):
    o=[lo]
    while o[-1]<hi:o.append(o[-1]+(f if cs<=o[-1]<ce else c))
    return np.array(o)
xs=lines(0,H-1,fcx-52,fcx+52,1.9,4.4);ys=lines(28,H-1,28,chy+44,1.9,5.0);xs=xs[xs<H-1];ys=ys[ys<H-1]
def samp(a,x,y):
    x=np.clip(x,0,H-1.001);y=np.clip(y,0,H-1.001);i,j=y.astype(int),x.astype(int);u,v=x-j,y-i;return (a[i,j]*(1-u)+a[i,j+1]*u)*(1-v)+(a[i+1,j]*(1-u)+a[i+1,j+1]*u)*v
def push(a,m,it=9):
    # carry values outwards past the edge
    a=np.where(m if a.ndim==2 else m[...,None],a,0).astype('f4');w=m.astype('f4');lv=[(a,w)]
    while min(lv[-1][1].shape)>2:
        a,w=lv[-1];h,q=(a.shape[0]//2)*2,(a.shape[1]//2)*2;aa=a[:h,:q];ww=w[:h,:q];s=ww[0::2,0::2]+ww[1::2,0::2]+ww[0::2,1::2]+ww[1::2,1::2];b=lambda q:q if a.ndim==2 else q[...,None]
        t=sum(aa[i::2,j::2]*b(ww[i::2,j::2]) for i in(0,1) for j in(0,1));lv.append((t/np.maximum(b(s),1e-6),(s>0).astype('f4')))
    out=lv[-1][0]
    for a,w in lv[-2::-1]:
        up=np.repeat(np.repeat(out,2,0),2,1);up=np.pad(up,[(0,a.shape[0]-up.shape[0]),(0,a.shape[1]-up.shape[1])]+([(0,0)] if a.ndim==3 else []),mode='edge');k=w if a.ndim==2 else w[...,None];out=a*k+up*(1-k)
    return out
ff,bb=push(zf,~np.isnan(zf)),push(zb,~np.isnan(zb));GX,GY=np.meshgrid(xs,ys);s0=samp(soft,GX,GY);ins=s0>.5
wide=blur(M['front'][...,3],4);
px,py=GX.copy(),GY.copy()
near=np.zeros_like(ins);
for a,b in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):near|=~np.roll(ins,(a,b),(0,1))
idx=-np.ones(ins.shape,int);idx[ins]=np.arange(ins.sum());T=[]
R,C=ins.shape
for i in range(R-1):
    for j in range(C-1):
        q=[idx[i,j],idx[i,j+1],idx[i+1,j+1],idx[i+1,j]];k=[a for a in q if a>=0]
        if len(k)==4:T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])] if (i+j)&1 else [(q[0],q[1],q[3]),(q[1],q[2],q[3])]
        elif len(k)==3:T.append(tuple(k))
T=np.array(T);cn_={}
for a,b in np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1).tolist():cn_[(a,b)]=cn_.get((a,b),0)+1
q_=np.zeros(ins.sum(),bool);q_[np.array([k for k,c in cn_.items() if c==1]).ravel()]=1;edge=np.zeros_like(ins);edge[ins]=q_
for fld,it in((wide,14),(soft,8)):
    gyy,gxx=np.gradient(fld)
    for _ in range(it):
        q=samp(fld,px,py);u,v=samp(gxx,px,py),samp(gyy,px,py);g=np.maximum(np.hypot(u,v),.012);st=np.clip((q-.5)/g,-1.5,1.5)*.6;px=np.where(edge,px-u/g*st,px);py=np.where(edge,py-v/g*st,py)
vx,vy,ed=px[ins],py[ins],edge[ins];z1,z2=samp(ff,vx,vy),samp(bb,vx,vy);zm=(z1+z2)/2;gyy,gxx=np.gradient(wide);dn=(-samp(gyy,vx,vy)>.62*np.hypot(samp(gyy,vx,vy),samp(gxx,vx,vy)))&(vy>ry+14);sew=ed&~dn;z1=np.where(sew,zm,z1);z2=np.where(sew,zm,z2);z2=np.maximum(z2,z1);pt=part[np.clip(np.round(GY[ins]).astype(int),0,H-1),np.clip(np.round(GX[ins]).astype(int),0,H-1)];n1=len(vx)
for _ in range(6):
    for a,b in((0,1),(1,2),(2,0)):
        p,q=T[:,a],T[:,b];m=(pt[p]==0)&(pt[q]>0);pt[p[m]]=pt[q[m]];m=(pt[q]==0)&(pt[p]>0);pt[q[m]]=pt[p[m]]
E2=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);dg=np.maximum(np.bincount(E2.ravel(),minlength=n1),1)
def gsm(w,it):
    for _ in range(it):w=.5*w+.5*(np.bincount(E2[:,0],w[E2[:,1]],n1)+np.bincount(E2[:,1],w[E2[:,0]],n1))/dg
    return w
# rows of the picture differ by a hair: the outline and the depth are evened, the face is left alone
cnt={}
for a,b in np.sort(E2,1).tolist():cnt[(a,b)]=cnt.get((a,b),0)+1
B2=np.array([k for k,c in cnt.items() if c==1]);bd=np.zeros(n1,bool);bd[B2.ravel()]=1;db=np.maximum(np.bincount(B2.ravel(),minlength=n1),1)
bs=lambda w:(np.bincount(B2[:,0],w[B2[:,1]],n1)+np.bincount(B2[:,1],w[B2[:,0]],n1))/db
for it in range(5):
    lam=.5
    vx=np.where(bd,vx+lam*(bs(vx)-vx),vx);vy=np.where(bd,vy+lam*(bs(vy)-vy),vy)
fc=np.clip((samp(np.where(gy<chy+14,rr,9.),vx,vy)-.9)/.25,0,1)
for _ in range(4):a,b=gsm(vx,1),gsm(vy,1);k=np.where(bd,0,fc);vx=vx+(a-vx)*k;vy=vy+(b-vy)*k
z1,z2=samp(ff,vx,vy),samp(bb,vx,vy);zm=(z1+z2)/2;z1=np.where(sew,zm,z1);z2=np.maximum(np.where(sew,zm,z2),z1);ed=ed|bd
for _ in range(7):
    a,b=gsm(z1,1),gsm(z2,1);z1=z1+(a-z1)*fc;z2=z2+(b-z2);m=(z1+z2)/2;z1=np.where(bd&~dn,m,z1);z2=np.where(bd&~dn,m,z2)
# ── into the game's pose
ix,iy=X(vx*2),Y(vy*2);sg=lambda x:np.clip(x/.04,-1,1);ss=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1))
BD=np.load(S+'site/bodyfull.npz');BP,BN,BT,BW,JW=(BD[k] for k in 'PNtWJ');BX=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../people/people.json')))['b'];jx=lambda q:JW[BX.index(q)]
armw=sum(BW[:,k] for k,b in enumerate(BX) if any(q in b for q in('UpperArm','Forearm','Hand','Finger')));tor=(armw<.35)&(np.abs(BP[:,0])<.30);yb=np.arange(0,1.56,.01)
pro=lambda f,c:(lambda v:np.interp(yb,yb[~np.isnan(v)],v[~np.isnan(v)]))(np.array([f(BP[m,2]) if m.any() else np.nan for m in (tor&(np.abs(BP[:,1]-q)<.012)&((np.abs(BP[:,0])<c)|(q<.8)) for q in yb)]));dF,dB=pro(np.min,.10),pro(np.max,9.);dF,dB=g1(dF,2),g1(dB,2)
LOOSE={'blackdress':(1,.55),'whitedress':(1,1.),'gold':(1,.75),'blackcap':(1,1.),'redstripe':(0,.8),'bluestripe':(0,.7),'pinkromper':(0,.8),'nautical':(0,.7),'polkadot':(0,.9)}[n]
SKIRT=n in('blackdress','whitedress','gold')
# how far the head has to come forward so that her neck sits on the body's
yq=int(round((1440-1.478/K)/2));dzH=float(np.interp(1.478,yb,dF)-z0[yq,int(fcx)]);print('head moves',round(dzH,3))
def warp(x,y,z,vx_,vy_,fr_=1):
    kx,ay=(abs(X(J('left_leg')[0]*2))+abs(X(J('right_leg')[0]*2)))/2,(abs(X(J('left_foot')[0]*2))+abs(X(J('right_foot')[0]*2)))/2;yk,yf=Y(kn[1]*2),Y(an[1]*2)
    dx=np.interp(y,[0,.12,.50,.88],[.118-ay,.118-ay,.106-kx,0]) if not SKIRT else 0;rx=np.interp(y,[.70,.95,1.10,1.20,1.30,1.40,1.47],[1,1,.95,.91,.92,.97,1.]);bx=(x+dx*sg(x))*rx;by=np.interp(y,[0,yf,yk,.78,2],[0,.098,.503,.78,2]) if not SKIRT else y.copy()
    # depth: her front goes to the body's front, her back to its back. Loose cloth below the waist keeps some of its room
    py_=np.clip(np.round(vy_).astype(int),0,H-1);f0,b0=ZF[py_],ZB[py_];f1,b1=np.interp(by,yb,dF)-.003,np.interp(by,yb,dB)+.003;lo=ss(1.08,.95,by)*LOOSE[1];f1=f1+np.minimum(0,(f0-f1))*lo;b1=b1+np.maximum(0,(b0-b1))*lo;u=(z-f0)/np.maximum(b0-f0,.02);bz=f1+(b1-f1)*u
    lg=0 if SKIRT else ss(.84,.70,by);bz=bz*(1-lg)+z*lg;hb=samp(CL['front' if fr_ else 'back'][::2,::2,2],vx_ if fr_ else H-1-vx_,vy_);hb=ss(.3,.7,hb)*(n not in('nautical',));bz=bz*(1-hb)+(z+dzH*ss(1.2,1.45,y))*hb;h=ss(1.44,1.475,y);bz=bz*(1-h)+(z+dzH)*h;o=np.stack([bx,by,bz],1);CUT=np.zeros(len(x),bool);WA=np.zeros(len(x));hw=np.maximum(hwid[py_,np.clip(np.round(vx_).astype(int),0,H-1)],.012);hw=gsm(hw,14)
    for i,s in((0,-1),(1,1)):
        a,b,c=[np.array([X(q[i][0]*2),Y(q[i][1]*2)]) for q in(sh,el,wr)];r=[jx('R '+q)*[s,1,1] for q in('UpperArm','Forearm','Hand')]
        def seg(p0,p1,q0,q1,z0_,z1_):
            d,e=p1-p0,(q1-q0)[:2];ld,le=np.hypot(*d),np.hypot(*e);d,e=d/ld,e/le;u=((x-p0[0])*d[0]+(y-p0[1])*d[1])/ld;v=((x-p0[0])*-d[1]+(y-p0[1])*d[0])*.86;zc=np.interp(y,[Y(q[i][1]*2) for q in (wr,el,sh)],[-.031,.063,.060]);Z=q0[2]+(q1[2]-q0[2])*np.clip(u,-.3,1.3)+(z-zc)*.86
            return np.stack([q0[0]+u*le*e[0]-v*e[1],q0[1]+u*le*e[1]+v*e[0],Z],1),u
        A1,t1=seg(a,b,r[0],r[1],0,0);A2,t2=seg(b,c,r[1],r[2],0,0);w2=ss(-.12,.12,t2)[:,None];Q=A1*(1-w2)+A2*w2;arm=pt==(1 if s<0 else 2);per=np.abs((x-a[0])*-(b-a)[1]+(y-a[1])*(b-a)[0])/np.hypot(*(b-a));w=np.where(arm,1.,ss(-.05,.12,t1)*ss(.085,.035,per)*(t1<.75)*(x*s>0));w=gsm(w,26);w=np.where(arm&(t1>.62),1,w)
        if n in('gold','blackcap'):w=np.maximum(w,gsm(ss(-.030,.035,x*s-np.interp(y,[.95,1.10,1.25,1.38,1.43],[.20,.185,.165,.150,.16]))*(y>.9)*(y<1.45),6))
        CUT|=arm&(t2>.985);WA=np.maximum(WA,w);w=w[:,None];o=o*(1-w)+Q*w
    return o,CUT,WA
(P1,CUT,WA),(P2,_,_)=warp(ix,iy,z1,vx,vy),warp(ix,iy,z2,vx,vy,0);CUT|=iy<foot;T=T[~CUT[T].any(1)]
# the front view shows the person's left on the right: world -x is their left
P1[:,0]*=-1;P2[:,0]*=-1
def nearest(Q,P,k=1,m=1500):
    # by matrix products, which are quick; the last bit is measured properly
    d=[];i=[];o=P.mean(0);A_=(Q-o).astype('f4');B_=(P-o).astype('f4');b2=(B_**2).sum(1)
    for s in range(0,len(Q),m):
        q=b2-2*A_[s:s+m]@B_.T;j=np.argpartition(q,k-1,1)[:,:k] if k>1 else q.argmin(1)[:,None];e=np.sqrt(((Q[s:s+m,None]-P[j])**2).sum(-1));r=np.argsort(e,1);d.append(np.take_along_axis(e,r,1));i.append(np.take_along_axis(j,r,1))
    return np.concatenate(d),np.concatenate(i)
# ── the pictures: carried out over the edge, side by side
yy_,xx_=np.mgrid[0:N,0:N]
# the light the photographer had is taken off the skin: arms that go up would carry their old shadows along
def even(t,v):
    L=t@np.array([.3,.59,.11],'f4');w=((np.asarray(A[v])[...,3]>250)&(CL[v].max(-1)<.12)&(yy_>chy*2-6)).astype('f4');sel=w>0
    for r_,p_ in((22,.62),(9,.55)):
        L=t@np.array([.3,.59,.11],'f4');lo=gb(np.clip(L*w,0,1),r_)/np.maximum(gb(w,r_),.02);T_=np.median(L[sel]);g=np.clip((T_/np.maximum(lo,.05))**p_,.78,2.6);k_=np.clip(gb(w,2)*1.2-.1,0,1)*np.clip((yy_-chy*2+6)/50,0,1);t=t*(1+(g-1)*k_)[...,None]
        # what was dark was also redder
        t[...,2]*=1+np.clip(g-1,0,1)*k_*.10
    return np.clip(t,0,1)
def tile(v,er=5):
    a=np.asarray(A[v]).astype('f4')/255;m=np.asarray(A[v].split()[3].filter(ImageFilter.MinFilter(2*er+1)))>250;m|=shrink(a[...,3]>.98,2)&(CL[v][...,0]>.5)&(np.mgrid[0:N,0:N][0]<420);c,k=fill(even(a[...,:3],v),m,46);return np.where(k[...,None],c,push(c,k))
tf,tb=tile('front'),tile('back')
# between the legs the cut-out kept a scrap of the paper behind her, with a dark rim: it is painted over with the cloth around it
if n in('redstripe','pinkromper','nautical','bluestripe'):
    for v_,t_ in(('front',tf),('back',tb)):
        c_=CL[v_][...,0]>.5;r_=np.where(c_[560:980].any(1))[0]
        if not len(r_):continue
        lo_=560+r_.max();xs_=np.where(c_[lo_-60])[0];cx_=int((xs_.min()+xs_.max())/2);col_=np.where(c_[560:980,cx_])[0]
        if not len(col_):continue
        hc_=560+col_.max();L_=t_@np.array([.3,.59,.11],'f4');bx_=np.zeros((N,N),bool);bx_[hc_-90:hc_+2,cx_-34:cx_+35]=1;rg_=np.zeros((N,N),bool);rg_[hc_-90:hc_-8,cx_-110:cx_+111]=1;rg_&=c_&~bx_;ref_=np.median(L_[rg_]) if rg_.sum()>50 else 1
        dk_=bx_&c_&(L_<ref_-.20);bad_=grow(dk_,9)&bx_&grow(c_,3)
        if dk_.sum()>6:
            c2_,k2_=fill(t_,c_&~grow(bad_,2)&grow(bx_,40),60);w_=gb(bad_.astype('f4'),1.5)[...,None];t_[:]=t_*(1-w_)+np.where(k2_[...,None],c2_,t_)*w_;print('scrap between the legs',v_,int(dk_.sum()),hc_,cx_)
# the picture's own shadow under the chin is mostly taken out: the game's light adds its own
yy_,xx_=np.mgrid[0:N,0:N];Lm=tf@np.array([.3,.59,.11]);sl=float(skin@np.array([.3,.59,.11]));hs=(tf[...,0]>tf[...,2]*1.18)&(Lm>.20)&(np.abs(xx_/2-fcx)<fw*1.05)&(yy_/2>chy-8)&(yy_/2<chy+62)
gn=np.where(hs,np.clip(.84*sl/np.maximum(Lm,.05),1,2.1),1.);gi=np.asarray(Image.fromarray((gn*100).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype('f4')/100;tf=np.where((yy_/2>chy-14)[...,None],np.clip(tf*np.where(hs,gi,1+(gi-1)*.35)[...,None],0,1),tf)
kl={v:np.where(CL[v].max(-1)>.5,CL[v].argmax(-1)+1,0) for v in CL}
def join():
    L=[]
    for y in range(H):
        f=segs('front',y);b=segs('back',y)
        for p,q in f:
            if not b:continue
            bp,bq=min(b,key=lambda r:abs(r[0]+r[1]-p-q))
            if abs((q-p)-(bq-bp))<.4*(q-p):L.append((y,p,q,H-bq,H-bp))
    of,ob=tf.copy(),tb.copy();sf,sb=[np.asarray(Image.fromarray((np.clip(t,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(9))).astype('f4')/255 for t in (tf,tb)]
    for y,p,q,bl,br in L:
        for yy in (2*y,2*y+1):
            for s in (0,1):
                fe,be=(p,br) if s==0 else (q,bl);d=1 if s==0 else -1;wd=max(5,int((q-p)*.36));fx=2*fe+d*8;bx=2*be-d*8
                if kl['front'][yy,np.clip(fx,0,N-1)]!=kl['back'][yy,np.clip(bx,0,N-1)]:continue
                m=(sf[yy,np.clip(fx,0,N-1)]+sb[yy,np.clip(bx,0,N-1)])/2
                k=np.arange(-12,wd);a=np.clip(1-(k-3)/(wd-3),0,1);a=(a*a*(3-2*a))[:,None]*.92
                for t,e,dd,sm in((of,fe,d,sf),(ob,be,-d,sb)):
                    X=np.clip(2*e+dd*k,0,N-1);t[yy,X]=t[yy,X]+(m-sm[yy,np.clip(2*e+dd*8,0,N-1)])*a
    return of,ob
face=np.asarray(A['front']).astype('f4')/255;tf0=tf;tf,tb=join()
def btx(x,y):
    o=np.empty(len(x))
    for i in range(len(x)):
        yy=int(np.clip(round(y[i]),0,H-1));f=segs('front',yy);b=segs('back',yy)
        if not f or not b:o[i]=x[i];continue
        j=min(range(len(f)),key=lambda k:max(f[k][0]-x[i],x[i]-f[k][1],0));p,q=f[j];t=(x[i]-p)/(q-p)
        if len(b)!=len(f):
            j=min(range(len(b)),key=lambda k:max(b[k][0]-x[i],x[i]-b[k][1],0));o[i]=np.clip(x[i],b[j][0]+3,b[j][1]-3);continue
        o[i]=b[j][0]+t*(b[j][1]-b[j][0])
    return H-o
W0=int(2*min(np.where(mk['front'].any(0))[0][0],H-np.where(mk['front'].any(0))[0][-1],np.where(mk['back'].any(0))[0][0],H-np.where(mk['back'].any(0))[0][-1]))-8;tw=N-2*W0;y0,y1=52,1448
im=np.concatenate([tf[y0:y1,W0:N-W0],tb[y0:y1,W0:N-W0]],1);Image.fromarray((np.clip(im,0,1)*255).astype('u1')).resize((1536,1024),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4,55,2)).save(f'{S}site/pj_{n}.jpg',quality=90)
im=np.concatenate([CL['front'][y0:y1,W0:N-W0],CL['back'][y0:y1,W0:N-W0]],1);Image.fromarray((im*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.6)).resize((1536,1024),Image.LANCZOS).save(f'{S}site/pj_{n}m.png',optimize=True)
def hems(v):
    o=[]
    for sd in(0,1):
        t=np.zeros(H,bool)
        for y in range(int(sh[0][1])+36,H-60):
            q=segs(v,y);q=[z for z in q if z[1]-z[0]>14 and not(y<wr[0][1]+30 and abs((z[0]+z[1])/2-hx)>(70 if y<ry+20 else 95))]
            if not q:continue
            x=(min(z[0] for z in q)+9) if sd==0 else (max(z[1] for z in q)-10);x=x if v=='front' else H-1-x;t[y]=CL[v][2*y,int(np.clip(2*x,0,N-1)),0]>.5
        o.append([y for y in range(1,H) if t[y]!=t[y-1]])
    return o
hf_,hb_=hems('front'),hems('back');sh_=[]
for a_,b_ in zip(hf_,hb_):
    a_=[y for y in a_ if y>PF.get(1,(0,))[0]+4] if PF else a_;pr=[]
    for y in a_:
        if b_:
            z=min(b_,key=lambda q:abs(q-y))
            if abs(z-y)<16:pr.append((y,z-y))
    sh_+=pr
sh_=sorted(sh_);print('hems',sh_);ky=[];kd=[]
for y,d in sh_:
    if ky and y-ky[-1]<14:kd[-1]=(kd[-1]+d)/2
    else:ky.append(y);kd.append(d)
vyb=vy+(np.interp(vy,[(ky[0]-60)]+ky+[(ky[-1]+80)],[0]+kd+[0]) if ky else 0)
bxx=btx(vx,vyb)*2;pk_=lambda v,x,y:CL[v][np.clip(np.round(y).astype(int),0,N-1),np.clip(np.round(x).astype(int),0,N-1)];MV=np.concatenate([pk_('front',vx*2,vy*2),pk_('back',bxx,vyb*2)]);u1=(vx*2-W0)/tw/2;v1=1-(vy*2-y0)/(y1-y0);v2=1-(vyb*2-y0)/(y1-y0);u2=.5+(bxx-W0)/tw/2
Pn=np.concatenate([P1,P2]);UV=np.stack([np.r_[u1,u2],np.r_[v1,v2]],1);Ix=np.concatenate([T[:,[0,2,1]],T[:,[0,1,2]]+n1]);E3=np.concatenate([E2,E2+n1]);dg3=np.maximum(np.bincount(E3.ravel(),minlength=2*n1),1);WAA=np.r_[WA,WA];armp=np.r_[pt,pt]!=3
def sm3(w,it,keep=None):
    for _ in range(it):
        q=np.stack([np.bincount(E3[:,0],w[E3[:,1],c],2*n1)+np.bincount(E3[:,1],w[E3[:,0],c],2*n1) for c in range(w.shape[1])],1)/dg3[:,None];w=w+.5*(q-w)
    return w
# ── the clothes are put on: nothing goes into the body, what is tight lies on it, what is loose keeps its distance
flat=BP;live=np.zeros(len(BP),bool);live[BT.ravel()]=1
def near2(Q,arm,k=4):
    d=np.zeros((len(Q),k));i=np.zeros((len(Q),k),int)
    for a in(0,1):
        m=np.where(arm==a)[0];c=np.where(live&((armw>.25) if a else (armw<.75)))[0]
        if len(m):d[m],j=nearest(Q[m],flat[c],k);i[m]=c[j]
    return d,i
hairv=MV[:,2]>.5;ina=(WAA>.5).astype(int)
for rnd in range(5):
    d_,i_=near2(Pn,ina,3);w_=1/(d_+.002);w_/=w_.sum(1,keepdims=True);q=(flat[i_]*w_[...,None]).sum(1);nn=(BN[i_]*w_[...,None]).sum(1);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);d=((Pn-q)*nn).sum(1);y_=Pn[:,1]
    fl=np.where(MV[:,1]>.5,.012,np.where(hairv,.011,.0015));k_=np.where(MV[:,1]>.5,.85,np.where(hairv,1. if n!='nautical' else .8,.30+.70*ss(1.04,.93,y_)*LOOSE[1]));k_=np.where((y_<.74),1.,k_);tgt=fl+np.maximum(0,d-fl)*(k_ if rnd==0 else 1);mv=(tgt-d)*ss(1.485,1.45,y_);D3=nn*mv[:,None]
    if rnd<4:D3=sm3(D3,(10,4,2,1)[rnd])
    Pn=Pn+D3
# her neck closes on the body's
d_,i_=near2(Pn,np.zeros(len(Pn),int),3);w_=1/(d_+.002);w_/=w_.sum(1,keepdims=True);q=(flat[i_]*w_[...,None]).sum(1);nn=(BN[i_]*w_[...,None]).sum(1);d=((Pn-q)*nn).sum(1);k=(ss(1.512,1.478,Pn[:,1])*(Pn[:,1]>1.40)*(~hairv)*(np.abs(Pn[:,0])<.09))[:,None];Pn=Pn+nn*(.0012-d)[:,None]*k
# the two sheets stay sewn
sw_=np.where((ed|bd)&~dn)[0];mm=(Pn[sw_]+Pn[sw_+n1])/2;Pn[sw_]=mm;Pn[sw_+n1]=mm;P1,P2=Pn[:n1],Pn[n1:]
# ── which bones carry each corner: the body's own, a skirt hangs between the legs
d_,i_=near2(Pn,ina,8);w_=1/(d_+.006)**2;w_/=w_.sum(1,keepdims=True);WB=(BW[i_]*w_[...,None]).sum(1);y_=Pn[:,1];x_=Pn[:,0];bi=BX.index
if SKIRT:
    pe=ss(.78,.97,y_);R_s=ss(-.12,.12,x_);ca=1-ss(.42,.60,y_);G_=np.zeros_like(WB);G_[:,bi('Pelvis')]=pe
    for s,k in(('L',1-R_s),('R',R_s)):G_[:,bi(s+' Thigh')]+=(1-pe)*k*(1-ca);G_[:,bi(s+' Calf')]+=(1-pe)*k*ca
    k=(ss(1.0,.88,y_)*(1-ina))[:,None];WB=WB*(1-k)+G_*k

# no sleeves: cloth does not go along with the arms
if n not in('gold','blackcap'):
    ar=[k for k,b in enumerate(BX) if any(q in b for q in('UpperArm','Forearm','Hand','Finger'))];ac=WB[:,ar].sum(1);k=ss(.15,.5,sm3(MV[:,:1].astype(float),3)[:,0]);WB[:,ar]*=(1-k)[:,None];WB[:,bi('Spine2')]+=ac*k*.75;WB[:,bi('L Clavicle')]+=ac*k*.25*(x_<0);WB[:,bi('R Clavicle')]+=ac*k*.25*(x_>=0)
WB0=WB;WB=sm3(WB,8)
if n in('redstripe','bluestripe','pinkromper','nautical'):k=(ss(.97,.91,y_)*(1-ina))[:,None];WB=WB*(1-k)+sm3(WB0,1)*k
# the corners just past the edge of a piece of cloth go the way the cloth goes: when an arm comes up or she sits down, nothing pulls the edge out into a point
cl_=np.maximum(MV[:,0],MV[:,1])>.5;dn2_=cl_.copy()
if n not in('gold','blackcap'):
    kk_=cl_.astype(float)
    for _ in range(3):
        k2_=kk_.copy();np.maximum.at(k2_,E3[:,0],kk_[E3[:,1]]);np.maximum.at(k2_,E3[:,1],kk_[E3[:,0]]);kk_=k2_
    kk_=kk_*(MV[:,2]<.5)*ss(1.47,1.44,y_);ac=WB[:,ar].sum(1);WB[:,ar]*=(1-kk_)[:,None];WB[:,bi('Spine2')]+=ac*kk_*.75;WB[:,bi('L Clavicle')]+=ac*kk_*.25*(x_<0);WB[:,bi('R Clavicle')]+=ac*kk_*.25*(x_>=0)
for _ in range(2):
    cnt_=np.bincount(E3[:,0],dn2_[E3[:,1]],2*n1)+np.bincount(E3[:,1],dn2_[E3[:,0]],2*n1);sel_=~dn2_&(cnt_>0)&(y_<1.45)&(MV[:,2]<.5)
    acc_=np.stack([np.bincount(E3[:,0],WB[E3[:,1],c]*dn2_[E3[:,1]],2*n1)+np.bincount(E3[:,1],WB[E3[:,0],c]*dn2_[E3[:,0]],2*n1) for c in range(WB.shape[1])],1)
    WB[sel_]=acc_[sel_]/cnt_[sel_][:,None];dn2_|=sel_
h=ss(1.47,1.525,y_)[:,None];HDw=np.zeros_like(WB);HDw[:,bi('Head')]=1;WB=WB*(1-h)+HDw*h;so=np.argsort(-WB,1)[:,:4];sv=np.take_along_axis(WB,so,1);sv/=sv.sum(1,keepdims=True);sq=np.floor(sv*255).astype(int);sq[:,0]+=255-sq.sum(1)
# ── how much a place looks to the side: there the side picture is used
def vn(P,I):
    c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);o=np.zeros_like(P)
    for k in range(3):np.add.at(o,I[:,k],c)
    return o
nr_=vn(Pn,Ix);nr_[sw_]=nr_[sw_+n1]=nr_[sw_]+nr_[sw_+n1];nr_/=np.maximum(np.linalg.norm(nr_,axis=1,keepdims=True),1e-9);sd_=sm3((ss(.60,.88,np.abs(nr_[:,0]))*ss(1.462,1.485,y_))[:,None],3)[:,0]*np.where(y_<1.70,ss(.044,.060,np.abs(x_)),1)
# ── what of the shared body shows under these clothes
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import glb;bdoc,bacc=glb.read(os.environ.get('OUT',S+'site/people/pic2/')+'body.glb');bv=np.array(bacc(bdoc['meshes'][0]['primitives'][0]['attributes']['POSITION']),'f8');bn=len(bv);usev=np.zeros(2*n1,bool);usev[Ix.ravel()]=1;cv=np.where(usev&(y_<1.50))[0];d_,i_=nearest(bv,Pn[cv],3);w_=1/(d_+.004);w_/=w_.sum(1,keepdims=True);cm=np.maximum(MV[:,0],MV[:,1]);cov=(cm[cv][i_]*w_).sum(1)*(d_[:,0]<.10);fa=np.abs(bv)*[1,0,0]+bv*[0,1,1];e0,e1=jx('R Forearm'),jx('R Hand');fu=((fa-e0)@(e1-e0))/((e1-e0)@(e1-e0));cov=np.where((bv[:,1]>1.45)|((np.abs(bv[:,0])>.34)&(fu>.80)),0,cov);print('body hidden',round(float((cov>.93).mean()),2))
use=np.zeros(2*n1,bool);head=(((y_>1.452)&(np.abs(x_)<.16))[Ix].all(1))|(MV[Ix][...,2]>.2).any(1);IL=[Ix[head]]+[Ix[(MV[Ix][...,i]>.2).any(1)] for i in range(3)]
for q in IL:use[q.ravel()]=1
mp=np.cumsum(use)-1;tw_=np.r_[np.arange(n1)+n1,np.arange(n1)];edS=(ed|bd)&~dn;tw_=np.where(np.r_[edS,edS],np.where(use[tw_],mp[tw_],65535),65535)[use];IL=[mp[q] for q in IL];Ix=IL.pop(0);Pf=Pn;Pn=Pn[use];UV=UV[use];nv=len(Pn)
# ── the side picture, both cheeks: colour matched to the front
X0s,X1s,Y0s,Y1s=560,980,40,460
def sidetile(mir):
    c,al,h=SC.copy(),SA.copy(),SH_.copy()
    if mir and n=='redstripe':
        # her other side has no ponytail
        cut=np.mgrid[0:N,0:N][0]>chin_*SA_+SB_-34;h&=~cut
    cap_=np.zeros((N,N),bool)
    if n=='blackcap':
        cap_=al&(np.mgrid[0:N,0:N][0]<int(LM['side']['leye'][:,1].mean())-12);
    ys_=np.mgrid[0:N,0:N][0];good=al&(ys_<460);fsk=(tone('front')[0]>.5)&(CL['front'][...,2]<.1)&(yy_>F0['leye'][:,1].mean())&(yy_<chin_);sw=good&~h&(ys_>LM['side']['leye'][:,1].mean())&(ys_<chin_*SA_+SB_)&(c.mean(-1)>.35);gs=np.median(tf0[fsk],0)/np.median(c[sw],0);hh=good&shrink(h,4)&~cap_;fh=CL['front'][...,2]>.9;gh=np.median(tf0[fh],0)/np.median(c[hh],0) if hh.sum()>200 and fh.sum()>200 else np.ones(3);gh=np.clip(gh,.7,1.4);print('side gain',gs.round(2),gh.round(2))
    m_=gb(h.astype('f4'),3)[...,None];hc=np.median(c[hh],0) if hh.sum()>200 else np.array([.08,.07,.07])
    kn_=shrink(al,4)&~grow(SH_,9)&~cap_&(ys_>LM['side']['leye'][:,1].mean()-70);c2,k2_=fill(c,kn_,260);m_=m_*0;c2=np.where(k2_[...,None]|cap_[...,None],c2,c2[good].mean(0));c2=c2*gs;tl_=np.median(tf0[fsk],0);sm_=np.stack([gb(c2[...,i],20) for i in range(3)],-1);c2=c2*np.clip(tl_/np.maximum(sm_,.1),.8,1.5)**.8
    hx=fill(np.where(h&~cap_,1.,0.).astype('f4'),shrink(al,4),50)[0]
    o=lambda a:np.asarray(Image.fromarray((np.clip(a[Y0s:Y1s,X0s:X1s],0,1)*255).astype('u1')).resize((512,512),Image.LANCZOS))
    return o(c2),np.repeat(o(gb(hx,2))[...,None] if hx.ndim==2 else o(hx),3,2)
rw=[np.concatenate(sidetile(0),1)];rw.append(np.concatenate(sidetile(1),1) if n=='redstripe' else rw[0]);Image.fromarray(np.concatenate(rw,0)).save(f'{S}site/pj_{n}s.jpg',quality=86)
# u = a + b z, v = c + d y, for a place on her
sU=((2*AX[0]+(-.066-dzH)/K-X0s)/(X1s-X0s),1/K/(X1s-X0s),1-((SA_*1440+SB_)-Y0s)/(Y1s-Y0s),SA_/K/(Y1s-Y0s))
fs=(tone('front')[0]>.6)&(CL['front'].max(-1)<.05)&(yy_>chin_+30)&(shrink(np.asarray(A['front'])[...,3]>250,6));TN=np.median(rgbv('front')[fs],0) if fs.sum()>400 else skin;print('tone',(TN*255).round())
# a necklace: where its line lies on her, front and then round the back
def lay(P,v,gap):
    o=[];Q=P1 if v=='front' else P2;q_=np.stack([vx*2,vy*2],1)
    for a in P:
        d=((q_-a)**2).sum(1);i=np.argsort(d)[:5];w=1/(d[i]+3);o.append((Q[i]*w[:,None]).sum(0)/w.sum())
    return np.array(o)
def drape(P):
    # it hangs straight over hollows
    z=P[:,2].copy()
    for _ in range(400):z[1:-1]=np.minimum(P[1:-1,2],(z[:-2]+z[2:])/2)
    P=P.copy();P[:,2]=z;return P
NK=[]
for k in('f','g'):
    if k in NECK:a=drape(lay(NECK[k],'front',0));x=np.linspace(NECK[k][-1][0]+2,NECK[k][0][0]-2,14);b=lay(np.stack([x,np.full(14,NECK[k][0][1]-3.-(4 if k=='g' else 0))],1),'back',0);NK.append(np.concatenate([a,b]))
    else:NK.append(np.zeros((0,3)))
pd=lay(NECK.get('q') or [NECK['p']],'front',0) if 'p' in NECK or 'q' in NECK else np.zeros((0,3));NP=np.concatenate(NK+[pd])
# far away: the same corners with fewer triangles between them, two steps for the head and for each piece of clothing (src/lod.mjs)
import subprocess
def lods(Pv,Iv,ratios):
    if not len(Iv):return [np.zeros(0,int) for _ in ratios]
    r=subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'lod.mjs')],input=json.dumps({'P':Pv.ravel().tolist(),'I':np.asarray(Iv).ravel().tolist(),'t':[int(len(np.asarray(Iv).ravel())//3*q) for q in ratios]}).encode(),capture_output=True,check=True);return [np.array(q,int) for q in json.loads(r.stdout)]
Pq_=np.round(Pn*8000)/8000;LD=[q for J in [Ix]+IL[:2] for q in lods(Pq_,J,(.34,.11))];print('far',[q.size//3 for q in LD])
out=os.environ.get('OUT',S+'site/people/pic2/');os.makedirs(out,exist_ok=True);tn,hn=[int(sum(int(255*v)<<(8*i) for i,v in enumerate(q))) for q in (TN,HCOL)]
pad=lambda b:b+b'\0'*(-len(b)%4)
# ── the file ── a glTF binary (src/glb.py) on the same bones as the body: the head sheet, the clothes, the jacket and the hair mask are primitives of one mesh that share its corners; the thinner levels are meshes of their own.
# What the game needs beside the shape is in the scene's extras: where the side picture lies (su), the colours of skin and hair, the line of a necklace, and how much of the shared body each corner of it is covered (cover: an accessor)
g=glb.Glb();NB_=len(bdoc['skins'][0]['joints']);par_=[-1]*NB_
for k_,nd_ in enumerate(bdoc['nodes'][:NB_]):
    for c_ in nd_.get('children',[]):par_[c_]=k_
nodes_,skn_=glb.skin(g,[nd_['name'] for nd_ in bdoc['nodes'][:NB_]],par_,-np.array(bacc(bdoc['skins'][0]['inverseBindMatrices']),'f8')[:,12:15])
ATT={'POSITION':g.add(Pq_,'f4',target=34962,minmax=True),'TEXCOORD_0':g.add(np.c_[np.round(np.clip(UV[:,0],0,1)*65535)/65535,1-np.round(np.clip(UV[:,1],0,1)*65535)/65535],'f4',target=34962),'JOINTS_0':g.add(so[use],'u1',target=34962),'WEIGHTS_0':g.add(sq[use],'u1',norm=True,target=34962),'_TWIN':g.add(tw_,'u2',target=34962),'_SIDE':g.add(np.round(np.clip(sd_[use],0,1)*255),'u1',norm=True,target=34962)}
PART=['head','cloth','jacket','hair'];prims=lambda lists,lv:[{'attributes':ATT,'indices':g.index(q_),'material':0,'extras':{'part':nm_,'level':lv}} for q_,nm_ in zip(lists,PART) if np.size(q_)]
m0_,m1_,m2_=prims([Ix]+IL,0),prims(LD[0::2],1),prims(LD[1::2],2);cva=g.add(np.round(np.clip(cov,0,1)*255),'u1',norm=True);q8=lambda a_:(np.round(np.asarray(a_)*8000)/8000).ravel().tolist()
g.write(out+n+'.glb',{'scene':0,'scenes':[{'nodes':[k_ for k_,p_ in enumerate(par_) if p_<0]+[NB_],'extras':{'su':[float(v_) for v_ in sU],'tone':[int(255*v_) for v_ in TN],'hair':[int(255*v_) for v_ in HCOL],'neck':[q8(NK[0]),q8(NK[1])],'pendant':q8(pd),'cover':cva,'mask':n+'-m.png','side':n+'-s.jpg'}}],
 'nodes':nodes_+[{'name':n,'mesh':0,'skin':0,'extensions':{'MSFT_lod':{'ids':[NB_+1,NB_+2]}}},{'name':n+'_LOD1','mesh':1,'skin':0},{'name':n+'_LOD2','mesh':2,'skin':0}],'meshes':[{'name':n,'primitives':m0_},{'name':n+'_LOD1','primitives':m1_},{'name':n+'_LOD2','primitives':m2_}],'skins':[skn_],
 'materials':[{'name':'picture','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8}}],'textures':[{'source':0}],'images':[{'uri':n+'.jpg'}],'extensionsUsed':['MSFT_lod']})
for a_,b_ in(('.jpg','.jpg'),('m.png','-m.png'),('s.jpg','-s.jpg')):os.replace(f'{S}site/pj_{n}{a_}',out+n+b_)
print([q.size//3 for q in IL]);print(n,'verts',nv,'tris',Ix.size//3,'kb',os.path.getsize(out+n+'.glb')//1024,os.path.getsize(out+n+'.jpg')//1024,os.path.getsize(out+n+'-s.jpg')//1024,'sc',round(sc,2),round(sy,2))
