// ───────── How the fight feels ───────── Haotian, Jan 1 2027, from the game-feel cards he sent (Artun's twelve "juice" tricks, with Leo Lee's sound and button cards): a big fish should feel big
// Nothing here changes the rules of the fight. The same fish is hooked, lost or landed as before; what changes is what you see, hear and feel at the four moments that matter: the hookset, a big fish at the surface, the gaff or net, the fish on the deck
// FJ: hf pictures of standing still left, ht the latest moment they may last to, pt when the big button was last pressed while a fish was tapping, rn when the drag last started to sing
const FJ={hf:0,ht:0,pt:-9,rn:-9},FJB=.12;
// 0 for a fish of a pound, 1 for one of three hundred
const fjSize=w=>clamp(Math.log(1+(w||0))/Math.log(301),0,1);
// ── hit stop ── the picture holds for three to six pictures when the hook goes home or the gaff or net takes the fish. Your finger is still read while it holds (press and release are not part of the loop), so nothing is lost.
// Not on a shared boat: everybody's clock has to run on together, the same reason the slow motion of a jump is off there (78-play, loop)
function fjStop(w){if(M.bt)return;FJ.hf=Math.max(FJ.hf,Math.round(3+3*fjSize(w)));FJ.ht=performance.now()+FJ.hf*17+40}
// asked once by each picture of the loop: 0 while the time stands still. A slow phone never holds longer than six fast pictures would
function fjK(){if(FJ.hf<=0)return 1;if(M.bt||performance.now()>FJ.ht){FJ.hf=0;return 1}FJ.hf--;return 0}
// ── shaking the camera ── one switch for all of it (Settings, In a fight). jolt() in 79d-coach shakes the picture while you fish, LAN.shk the picture of a landing. Reduced motion turns both off already
SHWK.sjk=1;const fjShake=()=>shw('sjk');
{const j0=jolt;jolt=n=>{if(fjShake())j0(n)}}
{let v=0;Object.defineProperty(LAN,'shk',{configurable:true,enumerable:true,get:()=>v,set:x=>{v=fjShake()?x:0}})}
// ── sound in layers ── a short bright edge, the body, and a low thump under the big ones, each a little higher or lower every time (±5%) so that no two are the same
const fjV=()=>1+(Math.random()-.5)*.1;
// every splash in the game: the edge is new, the body is the old splash, the low part was there for big splashes already
snd.splash=function(b=1){const v=fjV;this.hiss(.045,5400*v(),.45*Math.min(1.3,b),1.3,2700*v());this.hiss(.35*b+.12,1300*v(),.95*b,.6,380*v());this.hiss(.7*b+.1,3400*v(),.22*b,.5,1500*v());if(b>.8)this.tone(88*v(),.3,'sine',.22*Math.min(1.4,b),40*v())};
// the hook goes home: a tick through the rod and, on a heavy fish, a dull thump in the butt
function fjHookSnd(w){const k=fjSize(w),v=fjV;snd.hiss(.025,4200*v(),.3,1.5,2600*v());snd.tone(74*v(),.16+.14*k,'sine',.1+.24*k,42*v())}
// the fish comes down on the deck: a knock on the planks, the old thud plays the body (79k-land), and under a big fish a low thump you feel more than hear
function fjDeckSnd(w){const k=fjSize(w),v=fjV;snd.hiss(.03,2300*v(),.45+.3*k,1.5,1100*v());if(w>=8)snd.tone(50*v(),.35+.35*k,'sine',.16+.34*k,30*v())}
// a run starts: the drag zings, its clicker hurries up, and the rod loads with a low thump. The running clicks after it are the reel's own (51d-reel)
function fjRunSnd(w){const k=fjSize(w),v=fjV,f=2500*v();snd.hiss(.07,6800*v(),.3,3,9200*v());let at=0;for(let i=0;i<6;i++){snd.tone(f*(1+i*.02),.012,'square',.045,f*.9,at);at+=.05*(1-i*.13)}snd.tone(62*v(),.22+.12*k,'sine',.08+.2*k,38*v())}
// the music steps back for a moment on a big fish, and comes back by itself
function fjDuck(s=.9){const c=snd.ctx,g=snd.oM?.gain;if(!c||!g||c.state!=='running')return;const t=c.currentTime,x=(mxOf('m')/100)**2;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(x*.35,t,.04);g.setTargetAtTime(x,t+s,.3)}
const FJBIG=25;
// ── the hookset ── time holds, the water breaks if the fish took near the top, and the rod answers
{const h0=hook;hook=function(...a){const d=G.L?.d,r=h0.apply(this,a),F=G.F;if(F&&G.mode==='fight'){fjStop(F.w);fjHookSnd(F.w);/* a fish that took deep breaks no water where you could see it */if(d!=null&&d<8)splash(G.L.h*.3048,G.az,Math.round(10+Math.min(28,F.w*.5)),.55+Math.min(1,F.w/70));if(F.w>=FJBIG)fjDuck(1)}return r}}
// ── a press a moment early ── the twin of the late window (the 'late' step in 60b): a press in the last 0.12 s before the rod loads sets the hook on the first picture it can. A press further ahead is what it always was. Live bait keeps its own, wider rule (earlyTap, b.q)
{const p0=press;press=(...a)=>{const b=G.bite;if(G.on&&!G.pause&&G.mode==='sink'&&b&&b.st==='tap'&&!(typeof IC!=='undefined'&&IC.on))FJ.pt=G.t;return p0(...a)}}
{const s0=stepBite;stepBite=dt=>{const b=G.bite,was=b&&b.st;s0(dt);if(was==='tap'&&G.bite===b&&b.st==='take'&&G.mode==='sink'&&!G.F&&!G.pause&&!autoK()&&G.t-FJ.pt<=FJB+dt+1e-6){FJ.pt=-9;const by=hkBy;hkBy=by+', early';try{hook()}finally{hkBy=by}ui()}}}
// ── during the fight ── a big fish that shows itself, a run that starts
{const s0=step;step=dt=>{s0(dt);const F=G.mode==='fight'&&G.F;if(!F||F.over)return;
  if(!F.fjUp&&F.t>1.2&&F.d<3&&F.w>=FJBIG){F.fjUp=1;jolt(.3+.45*fjSize(F.w));fjDuck(.8)}
  if(G.jump&&!G.jump.fjd){G.jump.fjd=1;if(F.w>=FJBIG)fjDuck(1.3)}
  if(F.v>4&&(F.fjV??0)<=2&&G.t-FJ.rn>1.5){FJ.rn=G.t;fjRunSnd(F.w)}F.fjV=F.v}}
// ── the landing ── the moment the gaff or net takes it, and the moment it comes down on the deck. LAN.hit and LAN.dn are set inside lsDraw (79k-land)
const fjDeckShk=w=>.35+.75*fjSize(w);
{const d0=lsDraw;lsDraw=dt=>{const L=LAN,h=L.hit,dn=L.dn,r=d0(dt);if(!L.on||!L.c)return r;const w=L.c.w;
  if(!h&&L.hit){fjStop(w);const p=L.fm?.position;if(p)lsSplash(p.x,p.z,Math.round(8+Math.min(34,w*.45)),.45+Math.min(1,w/90));if(w>=FJBIG)fjDuck(1.1)}
  if(!dn&&L.dn){fjDeckSnd(w);L.shk=Math.max(L.shk||0,fjDeckShk(w));buzz(w>=FJBIG?[60,30,90]:30);if(w>=FJBIG)fjStop(w)}return r}}
// the same two moments where there is no landing to watch (reduced motion, no pictures of people yet): landFish splashes and thuds by itself
{const l0=landFish;landFish=()=>{const w=G.F?.w;l0();if(w&&G.mode==='land'&&!LAN.on){fjStop(w);fjDeckSnd(w);jolt(fjDeckShk(w))}}}
// ── the switch ── beside the other choices for a fight
{const p0=setPanel;setPanel=B=>{p0(B);const at=B.querySelector('[data-hs="sgr"]')?.closest('.row');if(!at)return;const on=fjShake(),t=tr('Camera shake','镜头晃动'),d=tr('The picture shakes a little when a big fish jumps or comes aboard. Off, it stays still.','大鱼跳出水面或上船时，画面会轻轻一晃。关掉后画面不动。'),r=el('div','row bx'+(on?' on':''));r.innerHTML=`<div><b>${t}</b><small>${d}</small></div><button class="go ${on?'':'alt'}" role="switch" aria-checked="${on}" aria-label="${t}" data-hs="sjk" data-v="${on?0:1}">${on?tr('On','开'):tr('Off','关')}</button>`;at.after(r)}}
// ── the big button ── it gives under the finger and springs back a little past where it was (Leo Lee's and Artun's button cards agree: .92, then 1.05). The property scale works beside the button's own transform, so no layout's scaling of it is touched
document.head.append(Object.assign(document.createElement('style'),{textContent:`#act.fjd{scale:.92;transition:scale .06s ease-out}#act.fju{animation:fjPop .26s ease-out}@keyframes fjPop{0%{scale:.92}55%{scale:1.05}100%{scale:1}}@media (prefers-reduced-motion:reduce){#act.fjd{scale:.97}#act.fju{animation:none}}`}));
// press() and release() are the big button's own, for a finger, a mouse and the keys alike, so the squish goes with them rather than with pointer events that the game's touch code may have taken already
{const a=$('act'),p0=press,r0=release;press=(...q)=>{if(G.on&&a){a.classList.remove('fju');a.classList.add('fjd')}return p0(...q)};release=(...q)=>{if(a?.classList.contains('fjd')){a.classList.remove('fjd');void a.offsetWidth;a.classList.add('fju')}return r0(...q)};a?.addEventListener('animationend',()=>a.classList.remove('fju'))}
