# The body the picture women share: the bought dancer's own (see 81h3-belly), arms brought down from the T to the way the game stands, on her own bones. Under every outfit nothing is kept.
# PICS: working folder with belly1.pkl and belly.txt. Writes people/pic2/body.glb
import sys,os,pickle,heapq,json,math;import numpy as np
np.seterr(all='ignore');S=os.environ['PICS'].rstrip('/')+'/';OUT=os.environ.get('OUT',S+'site/people/pic2/');src=S+'belly1.pkl';TARGET=int((sys.argv[1:]+['17000'])[0])
R_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=pickle.load(open(src,'rb'));GB=json.load(open(R_+'/people/people.json'));B=GB['b'];IX={n:i for i,n in enumerate(B)};NB=len(B);PAR=GB['par']
# Blender (x,y,z) -> game (-x,z,y)
T=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1)
MAP={'Becken':'Pelvis','Bauch':'Spine','Zwergfell':'Spine1','Brust':'Spine2','Hals_unten':'Neck','Kopf':'Head','Kinn':'Head'}
for i in range(1,5):MAP[f'Zunge_{i}']='Head'
for s in 'LR':
    e='.001' if s=='R' else '';MAP[f'Huefte.{s}{e}']='Pelvis';MAP[f'Oberschenkel.{s}{e}']=s+' Thigh';MAP[f'Schienbein.{s}']=s+' Calf';MAP[f'Fuss.{s}']=s+' Foot';MAP[f'Schulter.{s}']=s+' Clavicle';MAP[f'Oberarm.{s}']=s+' UpperArm';MAP[f'Unterarm.{s}']=s+' Forearm'
    for k,n in enumerate(['Daumen','Zeigefinger','Mittelfinger','Ringfinger','Kleinfinger']):
        if k==0:
            for j,q in enumerate(['0','01','02']):MAP[f'{n}.{s}.00{j}']=f'{s} Finger{q}'
        else:
            MAP[f'{n}.{s}.000']=s+' Hand'
            for j,q in enumerate(['',"1","2"]):MAP[f'{n}.{s}.00{j+1}']=f'{s} Finger{k}{q}'
def wmat(W):
    A=np.zeros((len(W),NB));bad=set()
    for i,w in enumerate(W):
        for g,x in w.items():
            if not g.startswith('EMILY-'):continue
            g=g[6:]
            if g=='Hals_oben':A[i,IX['Neck']]+=x*.5;A[i,IX['Head']]+=x*.5
            elif g in MAP:A[i,IX[MAP[g]]]+=x
            else:bad.add(g)
    if bad:print('unmapped',bad)
    s=A.sum(1);A[s==0,IX['Head']]=1;return A/A.sum(1,keepdims=True)
# joints, from the armature listing
AR={}
for l in open(os.path.join(os.path.dirname(src),'belly.txt')):
    if 'EMILY-' not in l:break
    n,r=l.strip().split(' ',1);AR[n[6:]]=np.array(eval(r.split(']')[0]+']'));
J=np.zeros((NB,3))
def jset(n,k):J[IX[n]]=T(AR[k])
J[IX['Pelvis']]=[0,.941,.012];jset('Spine','Bauch');jset('Spine1','Zwergfell');jset('Spine2','Brust');jset('Neck','Hals_unten');J[IX['Neck']][1]+=.02;jset('Head','Kopf')
for s in 'LR':
    e='.001' if s=='R' else '';jset(s+' Clavicle','Schulter.'+s);J[IX[s+' Clavicle']][0]=(-.03 if s=='L' else .03);jset(s+' UpperArm','Oberarm.'+s);jset(s+' Forearm','Unterarm.'+s);jset(s+' Hand',f'Mittelfinger.{s}.000');jset(s+' Thigh',f'Oberschenkel.{s}{e}');jset(s+' Calf','Schienbein.'+s);jset(s+' Foot','Fuss.'+s);f=T(AR['Fuss.'+s]);J[IX[s+' Toe0']]=f+[(-.05 if s=='L' else .05),-.075,-.15]
    for g,b in MAP.items():
        if ' Finger' in b and b[0]==s:jset(b,g)
    a,c=J[IX[s+' Hand']],J[IX[s+' Finger01']];J[IX[s+' Finger0']]=a*.6+c*.4
# legs brought closer together: the thigh and all below it turn about the hip
LEG={s:[IX[s+' '+n] for n in ('Thigh','Calf','Foot','Toe0')] for s in 'LR'}
def legs(P,W):
    P=P.copy()
    for s in 'LR':
        h=J0[IX[s+' Thigh']];k=1 if s=='L' else -1;a=k*.075;c,q=math.cos(a),math.sin(a);R=np.array([[c,-q,0],[q,c,0],[0,0,1]]);w=W[:,LEG[s]].sum(1)[:,None];P+=w*((P-h)@R.T+h-P)
    return P
J0=J.copy();J=legs(J,np.eye(NB));print('foot x',J[IX['L Foot']].round(3),'was',J0[IX['L Foot']].round(3))
def tris(F,U):
    t=[];u=[]
    for f,q in zip(F,U):
        for j in range(1,len(f)-1):t.append([f[0],f[j],f[j+1]]);u.append([q[0],q[j],q[j+1]])
    return np.array(t),np.array(u,float)
def vnorm(P,t):
    c=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,t[:,k],c)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def shrink(P,t,u,cls,target,wgt):
    n=len(P);t=t.tolist();alive=[True]*len(t);vt=[set() for _ in range(n)];uvs=[set() for _ in range(n)];cs=[set() for _ in range(n)];ec={}
    for i,f in enumerate(t):
        for k in range(3):
            vt[f[k]].add(i);uvs[f[k]].add((round(u[i][k][0],5),round(u[i][k][1],5)));cs[f[k]].add(int(cls[i]));a,b=f[k],f[(k+1)%3];ec[(min(a,b),max(a,b))]=ec.get((min(a,b),max(a,b)),0)+1
    lock=[len(uvs[i])>1 or len(cs[i])>1 for i in range(n)]
    for (a,b),c in ec.items():
        if c!=2:lock[a]=lock[b]=True
    uv={i:next(iter(uvs[i])) for i in range(n) if uvs[i]};Q=[np.zeros((4,4)) for _ in range(n)];PL=[p for p in P]
    for i,f in enumerate(t):
        a,b,c=(P[j] for j in f);m=np.cross(b-a,c-a);l=np.linalg.norm(m)
        if l<1e-14:continue
        m/=l;q=np.append(m,-m@a);K=np.outer(q,q)*l*wgt[i]
        for j in f:Q[j]+=K
    ver=[0]*n;H=[]
    def cost(a,b):
        h=np.append(PL[b],1);d=PL[a]-PL[b];return float(h@(Q[a]+Q[b])@h)+1e-9*float(d@d)*(1+40*0)
    def push(a):
        if lock[a]:return
        best=None
        for i in vt[a]:
            for b in t[i]:
                if b!=a:
                    c=cost(a,b)
                    if best is None or c<best[0]:best=(c,b)
        if best:heapq.heappush(H,(best[0],a,best[1],ver[a]))
    for i in range(n):vt[i] and push(i)
    left=len(t);tu={i:[tuple(q) for q in u[i]] for i in range(len(t))}
    while left>target and H:
        c,a,b,v=heapq.heappop(H)
        if v!=ver[a] or not vt[a] or not vt[b]:continue
        sh=vt[a]&vt[b]
        nb=lambda x:{y for i in vt[x] for y in t[i]}-{x}
        if len(sh)!=2 or len((nb(a)&nb(b)))!=2:
            continue
        ok=True
        for i in vt[a]-sh:
            f=t[i];p=[PL[j] for j in f];q=[PL[b] if j==a else PL[j] for j in f];m0=np.cross(p[1]-p[0],p[2]-p[0]);m1=np.cross(q[1]-q[0],q[2]-q[0]);l0,l1=math.sqrt(m0@m0),math.sqrt(m1@m1)
            if l1<1e-10 or m0@m1<.35*l0*l1:ok=False;break
        if not ok:continue
        # the corner of b as seen from the two shared triangles gives the texture point
        bu=None
        for i in sh:bu=tu[i][t[i].index(b)]
        for i in vt[a]-sh:
            k=t[i].index(a);t[i][k]=b;tu[i][k]=bu;vt[b].add(i)
        for i in sh:
            alive[i]=False;left-=1
            for j in t[i]:
                if j!=a:vt[j].discard(i)
        vt[a]=set();Q[b]=Q[b]+Q[a];around=nb(b)|{b}
        for j in around:ver[j]+=1;push(j)
    k=[i for i in range(len(t)) if alive[i]];return np.array([t[i] for i in k]),np.array([tu[i] for i in k]),np.array([cls[i] for i in k])

FJ=np.array(GB['j']['f']);U_=lambda v:v/np.linalg.norm(v)
def turn(a,b):
    # the shortest turn from one direction to another
    a,b=U_(a),U_(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
def frame(J,s):
    i=lambda n:J[IX[s+' '+n]];d=U_(i('Finger2')-i('Hand'));a=i('Finger1')-i('Finger4');a=U_(a-d*(a@d));return np.stack([d,a,np.cross(d,a)],1)
JW=J.copy();M=[np.eye(3) for _ in range(NB)]
for s in 'LR':
    g=lambda n:IX[s+' '+n];k=-1 if s=='L' else 1;a=-k*.11;Rz=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);M[g('Clavicle')]=Rz;JW[g('UpperArm')]=JW[g('Clavicle')]+Rz@(J[g('UpperArm')]-J[g('Clavicle')])
    for a,b in(('UpperArm','Forearm'),('Forearm','Hand')):
        v=J[g(b)]-J[g(a)];w=FJ[g(b)]-FJ[g(a)];
        M[g(a)]=turn(v,w);JW[g(b)]=JW[g(a)]+U_(w)*np.linalg.norm(v)
    # the upper arm also rolls, so the elbow looks back the way the game's does
    H=frame(FJ,s)@frame(J,s).T;M[g('Hand')]=H
    fa=U_(JW[g('Hand')]-JW[g('Forearm')]);T0=M[g('Forearm')].T@H;an=math.atan2(((T0@U_(np.array([0,1.,0]))) @ np.cross(U_(J[g('Hand')]-J[g('Forearm')]),[0,1.,0])),(T0@np.array([0,1.,0]))[1]);print(s,'roll',round(an,2))
    def roll(ax,t):
        K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(t)*K+(1-math.cos(t))*K@K
    # half of the turn of the hand is taken by the forearm
    m=roll(fa,.5*an);M1=m@M[g('Forearm')];M2=M[g('Forearm')]
    if np.linalg.norm(M1-H)<np.linalg.norm(M2-H):M[g('Forearm')]=M1
    else:M[g('Forearm')]=roll(fa,-.5*an)@M2
    for n in B:
        if n.startswith(s+' Finger'):M[IX[n]]=H;JW[IX[n]]=JW[g('Hand')]+H@(J[IX[n]]-J[g('Hand')])
    for a,b in(('Thigh','Calf'),('Calf','Foot')):
        v=J[g(b)]-J[g(a)];t_=FJ[g(b)];w=t_-JW[g(a)];r=np.linalg.norm(w)/np.linalg.norm(v);u=U_(v);M[g(a)]=turn(v,w)@(np.eye(3)+(r-1)*np.outer(u,u));JW[g(b)]=t_
    v=J[g('Toe0')]-J[g('Foot')];w=FJ[g('Toe0')]-FJ[g('Foot')];q=math.atan2(w[0],-w[2])-math.atan2(v[0],-v[2]);c,z=math.cos(q),math.sin(q);M[g('Foot')]=M[g('Toe0')]=np.array([[c,0,-z],[0,1,0],[z,0,c]]);JW[g('Toe0')]=FJ[g('Toe0')]
m=D['Kopie'];P0=T(m['v']);W=wmat(m['W']);P0=legs(P0,W);F=[f[0] for f in m['F'] if f[2] in(0,3)];U=[f[1] for f in m['F'] if f[2] in(0,3)];mt=[f[2] for f in m['F'] if f[2] in(0,3)]
t,u=tris(F,U);tm=np.array([q for q,f in zip(mt,F) for _ in range(len(f)-2)]);P=np.zeros_like(P0)
for i in range(NB):
    w=W[:,i:i+1]
    if w.any():P+=w*((P0-J[i])@M[i].T+JW[i])
# the soles stand on the ground
for s in 'LR':
    k=-1 if s=='L' else 1;q=(P[:,0]*k>0)&(P[:,1]<.3);lo=P[q,1].min();P[q,1]-=lo*np.clip((.10-P[q,1])/.10,0,1);print(s,'sole',round(lo,4),'z',P[q&(P[:,1]<.05),2].min().round(3),P[q&(P[:,1]<.05),2].max().round(3))
# only the body, from the neck down; it reaches up under the chin
c0=P[t].mean(1);use=(c0[:,1]<1.515)&~((c0[:,1]>1.485)&(c0[:,2]<-.03));t=t[use];u=u[use];tm=tm[use];E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]])
# largest connected piece plus nails
# a plain, soft figure: the chest, the belly and the hips are evened out, clothes lie smoothly on them
fl=np.zeros(len(P),bool);fl[t.ravel()]=1;dg=np.maximum(np.bincount(E.ravel(),minlength=len(P)),1);y=P[:,1];aw=W[:,[i for i,b in enumerate(B) if any(q in b for q in('UpperArm','Forearm','Hand','Finger'))]].sum(1)
for its,wt in((55,((y>1.14)&(y<1.315)&(P[:,2]<.0)|(y>.78)&(y<.99))*1.),(14,np.clip((y-.95)/.05,0,1)*np.clip((1.26-y)/.05,0,1)),(4,(y>.12)*1.)):
    wt=wt*fl*(aw<.3)
    for _ in range(its):q=np.stack([np.bincount(E[:,0],P[E[:,1],c],len(P))+np.bincount(E[:,1],P[E[:,0],c],len(P)) for c in range(3)],1)/dg[:,None];P=P+(q-P)*.5*wt[:,None]
# with the arms down the top of the shoulder came to a point: it is rounded off, and the cap of the arm with it
ax_=np.abs(P[:,0]);wt=np.clip((y-1.30)/.05,0,1)*np.clip((1.50-y)/.03,0,1)*np.clip((ax_-.085)/.035,0,1)*np.clip((.31-ax_)/.05,0,1)*fl
for _ in range(34):
    q=np.stack([np.bincount(E[:,0],P[E[:,1],c],len(P))+np.bincount(E[:,1],P[E[:,0],c],len(P)) for c in range(3)],1)/dg[:,None];P0_=P.copy();P=P+(q-P)*.5*wt[:,None]
    # and it keeps its size: every second step goes a little the other way
    q=np.stack([np.bincount(E[:,0],P[E[:,1],c],len(P))+np.bincount(E[:,1],P[E[:,0],c],len(P)) for c in range(3)],1)/dg[:,None];P=P-(q-P)*.36*wt[:,None]
N=vnorm(P,t)
np.savez(S+'site/bodyfull.npz',P=P,N=N,t=t,W=W,J=JW)
# where every outfit covers her there is nothing at all
c0=P[t].mean(1);x,y,z=np.abs(c0[:,0]),c0[:,1],c0[:,2];bare=((y>.80)&(y<.925)&(x<.20))|((y>1.19)&(y<1.255)&(z<-.02)&(x<.125)&(x>.03));
# the middle of the hips is only kept as the inside of a pair of shorts, drawn in the colour of the cloth
inn=bare&(y>.76)&(y<.935)&(y>.5);inn|=(y>.775)&(y<=.80)&(x<.17);ti,ui=t[inn],u[inn];t=t[~bare];u=u[~bare];tm=tm[~bare]
cls=np.where(tm==3,2,0);c0=P[t].mean(1);wg=np.where(np.abs(c0[:,0])>.50,1.8,np.where(c0[:,1]<.13,1.6,1.));t2,u2,c2=shrink(P,t,u,cls,TARGET,wg);print('tris',len(t),'->',len(t2),'nails',(c2==2).sum())
ti2,ui2,_=shrink(P,ti,ui,np.zeros(len(ti),int),700,np.ones(len(ti)));print('inside',len(ti),'->',len(ti2));t2=np.concatenate([t2,ti2]);u2=np.concatenate([u2,ui2]);c2=np.r_[c2,np.full(len(ti2),5)]
key={};V=[];I=[]
for q,uu in zip(t2,u2):
    for k in range(3):
        kk=(int(q[k]),round(float(uu[k][0]),4),round(float(uu[k][1]),4))
        if kk not in key:key[kk]=len(V);V.append(kk)
        I.append(key[kk])
k=np.clip((P[:,1]-1.468)/.022,0,1)[:,None];P=P-N*.004*k*k*(3-2*k);i=np.array([v[0] for v in V]);uv=np.array([v[1:] for v in V]);w=W[i];o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True);q=np.floor(ww*255).astype(int);q[:,0]+=255-q.sum(1);I=np.array(I);nail=np.repeat(c2==2,3);ins=np.repeat(c2==5,3);I=np.concatenate([I[~nail&~ins],I[nail],I[ins]]);n=len(i);print('verts',n)
# far away: the same corners with fewer triangles between them, two steps (src/lod.mjs). The nails are skin there
import subprocess
def lods(Pv,Iv,ratios):
    r=subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'lod.mjs')],input=json.dumps({'P':np.round(Pv,6).ravel().tolist(),'I':np.asarray(Iv).ravel().tolist(),'t':[int(len(np.asarray(Iv).ravel())//3*q) for q in ratios]}).encode(),capture_output=True,check=True);return [np.array(q,int) for q in json.loads(r.stdout)]
Pq=np.round(P[i]*8000)/8000;LD=lods(Pq,I[~ins],(.36,.12));print('far',[len(q)//3 for q in LD])
# ── the file ── a glTF binary (src/glb.py): one mesh of skin, nails and the inside of shorts on the game's bones, and the two thinner levels as meshes of their own that share its corners (MSFT_lod names them)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import glb
os.makedirs(OUT,exist_ok=True);g=glb.Glb();sk=int((~nail&~ins).sum());nn=int(nail.sum());Nn=N[i]/np.maximum(np.linalg.norm(N[i],axis=1,keepdims=True),1e-9)
A={'POSITION':g.add(Pq,'f4',target=34962,minmax=True),'NORMAL':g.add(Nn,'f4',target=34962),'TEXCOORD_0':g.add(np.c_[np.round(uv[:,0]*4096)/4096,1-np.round(uv[:,1]*4096)/4096],'f4',target=34962),'JOINTS_0':g.add(o,'u1',target=34962),'WEIGHTS_0':g.add(q,'u1',norm=True,target=34962)}
pr=lambda J,m,part,lv:{'attributes':A,'indices':g.index(J),'material':m,'extras':{'part':part,'level':lv}}
nodes,skn=glb.skin(g,B,PAR,np.round(JW*8000)/8000);roots=[k for k,p in enumerate(PAR) if p<0]
g.write(OUT+'body.glb',{'scene':0,'scenes':[{'nodes':roots+[NB]}],'nodes':nodes+[{'name':'body','mesh':0,'skin':0,'extensions':{'MSFT_lod':{'ids':[NB+1,NB+2]}}},{'name':'body_LOD1','mesh':1,'skin':0},{'name':'body_LOD2','mesh':2,'skin':0}],
 'meshes':[{'name':'body','primitives':[pr(I[:sk],0,'skin',0),pr(I[sk:sk+nn],1,'nails',0),pr(I[sk+nn:],2,'inside',0)]},{'name':'body_LOD1','primitives':[pr(LD[0],0,'skin',1)]},{'name':'body_LOD2','primitives':[pr(LD[1],0,'skin',2)]}],'skins':[skn],
 'materials':[{'name':'skin','pbrMetallicRoughness':{'baseColorFactor':[.86,.68,.58,1],'metallicFactor':0,'roughnessFactor':.8},'extras':{'map':'../belly/bd_skin.webp'}},{'name':'nails','pbrMetallicRoughness':{'baseColorFactor':[.84,.61,.58,1],'metallicFactor':0,'roughnessFactor':.32}},{'name':'inside of shorts','pbrMetallicRoughness':{'baseColorFactor':[.85,.83,.79,1],'metallicFactor':0,'roughnessFactor':.9}}],'extensionsUsed':['MSFT_lod']})
print('kb',os.path.getsize(OUT+'body.glb')//1024)
