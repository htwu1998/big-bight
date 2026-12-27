// ───────── Ready before the lines go in ───────── Nick, Dec 26: better a longer wait at the start than a stop in the middle of a fight. Behind the picture that is up when you reach the spot, everything the trip can ask for is
// loaded and handed to the graphics chip: the boat, the fish that live here with their skins, the net, the gaff and the people of the landing, the photo at the end, and the same again under the lights if the trip runs into the night
const RDY={k:0,p:null,hold:0,n:0,of:1,nt:0,el:null,net:'',set:[],fs:new Set()};
const rdyWait=ms=>new Promise(r=>setTimeout(r,ms)),rdyFrame=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,220)});
// the fish of this place, the likeliest first
const rdyFish=(id=S.place,n=14)=>{const w={};const add=(F,q=1)=>{for(const k in F||{})if(SP[k])w[k]=(w[k]||0)+F[k]*q};add(PLACES[id]?.fish);if(G.on&&G.P?.id===id){add(G.P.fish,2)}for(const k of [S.tgt,S.trip?.log?.at(-1)?.k])if(SP[k])w[k]=99;return Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,n)};
// only the files, while you look at the map or watch the film: nothing is built, so nothing stutters
function rdyNet(id=S.place){const key=id;if(RDY.net===key||!PLACES[id]||navigator.connection?.saveData)return;RDY.net=key;const L=rdyFish(id).flatMap(k=>[k,k+'_n']).filter(k=>!RDY.fs.has(k));let i=0;const one=async()=>{while(i<L.length&&RDY.net===key){const k=L[i++];RDY.fs.add(k);try{const r=await fetch(`fish/${k}.${/^(halibut|batray)/.test(k)?'jpg':'webp'}`,{priority:'low'});await r.arrayBuffer()}catch{RDY.fs.delete(k)}}};one();one()}
// everything that is ready but not in the picture yet. When the light or the finish changes, it has to change along
const rdySet=()=>G.on?[LAN.gf,LAN.an,LAN.gf&&landTool(0),LAN.gf&&landTool(1),...RDY.set].filter(Boolean):[];
// ── the work ── each step says how far it is
async function rdyAll(){const id=++RDY.k,live=()=>RDY.k===id&&G.on&&!MG.on&&!RIDE.on&&!R3.getContext().isContextLost(),say1=n=>{RDY.n=n;rdyBar()},cv=cvUp;RDY.n=0;RDY.of=1;RDY.nt=0;const ms=()=>cv()?26:4;
 try{
  // nothing is drawn behind the cover before the first shaders are there, so the picture on it keeps moving
  if(cv()&&(!glowOn()||GLOW.rt)&&G.on){RDY.hold=performance.now();for(let i=0;i<40&&live()&&!W3.bk;i++)await rdyFrame();await Promise.race([warm([scene],{ms}),rdyWait(5000)])}RDY.hold=0;if(!live())return;say1(.35);await rdyFrame();await rdyFrame();
  const L=rdyFish(G.P.id),F=[];for(const [i,k] of L.entries()){if(!live())return;try{F.push(fish3d(k))}catch(e){console.warn('fish',k,e)}say1(.35+.25*(i+1)/L.length);await rdyFrame()}
  for(let i=0;i<60&&RDF.n>0&&live();i++)await rdyWait(80);if(!live())return;say1(.65);RDY.set=F;await warm(F,{ms});if(!live())return;say1(.75);
  clearTimeout(LAN.wt);await landWarm();if(!live())return;say1(.85);rdyDress();await rdyFrame();if(!live())return;
  if(rdyDusk())await rdyNight(ms);if(!live())return;say1(1);voxLoad()}catch(e){console.warn('getting ready',e)}finally{if(RDY.k===id)RDY.hold=0}}
// a dress rehearsal behind the cover: one picture with everybody and everything of the landing in it, so shadows, shapes and skins are on the chip as well
function rdyDress(){if(!cvUp()||LAN.on||HERO.on||GP.on||!G.on)return;const g=new THREE.Group(),me=person(S.look,'hold',{fine:1,mood:1,w:.15,y:1.05,z:-.4}),back=[];shady(me);const A=[me,...rdySet(),LAN.gf&&landTool(1).userData.bag,deepSea(),boilUp()].filter((o,i,a)=>o&&a.indexOf(o)===i&&!(o.parent&&o.parent.parent));
 for(const o of A){back.push([o,o.visible,o.parent]);o.visible=true;g.add(o)}const c=[];g.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;c.push(o)}});g.position.set(0,BOATS[G.boat].deck,-4);rig.add(g);try{paint(cam)}catch(e){console.warn('rehearsal',e)}for(const o of c)o.frustumCulled=true;for(const [o,v,p] of back){o.visible=v;o.removeFromParent();if(p&&o!==me)p.add(o)}g.removeFromParent();freeP(me)}
const cvUp=()=>!!(LTS.on||RDY.el);
// will this trip see the dark
const rdyDusk=()=>{const h=S.hour,l=S.trip?.len||0;return h>16.5||h<6.6||h+Math.max(l-G.out,l?0:3)>17.6};
// the lamp on your cap counts as one more light, and every surface needs a second shader for it
async function rdyNight(ms=4){if(RDY.nt||!TOR.l||calmUI.matches&&0)return;RDY.nt=1;const v=TOR.l.visible;if(!v&&!TOR.l.parent)cam.add(TOR.l,TOR.l.target);await warm([scene,...rdySet()],{ms,on:v?null:TOR.l})}
{const r0=relight;relight=f=>{r0(f);if(G.on&&!RDY.nt&&!RDY.hold&&!MG.on&&!RIDE.on&&S.hour>16.2&&U.uNight.value<=.3)void rdyNight(3)}}
// ── the cover ── the last picture of the film stands still and comes slowly closer until the boat is ready. The film's own picture, so there is no jump
function rdyStill(){try{const w=cv.width,h=cv.height;if(!w||!h||!RIDE.cam)return null;paint(RIDE.cam);const k=Math.min(1,1400/w),o=canv(Math.round(w*k),Math.round(h*k));o.getContext('2d').drawImage(cv,0,0,o.width,o.height);return o}catch(e){return null}}
function rdyCover(still){RDY.el?.remove();const e=RDY.el=el('div');e.id='rdv';e.setAttribute('role','status');const b=el('div','rb');b.append(el('h2','',G.P?.sp?.n||PLACES[S.place]?.n||''),el('i'),ldTip(PLACES[S.place]?.sea?'bt':'fi'));b.children[1].append(el('b'));e.append(still,b);for(const n of ['pointerdown','click','touchstart'])e.addEventListener(n,v=>v.stopPropagation());document.body.append(e);rdyBar();return e}
function rdyBar(){const w=Math.round(12+86*RDY.n)+'%';for(const q of ['#rdv .rb i b','#ldv.a>i b']){const b=document.querySelector(q);if(b)b.style.width=w}}
async function rdyLift(e){const t=performance.now();await Promise.race([RDY.p,rdyWait(12000)]);RDY.hold=0;/* a very slow phone never gets three quick pictures in a row: then it is time to go anyway */const t1=performance.now();for(let i=0,ok=0;i<24&&ok<3&&performance.now()-t1<2500;i++){const q=performance.now();await rdyFrame();ok=performance.now()-q<80?ok+1:0}const left=700-(performance.now()-t);if(left>0)await rdyWait(left);e.classList.add('off');setTimeout(()=>{e.remove();if(RDY.el===e)RDY.el=null},520)}
// going somewhere else: nothing is left standing in the way
const rdyDrop=()=>{if(RDY.el){RDY.el.remove();RDY.el=null}RDY.k++;RDY.hold=0;RDY.p=null};
{const f0=filmOut;filmOut=function(skip){const s=RIDE.on&&R3&&!RIDE.home?rdyStill():null;if(s)rdyCover(s);const r=f0(skip);if(s){if(G.on&&RDY.el)void rdyLift(RDY.el);else{RDY.el?.remove();RDY.el=null}}return r};
 const m0=openMapNow;openMapNow=function(...a){rdyDrop();return m0(...a)};
 const i0=filmIn;filmIn=function(d){rdyDrop();const r=i0(d);if(RIDE.on)setTimeout(rdyNet,1500);return r};
 const o0=openFish;openFish=function(t){const r=o0(t);RDY.p=R3&&G.on&&PPL.ok&&POV.d.boat?rdyAll():null;return r};
 const c0=choose;choose=function(k,q){const r=c0(k,q);clearTimeout(RDY.ct);RDY.ct=setTimeout(()=>{if(!G.on&&!RIDE.on&&!MG.on)rdyNet(k)},1800);return r};
 const d0=draw3;draw3=dt=>{if(RDY.hold&&performance.now()-RDY.hold<6000&&(RDY.el||LTS.on))return;return d0(dt)}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#rdv{position:fixed;inset:0;z-index:59;overflow:hidden;background:#0b2f45;transition:opacity .48s}#rdv.off{opacity:0;pointer-events:none}#rdv>canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:rdz 9s cubic-bezier(.2,.5,.4,1) forwards}@keyframes rdz{to{transform:scale(1.07)}}#rdv .rb{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:12px;padding:70px calc(20px + env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) calc(20px + env(safe-area-inset-left,0px));color:#fff;text-align:center;background:linear-gradient(rgba(24,8,40,0),rgba(24,8,40,.72));animation:rdf .5s .5s both}@keyframes rdf{from{opacity:0}}#rdv h2{margin:0;font:700 clamp(20px,5vh,30px)/1.1 var(--cond),"PingFang SC","Noto Sans SC",sans-serif;text-shadow:0 1px 10px rgba(20,4,34,.6)}#rdv .rb>i{display:block;width:min(64vw,340px);height:8px;border-radius:4px;background:rgba(255,255,255,.28);overflow:hidden}#rdv .rb>i b{display:block;height:100%;width:12%;border-radius:4px;background:#ff6a1c;transition:width .4s}#rdv .ldt{min-height:0;gap:6px}#rdv .ldt p{font-size:16px}@media(prefers-reduced-motion:reduce){#rdv>canvas,#rdv .rb{animation:none}}`}));
