# Shapes that dive.py (spearguns, tips, fins, mask, tank, torch: pov/dive.json) and wreck.py (the sunken boat: pov/wreck.json) are made of. They write the files through src/blend.py.
# Run: ~/bl/bin/python src/models/dive.py
import os,sys,json,base64,math,struct
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..'))
import bpy,bmesh
from mathutils import Vector,Matrix
OUT=os.path.join(HERE,'../../pov/')
# game coords (x right,y up,-z forward) -> blender
B=lambda x,y,z:Vector((x,-z,y))
def new(): bpy.ops.wm.read_factory_settings(use_empty=True)
acc={}
def obj(name,bm,smooth=True,M=None,ang=40):
    me=bpy.data.meshes.new('t');bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    o=bpy.data.objects.new(name+'#',me);bpy.context.scene.collection.objects.link(o)
    if M:o.matrix_world=M
    for p in me.polygons:p.use_smooth=smooth
    if smooth:
        me.set_sharp_from_angle(angle=math.radians(ang))
    acc.setdefault(name,[]).append(o);return o
def mod(o,kind,**k):
    m=o.modifiers.new('m',kind)
    for a,b in k.items():setattr(m,a,b)
    return o
def loft(name,rings,close=True,caps=True,ang=40,sub=0):
    """rings: lists of game-space points, same count"""
    bm=bmesh.new();V=[[bm.verts.new(B(*p)) for p in r] for r in rings];n=len(rings[0])
    for a,b in zip(V,V[1:]):
        for i in range(n if close else n-1):
            j=(i+1)%n
            try:bm.faces.new((a[i],a[j],b[j],b[i]))
            except ValueError:pass
    if caps and close:
        for r in (V[0],V[-1]):
            try:bm.faces.new(r)
            except ValueError:pass
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6)
    o=obj(name,bm,ang=ang)
    if sub:mod(o,'SUBSURF',levels=sub,render_levels=sub)
    return o
def ell(w,h,x,y,z,n=16,p=2.0,flat=None):
    r=[]
    for i in range(n):
        a=i/n*math.tau;c,s=math.cos(a),math.sin(a);q=lambda t:math.copysign(abs(t)**(2/p),t)
        yy=q(s)*h
        if flat is not None:yy=min(yy,flat)
        r.append((x+q(c)*w,y+yy,z))
    return r
def tube(name,pts,r,n=10,caps=True):
    """a round tube along game points; r number or list"""
    P=[Vector(p) for p in pts];R=[r]*len(P) if not isinstance(r,(list,tuple)) else r;rings=[];up=Vector((0,1,0))
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if i==0:
            u=d.cross(up);u=u if u.length>1e-3 else d.cross(Vector((1,0,0)));u.normalize()
        else:
            u=(u-d*u.dot(d)).normalized()
        v=d.cross(u);rings.append([tuple(p+(u*math.cos(k/n*math.tau)+v*math.sin(k/n*math.tau))*R[i]) for k in range(n)])
    return loft(name,rings,caps=caps)
def lathe(name,prof,at=(0,0,0),axis='z',n=20):
    rings=[]
    for r,t in prof:
        ring=[]
        for k in range(n):
            a=k/n*math.tau;c,s=r*math.cos(a),r*math.sin(a);p={'z':(c,s,t),'y':(c,t,-s),'x':(t,c,s)}[axis];ring.append((p[0]+at[0],p[1]+at[1],p[2]+at[2]))
        rings.append(ring)
    return loft(name,rings,caps=False)
def box(name,w,h,d,x,y,z,bev=.003,rx=0,ry=0,rz=0,seg=2):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,w*.45,h*.45,d*.45),segments=seg,affect='EDGES',profile=.6)
    # turn in game axes
    G=Matrix(((1,0,0),(0,0,1),(0,-1,0)));R=(Matrix.Rotation(ry,3,'Y')@Matrix.Rotation(rx,3,'X')@Matrix.Rotation(rz,3,'Z'));RB=G.inverted()@R@G
    M=RB.to_4x4();M.translation=B(x,y,z);return obj(name,bm,M=M)
def bend(a,b,c,n):
    """quadratic curve"""
    a,b,c=map(Vector,(a,b,c));return [tuple(a*(1-t)**2+b*2*t*(1-t)+c*t*t) for t in [i/n for i in range(n+1)]]
def finish(f,scale,uvs=2048,uvbox=True):
    dg=bpy.context.evaluated_depsgraph_get();L=[]
    for name,os_ in acc.items():
        bm=bmesh.new()
        for o in os_:
            m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));m.transform(o.matrix_world);bm.from_mesh(m)
        me=bpy.data.meshes.new(name);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        # box mapping, a repeat a meter
        uv=me.uv_layers.new(name='uv').data
        for p in me.polygons:
            n=p.normal;a=max(range(3),key=lambda i:abs(n[i]))
            for li in p.loop_indices:
                c=me.vertices[me.loops[li].vertex_index].co;uv[li].uv={0:(c.y,c.z),1:(c.x,c.z),2:(c.y,c.x)}[a]
        L.append((name,me))
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    for name,me in L:bpy.context.scene.collection.objects.link(bpy.data.objects.new(name,me))
    bpy.ops.wm.save_as_mainfile(filepath='/tmp/%s.blend'%f)
    # an empty file with one dot to start from, so blend.py writes it all as new parts
    p=OUT+f+'.json';b=struct.pack('<9h',0,0,0,10,0,0,0,10,0)+b'\0\0'+bytes([0,127,0,127]*3)+struct.pack('<3H',0,1,2);json.dump({'scale':scale,'uvs':uvs,'parts':{'none':{'v':3,'i':3,'p':0,'n':20,'f':32}},'bin':base64.b64encode(b).decode()},open(p,'w'))
    import blend;blend.back('/tmp/%s.blend'%f,p,drop=True)
    acc.clear()
