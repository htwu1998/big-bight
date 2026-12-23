// ───────── The moment you land one ───────── the camera steps back and there you are, holding it, while the card tells you what it is
const HERO={on:0};
function heroOn(c){if(HERO.on||!R3||!G.W)return;const small=!calmUI.matches;hush();HERO.s=stage(c,0,G.W,G.H);HERO.on=1;HERO.t=0;HERO.c=c;if(small){const f=$('flash');f.className='';void f.offsetWidth;f.className='go1'}heroFit()}
// keep the angler and the fish clear of the card, whatever the screen
function heroFit(){const s=HERO.s,W=G.W,H=G.H,card=$('catch').firstElementChild,wide=W>H,cr=card?.getBoundingClientRect(),x1=wide&&cr?.width?cr.left-8:W,y0=wide?14:62,y1=wide?H-14:cr?.height?Math.max(y0+150,Math.min(H,cr.top+(H-cr.bottom<40?0:0))-10):H*.45,rw=x1-12,rh=y1-y0,tall=s.water?1.9+s.len*.35:1.18,broad=s.water?s.span*1.08:Math.max(.98,s.span*1.06),t=(photoCam.fov=s.water?46:wide?44:60,Math.tan(photoCam.fov*Math.PI/360)),ppm=Math.min(rh/tall,rw/broad),d=H/(2*t*ppm);Object.assign(HERO,{d,ox:W/2-(6+rw/2),oy:H/2-(y0+rh/2)});photoCam.aspect=W/H;photoCam.setViewOffset(W,H,HERO.ox,HERO.oy,W,H);photoCam.updateProjectionMatrix()}
function heroDraw(dt){const s=HERO.s,t=G.t,q=HERO.t+=dt;if(HERO.w!==G.W||HERO.h!==G.H||q<.7){HERO.w=G.W;HERO.h=G.H;heroFit()}
 // a slow drift around you, starting a touch close and easing out
 const e=1-Math.exp(-q*2.6),d=HERO.d*lerp(.86,1,e),a=s.ca+(calmUI.matches?0:Math.sin(q*.33)*.16),ty=s.water?s.ty+.12:s.yb+1.30,cy=ty+(s.water?.5+d*.10:.12);photoCam.position.set(s.tx+Math.sin(a)*d,cy,s.tz+Math.cos(a)*d);photoCam.lookAt(s.tx,ty,s.tz);
 fishU.uPh.value=t*(s.water?4:2.2);fishU.uAm.value=(s.water?.05:.012)+.05*Math.exp(-q*1.4);if(s.fy0===undefined){s.fy0=s.fm.position.y;s.my0=s.me.position.y}const kick=Math.exp(-q*2)*Math.sin(q*19)*.012;s.fm.position.y=s.fy0+(s.water?.05*Math.sin(t*1.3):kick);paint(photoCam)}
function heroOff(){if(!HERO.on)return;HERO.on=0;HERO.s.back();HERO.s=null;photoCam.clearViewOffset();G.fm=null}
