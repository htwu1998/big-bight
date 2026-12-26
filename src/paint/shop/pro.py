# The pro shop at the sportfishing docks: a navy metal boathouse with its big door up, brass letters, boats behind it, last light
#   python pro.py en|zh out.png width samples
SRC=open('/root/bl/front.py').read();exec(SRC.split('# ── the wall ──')[0]);CH=open('/root/bl/chain.py').read();exec(CH[CH.index("def m_log("):CH.index("def m_stone():")]);exec(CH[CH.index("class Logs:"):CH.index("def stones(")]);exec(CH[CH.index("def loft("):CH.index("def boat(")])
L=LANG;GL=m_glass()
def m_metal():
    k=NT('navy',.38,.5);v=k.coord((1,1,1));n=k.noise(k.coord((6,6,.7)),1,6,.65);k.col(k.mix(k.ramp(n,[(.45,0),(.75,.55)]),k.ramp(k.attr(),[(0,'#16334a'),(1,'#1d3f5a')]),'#3a5b70'));k.b.inputs['Metallic'].default_value=.35;k.l(k.ramp(n,[(.3,.30),(.8,.60)]),k.b.inputs['Roughness']);return k.m
def m_deck():
    k=NT('deck',.78,.25);g=k.noise(k.coord((26,1.0,26)),1,8,.72,.5);b=k.mix(.65,k.ramp(k.attr(),[(0,'#6d5c4b'),(.5,'#8b7862'),(1,'#a3917a')]),k.ramp(g,[(.27,'#2f261d'),(.5,'#8a7760'),(.75,'#cdbca2')]),'OVERLAY');k.col(b);w=k.noise(k.coord((1,1,1)),.7,3);k.l(k.ramp(w,[(.42,.80),(.60,.24)]),k.b.inputs['Roughness']);k.bump(g,.45,.01);return k.m
MT,DE,WD=m_metal(),m_deck(),m_flat('white','#dfe3e2',.35,.5);DK=m_flat('dark','#0e1215',.6);BR=m_flat('brass','#d9a441',.22,.6,1);ST=m_flat('steel','#aeb6ba',.28,.6,1);WOOD=m_flat('oak','#9a6d3f',.5)
X0,X1,H,RH=-8.2,8.2,5.1,6.7
DOOR=(-1.9,3.3,3.45);WIN=[(-7.2,-3.0,.95,3.25),(4.5,7.4,.95,3.25)]
def solid(x,z):
    if DOOR[0]-.12<x<DOOR[1]+.12 and z<DOOR[2]+.10:return False
    return not any(a-.10<x<b+.10 and p-.10<z<q+.10 for a,b,p,q in WIN)
# standing ribs of the metal wall, cut around the openings
sd=Boxes('siding',MT,.006);x=X0
while x<X1:
    cx=x+.10;cuts=[0,H];
    if not solid(cx,1.5) or not solid(cx,.5):
        if DOOR[0]-.12<cx<DOOR[1]+.12:cuts=[DOOR[2]+.10,H]
        else:
            a,b,p,q=[w for w in WIN if w[0]-.1<cx<w[1]+.1][0];cuts=[0,p-.10,q+.10,H]
    r=R.random()
    for i in range(0,len(cuts),2):z0,z1=cuts[i],cuts[i+1];sd.box((cx,.02,(z0+z1)/2),(.196,.03,z1-z0),None,r);sd.box((cx-.05,-.02,(z0+z1)/2),(.055,.05,z1-z0),None,r)
    x+=.2
sd.done()
# the roof slopes to the back, with a deep dark eave and a brass line
rf=Boxes('roof',DK,.02);M=Matrix.Rotation(-.0,3,'X');rf.box((0,3.6,H+.28),(X1-X0+1.6,9.6,.20));rf.box((0,-1.22,H+.28),(X1-X0+1.7,.10,.44));rf.done()
bl=Boxes('brassline',BR);bl.box((0,-1.285,H+.12),(X1-X0+1.7,.03,.06));bl.done()
sf=Boxes('soffit',WOOD,.004)
for i in range(int((X1-X0+1.4)/.16)):sf.box((X0-.7+.16*i+.08,-.55,H+.165),(.150,1.25,.02))
sf.done()
# frames and glass
fr=Boxes('frames',DK,.008);gl=Boxes('panes',GL)
for a,b,p,q in WIN:
    c=(a+b)/2;fr.box((c,-.03,p-.05),(b-a+.24,.14,.10));fr.box((c,-.03,q+.05),(b-a+.24,.14,.10))
    for x in(a-.05,b+.05):fr.box((x,-.03,(p+q)/2),(.10,.14,q-p+.1))
    n=3 if b-a>3.5 else 2
    for i in range(1,n):fr.box((a+(b-a)*i/n,-.01,(p+q)/2),(.05,.09,q-p))
    gl.quad([(a,.03,p),(b,.03,p),(b,.03,q),(a,.03,q)])
a,b,q=DOOR
for x in(a-.06,b+.06):fr.box((x,-.04,q/2),(.14,.18,q))
fr.box(((a+b)/2,-.04,q+.05),(b-a+.26,.18,.14))
# the door itself is rolled up: one glass panel still hangs under the header
for z in(q-.02,q-.42):fr.box(((a+b)/2,.16,z),(b-a,.05,.06))
for i in range(5):fr.box((a+(b-a)*i/4,.16,q-.22),(.05,.05,.40))
gl.quad([(a,.16,q-.42),(b,.16,q-.42),(b,.16,q),(a,.16,q)]);fr.done();gl.done()
# ── letters of brass, standing off the wall and lit from behind ──
def letters(s,font,size,x,z,track=1.0,depth=.05,m=BR):
    f={};
    def F(p):
        if p not in f:f[p]=bpy.data.fonts.load(p)
        return f[p]
    obs=[];cx=0
    for c in s:
        p=font if isinstance(font,str) else font(c);cu=bpy.data.curves.new('t','FONT');cu.body=c;cu.font=F(p);cu.size=size;cu.extrude=depth;cu.bevel_depth=.008;cu.materials.append(m);o=bpy.data.objects.new('t',cu);C.objects.link(o);bpy.context.view_layer.update();w=o.dimensions.x if c!=' ' else size*.3;o.rotation_euler=(math.pi/2,0,0);bx=o.bound_box[0][0];o.location=(cx-bx,-.16,z);obs.append(o);cx+=w+size*.10*track
    for o in obs:o.location.x+=x-(cx-size*.10*track)/2
    return cx
OS=T+'oswald-latin-700-normal.ttf';import glob
from pathlib import Path
ZQ='/root/bl/tex/zcool-qingke-huangyou-chinese-simplified-400-normal.ttf';ZQ14='/root/bl/tex/zcool-qingke-huangyou-chinese-simplified-400-normal-14.ttf';zf=lambda c:ZQ14 if c=='钓' else ZQ
if L=='en':letters('BLUEWATER',OS,1.02,-1.95,3.98,1.0);letters('SUPPLY',OS,1.02,4.75,3.98,1.0,.05,WD)
else:letters('深蓝海钓',zf,1.02,-2.6,4.02,1.9);letters('专营店',zf,1.02,4.35,4.02,1.6,.05,WD)
def area(x,y,z,sx,sy,e,c,rot=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;C.objects.link(o)
for x in range(-7,8,2):area(x,-.62,H+.10,1.2,.10,26,(1,.80,.52),(math.radians(-24),0,0))
# ── inside: racks of rods, a wall of jigs, a case of gold reels ──
fl=Boxes('floor',m_flat('fl','#6d655b',.22,.5));fl.box((0,4.2,.02),(X1-X0,8.4,.04));fl.done();wl=Boxes('walls',m_flat('wl','#24323c',.7));wl.box((0,7.6,2.6),(X1-X0,.1,5.2));[wl.box((x,4,2.6),(.1,8,5.2)) for x in(X0+.05,X1-.05)];wl.box((0,4,H-.1),(X1-X0,8,.1));wl.done()
rod=[Logs('rods%d'%i,m_flat('rod%d'%i,c,.25,.6),8) for i,c in enumerate(('#2a3238','#b03222','#2473a6','#e4e6df'))];grip=Logs('grips',m_flat('cork','#b98d5c',.8),8);reel=Logs('reels',m_flat('gold','#d8a23c',.2,.6,1),22);reel2=Logs('reelsS',ST,22);rk=Boxes('racks',WOOD,.006)
def rods(x0,x1,y,step=.17,h=2.15):
    for z in(.10,1.25):rk.box(((x0+x1)/2,y,z),(x1-x0+.1,.16,.06))
    x=x0
    while x<=x1:
        q=R.choice(rod);t=h*R.uniform(.92,1.04);q.log((x,y-.03,.75),(x+R.uniform(-.02,.02),y+.12,t),.021,.008);grip.log((x,y-.05,.12),(x,y-.03,.80),.029);g=R.choice((reel,reel,reel2));g.log((x-.060,y-.13,.88),(x+.060,y-.13,.88),R.uniform(.062,.085));x+=step
rods(-7.0,-3.2,.75,.16,2.35);rods(-1.6,-.2,3.0,.16,2.4);rods(1.7,3.2,3.0,.16,2.4);rods(4.7,7.2,.75,.16,2.35);rods(-6.6,-3,4.4,.18,2.4);rods(4.6,7.4,4.4,.18,2.4)
# the case in the middle of the doorway
cs=Boxes('case',WOOD,.01);cs.box((.75,2.2,.42),(1.7,.6,.84));cs.box((.75,2.2,1.62),(1.7,.6,.05));cs.done()
cg=Boxes('caseg',GL);cg.quad([(-.1,1.9,.86),(1.6,1.9,.86),(1.6,1.9,1.6),(-.1,1.9,1.6)]);cg.done();sh=Boxes('caseshelf',ST);sh.box((.75,2.2,1.22),(1.66,.52,.015));sh.done()
for z in(.97,1.36):
    for i in range(7):g=R.choice((reel,reel2));g.log((-.02+.24*i,2.06,z),(.10+.24*i,2.06,z),.095)
area(.75,2.0,1.58,1.5,.1,14,(1,.9,.75))
# jigs on the back wall
jc=[Boxes('jig%d'%i,m_flat('jig%d'%i,c,.2,.6)) for i,c in enumerate(('#c9d2d6','#d8452a','#2c78b8','#e6b93a','#d86a9e','#46a06a'))]
jb=Boxes('jigboard',WOOD);jb.box((.7,7.52,2.35),(5.4,.04,2.3));jb.done()
for i in range(26):
    for j in range(7):R.choice(jc).box((-1.8+.2*i,7.46,1.42+.31*j),(.042,.03,.20),Matrix.Rotation(R.uniform(-.08,.08),3,'Y'))
for q in rod+[grip,reel,reel2]+jc+[rk]:q.done()
em=NT('lamp');em.b.inputs['Emission Color'].default_value=lin('#ffd9a0');em.b.inputs['Emission Strength'].default_value=14
for x,y in((-6,2.4),(-4,2.4),(-.9,1.4),(.75,1.4),(2.4,1.4),(5,2.4),(6.8,2.4)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(x,y,2.95));bpy.context.object.data.materials.append(em.m);bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.24,radius2=.05,depth=.2,location=(x,y,3.08));bpy.context.object.data.materials.append(DK);cb=Logs('cord',DK,6);cb.log((x,y,3.1),(x,y,5),.008);cb.done()
for x in range(-7,8,2):
    for y in(2.2,5.6):area(x,y,4.8,1.3,.5,85,(1,.80,.55))
# posters and the tuna over the door side
card('post',4.0-.02,-.075,1.95,.86,1.17,image(f'pro_post_{L}',.06,0,.6))
card('line',-5.1,-.06,3.60,3.9,.60,image(f'pro_line_{L}',.10,0,.4))
bt=card('tuna',-5.1,-.42,2.20,3.55,1.50,image('bluefin',.04,1,.35),0,-.03);area(-5.1,-1.3,3.2,2.6,.1,26,(1,.88,.70),(math.radians(-38),0,0))
# ── the dock ──
dp=Boxes('planks',DE,.008);x=-26
while x<26:dp.box((x+.10,-7.2,-.03),(.188,14.6,.05));x+=.2
dp.done();ed=Logs('piles',m_log('z','#6b543c','#2e2118','#93795a'),20)
PX=[(-7.4,-5.4),(-4.6,-11.4),(-9.6,-1.6),(8.1,-5.2)]
for x,y in PX[:1]+PX[2:]:ed.log((x,y,-3),(x,y,1.12+R.uniform(-.1,.2)),.19,.175)
ed.done();rp=bpy.data.curves.new('rope','CURVE');rp.dimensions='3D';rp.bevel_depth=.022;rp.bevel_resolution=3
def rope(p,q,sag):
    sp=rp.splines.new('POLY');n=24;sp.points.add(n)
    for i in range(n+1):u=i/n;v=Vector(p).lerp(Vector(q),u);sp.points[i].co=(v.x,v.y,v.z-sag*math.sin(math.pi*u),1)
rope((-7.4,-5.4,.85),(-9.6,-1.6,.85),.40)
for z in(.78,.83,.88):
    for x,y in PX[:1]+PX[2:]:
        sp=rp.splines.new('POLY');sp.points.add(24)
        for i in range(25):a=i/24*6.2832;sp.points[i].co=(x+.20*math.cos(a),y+.20*math.sin(a),z,1)
rp.materials.append(m_flat('ropem','#cbb88e',.9));C.objects.link(bpy.data.objects.new('rope',rp))
# coolers and a bait bucket by the door
cl=Boxes('coolers',m_flat('cool','#e8e9e4',.4,.5),.03);cl.box((-2.75,-.55,.26),(.95,.48,.50));cl.box((-2.75,-.55,.54),(.99,.52,.07));cl.done();c2=Boxes('cool2',m_flat('coolb','#2a6f8f',.4,.5),.03);c2.box((-3.75,-.5,.20),(.66,.40,.38));c2.box((-3.75,-.5,.42),(.70,.44,.06));c2.done()
# ── water and boats behind ──
wt_=NT('water',.05,.5);wt_.b.inputs['Base Color'].default_value=lin('#0b2a3a');wv=wt_.coord((1,2.4,1));wt_.bump(wt_.noise(wv,.9,5,.6),.55,.12)
b=Boxes('sea',wt_.m);b.quad([(-300,-60,-1.3),(300,-60,-1.3),(300,600,-1.3),(-300,600,-1.3)]);b.done()
hw=m_flat('hull','#eef0ee',.18,.6);dkb=m_flat('hullb','#12324a',.15,.6);tint=m_flat('tint','#0b1318',.05,.7)
def sporty(ox,oy,s,yaw,hm):
    M=Matrix.Translation((ox,oy,-1.35))@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(s,4)
    def sec(u):
        b=2.35*(1-max(0,(u-.42)/.58)**2.2);h=1.25+1.35*u**1.9;x=-7+14.5*u+max(0,u-.8)*2.4;pr=[(0,.0+.9*max(0,(u-.7)/.3)**2),(.75*b,.35),(.90*b,.62*h),(1.0*b,h)];return[M@Vector((x,a,z)) for a,z in [(-a,z) for a,z in pr[::-1]]+pr[1:]]
    S0=[sec(i/24) for i in range(25)];loft('h',S0,hm);loft('d',[[p[0],p[0].lerp(p[-1],.5)+Vector((0,0,.06)),p[-1]] for p in S0],hw)
    rot=Matrix.Rotation(yaw,3,'Z');g=Boxes('cab',hw,.08);t=Boxes('gls',tint)
    def B(q,x,y,z,d):q.box(M@Vector((x,y,z)),[v*s for v in d],rot)
    B(g,-.2,0,2.35,(5.6,3.3,1.5));B(t,-.1,0,2.55,(5.5,3.36,.62));B(g,-.9,0,3.35,(4.0,3.0,.5));B(g,-1.2,0,5.15,(3.4,2.7,.10));B(g,-1.4,0,7.7,(1.6,1.6,.08));B(t,.6,0,3.95,(.05,2.8,.55))
    g.done();t.done();l=Logs('tow',ST,8)
    for a in(-1,1):
        for x in(-2.7,.4):l.log(M@Vector((x,a*1.25,3.4)),M@Vector((x*.8-.3,a*.75,7.7)),.045*s)
        l.log(M@Vector((-.4,a*1.7,3.2)),M@Vector((-3.6,a*3.4,12.4)),.035*s,.012*s)
    l.done()
sporty(13.2,10,1.0,math.radians(196),hw);sporty(-14.6,9,1.05,math.radians(-20),dkb);sporty(21,20,1.1,math.radians(188),dkb);sporty(-25,18,1.1,math.radians(-12),hw)
ms=Logs('masts',m_flat('mast','#d9dcdc',.3,.6,.6),10)
for x,y,h in((-10.4,24,14),(-6.5,30,16),(-1.8,28,13),(3.6,31,17),(8.0,27,14),(17.0,30,15),(-19,28,15)):
    ms.log((x,y,0),(x,y,h),.075,.05);ms.log((x-1.1,y,h*.62),(x+1.1,y,h*.62),.03)
    for s in(-1,1):ms.log((x+s*1.1,y,h*.62),(x,y,h*.97),.010);ms.log((x+s*1.1,y,h*.62),(x+s*1.5,y,0),.010)
ms.done()
# palms on the far side
pf=NT('frond',.5,.4);pf.col(pf.ramp(pf.attr(),[(0,'#2c3a1c'),(.6,'#5c6d33'),(1,'#8b8a4a')]))
def frond():
    V=[];F=[];rn=[];n=26
    for i in range(n):
        u=i/n;p=Vector((2.3*u,0,.55*math.sin(u*2.2)-1.25*u*u));l=.62*math.sin(math.pi*min(1,.12+u*.92))+.05
        for s in(-1,1):d=Vector((.55,s*1,-.42)).normalized()*l;w=Vector((.028,0,0));k=len(V);V+=[tuple(p-w),tuple(p+w),tuple(p+d)];F.append((k,k+1,k+2));rn.append(R.random())
    me=bpy.data.meshes.new('frond');me.from_pydata(V,[],F);a=me.attributes.new('rnd','FLOAT','FACE');a.data.foreach_set('value',rn);me.materials.append(pf.m);me.update();return me
FR=[frond() for _ in range(3)];tk=Logs('trunks',m_log('z','#7a6750','#3d3025','#a08a6c'),10)
def palm(x,y,h):
    p=Vector((x,y,-.5));lean=R.uniform(-.5,.5)
    for i in range(6):q=Vector((x+lean*((i+1)/6)**2,y,h*(i+1)/6));tk.log(p,q,.20-.015*i,.19-.015*i);p=q
    for i in range(34):o=bpy.data.objects.new('f',R.choice(FR));o.location=p;o.rotation_euler=(0,math.radians(R.uniform(-48,58)),i*2.399);k=R.uniform(.8,1.1);o.scale=(k,k,k);C.objects.link(o)
for x,y,h in((-11.8,17,10.5),(-9.9,19,12.4),(10.6,18,11.5),(12.6,22,13.2),(1.2,24,12.0)):palm(x,y,h)
tk.done()
hl=NT('hill',.95,.1);hl.col(hl.ramp(hl.noise(hl.coord((.05,.05,.05)),1,7,.7),[(.3,'#4a4a52'),(.7,'#7b7470')]));bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=20,size=1,location=(0,420,-2));mo=bpy.context.object;mo.scale=(1000,120,1);mo.data.materials.append(hl.m)
for v in mo.data.vertices:X=v.co.x*1000;v.co.z=max(0,(noise.fractal(Vector((X*.006,v.co.y,2.2)),1,2,5)*.5+.62)*34*max(0,1-abs(v.co.y)*1.7))
# ── low sun over the water, from the left ──
P=SRC[SRC.index("wo=bpy.data.worlds.new('w')"):];P=P.replace("math.radians(36),math.radians(214)","math.radians(12),math.radians(228)").replace("math.radians(-36)","math.radians(-47)").replace("l.energy=4.3;l.angle=.009;l.color=(1,.90,.76)","l.energy=3.6;l.angle=.02;l.color=(1,.70,.45)")
P=P.replace("lin('#9ec6f0')","lin('#ffc48a')").replace("lin('#1c46b4')","lin('#2c4f96')").replace("q=e.new(.22);q.color=lin('#4f8de4')","q=e.new(.24);q.color=lin('#8aa6d0');q=e.new(.09);q.color=lin('#f3b79a')").replace("bg.inputs[1].default_value=.105","bg.inputs[1].default_value=.12")
P=P.replace("ca.angle=math.radians(66);co.location=(-1.6,-12.6,1.62);tg=Vector((.9,0,2.80))","ca.angle=math.radians(63);co.location=(3.4,-14.6,1.70);tg=Vector((-.1,0,3.05));ca.clip_end=3000").replace("S.view_settings.exposure=1.30","S.view_settings.exposure=1.28")
exec(P)
