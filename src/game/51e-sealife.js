// ───────── Whales and dolphins you hear ───────── real recordings (voice/sea.json, made by src/sealife.py, who recorded them: CREDITS.md). Nick, Dec 27: the whale was a short hiss and the dolphins were silent
const SLF={b:{},p:null,no:0,t:{},song:0};
// fetched once, as soon as you are at sea. Without a connection the old made-up sounds stay
function slLoad(){if(SLF.p||!S.snd||!snd.ctx||performance.now()<SLF.no)return;SLF.p=fetch('voice/sea.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(async d=>{for(const k in d){let x=snd.ctx;try{x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100)}catch{}SLF.b[k]=await new Promise((y,n)=>{const p=x.decodeAudioData(Uint8Array.from(atob(d[k]),c=>c.charCodeAt(0)).buffer,y,n);p?.catch?.(n)})}}).catch(e=>{SLF.p=null;SLF.no=performance.now()+6e4;console.warn('sea life',e)})}
const slOne=k=>{const L=Object.keys(SLF.b).filter(n=>n.startsWith(k));let n=L[Math.random()*L.length|0];if(L.length>1&&n===SLF.t['l'+k])n=L[(L.indexOf(n)+1)%L.length];SLF.t['l'+k]=n;return n};
// how far away and on which side a place on the water is, seen through c
function slfAt(x,z,c=PY.on&&MG.cam||cam){const e=c.matrixWorld.elements,dx=x-e[12],dz=z-e[14],d=Math.hypot(dx,dz)||1;return[d,clamp((dx*e[0]+dz*e[2])/d,-1,1)*.75]}
// one recording: v how loud, d meters away (later, softer and duller), pan side, cut highest pitch. false = not here yet
function slPlay(n,v,d=0,pan=0,cut=16000,rate=1){const b=SLF.b[n],c=S.snd&&snd.ctx;if(!b||!c||c.state!=='running')return false;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+Math.min(d,240)/343;s.buffer=b;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=Math.min(cut,16000/(1+d/90));g.gain.value=v/(1+d/30);s.connect(f);f.connect(g);let o=g;if(c.createStereoPanner){o=c.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(snd.out);s.start(t);s.onended=()=>{s.disconnect();o.disconnect()};return true}
Object.assign(snd,{
 // a whale comes up to breathe
 blow(x,z,c){const [d,p]=slfAt(x,z,c);if(!slPlay(slOne('blow'),1.25,d,p,16000,.86+Math.random()*.1))this.hiss(.9,700,.22,.6,420)},
 // a dolphin breathes out the moment its head is through. Never two at once, and seven of them are not a machine gun
 puff(x,z,c){const t=performance.now();if(t<(SLF.t.puff||0))return;const [d,p]=slfAt(x,z,c);if(slPlay(slOne('puff'),.6,d,p,16000,.92+Math.random()*.16))SLF.t.puff=t+420+Math.random()*900;
  // and now and then their whistles come up through the water, thin, only from close by
  if(d<45&&t>(SLF.t.whis||0)&&slPlay(slOne('whis'),.13,d,p))SLF.t.whis=t+7000+Math.random()*9000},
 // thirty tons fall back into the sea: the crack of the slap, then a long wash
 breach(x,z,c){const [d]=slfAt(x,z,c),v=1.5/(1+d/60);this.thud(.55*v,54);this.hiss(.5,900,1.05*v,.5,260);this.hiss(2.4,1700,.5*v,.4,420);this.hiss(1.5,240,.6*v,.6,110)},
 // a humpback calling below, faint through the hull, while your engine is off
 song(x,z,c){const t=performance.now();if(t<SLF.song)return;const [d,p]=slfAt(x,z,c);if(slPlay(slOne('song'),.42,d*.5,p*.4,1100))SLF.song=t+38000}});
