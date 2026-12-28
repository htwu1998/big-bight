import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dive_parts.py')).read());new()
import random;random.seed(5)
# a small old fishing boat, 13 meters, nose to -z, keel at y 0. Half the planks aft are gone and you see her ribs
LZ=[-6.6,-6.1,-5.2,-4.0,-2.6,-1.2,.4,2.0,3.4,4.6,5.6,6.2]
def beam(z):
    t=(z+6.6)/12.8;return 2.05*min(1,(t/.42))**.62*(1-.22*max(0,(t-.6)/.4)**2)+.03
def sheer(z):
    t=(z+6.6)/12.8;return 2.1+1.0*(1-t)**2.4+.15*t*t
def sect(z,n=9):
    b,h=beam(z),sheer(z);t=(z+6.6)/12.8;v=max(0,1-t/.35);P=[]
    for i in range(n):
        u=i/(n-1);x=b*(math.sin(u*math.pi/2)**(.62+.9*v))*(1 if u<1 else 1);y=h*(u**(1.35-.3*v))+.25*max(0,v-.55)*(1-u)*2
        P.append((x,y,z-(.55*u if z<-6.3 else 0)))
    return P
import numpy as np
def at(z,u):
    S=sect(z,33);i=u*32;a=int(min(31,i));f=i-a;return tuple(S[a][k]*(1-f)+S[a+1][k]*f for k in range(3))
# planks: strips along the hull, each some lengths; aft many are gone
N=11;segs=[-6.6+12.8*i/16 for i in range(17)]
for s in(-1,1):
    for k in range(N):
        for a,b in zip(segs,segs[1:]):
            t=(a+6.6)/12.8;miss=(t>.46 and k>2 and random.random()<(.62 if s>0 else .35)) or (t>.12 and random.random()<.05)
            if miss:continue
            u0,u1=k/N+.004,(k+1)/N-.006;R=[]
            for z in [a+.01,(a+b)/2,b-.01]:
                p,q=at(z,u0),at(z,u1);R.append([(s*p[0],p[1],p[2]),(s*q[0],q[1],q[2]),(s*(q[0]-.07),q[1]-.01,q[2]),(s*(max(0,p[0]-.07)),p[1]+.05,p[2])])
            loft('wreck_wood',R,ang=30)
# ribs, keel, stringers
for i in range(19):
    z=-5.7+i*.65
    for s in(-1,1):
        P=[(s*max(.03,p[0]-.13),p[1]+.05*(1-u),p[2]) for u,p in [(u,at(z,u)) for u in [0,.12,.25,.4,.55,.7,.85,1]]]
        if i>12 and random.random()<.3:P=P[:random.randint(4,7)]
        tube('wreck_wood',P,.055,6)
tube('wreck_wood',[(0,.02,-5.9),(0,-.04,-4),(0,-.05,0),(0,-.05,6.0)],.11,8);tube('wreck_wood',[(0,.0,-5.9),(0,.9,-6.5),(0,2.0,-6.95),(0,3.25,-7.25)],[.10,.10,.10,.08],8)
for s in(-1,1):tube('wreck_wood',[(s*beam(z),sheer(z)+.03,z-(.55 if z<-6.3 else 0)) for z in LZ],.075,8)
# transom and deck beams, half the deck
loft('wreck_wood',[[(-p[0],p[1],6.2) for p in sect(6.2)][::-1]+[(p[0],p[1],6.2) for p in sect(6.2)],[(-p[0],p[1],6.28) for p in sect(6.2)][::-1]+[(p[0],p[1],6.28) for p in sect(6.2)]],ang=30)
for i in range(16):
    z=-5.2+i*.72;b=beam(z)-.1;y=sheer(z)-.32
    if i in(9,12):continue
    tube('wreck_wood',[(-b,y,z),(0,y+.07,z),(b,y,z)],.06,6)
for k in range(14):
    x=-1.75+k*.27
    for a,b in [(-5.0,-2.2),(-2.18,.6),(.62,3.0),(3.02,5.9)]:
        if a>.5 and random.random()<.55 or random.random()<.12:continue
        za=[z for z in np.linspace(a,b,5) if beam(z)-.12>abs(x)+.1]
        if len(za)<2:continue
        loft('wreck_wood',[[(x-.125,sheer(z)-.25,z),(x+.125,sheer(z)-.25,z),(x+.125,sheer(z)-.21,z),(x-.125,sheer(z)-.21,z)] for z in za],ang=20)
# the wheelhouse forward of the middle, steel, with its windows gone
y0=1.95
def wall(x0,z0,x1,z1,h=2.05,win=()):
    """a wall with window holes, built from the strips around them. win: [(from,to)] in shares of its length"""
    d=((x1-x0),(z1-z0));L=math.hypot(*d);nx,nz=d[1]/L*.03,-d[0]/L*.03
    def slab(a,b,ya,yb):
        p=[(x0+d[0]*a,z0+d[1]*a),(x0+d[0]*b,z0+d[1]*b)]
        loft('wreck_rust',[[(p[0][0]-nx,y,p[0][1]-nz),(p[1][0]-nx,y,p[1][1]-nz),(p[1][0]+nx,y,p[1][1]+nz),(p[0][0]+nx,y,p[0][1]+nz)] for y in (y0+ya,y0+yb)],ang=20)
    e=0
    for a,b in win:
        slab(e,a,0,h);slab(a,b,0,h*.48);slab(a,b,h*.86,h);e=b
    slab(e,1,0,h)
wall(-1.1,-2.9,1.1,-2.9,win=[(.08,.32),(.38,.62),(.68,.92)]);wall(1.1,-2.9,1.1,-.7,win=[(.12,.42),(.56,.86)]);wall(-1.1,-2.9,-1.1,-.7,win=[(.12,.42),(.56,.86)]);
loft('wreck_rust',[[(-1.1,y0,-.7),(-.35,y0,-.7),(-.35,y0,-.64),(-1.1,y0,-.64)],[(-1.1,y0+2.05,-.7),(-.35,y0+2.05,-.7),(-.35,y0+2.05,-.64),(-1.1,y0+2.05,-.64)]],ang=20);loft('wreck_rust',[[(.4,y0,-.7),(1.1,y0,-.7),(1.1,y0,-.64),(.4,y0,-.64)],[(.4,y0+2.05,-.7),(1.1,y0+2.05,-.7),(1.1,y0+2.05,-.64),(.4,y0+2.05,-.64)]],ang=20)
box('wreck_rust',2.6,.08,2.7,0,y0+2.08,-1.85,.03);lathe('wreck_rust',[(.0,0),(.22,0),(.22,1.15),(.17,1.18),(.17,.9)],(.55,y0+2.1,-1.0),axis='y',n=14)
lathe('wreck_dark',[(.24,-.02),(.27,-.02),(.27,.02),(.24,.02),(.24,-.02)],(0,y0+1.0,-2.35),axis='z',n=20)
for k in range(6):
    a=k*math.tau/6;tube('wreck_dark',[(0,y0+1.0,-2.35),(math.cos(a)*.33,y0+1.0+math.sin(a)*.33,-2.35)],.014,5)
# mast broken off and lying over the side, boom, winch, net drum, rails, propeller
tube('wreck_wood',[(0,1.7,.2),(0,3.6,.25)],[.10,.085],9);tube('wreck_wood',[(.15,3.2,.4),(1.9,2.55,2.4),(4.3,.35,5.0)],[.085,.075,.05],9);tube('wreck_dark',bend((.1,3.5,.25),(1.0,1.4,1.7),(2.9,1.65,3.45),12),.014,5);tube('wreck_dark',bend((0,3.55,.25),(-1.7,2.0,2.2),(-1.9,1.9,3.9),12),.012,5)
lathe('wreck_rust',[(0,-.85),(.52,-.85),(.52,-.80),(.16,-.78),(.16,.78),(.52,.80),(.52,.85),(0,.85)],(0,2.35,3.9),axis='x',n=22)
for s in(-1,1):box('wreck_rust',.07,.75,.5,s*.95,2.1,3.9,.02)
box('wreck_rust',.7,.45,.45,-.2,2.1,1.2,.06);lathe('wreck_rust',[(0,-.5),(.17,-.5),(.17,-.42),(.10,-.40),(.10,.40),(.17,.42),(.17,.5),(0,.5)],(-.2,2.45,1.2),axis='x',n=16)
for s in(-1,1):
    for i in range(7):
        z=-5.6+i*.75
        if (i==4 and s>0):continue
        tube('wreck_rust',[(s*(beam(z)-.05),sheer(z),z),(s*(beam(z)-.05),sheer(z)+.62,z)],.018,6)
    tube('wreck_rust',[(s*(beam(z)-.05),sheer(z)+.62,z) for z in np.linspace(-5.6,-1.1 if s<0 else -2.9,10)],.02,6)
for k in range(3):
    a=k*math.tau/3+.4;c,sn=math.cos(a),math.sin(a);loft('wreck_dark',[[(c*r-sn*w,.35+sn*r+c*w,6.55+w*.5),(c*r+sn*w,.35+sn*r-c*w,6.55-w*.5),(c*r+sn*w,.35+sn*r-c*w,6.58-w*.5),(c*r-sn*w,.35+sn*r+c*w,6.58+w*.5)] for r,w in [(.05,.05),(.2,.12),(.36,.12),(.46,.04)]],ang=40)
lathe('wreck_dark',[(0,-.4),(.07,-.4),(.09,0),(.03,.12),(0,.13)],(0,.35,6.55),axis='z',n=12);loft('wreck_rust',[[(-.03,-.02,6.8),(.03,-.02,6.8),(.03,-.02,7.35),(-.03,-.02,7.35)],[(-.03,1.35,6.75),(.03,1.35,6.75),(.03,1.35,7.1),(-.03,1.35,7.1)]],ang=20)
finish('wreck',4000,1024)
