# The local shop, drawn with a path tracer from a few photos of a mountain tackle shop: rusty standing-seam roof, cedar shingles, a plank skirt, dark windows
#   python front.py en|zh out.png width samples
import bpy,bmesh,math,random,sys
from mathutils import Vector,noise,Matrix
LANG,OUT,WID,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);T='/root/bl/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection;R=random.Random(4)
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<.04045 else((x+.055)/1.055)**2.4 for x in v)+(1,)
class NT:
    def __init__(s,n,rough=.8,spec=.3):
        s.m=bpy.data.materials.new(n);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=s.t.nodes['Principled BSDF'];s.o=s.t.nodes['Material Output'];s.b.inputs['Roughness'].default_value=rough;s.b.inputs['Specular IOR Level'].default_value=spec
    def n(s,k,**a):
        q=s.t.nodes.new('ShaderNode'+k)
        for x,v in a.items():
            if x in q.inputs:q.inputs[x].default_value=v
            else:setattr(q,x,v)
        return q
    def l(s,a,b):s.t.links.new(a,b)
    def coord(s,sc=(1,1,1),kind='Object'):
        c=s.n('TexCoord');m=s.n('Mapping');m.inputs['Scale'].default_value=sc;s.l(c.outputs[kind],m.inputs['Vector']);return m.outputs['Vector']
    def noise(s,vec,sc,det=6,rough=.6,dist=0):
        q=s.n('TexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Roughness'].default_value=rough;q.inputs['Distortion'].default_value=dist;s.l(vec,q.inputs['Vector']);return q.outputs['Fac']
    def ramp(s,f,st):
        q=s.n('ValToRGB');e=q.color_ramp.elements
        while len(e)<len(st):e.new(.5)
        for i,(p,c) in enumerate(st):e[i].position=p;e[i].color=lin(c) if isinstance(c,str) else(c,c,c,1)
        s.l(f,q.inputs['Fac']);return q.outputs['Color']
    def mix(s,f,a,b,mode='MIX'):
        q=s.n('Mix',data_type='RGBA',blend_type=mode)
        if hasattr(f,'node'):s.l(f,q.inputs[0])
        else:q.inputs[0].default_value=f
        for i,v in((6,a),(7,b)):
            if hasattr(v,'node'):s.l(v,q.inputs[i])
            else:q.inputs[i].default_value=lin(v) if isinstance(v,str) else v
        return q.outputs[2]
    def math(s,op,a,b=0):
        q=s.n('Math',operation=op)
        for i,v in enumerate((a,b)):
            if hasattr(v,'node'):s.l(v,q.inputs[i])
            else:q.inputs[i].default_value=v
        return q.outputs[0]
    def attr(s,n='rnd'):q=s.n('Attribute');q.attribute_name=n;return q.outputs['Fac']
    def bump(s,h,st,d=.02):q=s.n('Bump');q.inputs['Strength'].default_value=st;q.inputs['Distance'].default_value=d;s.l(h,q.inputs['Height']);s.l(q.outputs[0],s.b.inputs['Normal'])
    def col(s,c):s.l(c,s.b.inputs['Base Color'])
# a mesh made of many boxes, each with an own random number for its color
class Boxes:
    def __init__(s,n,m,bev=0):s.v=[];s.f=[];s.r=[];s.n=n;s.m=m;s.bev=bev
    def box(s,c,d,rot=None,r=None,taper=1):
        i=len(s.v);x,y,z=[q/2 for q in d];p=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*taper,-y,z),(x*taper,-y,z),(x*taper,y,z),(-x*taper,y,z)]
        for q in p:q=Vector(q);q=(rot@q) if rot else q;s.v.append(tuple(q+Vector(c)))
        for f in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):s.f.append(tuple(i+k for k in f));s.r.append(R.random() if r is None else r)
        return s
    def quad(s,p,r=None):
        i=len(s.v);s.v+= [tuple(q) for q in p];s.f.append(tuple(range(i,i+len(p))));s.r.append(R.random() if r is None else r)
    def done(s,coll=None):
        me=bpy.data.meshes.new(s.n);me.from_pydata(s.v,[],s.f);a=me.attributes.new('rnd','FLOAT','FACE');a.data.foreach_set('value',s.r);me.materials.append(s.m);me.update();o=bpy.data.objects.new(s.n,me);(coll or C).objects.link(o)
        if s.bev:b=o.modifiers.new('b','BEVEL');b.width=s.bev;b.segments=2;b.limit_method='ANGLE'
        return o
def image(n,emit=0,alpha=False,rough=.5):
    k=NT(n,rough);i=k.n('TexImage');i.image=bpy.data.images.load(T+n+'.png');k.l(i.outputs['Color'],k.b.inputs['Base Color'])
    if emit:k.l(i.outputs['Color'],k.b.inputs['Emission Color']);k.b.inputs['Emission Strength'].default_value=emit
    if alpha:k.l(i.outputs['Alpha'],k.b.inputs['Alpha'])
    return k.m
def card(n,x,y,z,w,h,m,tilt=0,roll=0):
    me=bpy.data.meshes.new(n);me.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]);u=me.uv_layers.new();
    for i,q in enumerate(((0,0),(1,0),(1,1),(0,1))):u.data[i].uv=q
    me.materials.append(m);o=bpy.data.objects.new(n,me);o.location=(x,y,z);o.rotation_euler=(tilt,roll,0);C.objects.link(o);return o
# ── materials ──
def m_shingle():
    k=NT('shingle',.92,.15);v=k.coord((1,1,1));g=k.noise(k.coord((60,60,3)),1.2,5,.7);b=k.ramp(k.attr(),[(0,'#33241b'),(.30,'#4b3527'),(.62,'#64462f'),(.86,'#7d5636'),(1,'#93714e')]);q=k.mix(.55,b,k.ramp(g,[(.25,'#2a1d15'),(.55,'#8a6a4c'),(.8,'#b29474')]),'OVERLAY');z=k.n('SeparateXYZ');k.l(v,z.inputs[0]);k.col(k.mix(k.ramp(k.noise(v,1.1,3),[(.45,0),(.75,.45)]),q,'#8d8276'));k.bump(g,.5,.012);return k.m
def m_plank():
    k=NT('plank',.82,.2);v=k.coord((1,1,1));g=k.noise(k.coord((34,34,1.1)),1.0,8,.72,.6);kn=k.noise(k.coord((7,7,3.2)),1.0,2,.4,1.6)
    b=k.ramp(k.attr(),[(0,'#7a4520'),(.28,'#a3622c'),(.55,'#bb7a3c'),(.78,'#9a6a40'),(1,'#83705b')]);b=k.mix(.62,b,k.ramp(g,[(.25,'#2b170b'),(.48,'#a8713e'),(.75,'#e0ab6c')]),'OVERLAY');b=k.mix(k.ramp(kn,[(.60,0),(.70,.85)]),b,'#2c170c')
    z=k.n('SeparateXYZ');k.l(v,z.inputs[0]);h=k.math('ADD',z.outputs[2],k.math('MULTIPLY',k.math('SUBTRACT',k.noise(k.coord((9,9,.8)),1.0,5,.7),.5),.75));b=k.mix(k.ramp(h,[(.06,1),(.30,.80),(.62,.15)]),b,k.ramp(g,[(.3,'#1d1a18'),(.7,'#6d6660')]));b=k.mix(k.ramp(h,[(.72,0),(.84,.55)]),b,'#3b2618');k.col(b);k.bump(g,.6,.012);return k.m
def m_trim(c='#7d8a8c'):
    k=NT('trim',.72,.25);v=k.coord();n=k.noise(k.coord((2,8,8)),3,7,.7);k.col(k.mix(k.ramp(n,[(.58,0),(.66,.8)]),k.mix(k.ramp(k.noise(v,2.2,3),[(.35,0),(.7,.5)]),c,'#5d696b'),'#6a5848'));k.bump(n,.3,.006);return k.m
def m_roof():
    # paint that used to be pale green, streaked with rust that starts at the seams and runs down the slope
    k=NT('roof',.5,.4);v=k.coord((1,1,1),'UV');sep=k.n('SeparateXYZ');k.l(v,sep.inputs[0]);wp=k.n('Mapping');wp.inputs['Scale'].default_value=(1.5,.62,1);k.l(v,wp.inputs['Vector']);st=k.n('Mapping');st.inputs['Scale'].default_value=(9,.9,1);k.l(v,st.inputs['Vector'])
    big=k.noise(wp.outputs[0],1.0,9,.66,.35);run=k.noise(st.outputs[0],1.0,6,.7);a=k.math('ADD',k.math('ADD',k.math('MULTIPLY',big,.95),k.math('MULTIPLY',run,.26)),k.math('MULTIPLY',k.attr(),.17));mask=k.ramp(a,[(.645,0),(.675,.5),(.73,1)])
    rust=k.ramp(k.noise(st.outputs[0],1.7,8,.72),[(.22,'#4a2415'),(.45,'#7c3f22'),(.62,'#9c5730'),(.82,'#c07b46')]);paint=k.ramp(k.noise(st.outputs[0],.8,7,.65),[(.25,'#8fa39d'),(.5,'#adc0b8'),(.75,'#c8d3ca')]);edge=k.ramp(a,[(.61,0),(.655,1),(.70,0)]);k.col(k.mix(k.math('MULTIPLY',edge,.75),k.mix(mask,paint,rust),'#cf8a4a'))
    k.l(k.ramp(mask,[(0,.42),(1,.88)]),k.b.inputs['Roughness']);k.bump(k.noise(st.outputs[0],3,4),.25,.01);return k.m
def m_road():
    k=NT('road',.95,.2);v=k.coord();g=k.noise(v,75,3,.6);w=k.n('VectorMath',operation='ADD');nn=k.n('TexNoise');nn.inputs['Scale'].default_value=1.7;nn.inputs['Detail'].default_value=5;k.l(v,nn.inputs['Vector']);sc=k.n('VectorMath',operation='SCALE');sc.inputs['Scale'].default_value=1.5;k.l(nn.outputs['Color'],sc.inputs[0]);k.l(v,w.inputs[0]);k.l(sc.outputs[0],w.inputs[1])
    def crack(scale,width):  # width of the gap
        q=k.n('TexVoronoi',feature='DISTANCE_TO_EDGE');q.inputs['Scale'].default_value=scale;k.l(w.outputs[0],q.inputs['Vector']);return k.ramp(q.outputs['Distance'],[(0,1),(width,1),(width*2.2,0)])
    big=k.math('MULTIPLY',crack(.17,.0018),k.ramp(k.noise(v,.21,2),[(.30,0),(.38,1)]));fine=k.math('MULTIPLY',crack(1.25,.0065),k.ramp(k.noise(v,.27,3),[(.52,0),(.60,.9)]))
    b=k.ramp(k.math('ADD',k.math('MULTIPLY',g,.6),k.math('MULTIPLY',k.noise(v,17,4,.7),.4)),[(.34,'#4a4a49'),(.5,'#7d7b76'),(.64,'#b5b2a9')]);b=k.mix(k.ramp(k.noise(v,.5,6,.65),[(.38,0),(.66,.7)]),b,'#4e4e4d');c=k.math('MAXIMUM',big,fine);k.col(k.mix(k.math('MULTIPLY',c,.85),b,'#1f1d1a'));k.bump(k.math('SUBTRACT',g,k.math('MULTIPLY',c,1.6)),.55,.018);return k.m
def m_flat(n,c,rough=.7,spec=.3,metal=0):k=NT(n,rough,spec);k.b.inputs['Base Color'].default_value=lin(c);k.b.inputs['Metallic'].default_value=metal;return k.m
def m_glass():
    k=NT('glass');t=k.t;f=k.n('Fresnel');f.inputs['IOR'].default_value=1.62;tr=k.n('BsdfTransparent');tr.inputs[0].default_value=(.80,.86,.86,1);g=k.n('BsdfGlossy');g.inputs['Roughness'].default_value=.004;g.inputs['Color'].default_value=(.9,.95,1,1);x=k.n('MixShader');k.l(f.outputs[0],x.inputs[0]);k.l(tr.outputs[0],x.inputs[1]);k.l(g.outputs[0],x.inputs[2]);k.l(x.outputs[0],k.o.inputs[0]);return k.m
SH,PL,TR,RF,GL=m_shingle(),m_plank(),m_trim(),m_roof(),m_glass();DK=m_flat('dark','#171513',.8)
# ── the wall ──  x along the front, y into the shop, z up
X0,X1=-12.5,9.9;EZ=2.62;OV=.62
WIN=[(-11.6,-9.7),(-8.5,-6.5),(-5.75,-3.45),(-.75,1.5),(2.45,4.55),(6.75,8.75)];DOOR=(-3.2,-1.05);BOARD=(4.75,6.55)
sk=Boxes('skirt',PL,.006);x=X0
while x<X1:
    w=R.uniform(.105,.165);cx=x+w/2
    if not(DOOR[0]<cx<DOOR[1]):h=.80+R.uniform(-.012,.012);b0=R.uniform(.0,.03);sk.box((cx,-.035+R.uniform(-.008,.008),(h+b0)/2),(w-.007,.030,h-b0),Matrix.Rotation(R.uniform(-.006,.006),3,'Y'))
    x+=w
sk.done();by=Boxes('back',DK);by.box(((X0+X1)/2,.03,.4),(X1-X0,.05,.8));
sg=Boxes('shingles',SH,.003);gaps=[(X0,WIN[0][0])]+[(WIN[i][1],WIN[i+1][0]) for i in range(5)]+[(WIN[5][1],X1)]
for a,b in gaps:
    for a,b in([(a,DOOR[0]),(DOOR[1],b)] if a<DOOR[0]<b else[(a,b)]):
        by.box(((a+b)/2,.05,1.75),(b-a,.05,1.9));z=.86;row=0
        while z<EZ+.1:
            x=a-R.uniform(0,.12)
            while x<b:
                w=R.uniform(.085,.20);l,r=max(x,a),min(x+w,b)
                if r-l>.03:h=.20;dz=R.uniform(-.014,.010);sg.box(((l+r)/2,-.018-R.uniform(0,.010),z+dz+h/2-.05),(r-l-.006,.016,h),Matrix.Rotation(-.085+R.uniform(-.02,.02),3,'X')@Matrix.Rotation(R.uniform(-.012,.012),3,'Y'))
                x+=w
            z+=.142;row+=1
sg.done();by.done()
tm=Boxes('trim',TR,.007);inn=Boxes('winin',DK);gl=Boxes('panes',GL)
for a,b in WIN:
    z0,z1=.86,2.40;c=(a+b)/2;tm.box((c,-.05,z0-.035),(b-a+.22,.16,.07));tm.box((c,-.04,z1+.05),(b-a+.18,.11,.12))
    for q in(a-.045,b+.045):tm.box((q,-.045,(z0+z1)/2),(.09,.11,z1-z0+.06))
    gl.quad([(a,.02,z0),(b,.02,z0),(b,.02,z1),(a,.02,z1)])
tm.box(((X0+X1)/2,-.045,.835),(X1-X0,.05,.05));tm.box((X1-.02,-.03,1.72),(.09,.12,1.8))
# door: dark frame, glass, a bar
a,b=DOOR;dm=m_flat('doorf','#33302d',.45,.5);df=Boxes('door',dm,.006)
for q in(a+.06,b-.06):df.box((q,-.02,1.24),(.10,.12,2.48))
for z,h in((2.42,.12),(.10,.20),(1.02,.05)):df.box(((a+b)/2,-.02,z),(b-a-.1,.09,h))
sx=(b-a)*.30;df.box((a+sx+.10,-.02,1.24),(.07,.10,2.4));df.done();gl.quad([(a+.1,.02,.2),(b-.1,.02,.2),(b-.1,.02,2.37),(a+.1,.02,2.37)]);gl.done()
br=m_flat('steel','#b9bdbd',.25,.6,1);h=Boxes('bar',br);h.box(((a+sx+b)/2,-.09,1.06),(b-a-sx-.3,.025,.03));h.done()
# ── the shop inside: shelves in the half light ──
fl=Boxes('floor',m_flat('fl','#4b3d30',.6));fl.box(((X0+X1)/2,3.4,.02),(X1-X0,6.8,.04));fl.box(((X0+X1)/2,6.8,1.5),(X1-X0,.05,3));fl.box((X1-.06,3.4,1.4),(.05,6.8,2.8));fl.box(((X0+X1)/2,3.4,2.75),(X1-X0,6.8,.05));fl.done()
cols=['#c23b2a','#e2a62e','#2d6fa3','#e8e2d0','#3f8a54','#d9702c','#7b3f86','#222a30','#8fb7c8','#caa066'];cm=[m_flat('g%d'%i,c,.5) for i,c in enumerate(cols)];cb=[Boxes('goods%d'%i,m) for i,m in enumerate(cm)];wd=Boxes('racks',m_flat('rack','#6d4d33',.7))
for x in range(-12,10,2):
    for y,H in((3.2,1.45),(5.4,2.2)):
        for z in[.35+.38*i for i in range(int((H-.3)/.38)+1)]:
            wd.box((x+.9,y,z),(1.75,.35,.025));q=x+.1
            while q<x+1.7:w=R.uniform(.05,.17);hh=R.uniform(.09,.26);R.choice(cb).box((q+w/2,y-R.uniform(.02,.1),z+hh/2+.015),(w*.9,.13,hh));q+=w+.01
        for q in(x+.02,x+1.78):wd.box((q,y,H/2+.1),(.05,.36,H+.1))
for q in cb+[wd]:q.done()
def area(x,y,z,sx,sy,e,c,rot=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;C.objects.link(o)
for x in(-10,-6,-2,2,6):area(x,3.9,2.66,1.5,.3,13,(1,.90,.74))
# things in the windows. Made-up signs, the game's own fish and lures
L=LANG;hang=m_flat('string','#d8d2c0',.8)
def win(i,u):a,b=WIN[i];return a+(b-a)*u
P=lambda n,al=0:image(n,.62 if al else .22,al)
card('ice',win(1,.33),.12,1.88,.86,.93,P(f'p_ice_{L}'));card('bait',win(1,.62),.14,1.03,1.05,.31,P(f'p_bait_{L}'))
card('bass',win(2,.50),.16,1.80,1.95,.89,P('largemouth',1),0,.06);card('hrs',win(2,.87),.10,1.13,.34,.43,P(f'p_hrs_{L}'));card('rod2',win(2,.36),.14,1.03,.95,.34,P(f'p_rod_{L}'))
card('neon',win(3,.42),.14,1.80,.90,.42,image(f'neon_{L}',7));card('cal',win(3,.20),.12,1.18,.62,.50,P(f'p_cal_{L}'));card('rod',win(3,.66),.14,1.05,1.05,.385,P(f'p_rod_{L}'))
wr=Boxes('rail',m_flat('rail','#b8894a',.6));wr.box((win(4,.50),.16,2.12),(1.5,.03,.10));wr.done()
for j,n in enumerate((0,5,3,4,6)):card('l%d'%n,win(4,.20+.15*j),.15,1.78+.02*(j%2),.33,.55,P(f'lure{n}',1))
card('ice2',win(4,.80),.13,1.12,.46,.50,P(f'p_ice_{L}'));card('bait2',win(4,.30),.13,1.02,.98,.285,P(f'p_bait_{L}'))
card('yt',win(5,.46),.16,1.30,1.35,.47,P('yellowtail',1),0,-.04)
# a big red and white float over the last window
def ball(n,x,y,z,r,m,cut=None):
    me=bpy.data.meshes.new(n);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=32,radius=r)
    if cut:bmesh.ops.delete(bm,geom=[v for v in bm.verts if(v.co.z<-.001)==(cut>0)],context='VERTS')
    for f in bm.faces:f.smooth=True
    bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new(n,me);o.location=(x,y,z);C.objects.link(o)
fx=win(5,.46);ball('f1',fx,.42,1.88,.33,m_flat('fr','#e0341c',.25,.5),1);ball('f2',fx,.42,1.88,.33,m_flat('fw','#f1efe6',.25,.5),-1)
# ── the roof ──
RZ,RY=4.55,4.6;HX=5.2;E0=(X0-1,-OV,EZ+.02);slope=math.hypot(RY+OV,RZ-EZ);ny=Vector((0,-(RZ-EZ),RY+OV)).normalized()
def roofpt(x,t):return Vector((x,-OV+(RY+OV)*t,EZ+.02+(RZ-EZ)*t))
HE=X1+.55;hipx=lambda t:HE+(HX-HE)*t
def roofmesh(name,quads):
    me=bpy.data.meshes.new(name);V=[];F=[];UV=[];rn=[]
    for pts,uv,r in quads:
        i=len(V);V+= [tuple(p) for p in pts];F.append(tuple(range(i,i+len(pts))));UV+=uv;rn.append(r)
    me.from_pydata(V,[],F);u=me.uv_layers.new()
    for i,q in enumerate(UV):u.data[i].uv=q
    at=me.attributes.new('rnd','FLOAT','FACE');at.data.foreach_set('value',rn);me.materials.append(RF);me.update();o=bpy.data.objects.new(name,me);C.objects.link(o);return o
GX=(BOARD[0]+BOARD[1])/2;GW=1.42;GH=1.42;GT=(EZ+GH-.02-EZ)/(RZ-EZ)   # gable: middle, half width, height
Q=[];ribs=[];x=X0-1;PW=.43
while x<HE:
    a,b=x,min(x+PW,HE);
    # where the hip cuts this panel off
    ta=min(1,(HE-a)/(HE-HX));tb=min(1,max(0,(HE-b)/(HE-HX)));lap=.52+R.uniform(-.01,.01)
    r1,r2=R.random(),R.random()
    if min(ta,tb)>lap:
        Q.append(([roofpt(a,0),roofpt(b,0),roofpt(b,lap),roofpt(a,lap)],[(a,0),(b,0),(b,lap*slope),(a,lap*slope)],r1));up=[roofpt(a,lap)+ny*.006,roofpt(b,lap)+ny*.006,roofpt(b,tb)+ny*.006,roofpt(a,ta)+ny*.006];Q.append((up,[(a+3,lap*slope),(b+3,lap*slope),(b+3,tb*slope),(a+3,ta*slope)],r2))
    else:Q.append(([roofpt(a,0),roofpt(b,0)]+([roofpt(b,tb)] if tb>.001 else[])+[roofpt(a,ta)],[(a,0),(b,0)]+([(b,tb*slope)] if tb>.001 else[])+[(a,ta*slope)],r1))
    ribs.append((a,ta));x+=PW
for a,t in ribs:
    if t<.02:continue
    p,q=roofpt(a,0),roofpt(a,t);w=Vector((.013,0,0));u=ny*.042;r=R.random()
    for A,B,D,E in((p-w,p-w+u,q-w+u,q-w),(p+w,q+w,q+w+u,p+w+u),(p-w+u,p+w+u,q+w+u,q-w+u)):Q.append(([A,B,D,E],[(a+.02,0),(a+.02,.03),(a+.02,t*slope),(a,t*slope)],r))
# the end of the roof, and the back so no light leaks in
Q.append(([Vector((HE,-OV,EZ+.02)),Vector((HE,2*RY+OV,EZ+.02)),Vector((HX,RY,RZ))],[(0,0),(9,0),(4,5)],.5));Q.append(([Vector((X0-1,2*RY+OV,EZ)),Vector((X0-1,RY,RZ)),Vector((HX,RY,RZ)),Vector((HE,2*RY+OV,EZ))],[(0,0),(0,5),(9,5),(9,0)],.5))
roofmesh('roof',Q)
rc=Boxes('ridge',RF);rc.done() if 0 else None
def beam(B,p,q,w,h,up=Vector((0,0,1))):
    p,q=Vector(p),Vector(q);d=(q-p);l=d.length;d.normalize();s=d.cross(up).normalized();u=s.cross(d);M=Matrix((d,s,u)).transposed();B.box((p+q)/2,(l,w,h),M)
cap=Boxes('caps',m_flat('cap','#b98a66',.75));beam(cap,roofpt(HE,0)+ny*.05,Vector((HX,RY,RZ+.05)),.17,.045);beam(cap,(X0-1,RY,RZ+.05),(HX,RY,RZ+.05),.22,.05);cap.done()
# eave board, with the gable standing in front of it
for a,b in((X0-1,GX-GW+.05),(GX+GW-.05,HE)):tm.box(((a+b)/2,-OV-.01,EZ-.07),(b-a,.05,.21));tm.box(((a+b)/2,-OV/2,EZ-.10),(b-a,OV,.03))
gy=-OV-.34;top=Vector((GX,gy,EZ+GH));
for s in(-1,1):
    f=Vector((GX+s*(GW+.16),gy,EZ-.20));beam(tm,f,top+Vector((0,0,.03)),.06,.23)
tm.box((GX,gy-.005,EZ+GH+.03),(.20,.075,.20),Matrix.Rotation(math.pi/4,3,'Y'))
tm.done()
G=[]
for s in(-1,1):
    n=Vector((s*GH,0,GW)).normalized();e=Vector((GX+s*(GW+.18),0,EZ-.16));K=9
    for i in range(K):
        t0,t1=i/K,(i+1)/K
        def pt(t,y):return Vector((e.x+(GX-e.x)*t,y,e.z+(EZ+GH+.09-e.z)*t))+n*.03
        yb=lambda t:max(gy+.4,-OV+(pt(t,0).z-EZ)*(RY+OV)/(RZ-EZ)+.25);G.append(([pt(t0,gy-.05),pt(t1,gy-.05),pt(t1,yb(t1)),pt(t0,yb(t0))],[(t0*2+20*s,0),(t1*2+20*s,0),(t1*2+20*s,2),(t0*2+20*s,2)],R.random()*.6))
roofmesh('gableroof',G)
gb=Boxes('gablefront',PL,.004);z=EZ-.10
while z<EZ+GH-.12:
    hw=GW*(1-(z-EZ+.1)/GH)*.98;gb.box((GX,-OV-.03+R.uniform(-.004,.004),z+.1),(max(.1,2*hw),.04,.19),None,R.random());z+=.2
gb.done()
card('board',GX,-.12,1.62,1.54,1.76,image(f'board_{L}',0,0,.35));bb=Boxes('boardb',m_flat('bb','#2e5b64',.5));bb.box((GX,-.085,1.62),(1.58,.05,1.80));bb.done()
# the big painted board on the roof
bx,bz=-1.5,3.42;tl=-.20;bw=3.95;bh=1.08;yb=-OV+(bz-.54-EZ)/(RZ-EZ)*(RY+OV)-.10;o=card('mainsign',bx,yb,bz,bw,bh,image(f'main_{L}',0,0,.32),tl);bk=Boxes('signback',m_flat('sb','#15181a',.5),.006);M=Matrix.Rotation(tl,3,'X');bk.box(Vector((bx,yb,bz))+M@Vector((0,.045,0)),(bw+.06,.07,bh+.06),M)
for q in(-1.4,1.4):beam(bk,(bx+q,yb+.1,bz-.40),(bx+q,yb+.8,bz-.50),.09,.09)
bk.done();vt=Boxes('vent',m_flat('vent','#4a4644',.5,.4,.6));vt.box((7.4,3.0,3.95),(.22,.22,.6));vt.box((7.4,3.0,4.28),(.36,.36,.10));vt.done()
# ── trees ──
AS=bpy.data.collections.new('parts')
def tuft():
    # long needles in a brush
    v=[];f=[];r=[]
    for i in range(62):
        a=R.uniform(0,6.283);e=R.uniform(.12,1.25);l=R.uniform(.16,.27);d=Vector((math.cos(a)*math.sin(e),math.sin(a)*math.sin(e),math.cos(e)));s=d.cross(Vector((R.random(),R.random(),R.random()))).normalized()*.0056;b=Vector((0,0,R.uniform(-.10,.03)));k=len(v);v+=[tuple(b-s),tuple(b+s),tuple(b+d*l)];f.append((k,k+1,k+2));r.append(R.random())
    return v,f,r
nk=NT('needle',.55,.35);nk.col(nk.ramp(nk.attr(),[(0,'#2f4a22'),(.4,'#5d7a38'),(.75,'#8d9c4c'),(1,'#b9b868')]));nk.b.inputs['Subsurface Weight'].default_value=0
bark=NT('bark',.95,.1);bark.col(bark.ramp(bark.noise(bark.coord((9,9,2.4)),1.2,6,.7),[(.3,'#2f2119'),(.6,'#6b4a35'),(.8,'#8f6a4e')]))
pale=NT('pale',.8,.2);pale.col(pale.ramp(pale.noise(pale.coord((6,6,3)),1.3,5,.7),[(.32,'#6d6257'),(.45,'#cfc6b6'),(.8,'#e9e3d6')]))
TF=[tuft() for _ in range(5)]
def branch(L0):
    v=[];f=[];r=[];mi=[]
    def stick(p,q,a,b):
        d=(q-p).normalized();s=d.cross(Vector((0,0,1)));s=s.normalized() if s.length>.01 else Vector((1,0,0));u=s.cross(d);k=len(v)
        for c,w in((p,a),(q,b)):
            for g in range(5):h=g*1.2566;v.append(tuple(c+(s*math.cos(h)+u*math.sin(h))*w))
        for g in range(5):f.append((k+g,k+(g+1)%5,k+5+(g+1)%5,k+5+g));r.append(.5);mi.append(1)
    def put(p,d,sc):
        tv,tf,tr=R.choice(TF);z=d.normalized();x=z.cross(Vector((.3,.2,1))).normalized();y=z.cross(x);M=Matrix((x,y,z)).transposed()@Matrix.Rotation(R.uniform(0,6.28),3,'Z');k=len(v);v.extend(tuple(p+M@(Vector(q)*sc)) for q in tv);f.extend(tuple(k+i for i in t) for t in tf);r.extend(min(1,max(0,q*.6+R.uniform(0,.4))) for q in tr);mi.extend([0]*len(tf))
    N=7;pts=[Vector((L0*i/N,0,-.10*L0*(i/N)+.22*L0*(i/N)**2)) for i in range(N+1)]
    for i in range(N):stick(pts[i],pts[i+1],.026*(1-i/N)+.006,.026*(1-(i+1)/N)+.006)
    for i in range(2,N+1):
        put(pts[i],Vector((1,0,.35)),1)
        for s in(-1,1):
            if i<N and R.random()<.95:
                l=L0*(.34-.03*i)*R.uniform(.7,1.2);e=pts[i]+Vector((l*.75,s*l*.8,R.uniform(-.02,.16)*l));stick(pts[i],e,.009,.004)
                for t in(.45,.75,1):put(pts[i].lerp(e,t),(e-pts[i]).normalized()+Vector((0,0,.35)),R.uniform(.85,1.15))
    me=bpy.data.meshes.new('branch');me.from_pydata(v,[],f);a=me.attributes.new('rnd','FLOAT','FACE');a.data.foreach_set('value',r);me.materials.append(nk.m);me.materials.append(bark.m);me.polygons.foreach_set('material_index',mi);me.update();return me
BR=[branch(1.6) for _ in range(5)]
def pine(x,y,H,w=1,bare=.12,seed=0):
    q=random.Random(seed);bpy.ops.mesh.primitive_cone_add(vertices=14,radius1=H*.017,radius2=.02,depth=H,location=(x,y,H/2));t=bpy.context.object;t.data.materials.append(bark.m)
    n=int(H*21)
    for i in range(n):
        u=bare+(1-bare)*(i/n)**.92;z=H*u;l=(1.06-u)**.66*H*.20*w*q.uniform(.72,1.15)+.25;o=bpy.data.objects.new('b',q.choice(BR));o.location=(x,y,z);o.rotation_euler=(0,-math.radians(q.uniform(-14,10)+34*u),i*2.399+q.uniform(-.4,.4));s=l/1.6;ss=max(.75,s);o.scale=(s*1.0 if s>.75 else .75*s/.75,ss*.95,ss*.95);C.objects.link(o)
for i,(x,y,h,w) in enumerate([(-12.6,10.5,15.5,1.2),(-10.2,12.5,12.5,1.15),(-7.4,12,9.2,1.05),(-3.6,12.5,7.6,1.0),(-2.2,14,10.4,1.0),(-.4,13,8.2,1.0),(2.3,12,12.2,1.15),(4.2,13,13.6,1.15),(6.3,14,10.5,1.0),(15.5,22,11,1.1),(20.5,22,11,1.1)]):pine(x,y,h,w,.09,i+3)
# across the road, only seen in the glass
for i,x in enumerate(range(-34,36,5)):pine(x+R.uniform(-1,1),-34-R.uniform(0,6),R.uniform(9,14),1.3,.08,50+i)
def aspen(x,y,H,seed):
    q=random.Random(seed);cu=bpy.data.curves.new('asp','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=1
    def go(p,d,l,r,k):
        sp=cu.splines.new('POLY');n=5;sp.points.add(n);pts=[]
        for i in range(n+1):sp.points[i].co=(*p,1);sp.points[i].radius=r*(1-.62*i/n);pts.append(p.copy());d=(d+Vector((q.uniform(-.10,.10),q.uniform(-.10,.10),.07))).normalized();p=p+d*l/n
        if k>0:
            for i in range(1,n+1):
                for _ in range(2 if k>1 else 1):
                    a=q.uniform(0,6.28);e=Vector((math.cos(a)*.62,math.sin(a)*.62,.85)).normalized();go(pts[i],e,l*q.uniform(.30,.44)*(1.15-i/n*.4),r*(1-.6*i/n)*.42,k-1)
    go(Vector((x,y,0)),Vector((0,0,1)),H,H*.0095,3);cu.materials.append(pale.m);o=bpy.data.objects.new('asp',cu);C.objects.link(o)
aspen(9.4,15,9.4,1);aspen(14.6,17,8.4,2)
# ground, a low hill behind
def plane(n,x0,x1,y0,y1,z,m):b=Boxes(n,m);b.quad([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]);b.done()
plane('road',-60,60,-60,.2,0,m_road());gk=NT('dirt',.95,.1);gk.col(gk.ramp(gk.noise(gk.coord(),1.4,8,.7),[(.3,'#4d4132'),(.6,'#8b7758'),(.8,'#a8946f')]));plane('dirt',X1,70,.2,60,-.01,gk.m);plane('dirt2',-60,X1,9.8,60,-.01,gk.m)
nb=Boxes('neighbor',m_flat('nb','#c9b183',.85));nb.box((19,11,1.4),(9,6,2.8));nb.done();nr=Boxes('nroof',m_flat('nr','#3a3c3e',.8));nr.box((19,11,2.95),(10,7,.25));nr.done()
# ── light and camera ──
wo=bpy.data.worlds.new('w');S.world=wo;wo.use_nodes=True;wt=wo.node_tree;sk=wt.nodes.new('ShaderNodeTexSky');SUN=(math.radians(36),math.radians(214))
try:sk.sky_type='MULTIPLE_SCATTERING'
except Exception:sk.sky_type='NISHITA'
sk.sun_disc=False;sk.sun_elevation=SUN[0];sk.sun_rotation=SUN[1];sk.altitude=2000;bg=wt.nodes['Background'];bg.inputs[1].default_value=.105;wt.links.new(sk.outputs[0],bg.inputs[0])
# the deep winter blue of the photos, for the eye and the glass; the light itself still comes from the real sky
g=wt.nodes.new('ShaderNodeTexCoord');z=wt.nodes.new('ShaderNodeSeparateXYZ');rp=wt.nodes.new('ShaderNodeValToRGB');wt.links.new(g.outputs['Generated'],z.inputs[0]);wt.links.new(z.outputs[2],rp.inputs[0]);e=rp.color_ramp.elements;e[0].position=0;e[0].color=lin('#9ec6f0');e[1].position=.62;e[1].color=lin('#1c46b4');q=e.new(.22);q.color=lin('#4f8de4')
b2=wt.nodes.new('ShaderNodeBackground');b2.inputs[1].default_value=.62;wt.links.new(rp.outputs[0],b2.inputs[0]);lp=wt.nodes.new('ShaderNodeLightPath');mx=wt.nodes.new('ShaderNodeMath');mx.operation='MAXIMUM';wt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);wt.links.new(lp.outputs['Is Glossy Ray'],mx.inputs[1]);ms=wt.nodes.new('ShaderNodeMixShader');wt.links.new(mx.outputs[0],ms.inputs[0]);wt.links.new(bg.outputs[0],ms.inputs[1]);wt.links.new(b2.outputs[0],ms.inputs[2]);wt.links.new(ms.outputs[0],wt.nodes['World Output'].inputs[0])
l=bpy.data.lights.new('sun','SUN');l.energy=4.3;l.angle=.009;l.color=(1,.90,.76);o=bpy.data.objects.new('sun',l);d=Vector((math.sin(math.radians(-36))*math.cos(SUN[0]),-math.cos(math.radians(-36))*math.cos(SUN[0]),math.sin(SUN[0])));o.rotation_euler=d.to_track_quat('Z','Y').to_euler();C.objects.link(o)
ca=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',ca);C.objects.link(co);S.camera=co;ca.angle=math.radians(66);co.location=(-1.6,-12.6,1.62);tg=Vector((.9,0,2.80));co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES';cy=S.cycles;cy.device='CPU';cy.samples=SPP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.02;cy.use_denoising=True;cy.max_bounces=7;cy.transparent_max_bounces=12;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=round(WID*558/1200);S.render.threads_mode='AUTO';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy';S.view_settings.exposure=1.30;S.render.image_settings.file_format='PNG';S.render.filepath=OUT;bpy.ops.render.render(write_still=True);print('done')
