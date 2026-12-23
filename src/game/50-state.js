// ───────── Saved progress ─────────
const KEY='big-bight-save';
const STARTK=()=>({'iron_light.0.bw':[1,0],'spoon_caster.0.ch':[2,0],b_drop:[3,0],'sink.1':[8,0],'sink.2':[4,0],'sink.4':[4,0],'sink.8':[6,0],'sink.0.25':[8,0],'sink.0.5':[4,0]});
const fresh=()=>({v:1,cash:0,pts:0,caught:{},sig:{},tk:STARTK(),own:{finder:0,bt:[],lures:['sardine','squid','worm','drop'],rods:['ul','lb'],reels:['s3','sd'],lines:['mono']},lure:{sea:'sardine',lake:'worm',deep:'drop'},rig:{sea:{rod:'lb',reel:'sd',line:'mono',lb:25,knot:'palomar',join:'fg',drag:.3,cond:1},lake:{rod:'ul',reel:'s3',line:'mono',lb:8,knot:'palomar',join:'fg',drag:.3,cond:1},deep:{rod:'dd',reel:'e1',line:'braid',lb:80,knot:'palomar',join:'fg',drag:.3,cond:1}},spot:{},boat:'skiff',rides:0,nick:'',look:{skin:1,shirt:5,pants:0,hat:0,hatc:0,hair:0,hairc:1,eyes:0,beard:0,buff:0,buffc:4},place:'catalina',hour:6.6,month:7,sky:'auto',snd:1,casts:0,top:[],tips:{},lang:''});
let S=fresh();
function adopt(o){if(!o||o.v!==1)return;const f=fresh();S={...f,...o,own:{...f.own,...o.own},lure:{...f.lure,...o.lure},rig:{sea:{...f.rig.sea,...o.rig?.sea},lake:{...f.rig.lake,...o.rig?.lake},deep:{...f.rig.deep,...o.rig?.deep}}};if(!S.own.lures.includes('drop'))S.own.lures=[...S.own.lures,'drop'];if(!o.tk){S.tk=STARTK();for(const l of o.own?.lures||[]){const d=famDef(l);if(d&&GV[d.split('.')[0]])S.tk[d]=[Math.max(4,S.tk[d]?.[0]||0),0]}if(o.own?.lures?.includes('sword'))S.tk.b_sword=[2,0]}S.spot={...S.spot};if(!PLACES[S.place])S.place='catalina';
 // a save from the first version: swap its numbered rod and reel for the nearest new ones
 if(!o.own?.rods){const r=['lb','js','js','rr','su'],e=['sd','s8','l1'],a=+o.own?.rod||0,b=+o.own?.reel||0;S.own.rods=[...new Set(['ul','lb',...r.slice(0,a+1)])];S.own.reels=[...new Set(['s3','sd',...e.slice(0,b+1)])];S.own.lines=a>1?['mono','braid']:['mono']}}
try{adopt(JSON.parse(localStorage.getItem(KEY)))}catch{}
let cloud=null,saveT=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(cloud&&!saveT)saveT=setTimeout(()=>{saveT=0;cloud.push()},2500)}
const species=()=>Object.keys(S.caught).length;
const RANKS=[[0,'Deckhand'],[600,'Regular'],[1800,'First mate'],[4200,'Captain'],[8500,'Island captain'],[16000,'Bight legend']];
RANKS.forEach((r,i)=>reg(r,1,ZH.ra[i]));
const rank=p=>RANKS.filter(r=>p>=r[0]).pop();
const curLure=()=>S.lure[rigKey()];
const purse=(sp,w)=>Math.round(8+3.2*Math.pow(w,.85)*(1+SP[sp].rar*.12));
const points=(sp,w)=>Math.round(28*SP[sp].rar+170*Math.min(1.1,w/SP[sp].rec));
// ───────── Sound: all of it is synthesised ─────────
const snd={ctx:null,on(){if(!S.snd)return null;try{if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;this.ctx=new A();const c=this.ctx,b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*6}this.noise=b;this.out=c.createGain();this.out.gain.value=.85;const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;lim.attack.value=.003;lim.release.value=.18;this.out.connect(lim);lim.connect(c.destination);this.lim=lim;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=520;g.gain.value=.05;l.frequency.value=.13;lg.gain.value=.022;l.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(this.out);s.start();l.start();this.sea=g;this.lp=f}if(this.ctx.state==='suspended')this.ctx.resume();return this.ctx}catch{return null}},
 tone(f,t=.12,type='sine',v=.2,to=f,at=0){const c=this.on();if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g);g.connect(this.out);o.start(n);o.stop(n+t+.02)},
 hiss(t=.3,fr=900,v=.5,q=.8,to=fr){const c=this.on();if(!c)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime;s.buffer=this.noise;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(fr,n);f.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(f);f.connect(g);g.connect(this.out);s.start(n,Math.random());s.stop(n+t+.02)},
 click(){this.tone(1500,.018,'square',.035)},zing(){this.tone(2300,.03,'sawtooth',.03,1900)},splash(b=1){this.hiss(.35*b+.1,1300,.9*b,.6,380)},cast(){this.hiss(.4,700,.5,1.4,2600)},
 nib(){this.tone(300,.07,'triangle',.22,220)},bite(){this.tone(620,.1,'square',.1,900);this.tone(930,.14,'square',.09,1200,.09)},snap(){this.tone(900,.09,'sawtooth',.2,90);this.hiss(.12,3000,.5)},
 win(n=0){[523,659,784,1047].slice(0,n?4:3).forEach((f,i)=>this.tone(f,.28,'triangle',.2,f,i*.1))},cash(){this.tone(1200,.08,'square',.07);this.tone(1700,.16,'square',.07,1700,.07)},lose(){this.tone(300,.3,'triangle',.2,150)},bark(){for(let i=0;i<3;i++)this.tone(240,.13,'sawtooth',.12,170,i*.2)},
 weather(w,r){if(!this.sea||!S.snd)return;const t=this.ctx.currentTime;this.sea.gain.setTargetAtTime(.045+w*.0028+r*.05,t,.8);this.lp.frequency.setTargetAtTime(460+w*22+r*2300,t,.8)},
 mute(){if(this.ctx)S.snd?this.ctx.resume():this.ctx.suspend()}};
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
// phones draw at most one and a half pixels per point. A mouse means a bigger machine
const dprCap=()=>matchMedia('(pointer:coarse)').matches?1.5:1.75;
