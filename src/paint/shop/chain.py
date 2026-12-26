# The big store off the freeway: a log hall with a stone entry, a green roof and mountains behind it. Own design, own name
#   python chain.py en|zh out.png width samples
SRC=open('/root/bl/front.py').read();exec(SRC.split('# ── the wall ──')[0])
L=LANG;GL=m_glass();TR=m_flat('trimg','#2c4a3a',.5,.3);DK=m_flat('dark','#14120f',.8)
def m_log(ax,base='#b08a5c',dark='#5b4128',pale='#d6b487'):
    k=NT('log'+ax,.55,.35);sc={'x':(1.1,16,16),'z':(16,16,1.1),'d':(5,16,5)}[ax];g=k.noise(k.coord(sc),1.0,7,.7,.5);b=k.ramp(k.attr(),[(0,'#8f6b43'),(.5,base),(1,'#c7a474')]);b=k.mix(.6,b,k.ramp(g,[(.28,dark),(.5,base),(.74,pale)]),'OVERLAY');kn=k.noise(k.coord({'x':(2.2,7,7),'z':(7,7,2.2),'d':(5,7,5)}[ax]),1,2,.4,1.4);k.col(k.mix(k.ramp(kn,[(.64,0),(.72,.8)]),b,'#3d2412'));k.bump(g,.35,.02);return k.m
def m_stone():
    k=NT('stone',.88,.25);v=k.coord();b=k.ramp(k.attr(),[(0,'#4e4a45'),(.25,'#77706a'),(.5,'#97897a'),(.72,'#ab9b86'),(.88,'#6c7176'),(1,'#8c7560')]);k.col(k.mix(.5,b,k.ramp(k.noise(v,7,8,.72),[(.3,'#3f3a35'),(.7,'#cfc5b6')]),'OVERLAY'));k.bump(k.noise(v,9,6,.7),.5,.03);return k.m
LX,LZ,LD,ST=m_log('x'),m_log('z'),m_log('d','#96704a'),m_stone()
class Logs:
    def __init__(s,n,m,seg=18):s.n,s.m,s.k=n,m,seg;s.v=[];s.f=[];s.r=[]
    def log(s,p,q,r,r2=None):
        p,q=Vector(p),Vector(q);d=(q-p).normalized();a=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((0,1,0))).normalized();b=a.cross(d);i=len(s.v);rn=R.random();r2=r2 or r;n=s.k
        for c,w in((p,r),(q,r2)):
            for g in range(n):h=6.2832*g/n;s.v.append(tuple(c+(a*math.cos(h)+b*math.sin(h))*w))
        for g in range(n):s.f.append((i+g,i+(g+1)%n,i+n+(g+1)%n,i+n+g));s.r.append(rn)
        s.f.append(tuple(i+g for g in range(n))[::-1]);s.f.append(tuple(i+n+g for g in range(n)));s.r+=[rn*.6,rn*.6]
    def done(s):
        me=bpy.data.meshes.new(s.n);me.from_pydata(s.v,[],s.f);a=me.attributes.new('rnd','FLOAT','FACE');a.data.foreach_set('value',s.r);me.materials.append(s.m);sm=[len(p.vertices)==4 for p in me.polygons];me.polygons.foreach_set('use_smooth',sm);me.update();o=bpy.data.objects.new(s.n,me);C.objects.link(o);return o
def stones(B,x0,x1,z0,z1,y,dep=.16):
    # one course after another, no two stones alike
    z=z0
    while z<z1:
        h=min(R.uniform(.20,.40),z1-z);x=x0-R.uniform(0,.2)
        while x<x1:
            w=R.uniform(.28,.75);l,r=max(x,x0),min(x+w,x1)
            if r-l>.06:B.box(((l+r)/2,y-R.uniform(0,.05),z+h/2),(r-l-.03,dep,h-.03),Matrix.Rotation(R.uniform(-.03,.03),3,'Y'),None,R.uniform(.92,1))
            x+=w
        z+=h
sb=Boxes('stones',ST,.035);mort=Boxes('mortar',m_flat('mortar','#58534c',.95));hx=Logs('hlogs',LX);vz=Logs('vlogs',LZ);dg=Logs('dlogs',LD);tr=Boxes('trims',TR,.01);gl=Boxes('panes',GL);dk=Boxes('darks',DK)
# ── long walls: stone below, logs above ──
XW=27;WH=6.6
for s in(-1,1):
    a,b=(s*9.0,s*XW) if s>0 else(-XW,-9.0);WINS=[(12.2,15.6),(17.6,21.0),(23.0,26.4)];ws=sorted([(s*p,s*q) if s>0 else(-q,-p) for p,q in WINS])
    mort.box(((a+b)/2,.06,.6),(b-a,.1,1.2));stones(sb,a,b,0,1.15,-.02);tr.box(((a+b)/2,-.12,1.2),(b-a,.30,.10))
    z=1.42
    while z<WH:
        xs=a
        for p,q in ws+[(b,b)]:
            e=p if 1.7<z<4.6 and p<b else None
            if e is None:continue
            hx.log((xs,0,z),(e,0,z),.185);xs=q
        hx.log((xs,0,z),(b,0,z),.185) if 1.7<z<4.6 else hx.log((a,0,z),(b,0,z),.185);z+=.345
    dk.box(((a+b)/2,.22,3.4),(b-a,.05,6.6)) if 0 else None
    for p,q in ws:
        for x in(p,q):vz.log((x,-.05,1.35),(x,-.05,4.85),.16)
        hx.log((p-.25,-.06,4.85),(q+.25,-.06,4.85),.17);gl.quad([(p,.05,1.4),(q,.05,1.4),(q,.05,4.75),(p,.05,4.75)])
        for t in(1/3,2/3):tr.box((p+(q-p)*t,.03,3.05),(.07,.08,3.4))
        tr.box(((p+q)/2,.03,3.75),(q-p,.08,.07))
# ── the roof: green standing seam ──
gm=NT('green',.42,.45);u=gm.coord((1,1,1),'UV');gm.col(gm.mix(gm.ramp(gm.noise(u,.7,5),[(.3,0),(.75,.6)]),gm.ramp(gm.attr(),[(0,'#1f4a34'),(1,'#2f6547')]),'#4b7d5f'))
def seamed(name,p00,p10,p11,p01,n):
    # a sloping sheet from the eave p00-p10 up to p01-p11, with ribs
    p00,p10,p11,p01=[Vector(p) for p in(p00,p10,p11,p01)];nr=(p10-p00).cross(p01-p00).normalized();V=[];F=[];UV=[];rn=[]
    def q(ps,uv,r):i=len(V);V.extend(tuple(p) for p in ps);F.append(tuple(range(i,i+4)));UV.extend(uv);rn.append(r)
    for i in range(n):
        a,b=i/n,(i+1)/n;A,B_,C_,D=p00.lerp(p10,a),p00.lerp(p10,b),p01.lerp(p11,b),p01.lerp(p11,a);r=R.random();q((A,B_,C_,D),((a*30,0),(b*30,0),(b*30,6),(a*30,6)),r);w=(p10-p00).normalized()*.022;h=nr*.06
        for x in((A-w,A-w+h,D-w+h,D-w),(A+w,D+w,D+w+h,A+w+h),(A-w+h,A+w+h,D+w+h,D-w+h)):q(x,((0,0),(0,1),(1,1),(1,0)),r)
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);ul=me.uv_layers.new()
    for i,k in enumerate(UV):ul.data[i].uv=k
    at=me.attributes.new('rnd','FLOAT','FACE');at.data.foreach_set('value',rn);me.materials.append(gm.m);me.update();o=bpy.data.objects.new(name,me);C.objects.link(o)
seamed('main',(-XW-1,-1.3,WH-.1),(XW+1,-1.3,WH-.1),(XW+1,11,WH+4.6),(-XW-1,11,WH+4.6),100);tr.box((0,-1.33,WH-.22),(2*XW+2,.09,.34));tr.box((0,-.65,WH-.30),(2*XW+2,1.35,.05))
for x in range(-XW,XW+1,3):
    if abs(x)>9:dg.log((x,-1.25,WH-.42),(x,.1,WH-.42),.10)
# ── the entry hall: a great gable on stone piers ──
GY=-6.2;HW=8.6;EV=6.9;TOP=12.9;OH=1.35
def rf(s,t,y):return Vector((s*(HW+OH)*(1-t),y,EV-.72+(TOP+.55-EV+.72)*t))
for s in(-1,1):
    if s>0:seamed('g+',rf(1,0,8),rf(1,0,GY-1.5),rf(1,1,GY-1.5),rf(1,1,8),30)
    else:seamed('g-',rf(-1,0,GY-1.5),rf(-1,0,8),rf(-1,1,8),rf(-1,1,GY-1.5),30)
    for y,r in((GY-1.25,.30),(GY,.26)):a,b=rf(s,-.015,y),rf(s,1,y);dg.log(a-Vector((0,0,.42)),b-Vector((0,0,.42)),r)
# trusses in front
for y in(GY-1.25,):
    hx.log((-HW+.3,y,EV+.15),(HW-.3,y,EV+.15),.30);vz.log((0,y,EV+.2),(0,y,TOP-.2),.26)
    for s in(-1,1):dg.log((s*.15,y,EV+.35),(s*4.35,y,EV+3.2),.20);vz.log((s*4.4,y,EV+.2),(s*4.4,y,EV+3.0),.20);dg.log((s*4.5,y,EV+.3),(s*6.5,y,EV+1.55),.15)
    for x in(-7.6,-3.3,3.3,7.6):vz.log((x,y,2.75),(x,y,EV+.1),.34,.31)
for x in(-7.6,-3.3,3.3,7.6):
    y=GY-1.25;mort.box((x,y,1.3),(1.18,1.18,2.6))
    stones(sb,x-.66,x+.66,0,2.62,y-.62,.14)
    for s in(-1,1):
        z=0
        while z<2.6:h=min(R.uniform(.22,.4),2.62-z);sb.box((x+s*.64,y,z+h/2),(.14,1.2,h-.03));z+=h
    sb.box((x,y,2.70),(1.55,1.55,.16),None,.45)
# the wall behind the piers: logs in the gable, glass at the doors
z=EV-.2
while z<TOP-.4:
    w=(HW+.2)*(1-max(0,z-EV)/(TOP-EV))
    if w>.3:hx.log((-w,GY,z),(w,GY,z),.185)
    z+=.345
for s in(-1,1):
    mort.box((s*7.6,GY+.06,3.3),(2.4,.1,6.6));stones(sb,s*7.6-1.2,s*7.6+1.2,0,6.6,GY-.02,.16)
    dk.box((s*HW,(GY+0)/2,3.4),(.1,-GY,6.8))
gl.quad([(-6.4,GY+.02,.05),(6.4,GY+.02,.05),(6.4,GY+.02,6.6),(-6.4,GY+.02,6.6)])
for x in(-6.35,-4.2,-2.1,0,2.1,4.2,6.35):vz.log((x,GY,.0),(x,GY,6.7),.12 if x else .10)
for z in(2.95,4.9):hx.log((-6.4,GY,z),(6.4,GY,z),.11)
st=m_flat('br','#c79a4a',.3,.6,1);hd=Logs('handles',st,10)
for x in(-.32,.32,-1.9,1.9):hd.log((x,GY-.16,.95),(x,GY-.16,1.65),.028)
hd.done()
# the sign on the gable
card('sign',0,GY-1.72,EV+1.62,8.6,2.97,image(f'lodge_{L}',.10,0,.45));bk=Boxes('signb',m_flat('sbk','#1a3527',.5),.02);bk.box((0,GY-1.62,EV+1.62),(8.75,.16,3.12));bk.done()
# banners on the long walls
for x,n in((-10.6,'a'),(-16.6,'b'),(10.6,'c'),(-22.0,'c'),(16.6,'a')):
    card('ban'+n+str(x),x,-.34,3.95,1.42,2.60,image(f'ban_{n}_{L}',.06,0,.75));hx.log((x-.85,-.36,5.3),(x+.85,-.36,5.3),.05)
for q in(sb,mort,hx,vz,dg,tr,gl,dk):q.done()
# ── inside, seen through the glass ──
fl=Boxes('floor',m_flat('fl','#8a7a64',.35));fl.box((0,8,.02),(2*XW,28,.04));fl.box((0,20,3.5),(2*XW,.1,7));fl.done()
wd=Boxes('racks',m_flat('rack','#7d5a3a',.7));cols=['#c23b2a','#e2a62e','#2d6fa3','#e8e2d0','#3f8a54','#d9702c','#7b3f86','#222a30','#8fb7c8','#caa066'];cb=[Boxes('g%d'%i,m_flat('g%d'%i,c,.5)) for i,c in enumerate(cols)]
for y0 in(5.5,9.5,14):
    for x in[-26+3.0*i for i in range(18)]:
        for z in(.35,.85,1.35,1.85):
            wd.box((x+1.25,y0,z),(2.5,.5,.04));q=x+.1
            while q<x+2.4:
                if R.random()<.22:q+=R.uniform(.1,.4);continue
                w=R.uniform(.12,.34);h=R.uniform(.16,.40);R.choice(cb).box((q+w/2,y0-R.uniform(.05,.18),z+h/2+.02),(w*.9,.2,h));q+=w
for q in cb+[wd]:q.done()
def area(x,y,z,sx,sy,e,c,rot=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=rot;C.objects.link(o)
for x in range(-24,25,6):
    for y in(4,10):area(x,y,6.2,3.5,.5,150,(1,.82,.58))
for x in(-3,3):area(x,GY+3,6.0,2.5,2.5,260,(1,.82,.56))
# the live fish tank, straight behind the doors
card('tank',0,3.6,2.25,8.2,2.87,image('tank',2.1,0,.2));tb=Boxes('tankb',ST,.03);tb.box((0,3.8,.42),(8.8,.8,.84));tb.box((0,3.8,3.82),(8.8,.8,.30));[tb.box((x,3.8,2.2),(.4,.8,3.3)) for x in(-4.3,4.3)];tb.done()
# a cedar chandelier of lanterns in the porch
em=NT('lamp');em.b.inputs['Emission Color'].default_value=lin('#ffcf87');em.b.inputs['Emission Strength'].default_value=9
for x in(-5.45,0,5.45):
    for dz in(0,):bb=Boxes('lan',em.m);bb.box((x,GY-1.0,4.9),(.30,.30,.46));bb.done();cg=Boxes('cage',DK);[cg.box((x+a*.17,GY-1.0+b*.17,4.9),(.03,.03,.54)) for a in(-1,1) for b in(-1,1)];cg.box((x,GY-1.0,5.2),(.42,.42,.07));cg.box((x,GY-1.0,4.62),(.40,.40,.05));cg.box((x,GY-1.0,5.9),(.025,.025,1.3));cg.done()
# ── a bass boat on its trailer by the door ──
def loft(name,secs,m,smooth=True):
    V=[tuple(p) for s in secs for p in s];n=len(secs[0]);F=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(len(secs)-1) for j in range(n-1)];me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.materials.append(m)
    for p in me.polygons:p.use_smooth=smooth
    o=bpy.data.objects.new(name,me);C.objects.link(o);return o
def boat(ox,oy,oz,yaw,c1,c2):
    pr=NT('paint'+c1,.18,.6);pr.b.inputs['Metallic'].default_value=.55;pr.b.inputs['Base Color'].default_value=lin(c1);pr.b.inputs['Coat Weight'].default_value=1;w=m_flat('gel'+c1,c2,.2,.5);M=Matrix.Translation((ox,oy,oz))@Matrix.Rotation(yaw,4,'Z');obs=[]
    def sec(u,k):   # u 0 stern .. 1 bow
        b=1.12*(1-max(0,(u-.45)/.55)**2.3);h=.62+.16*u**2;kz=.0+.42*max(0,(u-.62)/.38)**1.8;x=-2.9+5.9*u;P=[]
        for s in(-1,1):pass
        prof=[(0,kz),(.55*b,kz+.10),(.80*b,kz+.17),(.98*b,h*.62+kz*.35),(1.02*b,h)];L=[(-a,z) for a,z in prof[::-1]]+prof[1:];return[M@Vector((x,a,z)) for a,z in L]
    N=26;S0=[sec(i/N,0) for i in range(N+1)];o=loft('hull',S0,pr.m);
    top=[[p[0],p[0].lerp(p[-1],.5)+Vector((0,0,.03)),p[-1]] for p in S0];loft('deck',top,w);loft('stern',[S0[0],[S0[0][4]+Vector((0,0,.55)) for _ in S0[0]]],pr.m)
    ex=Boxes('parts',DK,.02);rot=Matrix.Rotation(yaw,3,'Z')
    def B(x,y,z,d,g=ex,r=None):g.box(M@Vector((x,y,z)),d,rot@r if r else rot)
    wh=Boxes('white',w,.03);B(-3.25,0,.95,(.42,.40,.62));B(-3.22,0,.50,(.22,.20,.7));B(-.35,-.42,.98,(.55,.5,.42),wh);B(-.35,.42,.98,(.55,.5,.42),wh);B(-.05,-.42,1.28,(.03,.5,.26),None or ex,Matrix.Rotation(-.5,3,'Y'));B(-1.1,0,.92,(.5,1.4,.42),wh);B(2.5,.2,1.0,(.7,.10,.10));wh.done();ex.done()
    t=Boxes('trailer',m_flat('tr','#23282b',.35,.5,.8));
    for s in(-1,1):B(-.2,s*.72,-.12,(5.6,.10,.12),t)
    B(3.7,0,-.12,(2.6,.10,.12),t);t.done()
    for s in(-1,1):
        for x in(-1.3,-.35):
            bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.34,depth=.24,location=M@Vector((x,s*1.02,-.18)),rotation=(math.pi/2,0,yaw));q=bpy.context.object;q.data.materials.append(m_flat('tire','#131313',.8));bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.20,depth=.26,location=M@Vector((x,s*1.02,-.18)),rotation=(math.pi/2,0,yaw));bpy.context.object.data.materials.append(m_flat('rim','#c9cdd0',.25,.6,1))
boat(-13.2,-9.4,.54,math.radians(-14),'#a3150f','#ece9df');boat(13.6,-9.0,.54,math.radians(192),'#0f4a86','#ece9df')
# ── trees and mountains ──
i=SRC.index("AS=bpy.data.collections.new('parts')");j=SRC.index("for i,(x,y,h,w) in enumerate");exec(SRC[i:j])
for i,(x,y,h,w) in enumerate([(-31,6,15,1.2),(-28.5,-4,9.5,1.1),(-36,10,18,1.2),(30,5,14,1.2),(33.5,-1,17,1.25),(28.6,-6,7.6,1.0),(-20,26,20,1.1),(-13,28,22,1.1),(17,27,21,1.1),(24,25,18,1.1),(37,16,19,1.2)]):pine(x,y,h,w,.08,i+3)
for i,x in enumerate(range(-60,62,8)):pine(x+R.uniform(-2,2),-64-R.uniform(0,8),R.uniform(10,16),1.3,.08,70+i)
mk=NT('mount',.95,.1);mv=mk.coord((1,1,1));zz=mk.n('SeparateXYZ');mk.l(mv,zz.inputs[0]);nn=mk.noise(mk.coord((.02,.02,.02)),1,8,.65);sn=mk.ramp(mk.math('ADD',mk.math('MULTIPLY',zz.outputs[2],.0078),mk.math('MULTIPLY',mk.math('SUBTRACT',nn,.5),.9)),[(.56,0),(.66,1)]);mk.col(mk.mix(sn,mk.ramp(nn,[(.3,'#5b6148'),(.5,'#857a5c'),(.7,'#a49577')]),'#eef2f6'))
bpy.ops.mesh.primitive_grid_add(x_subdivisions=260,y_subdivisions=70,size=1,location=(0,330,0));mo=bpy.context.object;mo.scale=(900,260,1);mo.data.materials.append(mk.m)
for v in mo.data.vertices:
    X,Y=v.co.x*900,v.co.y*260;r=(noise.fractal(Vector((X*.0085,Y*.0085,3.1)),1.0,2.1,7)*.5+.5);rd=1-abs(noise.noise(Vector((X*.006+4,Y*.006,1.2))));v.co.z=max(0,(rd**2.2*74+r*30-26)*smooth(1) if 0 else (rd**2.0*88+r*46-30))*max(0,min(1,(v.co.y+.5)*3))
for p in mo.data.polygons:p.use_smooth=False
# ── the lot ──
def plane(n,x0,x1,y0,y1,z,m):b=Boxes(n,m);b.quad([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]);b.done()
plane('road',-140,140,-140,60,0,m_road());gk=NT('dirt',.95,.1);gk.col(gk.ramp(gk.noise(gk.coord((.2,.2,.2)),1.4,8,.7),[(.3,'#5a5a3c'),(.6,'#86855a'),(.8,'#a29a6d')]));plane('dirt',-500,500,24,700,.01,gk.m)
wk=NT('walk',.85,.2);wk.col(wk.ramp(wk.noise(wk.coord(),3,8,.7),[(.3,'#9a948a'),(.7,'#c2bcb0')]));kb=Boxes('kerb',wk.m,.02);kb.box((0,GY-2.6,.07),(24,5.6,.14));kb.box((0,-1.6,.07),(2*XW,3.2,.14));kb.done()
ln=m_flat('line','#d9d5c6',.8)
lb=Boxes('lines',ln)
for x in range(-36,37,3):
    if abs(x)>7:lb.quad([(x-.06,-24,.006),(x+.06,-24,.006),(x+.06,-18.4,.006),(x-.06,-18.4,.006)])
lb.done()
# ── light and camera ──
P=SRC[SRC.index("wo=bpy.data.worlds.new('w')"):];P=P.replace("math.radians(36),math.radians(214)","math.radians(30),math.radians(222)").replace("math.radians(-36)","math.radians(-44)")
P=P.replace("ca.angle=math.radians(66);co.location=(-1.6,-12.6,1.62);tg=Vector((.9,0,2.80))","ca.angle=math.radians(58);co.location=(-9.5,-41,2.1);tg=Vector((-.6,-3,5.55));ca.clip_end=3000").replace("S.view_settings.exposure=1.30","S.view_settings.exposure=1.42")
exec(P)
