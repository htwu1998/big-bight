// ───────── The reel ───────── built from pictures of three real recordings on Freesound (118973 and 347840, CC0, and 328060 by GuntherDorksen, CC BY 3.0). None of their sound is used
// What they show: a reel is metal that rings at its own fixed notes while the gears rub and tap it. Winding faster speeds up the pulses and leaves the notes alone
// band: [note, sharpness, loudness, which pulse drives it: h = once a handle turn, r = once a spool or rotor turn, t = every gear tooth, c = every click]
const RSND={
spin:{ratio:6,teeth:54,duty:.34,g:1,bands:[[1750,4.5,1.15,'h'],[2700,8,.62,'r'],[4030,46,1.5,'t'],[4890,11,.8,'t'],[5700,2.2,.62,'t'],[6800,60,1.35,'t'],[9200,1.1,.36,'t'],[12000,24,.45,'t'],[900,1.1,.16,'h']]},
conv:{ratio:4,teeth:36,duty:.42,g:1.05,bands:[[1150,1.8,.34,'h'],[2230,3.4,1.25,'r'],[3300,3,.6,'t'],[3960,24,1.75,'t'],[4400,7,.85,'t'],[7000,30,1.05,'t'],[9000,1.4,.42,'t'],[12050,40,.7,'t']]},
click:{g:1,bands:[[1250,1.1,.34,'c'],[2700,1.0,.42,'c'],[4800,1.4,.5,'c'],[6850,13,1.5,'c'],[8080,14,1.5,'c'],[11500,1.2,.42,'c']]},
// a spinning reel's drag clicks lighter and higher than a big reel's clicker
tick:{g:.95,bands:[[3100,1.0,.3,'c'],[5400,1.4,.5,'c'],[7650,14,1.4,'c'],[9100,15,1.35,'c'],[12500,1.2,.42,'c']]},
motor:{ratio:9,teeth:72,duty:.6,g:1.6,bands:[[420,5,1.5,'t'],[840,7,1.0,'t'],[1500,2.4,.7,'r'],[2600,4,.55,'t'],[5200,1.4,.25,'t']]}};
// one loop of pulses, 22050 steps long, the slowest rate every phone accepts. At normal speed it lasts a second and is one handle turn, or 40 clicks
function reelEnv(c,kind,o){const n=22050,b=c.createBuffer(1,n,n),d=b.getChannelData(0),R=seeded(kind.charCodeAt(0)*91+7),two=Math.PI*2;
 if(kind==='h')for(let i=0;i<n;i++){const u=i/n;d[i]=.20+.80*Math.pow(.5-.5*Math.cos(two*u),1.6)}
 else if(kind==='r'){const a=Array.from({length:o.ratio},()=>.72+.28*R());for(let i=0;i<n;i++){const u=i/n*o.ratio,k=Math.floor(u);d[i]=.16+.84*a[k]*Math.pow(.5-.5*Math.cos(two*(u-k)),2.4)}}
 else{const m=kind==='c'?40:o.teeth,a=Array.from({length:m},(_,k)=>(.7+.3*R())*(kind==='c'?1:.86+.14*Math.cos(two*k/m*o.ratio))),w=kind==='c'?.16:o.duty,lo=kind==='c'?.004:.30;for(let i=0;i<n;i++){const u=i/n*m,k=Math.floor(u),f=u-k;d[i]=lo+(1-lo)*a[k]*Math.min(1,f*14)*Math.exp(-f/w)}}return b}
// a running reel: noise, shaped by the pulses, through the fixed notes
function reelRig(c,k,out,noise){const o=RSND[k],m=c.createGain(),ns=c.createBufferSource(),pulse={},src=[ns];m.gain.value=0;m.connect(out);ns.buffer=noise;ns.loop=true;for(const [f,q,g,p] of o.bands){let P=pulse[p];if(!P){P=pulse[p]=c.createGain();P.gain.value=0;ns.connect(P);const e=c.createBufferSource();e.buffer=reelEnv(c,p,o);e.loop=true;e.connect(P.gain);P.e=e;src.push(e)}const b=c.createBiquadFilter(),v=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;v.gain.value=g*Math.sqrt(q)*.62;P.connect(b);b.connect(v);v.connect(m)}
 return{m,k,src,start(t,r){for(const s of src){if(s!==ns)s.playbackRate.value=r;s.start(t,Math.random()*.9)}},set(r,g,t){for(const s of src)if(s!==ns)s.playbackRate.setTargetAtTime(r,t,.06);m.gain.setTargetAtTime(g*o.g,t,g>0?.03:.05)},stop(t){m.gain.setTargetAtTime(0,t,.05);for(const s of src)s.stop(t+.4)}}}
const REEL={};let reelWhite=null;
function reelHold(slot,k,r,g){const c=snd.ctx,t=c.currentTime;let o=REEL[slot];if(o&&(o.k!==k||g<=0)){o.stop(t);delete REEL[slot];o=null}if(g<=0)return;if(!reelWhite){const n=c.sampleRate*2,b=reelWhite=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}if(!o){o=REEL[slot]=reelRig(c,k,snd.out,reelWhite);o.start(t,r)}o.set(r,g,t)}
// what the reel is doing this frame: turns of the handle a second, line running out, the motor
function reelNow(){const F=G.mode==='fight'?G.F:null,sink=G.mode==='sink',o={type:REELS[RIG().reel].type,turn:0,out:0,free:0,motor:0,load:0};if(!G.on||G.pause)return o;if(G.K){if(G.hold)o.turn=G.K.st==='fly'?1.4:3.4;return o}if(!(F||sink)||G.stuck)return o;const r=REELS[RIG().reel];if(F&&F.v>.6)o.out=F.v;else if(sink&&G.free&&!G.bot)o.free=G.fallV||0;
 if(G.hold&&!(sink&&G.bite?.st==='take')){o.load=F?clamp(F.ten/F.q.B,0,1):.08;if(r.type==='power')o.motor=1;else o.turn=F?clamp(-F.v*12/r.ips,.55,3):2.3*(G.q?.hand||1)*(lureMv()?RSP[rspd()]:1)}return o}
function reelFrame(){const c=snd.ctx;if(!c||c.state!=='running'||!S.snd)return;const o=reelNow(),k=o.type==='spin'||o.type==='cast'?'spin':'conv';
 reelHold('wind',k,o.turn,o.turn?.055+.05*o.load:0);
 // a fish taking line sings: every click of the drag, faster and faster. Line falling off a free spool only hisses
 reelHold('drag',k==='spin'?'tick':'click',clamp((16+24*o.out)/40,.5,10),o.out?.15+Math.min(.22,o.out*.018):0);reelHold('free',k,1.6+o.free*.09,o.free?.018:0);reelHold('motor','motor',1.5*(1-.35*o.load),o.motor?.075+.03*o.load:0)}
