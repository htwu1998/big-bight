# A finished character from a character maker (.glb with the 52 bones of Unreal's or Mixamo's names) made ready for the game: turned and stretched onto our own skeleton, so every pose of the game fits it,
# thinned for a phone, its pictures made smaller. Nick, Dec 27: try Humanoit's characters on one angler; Blender for 3D work.
#   ~/bl/bin/python src/figure.py in  character.glb out.glb [--sex m|f] [--tris 14000] [--px 1024]     with Blender installed: blender -b -P src/figure.py -- in ...
#   ~/bl/bin/python src/figure.py look out.glb picture.png
#   ~/bl/bin/python src/figure.py test          our own angler, bent, renamed and enlarged, has to come back as he was
# What comes out: the bones by the names and in the places of people/people.json, four weights a point, and of the face shapes only the four the game moves (liveFace, 75b-body): smile, lids, lips apart, stern.
# Whose character it is and under what terms it may be in a public game is for a person to settle first. Nothing from MetaHuman goes in before Nick has accepted Epic's agreement; keep its notices with the files
import sys,os,json,base64,math,tempfile
import warnings;warnings.simplefilter('ignore',DeprecationWarning)
import numpy as np
import bpy
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from mathutils.interpolate import poly_3d_calc
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import glb
die=lambda t:sys.exit('figure: '+t)
fro=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1)     # Blender's z up to the game's y up
ppl=lambda:json.load(open(os.path.join(HERE,'../people/people.json')))
SHAPES=[('smile',{'mouthSmileLeft':1,'mouthSmileRight':1,'cheekSquintLeft':.3,'cheekSquintRight':.3}),('lids',{'eyeBlinkLeft':1,'eyeBlinkRight':1}),('open',{'jawOpen':.45}),('stern',{'browDownLeft':1,'browDownRight':1,'mouthFrownLeft':.4,'mouthFrownRight':.4})]
def names():
    """what our bones are called elsewhere: {their name: ours}"""
    U={'pelvis':'Pelvis','spine_01':'Spine','spine_03':'Spine1','spine_05':'Spine2','neck_01':'Neck','head':'Head'};X={'Hips':'Pelvis','Spine':'Spine','Spine1':'Spine1','Spine2':'Spine2','Neck':'Neck','Head':'Head'}
    for S,s,L in (('L','l','Left'),('R','r','Right')):
        for u,x,o in (('clavicle','Shoulder','Clavicle'),('upperarm','Arm','UpperArm'),('lowerarm','ForeArm','Forearm'),('hand','Hand','Hand'),('thigh','UpLeg','Thigh'),('calf','Leg','Calf'),('foot','Foot','Foot'),('ball','ToeBase','Toe0')):U[u+'_'+s]=X[L+x]=S+' '+o
        for f,d in enumerate(('Thumb','Index','Middle','Ring','Pinky')):
            for j in range(3):U['%s_0%d_%s'%(d.lower(),j+1,s)]=X['%sHand%s%d'%(L,d,j+1)]='%s Finger%d%s'%(S,f,j or '')
    return {**U,**{p+k:v for k,v in X.items() for p in ('mixamorig','mixamorig:')}}
def arc(a,b):
    """the shortest turn from direction a to b"""
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    if c<-.9999:die('a bone points the opposite way')
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def frame(J,ix,S):
    """the palm as three directions: along the fingers, across, and out of it"""
    h=J[ix[S+' Hand']];d=J[ix[S+' Finger2']]-h;d/=np.linalg.norm(d);a=J[ix[S+' Finger1']]-J[ix[S+' Finger4']];a=a-d*(a@d);a/=np.linalg.norm(a);return np.stack([d,a,np.cross(d,a)],1)
def moves(B,par,A,T):
    """for each bone how a point goes from the skeleton A to T: (3x3, from, to). Stretched along the bone to its new length, sized evenly across it"""
    ix={n:i for i,n in enumerate(B)};s=(T[ix['Head']][1]-T[ix['L Foot']][1])/(A[ix['Head']][1]-A[ix['L Foot']][1]);NEXT={'Pelvis':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
    for S in 'LR':
        NEXT.update({S+' '+a:S+' '+b for a,b in (('Clavicle','UpperArm'),('UpperArm','Forearm'),('Forearm','Hand'),('Thigh','Calf'),('Calf','Foot'),('Foot','Toe0'))});NEXT.update({f'{S} Finger{f}{a}':f'{S} Finger{f}{b}' for f in range(5) for a,b in (('','1'),('1','2'))})
    R=[None]*len(B);M=[]
    for i,n in enumerate(B):
        k=NEXT.get(n)
        if n in ('Head','Pelvis'):r,L=np.eye(3),np.eye(3)*s     # the pelvis too: elsewhere its bone is a stub of 3 cm, stretched it would tear
        elif n.endswith('Hand'):r=frame(T,ix,n[0])@frame(A,ix,n[0]).T;L=r*s
        elif k:
            a,t=A[ix[k]]-A[i],T[ix[k]]-T[i];la,lt=np.linalg.norm(a),np.linalg.norm(t);p=R[par[i]] if 'Finger' in n else np.eye(3);r=arc(p@a,t)@p;u=t/lt;L=(np.eye(3)*s+np.outer(u,u)*(lt/la-s))@r
        else:r=R[par[i]];L=r*s        # tips of fingers and toes go with the bone before them
        R[i]=r;M.append((L,A[i],T[i]))
    return M,s
def carry(M,V,W):
    """points by their weights"""
    o=np.zeros_like(V)
    for i,(L,a,t) in enumerate(M):
        w=W[:,i]
        if w.any():o+=w[:,None]*((V-a)@L.T+t)
    return o
def co(k,n):a=np.empty(n*3,'f4');k.foreach_get('co',a);return fro(a.reshape(-1,3).astype(float))
def read(f,B):
    """every mesh of the file on the 52 bones, and where the bones are"""
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));N=names();N.update({b:b for b in B});ix={b:i for i,b in enumerate(B)};A=np.full((len(B),3),np.nan);out=[]
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
    if len(arm)!=1:die('the file has %d skeletons, one is needed'%len(arm))
    for b in arm[0].data.bones:
        n=N.get(b.name)
        if n:A[ix[n]]=fro(np.array(arm[0].matrix_world@b.head_local))
    if np.isnan(A).any():die('bones are missing: '+', '.join(B[i] for i in np.flatnonzero(np.isnan(A[:,0]))[:8]))
    for o in [o for o in bpy.data.objects if o.type=='MESH']:
        if not any(m.type=='ARMATURE' for m in o.modifiers) and o.parent_type!='BONE':continue
        m=o.data;n=len(m.vertices);X=np.array(o.matrix_world);tr=lambda V:fro((np.stack([V[:,0],-V[:,2],V[:,1]],-1))@X[:3,:3].T+X[:3,3]);V=tr(co(m.vertices,n));W=np.zeros((n,len(B)))
        if o.parent_type=='BONE' and not o.vertex_groups:W[:,ix[N[o.parent_bone]]]=1
        else:
            g=[ix.get(N.get(q.name)) for q in o.vertex_groups]
            for v in m.vertices:
                for q in v.groups:
                    if g[q.group] is not None:W[v.index,g[q.group]]+=q.weight
        t=W.sum(1)
        if (t<.01).any():die(f'{o.name}: {int((t<.01).sum())} points hang on no bone of ours')
        W/=t[:,None];K=m.shape_keys.key_blocks if m.shape_keys else [];S=np.zeros((4,n,3))
        for j,(_,w) in enumerate(SHAPES):
            for k,a in w.items():
                if K and k in K:S[j]+=a*(tr(co(K[k].data,n))-V)
        out.append((o,V,W,S))
    if A[ix['L UpperArm']][0]>0:        # looks the other way than ours: half a turn about the upright
        h=np.array([-1.,1,-1]);A=A*h;out=[(o,V*h,W,S*h) for o,V,W,S in out]
    return A,out
def thin(o,V,F,U,want,care=None):
    """the triangles brought down to about want: places, corners' points, corners' uv. care: 0..1 a point, where to keep more of them"""
    V0,F0,U0=V,F,U;_,a,I=np.unique(V.round(6),axis=0,return_index=True,return_inverse=True);F2=I.reshape(-1)[F];ok=(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2]);V=V[a];F=F2[ok];U=None if U is None else U[np.repeat(ok,3)]        # points doubled along texture seams made one, or thinning opens the seams
    m=bpy.data.meshes.new('t');m.from_pydata(V.tolist(),[],F.tolist())
    if U is not None:m.uv_layers.new(name='uv').data.foreach_set('uv',U.astype('f4').ravel())
    q=bpy.data.objects.new('t',m);bpy.context.scene.collection.objects.link(q)
    if want<len(F):
        d=q.modifiers.new('d','DECIMATE');d.ratio=want/len(F);d.use_collapse_triangulate=True
        if care is not None:
            k=q.vertex_groups.new(name='care')
            for i,x in enumerate(care[a]):k.add([i],float(x),'REPLACE')
            d.vertex_group='care';d.invert_vertex_group=True;d.vertex_group_factor=CARE
    e=q.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();T=np.empty(len(e.loop_triangles)*3,'i4');e.loop_triangles.foreach_get('loops',T);P=np.empty(len(e.vertices)*3,'f4');e.vertices.foreach_get('co',P)
    vi=np.empty(len(e.loops),'i4');e.loops.foreach_get('vertex_index',vi);uv=None
    if U is not None:uv=np.empty(len(e.loops)*2,'f4');e.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[T]
    P=P.reshape(-1,3).astype(float);bpy.data.objects.remove(q);c=vi[T]
    if U0 is not None:uv=patches(V0,F0,U0,P,c)
    return P,c,uv
CARE=1.;CUT=.25
def pieces(F,n):
    """for each point the lowest point it hangs together with"""
    p=np.arange(n)
    while True:
        q=p.copy();m=p[F].min(1)
        for k in range(3):np.minimum.at(q,F[:,k],m)
        q=q[q]
        if (q==p).all():return p
        p=q
def patches(V,F,U,P,c):
    """the uv of a thinned skin read anew off the full one, each triangle within one patch of the picture: across two it would show the black between them"""
    isl=pieces(F,len(V))[F[:,0]];Vl=V.tolist();tree=lambda f:BVHTree.FromPolygons(Vl,F[f].tolist());whole=tree(np.arange(len(F)));mid=P[c].reshape(-1,3,3).mean(1);of=isl[[whole.find_nearest(x)[2] for x in mid]];uv=np.zeros((len(c),2));of=np.repeat(of,3)
    for k in np.unique(of):
        f=np.flatnonzero(isl==k);t=tree(f)
        for i in np.flatnonzero(of==k):
            q,_,j,_=t.find_nearest(P[c[i]]);j=f[j];w=np.array(poly_3d_calc([Vl[x] for x in F[j]],q));w=np.clip(w,0,1) if np.isfinite(w).all() else np.ones(3)/3;uv[i]=w@U[3*j:3*j+3]/max(w.sum(),1e-9)
    return uv
def ladders(F,n):
    """hair, brows, lashes: many strips of 2 or 3 points a row, rows one after another. [(first point, columns, rows)] or nothing"""
    p=pieces(F,n);u,cnt=np.unique(p,return_counts=True)
    if len(u)<100 or (np.diff(p)<0).any():return None
    t=np.bincount(p[F[:,0]],minlength=n)[u];o=[]
    for a,k,f in zip(u,cnt,t):
        c=2 if f==k-2 else 3
        if k%c or f!=2*(c-1)*(k//c-1):return None
        o.append((int(a),c,k//c))
    return o
def strips(L,V,U,C,want,keep=1.,wide=1.):
    """strips made simpler along their length, none torn and, with keep 1, none left out: (points of the old mesh, their places, corners)"""
    if keep<1:L=[l for i,l in enumerate(L) if int(i*keep)!=int((i-1)*keep) or i==0]
    X=np.column_stack([V,U*.03,C[:,3:]*.01])       # a fade or a jump in the picture counts like a bend
    def rows(l,tol):
        a,c,n=l;Q=X[a:a+c*n].reshape(n,-1);use={0,n-1};st=[(0,n-1)]
        while st:
            i,j=st.pop()
            if j-i<2:continue
            t=np.linspace(0,1,j-i+1)[1:-1,None];cl=Q[i:j+1].reshape(j-i+1,c,-1)[:,0,:3];g=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cl,axis=0),axis=1))];t=(g[1:-1]/max(g[-1],1e-9))[:,None];d=np.abs(Q[i+1:j]-(Q[i]*(1-t)+Q[j]*t)).max(1);k=int(d.argmax())
            if d[k]>tol:use.add(i+1+k);st+=[(i,i+1+k),(i+1+k,j)]
        return sorted(use)
    lo,hi=0.,.05
    for _ in range(12):
        tol=(lo+hi)/2;R=[rows(l,tol) for l in L]
        if sum(2*(l[1]-1)*(len(x)-1) for l,x in zip(L,R))>want:lo=tol
        else:hi=tol
    R=[rows(l,hi) for l in L];ids=[];T=[];P=[]
    for (a,c,n),x in zip(L,R):
        for i,y in enumerate(x):
            q=np.arange(a+y*c,a+y*c+c);v=V[q];P.append(v.mean(0)+(v-v.mean(0))*wide)
            if i:
                b=len(ids)
                for k in range(c-1):T+=[b-c+k,b-c+k+1,b+k,b-c+k+1,b+k+1,b+k]
            ids+=q.tolist()
    return np.array(ids),np.concatenate(P),np.array(T)
def onto(V,F,P,*L,way=None):
    """values of the points V, read off where P lies on the triangles"""
    t=BVHTree.FromPolygons(V.tolist(),F.tolist());I=np.empty((len(P),3),int);w=np.empty((len(P),3))
    for i,p in enumerate(P):
        q,_,f,e=t.find_nearest(p)
        if way is not None:q,_,f,_=min(t.find_nearest_range(p,e+.004) or [(q,_,f,e)],key=lambda h:h[3]+.004*(1-float(way[i]@np.array(h[1]))))      # where lips or lids touch: the one that faces the same way
        I[i]=F[f];w[i]=poly_3d_calc([V[j] for j in F[f]],q)
    flat=~np.isfinite(w).all(1)|(np.clip(np.nan_to_num(w),0,1).sum(1)<1e-6);w[flat]=1/3     # a triangle without area: its three corners evenly
    w=np.clip(w,0,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9);return [(a[I]*w.reshape(len(P),3,*[1]*(a.ndim-1))).sum(1) for a in L]
def normals(P,F):
    N=np.zeros_like(P);n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3):np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def picture(im,px,alpha,tmp):
    """a picture of the file, smaller, as bytes for the glb"""
    im=im.copy();w,h=im.size;k=min(1,px/max(w,h,1));im.scale(max(1,round(w*k)),max(1,round(h*k)));s=bpy.context.scene.render.image_settings
    if not alpha and im.channels==4:
        A=np.array(im.pixels[:],'f4').reshape(im.size[1],im.size[0],4);ok=A[...,3]>.98       # pixels half over the edge are already darkened
        if not ok.all():
            for _ in range(24):
                n=np.zeros(ok.shape);t=np.zeros(A.shape,'f4')
                for d,x in((1,0),(-1,0),(1,1),(-1,1)):z=np.roll(ok,d,x);n+=z;t+=np.roll(A,d,x)*z[...,None]
                new=~ok&(n>0);A[new]=t[new]/n[new][:,None];ok=ok|new
            A[...,3]=1;im.pixels.foreach_set(A.ravel())
    s.file_format='PNG' if alpha else 'JPEG';s.color_mode='RGBA' if alpha else 'RGB';s.quality=88
    f=os.path.join(tmp,'p');im.file_format=s.file_format;im.filepath_raw=f;im.save();return open(f,'rb').read(),'image/png' if alpha else 'image/jpeg'
def tex(m,*socket):
    """the picture behind one input of a material, or nothing"""
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if m and m.node_tree else None;q=[l.from_node for s in socket if b and s in b.inputs for l in b.inputs[s].links]
    while q:
        n=q.pop(0)
        if n.type=='TEX_IMAGE':return n.image
        q+=[l.from_node for i in n.inputs for l in i.links]
def nodes_of(m):return list(m.node_tree.nodes) if m and m.node_tree else []
def tint(m):
    """the plain colour a material's picture is multiplied by"""
    for n in nodes_of(m):
        if n.type=='MIX' and n.data_type=='RGBA' and n.blend_type=='MULTIPLY':
            for i in n.inputs:
                if i.type=='RGBA' and i.enabled and not i.links:return [float(x) for x in i.default_value[:3]]+[1.]
def tiling(m):
    """how often a material's pictures repeat"""
    return next(([float(n.inputs['Scale'].default_value[0]),float(n.inputs['Scale'].default_value[1])] for n in nodes_of(m) if n.type=='MAPPING'),[1,1])
def tones(m):
    """the colours painted on the points, or nothing"""
    if not m.color_attributes:return None
    a=m.color_attributes[0];c=np.empty(len(a.data)*4,'f4');a.data.foreach_get('color',c);c=c.reshape(-1,4).astype(float)
    if a.domain=='POINT':return c
    v=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',v);o=np.zeros((len(m.vertices),4));np.add.at(o,v,c);return o/np.maximum(np.bincount(v,minlength=len(o)),1)[:,None]
def notice(f):
    """the owner's notice inside a glb"""
    with open(f,'rb') as h:
        h.seek(12);n=int.from_bytes(h.read(4),'little');h.read(4);return json.loads(h.read(n))['asset'].get('copyright')
PLAN=(('teeth',900),('hair cards',12000),('body',9000),('brow',2000),('lashes',1000),('eye',500))     # triangles at --tris 24000, the clothes share 9000
def worth(V,F,W,S,B):
    """how much a point of the skin deserves its triangles: head, neck and hands more than what clothes cover, lips and lids most, the inside of the mouth and what else nobody sees nothing"""
    head=W[:,B.index('Head')]>.5;k=.35*W[:,[i for i,b in enumerate(B) if b in('Head','Neck') or 'Hand' in b or 'Finger' in b]].sum(1)
    t=BVHTree.FromPolygons(V.tolist(),F.tolist());N=normals(V,F);R=[np.array(x)/np.linalg.norm(x) for x in((0,0,-1),(.6,0,-1),(-.6,0,-1),(1,0,-.3),(-1,0,-.3),(0,1,-.5),(0,-.7,-1),(1,.4,.6),(-1,.4,.6),(0,.3,1))]
    seen=np.ones(len(V),bool)
    for i in np.flatnonzero(head):seen[i]=any(N[i]@x>.05 and t.ray_cast(V[i]+N[i]*3e-4,x)[0] is None for x in R)
    k[~seen]=0;x=np.abs(V[:,0]);k[head&seen&(x>.87*x[head].max())]=.75        # the ears
    for j,at in((0,.5),(1,.3)):        # lips and lids, with what lies just behind their edge: without it they stand open
        d=np.linalg.norm(S[j],axis=1)
        if d.max()>0:
            q=np.flatnonzero(seen&(d>at*d.max()));near=KDTree(len(q))
            for i in q:near.insert(V[i],int(i))
            near.balance()
            for i in np.flatnonzero(head):
                if near.find(V[i])[2]<.007:k[i]=.85
    return k
def bring(src,dst,sex='m',tris=14000,px=1024):
    d=ppl();B,par=d['b'],d['par'];T=np.array(d['j'][sex],float);A,L=read(src,B);M,s=moves(B,par,A,T);g=glb.Glb();tmp=tempfile.mkdtemp();doc={'images':[],'textures':[],'materials':[],'meshes':[],'samplers':[{'wrapS':10497,'wrapT':10497}]};done={};rows=[]
    parts=[]
    for o,V,W,S in L:
        V2=carry(M,V,W);S2=np.stack([carry(M,V+q,W)-V2 for q in S]);m=o.data;m.calc_loop_triangles();n=len(m.loop_triangles);v=np.empty(n*3,'i4');m.loop_triangles.foreach_get('vertices',v);l=np.empty(n*3,'i4');m.loop_triangles.foreach_get('loops',l);mi=np.empty(n,'i4');m.loop_triangles.foreach_get('material_index',mi);U=None
        if m.uv_layers:U=np.empty(len(m.loops)*2,'f4');m.uv_layers.active.data.foreach_get('uv',U);U=U.reshape(-1,2)[l]
        for k in np.unique(mi):
            c=np.repeat(mi==k,3);parts.append((tones(m),o.name,m.materials[k] if len(m.materials) else None,V2,W,S2,v[c].reshape(-1,3),None if U is None else U[c]))
    share=np.array([len(p[6])**.6*(1.6 if p[5].any() else 1) for p in parts]);fix=[next((k for w,k in PLAN if w in p[1].lower()),0)*min(1,tris/24000) for p in parts];loose=np.array([not k for k in fix]);share=np.where(loose,share*(min(tris,9000*tris/24000 if any(fix) else tris)/max(share[loose].sum(),1e-9)),fix)
    def image(im,alpha):
        if im is None:return None
        if (im.name,alpha) not in done:
            b,t=picture(im,px,alpha,tmp);g.bin+=b'\0'*(-len(g.bin)%4);g.views.append({'buffer':0,'byteOffset':len(g.bin),'byteLength':len(b)});g.bin+=b;doc['images'].append({'bufferView':len(g.views)-1,'mimeType':t,'name':im.name});doc['textures'].append({'source':len(doc['images'])-1,'sampler':0});done[im.name,alpha]=len(doc['textures'])-1
        return {'index':done[im.name,alpha]}
    prim=[]
    for (C,name,mat,V,W,S,F,U),want in zip(parts,share):
        L=ladders(F,len(V)) if U is not None else None;hair='hair cards' in name.lower()
        if L:
            u0=np.zeros((len(V),2));u0[F.ravel()]=U;C4=np.ones((len(V),4)) if C is None else C;few=1. if hair else min(1,want/4/len(L));ids,P,c=strips(L,V,u0,C4,want,few,1 if hair else 1/few**.5);uv=u0[ids][c];w,cc,sh=W[ids],C4[ids].copy(),[x[ids] for x in S]
            if not hair:cc[:,3]=np.clip(cc[:,3]/few**.5,0,1)      # fewer, wider and denser: as dark from afar
        else:
            hold=worth(V,F,W,S,B) if 'body' in name.lower() else None
            P,c,uv=thin(None,V,F,U,max(12,int(want)),hold);ok=np.repeat((lambda q:(q[:,0]!=q[:,1])&(q[:,1]!=q[:,2])&(q[:,0]!=q[:,2]))(c.reshape(-1,3)),3);c=c[ok];uv=None if uv is None else uv[ok];w,cc,*sh=onto(V,F,P,W,np.ones((len(V),4)) if C is None else C,*S,way=normals(P,c.reshape(-1,3)) if S.any() else None)
        Nn=normals(P,c.reshape(-1,3));top=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,top,1);ww/=ww.sum(1,keepdims=True);q=np.round(ww*255);q[:,0]+=255-q.sum(1);top[q==0]=0
        key=np.column_stack([c]+([np.round(uv*4096)] if uv is not None else []));_,a,I=np.unique(key,axis=0,return_index=True,return_inverse=True);I=I.reshape(-1);v=c[a];at={'POSITION':g.add(P[v],minmax=True,target=34962),'NORMAL':g.add(Nn[v],target=34962),'JOINTS_0':g.add(top[v],'u1',target=34962),'WEIGHTS_0':g.add(q[v],'u1',norm=True,target=34962)}
        if uv is not None:at['TEXCOORD_0']=g.add(np.column_stack([uv[a][:,0],1-uv[a][:,1]])*tiling(mat),target=34962)
        if C is not None:at['COLOR_0']=g.add(np.clip(cc[v],0,1),target=34962)
        e={'attributes':at,'indices':g.index(I),'material':len(doc['materials'])}
        if S.any():e['targets']=[{'POSITION':g.add(x[v],minmax=True,target=34962)} for x in sh]
        b=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if mat and mat.node_tree else None;clear=bool(b and (b.inputs['Alpha'].links or b.inputs['Alpha'].default_value<.99));col=image(tex(mat,'Base Color'),clear);pb={'roughnessFactor':float(b.inputs['Roughness'].default_value) if b else .7,'metallicFactor':0.}
        if col:
            pb['baseColorTexture']=col
            if tint(mat):pb['baseColorFactor']=tint(mat)
        elif b:pb['baseColorFactor']=tint(mat) or [float(x) for x in b.inputs['Base Color'].default_value]
        mm={'name':mat.name if mat else name,'pbrMetallicRoughness':pb};nm=image(tex(mat,'Normal'),False)
        if nm:mm['normalTexture']=nm
        if clear and L and not hair:mm.update(alphaMode='BLEND',doubleSided=True)
        elif clear:mm.update(alphaMode='MASK',alphaCutoff=CUT,doubleSided=True)
        doc['materials'].append(mm);doc['meshes'].append({'name':name,'primitives':[e],**({'extras':{'targetNames':[n for n,_ in SHAPES]}} if S.any() else {})});rows.append((name,mm['name'],len(F),len(I)//3,len(v)))
    nodes,skin=glb.skin(g,B,par,T);k=len(nodes);nodes+=[{'name':m['name'],'mesh':i,'skin':0} for i,m in enumerate(doc['meshes'])]
    for x in ('images','textures'):
        if not doc[x]:doc.pop(x)
    c=notice(src);c={'asset':{'version':'2.0','generator':'Big Bight src/figure.py','copyright':c}} if c else {}
    g.write(dst,{**doc,**c,'nodes':nodes,'skins':[skin],'scenes':[{'nodes':[skin['skeleton']]+list(range(k,len(nodes)))}],'scene':0})
    for r in rows:print('%-26s %-26s %7d > %6d triangles, %6d points'%r)
    print('sized by %.3f, %d > %d triangles, %.0f KB'%(s,sum(r[2] for r in rows),sum(r[3] for r in rows),os.path.getsize(dst)/1024));return A,T
def look(f,png):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.device='CPU';s.render.resolution_x,s.render.resolution_y=900,900
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.72,1);l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=3;l.rotation_euler=(.8,.2,2.6);s.collection.objects.link(l)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;c.data.type='ORTHO';c.data.ortho_scale=2.0;c.location=(1.6,4,1.3);import mathutils;c.rotation_euler=(mathutils.Vector((0,0,.92))-c.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.abspath(png);bpy.ops.render.render(write_still=True)
def standin(f,grow=1.07,lift=.30):
    """our own angler as somebody else's file: other bone names, larger, the arms further up"""
    d=ppl();b=base64.b64decode(d['bin']);B,par=d['b'],d['par'];J=np.array(d['j']['m'],float);ix={n:i for i,n in enumerate(B)};A=J.copy()
    for S,k in (('L',-1),('R',1)):
        c,s=math.cos(k*lift),math.sin(k*lift);R=np.array([[c,-s,0],[s,c,0],[0,0,1]]);p=J[ix[S+' UpperArm']]
        for n in B:
            if n.startswith(S+' ') and any(x in n for x in ('Forearm','Hand','Finger')):A[ix[n]]=R@(J[ix[n]]-p)+p
    A*=grow;M,_=moves(B,par,J,A);back={v:k for k,v in names().items() if ':' not in k and not k.startswith('mixamorig')};g=glb.Glb();doc={'materials':[],'meshes':[]};keep={};q=open(os.path.join(HERE,'../people/h_m1.jpg'),'rb').read();g.bin+=q;g.views.append({'buffer':0,'byteOffset':0,'byteLength':len(q)});doc.update(images=[{'bufferView':0,'mimeType':'image/jpeg'}],textures=[{'source':0}])
    for n in ('m_hoodie','m_pants','m_hand','h_m1','m_bootL','m_bootR'):
        nv,ni,p,nn,u,bi,bw,fo=d['p'][n][:8];mo=d['p'][n][9];V=np.frombuffer(b,'<i2',nv*3,p).reshape(-1,3)/8000;W=np.zeros((nv,52));I=np.frombuffer(b,'u1',nv*4,bi).reshape(-1,4);w=np.frombuffer(b,'u1',nv*4,bw).reshape(-1,4)/255
        for k in range(4):W[np.arange(nv),I[:,k]]+=w[:,k]
        W/=W.sum(1,keepdims=True);Q=carry(M,V,W);F=np.frombuffer(b,'<u2',ni,fo).reshape(-1,3);U=np.frombuffer(b,'<i2',nv*2,u).reshape(-1,2)/4096;keep[n]=(V,F)
        e={'attributes':{'POSITION':g.add(Q,minmax=True),'NORMAL':g.add(normals(Q,F)),'TEXCOORD_0':g.add(np.column_stack([U[:,0],1-U[:,1]])),'JOINTS_0':g.add(I,'u1'),'WEIGHTS_0':g.add(w/w.sum(1,keepdims=True))},'indices':g.index(F),'material':len(doc['materials'])};x={}
        if mo:e['targets']=[{'POSITION':g.add(np.frombuffer(b,'i1',nv*3,mo[1]).reshape(-1,3)/8000/2*grow,minmax=True)}]*2;x={'extras':{'targetNames':['eyeBlinkLeft','eyeBlinkRight']}}
        doc['materials'].append({'name':n,'pbrMetallicRoughness':{'baseColorFactor':[.8,.55,.4,1] if n[0]=='h' or 'hand' in n else [.25,.4,.6,1],'metallicFactor':0}});doc['meshes'].append({'name':n,'primitives':[e],**x})
        if n[0]=='h':doc['materials'][-1]['pbrMetallicRoughness']={'baseColorTexture':{'index':0},'metallicFactor':0}
    nodes,skin=glb.skin(g,[back[n] for n in B],par,A);k=len(nodes);nodes+=[{'name':m['name'],'mesh':i,'skin':0} for i,m in enumerate(doc['meshes'])];g.write(f,{**doc,'nodes':nodes,'skins':[skin],'scenes':[{'nodes':[skin['skeleton']]+list(range(k,len(nodes)))}],'scene':0});return keep,J,B
def test():
    t=tempfile.mkdtemp();a,b=os.path.join(t,'a.glb'),os.path.join(t,'b.glb');keep,J,B=standin(a);bad=[]
    for tris,lim in ((10**7,(.0035,.02)),(5000,(.006,.035))):
        bring(a,b,'m',tris);doc,acc=glb.read(b);skin=doc['skins'][0]
        if [doc['nodes'][i]['name'] for i in skin['joints']]!=B:bad.append('the bones have other names')
        if np.abs(acc(skin['inverseBindMatrices']).reshape(-1,16)[:,12:15]+J).max()>1e-4:bad.append('the bones are elsewhere')
        for m in doc['meshes']:
            e=m['primitives'][0];P=acc(e['attributes']['POSITION']).astype(float);V,F=keep[m['name']];q=BVHTree.FromPolygons(V.tolist(),F.tolist());D=np.array([q.find_nearest(p)[3] for p in P]);w=acc(e['attributes']['WEIGHTS_0']).astype(int).sum(1)
            print('%-10s mean %.1f mm, most %.1f mm off'%(m['name'],D.mean()*1e3,D.max()*1e3))
            if D.mean()>lim[0] or D.max()>lim[1]:bad.append(m['name']+' came back in another shape')
            if (w!=255).any():bad.append(m['name']+': weights do not add up')
            if m['name']=='h_m1' and 'baseColorTexture' not in doc['materials'][e['material']]['pbrMetallicRoughness']:bad.append('the face lost its picture')
            if m['name']=='h_m1' and (len(e.get('targets',[]))!=4 or np.abs(acc(e['targets'][1]['POSITION'])).max()<.003):bad.append('the lids do not close')
    if bad:die('; '.join(bad))
    print('all came back')
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];o={a[i][2:]:a[i+1] for i in range(len(a)-1) if a[i].startswith('--')};q=[x for i,x in enumerate(a) if not x.startswith('--') and not (i and a[i-1].startswith('--'))]
    if q[:1]==['in'] and len(q)==3:bring(q[1],q[2],o.get('sex','m'),int(o.get('tris',14000)),int(o.get('px',1024)))
    elif q[:1]==['look'] and len(q)==3:look(q[1],q[2])
    elif q[:1]==['standin'] and len(q)==2:standin(q[1])
    elif q==['test']:test()
    else:die('in, look or test; the top of this file says how')
