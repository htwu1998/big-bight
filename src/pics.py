# Makes a person for the game out of three cut-out pictures (front, side, back). See 75i-pics.js for how the file is read. PICS is the working folder with send/cut, pj and site
# three pictures of one person -> a mesh in the game's own standing pose, with the pictures on it
import sys,json,re,numpy as np
from PIL import Image,ImageFilter
import os;S=os.environ['PICS'].rstrip('/')+'/';n,scan=sys.argv[1],(sys.argv[2:]+['sky'])[0];N=1500;foot=float((sys.argv[3:]+['.150'])[0])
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
# the hair beside the face stays level with the cheek
for y in range(int(top),min(H,int(chy)+34)):
    yc=min(y,chy-3);u=(yc-fy0)/((fy0-top) if yc<fy0 else (chy-fy0)*1.03);hf=fw*np.sqrt(max(0,1-u*u))
    f=min(1,max(0,1-(y-chy)/34)) if y>chy else min(1,(y-top)/14)
    for d in(-1,1):
        xi=int(round(fcx+d*max(hf*.93,8)));zr=DD[int(yc),xi]
        if not np.isfinite(D[int(yc),xi]) :continue
        X_=np.arange(0,int(fcx+d*hf)) if d<0 else np.arange(int(fcx+d*hf),H);far=np.clip(np.abs(X_-(fcx+d*hf))/12,0,1);DD[y,X_]=np.minimum(DD[y,X_],zr+.008);D[y,X_]=np.minimum(D[y,X_],zr+.008);lim=zr-.004-.004*np.sin(far*np.pi/2);z=z0[y,X_];z0[y,X_]=z+(np.maximum(z,lim)-z)*f
z0=np.where(gy<chy+40,sm(np.where(np.isnan(zf),np.nan,z0),3),z0);zf=np.where(np.isnan(zf),np.nan,z0*(1-wt)+(DD-off)*wt);zf=np.minimum(zf,zb)
# ── mesh: two sheets over the front view, sewn at the outline
soft=blur(M['front'][...,3],1)
def lines(lo,hi,cs,ce,f,c):
    o=[lo]
    while o[-1]<hi:o.append(o[-1]+(f if cs<=o[-1]<ce else c))
    return np.array(o)
xs=lines(0,H-1,fcx-34,fcx+34,1.9,4.4);ys=lines(28,H-1,28,chy+8,1.9,5.2);xs=xs[xs<H-1];ys=ys[ys<H-1]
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
def warp(x,y,z):
    kx,ay=(abs(X(J('left_leg')[0]*2))+abs(X(J('right_leg')[0]*2)))/2,(abs(X(J('left_foot')[0]*2))+abs(X(J('right_foot')[0]*2)))/2;dx=np.interp(y,[0,.12,.50,.88],[.118-ay,.118-ay,.104-kx,0]);bx,by,bz=x+dx*sg(x),y.copy(),z.copy();px_,py_=np.clip(np.round(vy).astype(int),0,H-1),np.clip(np.round(vx).astype(int),0,H-1);c_=cen[px_,py_];h_w=np.maximum(gsm(hwid[px_,py_],6),.02);c_=gsm(c_,6);k=ss(.27,.16,y)*(cen[px_,py_]!=0)
    bx0=bx;bz0=bz;bx=(x-c_)*(1+(.0325/h_w-1)*k)+(c_+dx*sg(x))*(1-k)+.1172*np.sign(c_)*k if k.any() else bx;bz=(z-ankz(y))*(1+(.0335/(h_w*1.12)-1)*k)+ankz(y)*(1-k)+.0585*k if k.any() else bz
    bx=np.where(k>0,bx,bx0);bz=np.where(k>0,bz,bz0);o=np.stack([bx,by,bz],1);WA=np.zeros(len(x));WF=np.zeros(len(x));CUT=np.zeros(len(x),bool);hw=np.maximum(hwid[np.clip(np.round(vy).astype(int),0,H-1),np.clip(np.round(vx).astype(int),0,H-1)],.012);hw=gsm(hw,14)
    for i,s in((0,-1),(1,1)):
        a,b,c=[np.array([X(q[i][0]*2),Y(q[i][1]*2)]) for q in(sh,el,wr)];r=[np.array([s*.172,1.380]),np.array([s*.359,1.210]),np.array([s*.524,1.063])]
        def seg(p0,p1,q0,q1,fit=0):
            d,e=p1-p0,q1-q0;ld,le=np.hypot(*d),np.hypot(*e);d,e=d/ld,e/le;u=((x-p0[0])*d[0]+(y-p0[1])*d[1])*le/ld;v=(x-p0[0])*-d[1]+(y-p0[1])*d[0]
            if fit:f=1+(.0300/hw-1)*ss(.45,.92,u/le);zc=.063-.094*np.clip(u/le,0,1);v=v*f;Z=zc+(z-np.interp(y,[Y(q[i][1]*2) for q in (wr,el)],[-.031,.063]))*f
            else:Z=z
            return np.stack([q0[0]+u*e[0]-v*e[1],q0[1]+u*e[1]+v*e[0],Z],1),u/le
        A1,t1=seg(a,b,r[0],r[1]);A2,t2=seg(b,c,r[1],r[2],1);w2=ss(-.12,.12,t2)[:,None];Q=A1*(1-w2)+A2*w2;arm=pt==(1 if s<0 else 2);per=np.abs((x-a[0])*-(b-a)[1]+(y-a[1])*(b-a)[0])/np.hypot(*(b-a));w=np.where(arm,1.,ss(-.05,.12,t1)*ss(.085,.035,per)*(t1<.75)*(x*s>0));w=gsm(w,26);w=np.where(arm&(t1>.62),1,w);WA=np.maximum(WA,w);WF=np.where(x*s>0,w2[:,0],WF);CUT|=arm&(t2>.985);w=w[:,None];o=o*(1-w)+Q*w
    return o,WA,WF,CUT
(P1,WA,WF,CUT),(P2,_,_,_)=warp(ix,iy,z1),warp(ix,iy,z2);CUT|=iy<foot;T=T[~CUT[T].any(1)]
# the front view shows the person's left on the right: world -x is their left
P1[:,0]*=-1;P2[:,0]*=-1
# ── the pictures: carried out over the edge, side by side
def tile(v,er=3):
    a=np.asarray(A[v]).astype('f4')/255;m=np.asarray(A[v].split()[3].filter(ImageFilter.MinFilter(2*er+1)))>250;return push(a[...,:3],m)
tf,tb=tile('front'),tile('back')
# the picture's own shadow under the chin is mostly taken out: the game's light adds its own
yy_,xx_=np.mgrid[0:N,0:N];Lm=tf@np.array([.3,.59,.11]);sl=float(skin@np.array([.3,.59,.11]));hs=(tf[...,0]>tf[...,2]*1.18)&(Lm>.20)&(np.abs(xx_/2-fcx)<fw*1.05)&(yy_/2>chy-8)&(yy_/2<chy+62)
gn=np.where(hs,np.clip(.84*sl/np.maximum(Lm,.05),1,2.1),1.);gi=np.asarray(Image.fromarray((gn*100).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype('f4')/100;tf=np.where((yy_/2>chy-14)[...,None],np.clip(tf*np.where(hs,gi,1+(gi-1)*.35)[...,None],0,1),tf)
def join():
    L=[]
    for y in range(H):
        f=runs(mk['front'][y]);b=[(H-q,H-p) for p,q in runs(mk['back'][y])][::-1]
        for p,q in f:
            if not b:continue
            bp,bq=min(b,key=lambda r:abs(r[0]+r[1]-p-q));L.append((y,p,q,H-bq,H-bp))
    of,ob=tf.copy(),tb.copy();sf,sb=[np.asarray(Image.fromarray((np.clip(t,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(9))).astype('f4')/255 for t in (tf,tb)]
    for y,p,q,bl,br in L:
        for yy in (2*y,2*y+1):
            for s in (0,1):
                fe,be=(p,br) if s==0 else (q,bl);d=1 if s==0 else -1;wd=max(5,int((q-p)*.36));fx=2*fe+d*8;bx=2*be-d*8;m=(sf[yy,np.clip(fx,0,N-1)]+sb[yy,np.clip(bx,0,N-1)])/2
                k=np.arange(-12,wd);a=np.clip(1-(k-3)/(wd-3),0,1);a=(a*a*(3-2*a))[:,None]*.92
                for t,e,dd,sm in((of,fe,d,sf),(ob,be,-d,sb)):
                    X=np.clip(2*e+dd*k,0,N-1);t[yy,X]=t[yy,X]+(m-sm[yy,np.clip(2*e+dd*8,0,N-1)])*a
    return of,ob
face=np.asarray(A['front']).astype('f4')/255;tf0=tf;tf,tb=join()
def btx(x,y):
    o=np.empty(len(x))
    for i in range(len(x)):
        yy=int(np.clip(round(y[i]),0,H-1));f=runs(mk['front'][yy]);b=[(H-q,H-p) for p,q in runs(mk['back'][yy])][::-1]
        if not f or not b:o[i]=x[i];continue
        j=min(range(len(f)),key=lambda k:max(f[k][0]-x[i],x[i]-f[k][1],0));p,q=f[j];t=(x[i]-p)/(q-p)
        if len(b)!=len(f):
            j=min(range(len(b)),key=lambda k:max(b[k][0]-x[i],x[i]-b[k][1],0));o[i]=np.clip(x[i],b[j][0]+3,b[j][1]-3);continue
        o[i]=b[j][0]+t*(b[j][1]-b[j][0])
    return H-o
W0=int(2*min(np.where(mk['front'].any(0))[0][0],H-np.where(mk['front'].any(0))[0][-1],np.where(mk['back'].any(0))[0][0],H-np.where(mk['back'].any(0))[0][-1]))-8;tw=N-2*W0;y0,y1=52,1448
im=np.concatenate([tf[y0:y1,W0:N-W0],tb[y0:y1,W0:N-W0]],1);Image.fromarray((np.clip(im,0,1)*255).astype('u1')).resize((1536,1024),Image.LANCZOS).save(f'{S}site/pj_{n}.jpg',quality=88)
u1=(vx*2-W0)/tw/2;v1=1-(vy*2-y0)/(y1-y0);u2=.5+(btx(vx,vy)*2-W0)/tw/2
Pn=np.concatenate([P1,P2]);UV=np.stack([np.r_[u1,u2],np.r_[v1,v1]],1);Ix=np.concatenate([T[:,[0,2,1]],T[:,[0,1,2]]+n1])
import os
Ix=np.concatenate([T[:,[0,2,1]],T[:,[0,1,2]]+n1]);use=np.zeros(2*n1,bool);use[Ix.ravel()]=1;mp=np.cumsum(use)-1;tw_=np.r_[np.arange(n1)+n1,np.arange(n1)];edS=(ed|bd)&~dn;tw_=np.where(np.r_[edS,edS],np.where(use[tw_],mp[tw_],65535),65535)[use]
Pn=Pn[use];UV=UV[use];Ix=mp[Ix];W2=np.stack([np.r_[WA,WA],np.r_[WF,WF]],1)[use];nv=len(Pn)
out=os.environ.get('OUT',S+'site/people/pic/');os.makedirs(out,exist_ok=True);pk=lambda P:(lambda a:int(sum(int(255*v)<<(8*i) for i,v in enumerate(a))))(np.mean([rgb[int(y)-3:int(y)+4,int(x)-3:int(x)+4].reshape(-1,3).mean(0) for x,y in P],0));sk=[pk([w_+(w_-e_)*-.04 for w_,e_ in zip(wr,el)]) if 'sleeve' not in sys.argv else pk([w_+(w_-e_)*.12 for w_,e_ in zip(wr,el)]),pk([(J(q)[0],J(q)[1]-30) for q in('left_foot','right_foot')]) if foot>.06 else int(sum(int(255*v*.9)<<(8*i) for i,v in enumerate(skin))),0]
open(out+n+'.bin','wb').write(np.array([nv,Ix.size,*sk,0],'<u4').tobytes()+np.r_[Ix.ravel(),np.zeros(Ix.size%2,int)].astype('<u2').tobytes()+np.round(Pn*8000).astype('<i2').tobytes()+np.round(np.clip(UV,0,1)*65535).astype('<u2').tobytes()+tw_.astype('<u2').tobytes()+np.round(np.clip(W2,0,1)*255).astype('u1').tobytes())
os.replace(f'{S}site/pj_{n}.jpg',out+n+'.jpg');print(n,'verts',nv,'tris',len(Ix)*0+Ix.size//3,'kb',os.path.getsize(out+n+'.bin')//1024,os.path.getsize(out+n+'.jpg')//1024,'sc',round(sc,2),round(sy,2))
