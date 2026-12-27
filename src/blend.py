# The game's own 3D files (pov/*.json: boats, hands, reels, rods, lures, lobster) out into Blender and back in. Nick, Dec 27: use the 3D tools that are of real use to the game.
# The scripts that first made these models are not in the project, so this is the way to change one. A part nobody touched keeps its exact bytes.
#   python3 -m venv ~/bl && ~/bl/bin/pip install bpy pillow      once; needs Python 3.13. With Blender installed instead: blender -b -P src/blend.py -- out ...
#   python src/blend.py out  pov/boat.json /tmp/boat.blend       one object for each part, by the part's own name, one collection for each group
#   python src/blend.py in   /tmp/boat.blend pov/boat.json       only what changed is written again, then .json and .pk. --shade NAME,... bakes the shade of a part anew, --drop lets parts go that were deleted
#   python src/blend.py look pov/boat.json /tmp/a.png [group or part ...] [--from 35,30]     a picture without opening the game: from which side, how high
#   python src/blend.py test                                     every file out and in again, byte for byte
# A new object becomes a new part under its name; the game draws it only if its code asks for that name (povGeo) or goes through the group. Scale, turn and modifiers count as you see them.
# Shade ("sh" in the game) is a colour attribute named shade: 1 open, 0 tucked away. New objects get it baked. uv is the first UV map; v runs down, as in the game
import sys,os,json,base64,struct,hashlib
import warnings;warnings.simplefilter('ignore',DeprecationWarning)
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
TINT={'gelw':(.85,.86,.85),'gel':(.75,.8,.82),'pad':(.62,.62,.58),'vinyl':(.8,.78,.72),'anti':(.2,.06,.05),'boot':(.1,.12,.16),'steel':(.75,.78,.8),'dark':(.05,.055,.06),'black':(.03,.03,.03),'rub':(.06,.06,.07),'red':(.7,.06,.04),'green':(.05,.45,.12),'blue':(.05,.2,.6),'yel':(.8,.6,.05),'deck':(.42,.36,.3),'teak':(.4,.24,.12),'wood':(.35,.18,.08),'glass':(.1,.16,.2),'rope':(.7,.65,.5),'scr':(.02,.03,.04),'cork':(.6,.42,.25),'line':(.8,.85,.8),'stripe':(.05,.12,.3)}
die=lambda t:sys.exit('blend: '+t)
to=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)      # the game has y up and the bow toward -z; Blender z up
fro=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1)
def group(n):return n.split('@')[0] if '@' in n else n.split('_')[0]
def load(f):
    d=json.load(open(f))
    if 'parts' not in d or 'scale' not in d:die(f+' is not one of the part files in pov/ (people.json has bones and is not handled here)')
    d['buf']=base64.b64decode(d.pop('bin'));return d
def raw(d,n):
    e=d['parts'][n];b=d['buf'];v=e['v'];P=np.frombuffer(b,'<i2',v*3,e['p']).reshape(-1,3);N=np.frombuffer(b,'i1',v*4,e['n']).reshape(-1,4)
    return P,N,np.frombuffer(b,'<i2',v*2,e['u']).reshape(-1,2) if 'u' in e else None,np.frombuffer(b,'<u4' if e.get('big') else '<u2',e['i'],e['f']).reshape(-1,3).astype('i8')
def pivot(d,n):
    """a reel's parts are made around their own axle; show them where the game puts them"""
    I=d.get('info',{}).get(n.split('_')[0]);k=n.split('_')[1] if n.count('_')>1 else ''
    if not I or 'crank' not in I:return np.zeros(3)
    if k=='knob':return np.add(I['crank'],I['knob'])
    return np.array(I.get(k) or (0,0,0),float)
def mesh(d,n):
    """a part as a Blender mesh. Points in one place become one point, so an edge does not tear when it is moved; normals, shade and uv hang on the corners"""
    P,N,U,F=raw(d,n);u,w=np.unique(P,axis=0,return_inverse=True);w=w.reshape(-1);W=w[F]
    ok=(W[:,0]!=W[:,1])&(W[:,1]!=W[:,2])&(W[:,0]!=W[:,2]);F2,W2=F[ok],W[ok]
    if len(np.unique(np.sort(W2,1),axis=0))<len(W2):u,W2=P,F2     # both sides of one sheet: Blender wants points of their own for each
    m=bpy.data.meshes.new(n);c=W2.reshape(-1);k=F2.reshape(-1);m.vertices.add(len(u));m.vertices.foreach_set('co',(to(u/d['scale'])).astype('f4').ravel())
    m.loops.add(len(c));m.loops.foreach_set('vertex_index',c.astype('i4'));m.polygons.add(len(W2));m.polygons.foreach_set('loop_start',np.arange(0,len(c),3,dtype='i4'));m.update(calc_edges=True)
    m.polygons.foreach_set('use_smooth',np.ones(len(W2),bool))
    if U is not None:m.uv_layers.new(name='uv').data.foreach_set('uv',(U[k]/d['uvs']*[1,-1]+[0,1]).astype('f4').ravel())
    s=np.repeat(np.maximum(N[k,3:]/127,0),4,1);s[:,3]=1;m.color_attributes.new('shade','FLOAT_COLOR','CORNER').data.foreach_set('color',s.astype('f4').ravel())
    q=to(N[k,:3].astype(float));l=np.linalg.norm(q,axis=1,keepdims=True);m.normals_split_custom_set((q/np.maximum(l,1e-9)).astype('f4').tolist());return m
def corners(m,M=None):
    """every corner of every triangle, in the game's directions: place, normal, uv, shade"""
    m.calc_loop_triangles();T=np.empty(len(m.loop_triangles)*3,'i4');m.loop_triangles.foreach_get('loops',T);n=len(m.loops)
    V=np.empty(len(m.vertices)*3,'f4');m.vertices.foreach_get('co',V);V=V.reshape(-1,3).astype(float);vi=np.empty(n,'i4');m.loops.foreach_get('vertex_index',vi)
    N=np.empty(n*3,'f4');m.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3).astype(float);flip=False
    if M is not None:
        M=np.array(M);V=V@M[:3,:3].T+M[:3,3];N=N@np.linalg.inv(M[:3,:3]);flip=np.linalg.det(M[:3,:3])<0
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    if flip:T=T.reshape(-1,3)[:,::-1].reshape(-1)
    U=S=None
    if m.uv_layers:U=np.empty(n*2,'f4');m.uv_layers[0].data.foreach_get('uv',U);U=(U.reshape(-1,2)-[0,1])*[1,-1];U=U[T]
    a=m.color_attributes.get('shade')
    if a:
        S=np.empty(len(a.data)*4,'f4');a.data.foreach_get('color',S);S=S.reshape(-1,4)[:,0]
        S=S[T] if a.domain=='CORNER' else S[vi[T]]
    return fro(V[vi[T]]),fro(N[T]),U,S
def same(d,a,b):
    if len(a[0])!=len(b[0]) or (a[2] is None)!=(b[2] is None) or a[3] is None:return False
    f=lambda i,t:a[i] is None or np.abs(a[i]-b[i]).max(initial=0)<t
    return f(0,.25/d['scale']) and f(1,.02) and f(2,.25/d['uvs']) and f(3,.003)
# ── shade ──
def rays(n):
    i=np.arange(n)+.5;r=np.sqrt(i/n);a=i*2.399963;return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-r*r)],1)     # denser toward the normal, as light falls
def bake(P,N,tree,far,n=96):
    """how much of the sky a point sees, 0 to 1; what is far away takes less"""
    R=rays(n);u,ix,w=np.unique(np.round(np.hstack([P/far*2000,N*50])),axis=0,return_index=True,return_inverse=True);o=np.ones(len(ix))
    for j,i in enumerate(ix):
        z=N[i]/max(np.linalg.norm(N[i]),1e-9);x=np.cross(z,(0,1,0) if abs(z[1])<.9 else (1,0,0));x/=np.linalg.norm(x);D=R@np.stack([x,np.cross(z,x),z]);p=Vector(P[i]+z*far*.004);s=0
        for q in D:
            h=tree.ray_cast(p,Vector(q),far)
            if h[0] is not None:s+=1-(h[3]/far)**.5
        o[j]=1-s/n
    return o[w.reshape(-1)]
def tree(tris):return BVHTree.FromPolygons([tuple(v) for v in tris],[(i,i+1,i+2) for i in range(0,len(tris),3)])
# ── the commands ──
def scene(d,only=None):
    bpy.ops.wm.read_factory_settings(use_empty=True);cols={};mats={};many=len({group(n) for n in d['parts']})>1 and 'hull' not in {group(n) for n in d['parts']}
    for n in d['parts']:
        g=group(n)
        if only and g not in only and n not in only:continue
        if g not in cols:
            c=cols[g]=bpy.data.collections.new(g);bpy.context.scene.collection.children.link(c)
            if many and not only and len(cols)>1:bpy.context.view_layer.layer_collection.children[g].hide_viewport=True     # lures and reels all lie in one spot: show the first, the eye in the outliner shows the others
        o=bpy.data.objects.new(n,mesh(d,n));o.location=to(pivot(d,n)[None])[0];cols[g].objects.link(o);k=n.replace('@','_').split('_')[-1]
        if k not in mats:mats[k]=paint(k)
        o.data.materials.append(mats[k])
    if not cols:die('nothing by that name. Groups: '+' '.join(sorted({group(n) for n in d['parts']})))
def paint(k):
    m=bpy.data.materials.new(k);m.use_nodes=True;h=hashlib.md5(k.encode()).digest();c=next((v for t,v in TINT.items() if t in k),None) or [.5+.12*x/255 for x in h[:3]]
    m.diffuse_color=(*c,1);t=m.node_tree;b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED');a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='shade';x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY'
    i=[s for s in x.inputs if s.type=='RGBA'];x.inputs[0].default_value=.75;i[0].default_value=(*c,1);t.links.new(a.outputs[0],i[1]);t.links.new(next(s for s in x.outputs if s.type=='RGBA'),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55;return m
def out(f,to_=None):
    d=load(f);to_=os.path.abspath(to_ or os.path.basename(f)[:-5]+'.blend');scene(d);bpy.ops.wm.save_as_mainfile(filepath=to_);print(f'{to_}: {len(d["parts"])} parts')
def back(blend,f,shade=(),drop=False):
    d=load(f);bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend));dg=bpy.context.evaluated_depsgraph_get();got={}
    for o in bpy.data.objects:
        if o.type!='MESH':print('left out, not a mesh:',o.name);continue
        m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);M=o.matrix_world.copy();M.translation-=Vector(to(pivot(d,o.name)[None])[0]);P,N,U,S=corners(m,M);got[o.name]=(P,N,U,S)
        if not len(P):die(o.name+' has no faces. Delete the object and use --drop instead')
    gone=[n for n in d['parts'] if n not in got]
    if gone and not drop:die('missing in the .blend: '+' '.join(gone)+'\nThe game asks for parts by name and stops without them. If that is meant: --drop')
    for n in shade:
        if n not in got:die('--shade: no part '+n)
    size=max(np.ptp(raw(d,n)[0],axis=0).max()/d['scale'] for n in d['parts']);trees={};buf=bytearray();parts={};told=[]
    for n in [n for n in d['parts'] if n in got]+sorted(n for n in got if n not in d['parts']):
        P,N,U,S=got[n];old=n in d['parts']
        if old and n not in shade and same(d,(P,N,U,S),corners(mesh(d,n))):
            p,nn,u,F=raw(d,n);big=d['parts'][n].get('big')
        else:
            p=np.round(P*d['scale']);u=None if U is None else np.round(U*d['uvs'])
            if np.abs(p).max()>32767:die(f'{n} reaches further than {32767/d["scale"]:.2f} m from the middle, more than this file can hold')
            if u is not None and np.abs(u).max()>32767:die(f'{n}: uv beyond {32767/d["uvs"]:.0f} repeats')
            l=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);why='shade kept'
            if S is None or not old or n in shade:
                g=group(n)
                if g not in trees:trees[g]=tree(np.concatenate([got[k][0]+pivot(d,k) for k in got if group(k)==g]))
                S=bake(P+pivot(d,n),l,trees[g],size*.2);why='shade baked'
            q=np.hstack([p,np.round(l*127),np.round(np.clip(S,0,1)*127)[:,None]]+([u] if u is not None else [])).astype('i4');v,ix,F=np.unique(q,axis=0,return_index=True,return_inverse=True);r=np.argsort(np.argsort(ix));v=v[np.argsort(ix)];F=r[F.reshape(-1)].reshape(-1,3)
            p,nn,u=v[:,:3],v[:,3:7],v[:,7:] if u is not None else None;big=len(v)>65535;told.append(f'{"changed" if old else "new    "} {n}: {len(v)} points, {len(F)} triangles, {why}'+(' (it had '+str(d["parts"][n]["i"]//3)+')' if old else ''))
        e={'v':len(p),'i':F.size}
        def put(k,a,t):
            buf.extend(b'\0'*(-len(buf)%4));e[k]=len(buf);buf.extend(np.ascontiguousarray(a.astype(t)).tobytes())
        put('p',p,'<i2');put('n',nn,'i1');put('f',F,'<u4' if big else '<u2')
        if u is not None:put('u',u,'<i2')
        if big:e['big']=1
        parts[n]=e
    d['parts']=parts;d.pop('buf');info=d.pop('info',None);d['bin']=base64.b64encode(bytes(buf)).decode()
    if info is not None:d['info']=info
    for n in gone:told.append('gone    '+n)
    t=json.dumps(d,separators=(',',':'),ensure_ascii=False);was=open(f).read()
    if t==was:print(f+': nothing changed, nothing written');return told
    open(f,'w').write(t);import pack3d;_,a,b=pack3d.one(f);print('\n'.join(told));print(f'{f}: {len(was)//1024} KB before, {len(t)//1024} KB now, {b//1024} KB packed');return told
def look(f,png,only,az,el):
    if f.endswith('.blend'):bpy.ops.wm.open_mainfile(filepath=os.path.abspath(f))
    else:scene(load(f),only)
    s=bpy.context.scene;L=[]
    for o in s.objects:
        if o.type=='MESH' and o.visible_get():L+=[o.matrix_world@Vector(c) for c in o.bound_box]
    if not L:die('nothing to see')
    L=np.array(L);a,b=L.min(0),L.max(0);mid=Vector((a+b)/2);r=np.linalg.norm(b-a)/2;az,el=np.radians(az),np.radians(el);v=Vector((np.sin(az)*np.cos(el),-np.cos(az)*np.cos(el),np.sin(el)))
    c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(c);s.camera=c;c.data.angle=.6;c.data.clip_start=r*.01;c.data.clip_end=r*20;c.location=mid+v*r*3.5;c.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
    q=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));s.collection.objects.link(q);q.data.energy=3;q.data.angle=.05;q.rotation_euler=(.7,.25,az+.6);w=s.world or bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.55,.62,.7,1);bg.inputs[1].default_value=.8
    s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=24;s.cycles.use_denoising=False;s.view_settings.view_transform='Standard';s.render.resolution_x,s.render.resolution_y=1200,800;s.render.filepath=os.path.abspath(png);s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print(png)
def test():
    import glob,shutil,tempfile
    T=tempfile.mkdtemp();bad=0
    for f in sorted(glob.glob(os.path.join(HERE,'../pov/*.json'))):
        g=os.path.join(T,os.path.basename(f));shutil.copy(f,g);out(g,g[:-5]+'.blend');told=back(g[:-5]+'.blend',g);ok=not told and open(f,'rb').read()==open(g,'rb').read();bad+=not ok;print('ok ' if ok else 'BAD',os.path.basename(f),*told[:4])
    shutil.rmtree(T);sys.exit(1 if bad else 0)
def main(a):
    def opt(k,n):
        if k not in a:return None
        i=a.index(k);v=a[i+1:i+1+n];del a[i:i+1+n];return v
    s=opt('--shade',1);v=opt('--from',1);dr=opt('--drop',0) is not None;c=a.pop(0) if a else ''
    if c=='out' and a:out(*a[:2])
    elif c=='in' and len(a)==2:back(*a,shade=s[0].split(',') if s else (),drop=dr)
    elif c=='look' and len(a)>1:look(a[0],a[1],a[2:],*map(float,(v[0] if v else '35,30').split(',')))
    elif c=='test':test()
    else:print(''.join(l[2:] for l in open(os.path.join(HERE,'blend.py')) if l.startswith('#   ')))
if __name__=='__main__':main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
