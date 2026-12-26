// ───────── The skipper's stereo ───────── on a boat with a crew the skipper now and then puts a song on in the wheelhouse, through a small speaker: free songs from OpenTracks (see CREDITS.md).
// Without the network it is one of the tunes written for this game (84e-disco). It plays one song and goes quiet again for a few minutes. The settings have a switch for it
const RDO={t:0,on:0,next:150,end:0,k:'',in:null,src:null,g:null,id:0,bad:0},
 // the songs are packed for the game and are not sound files (src/radio.py): their makers ask that they are not handed on as such
 RDS=[{k:'s1',n:'Summer is here!!',by:'Keyta'},{k:'s2',n:'Cassette Tape Dream',by:'Sharou'},{k:'s3',n:'New Departure',by:'FLASH☆BEAT'},{k:'s4',n:'South Wind',by:'FLASH☆BEAT'}];
const rdOk=()=>G.on&&S.snd&&S.rdo!==0&&!!BOATS[G.boat]?.crew&&!PY.on&&!MG.on&&!MVR.on&&!G.moving;
async function rdGet(k){const r=await fetch('voice/radio/'+k+'.bin');if(!r.ok)throw 0;const a=await r.arrayBuffer(),h=new Uint8Array(a,0,4);if(a.byteLength<999||String.fromCharCode(...h)!=='BBR1')throw 0;const u=new Uint8Array(a.slice(4));for(let i=0;i<u.length;i++)u[i]^=(i*73+(i>>8)*151+91)&255;
 // one channel at 24 kHz is all a small speaker gives, and a quarter of the memory
 let x=snd.ctx;try{x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)}catch{}return new Promise((y,n)=>{const p=x.decodeAudioData(u.buffer,y,n);p?.catch?.(n)})}
function rdOwn(){const k=pick([...DSQ.map(q=>q.k),'jazz2'].filter(k=>k!==RDO.k)),q=DSL.find(q=>q.k===k);lgStop();RDO.k=DSC.rk=k;LGE.dest=RDO.in;RDO.end=RDO.t+(q.c?48:32)*240/q.bpm;feed(tr(`The skipper puts a song on: “${q.n[0]}”`,`船长打开了音响：《${q.n[1]}》`))}
function rdStart(){const c=snd.on();if(!c||c.state!=='running')return;
 if(!RDO.in){const h=c.createBiquadFilter(),l=c.createBiquadFilter(),g=c.createGain();h.type='highpass';h.frequency.value=260;l.type='lowpass';l.frequency.value=3300;g.gain.value=.42;h.connect(l);l.connect(g);g.connect(snd.out);RDO.in=h}
 RDO.on=1;RDO.end=RDO.t+25;snd.tone(2400,.03,'square',.03);if(RDO.bad>1)return rdOwn();const q=pick(RDS.filter(q=>q.k!==RDO.k)),id=++RDO.id;RDO.k=q.k;
 rdGet(q.k).then(b=>{if(id!==RDO.id||!RDO.on)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.connect(g);g.connect(RDO.in);s.start();RDO.src=s;RDO.g=g;RDO.bad=0;RDO.end=RDO.t+b.duration+.5;feed(tr(`The skipper puts a song on: “${q.n}” by ${q.by}`,`船长打开了音响：《${q.n}》，${q.by} 作曲`))},()=>{RDO.bad++;if(id===RDO.id&&RDO.on)rdOwn()})}
function rdStop(now){if(!RDO.on)return;RDO.on=0;RDO.id++;RDO.next=RDO.t+260+Math.random()*280;const x=snd.ctx;
 if(RDO.src){const s=RDO.src,g=RDO.g;RDO.src=RDO.g=null;try{if(now||!x)s.stop();else{g.gain.setTargetAtTime(0,x.currentTime,.6);s.stop(x.currentTime+2.6)}}catch{}return}
 if(!DSC.rk)return;const B=LGE.B;if(B&&x&&!now){B.m.gain.cancelScheduledValues(x.currentTime);B.m.gain.setTargetAtTime(0,x.currentTime,.9)}setTimeout(()=>{if(RDO.on||PY.on||MS.on)return;lgStop();LGE.dest=null;DSC.rk=''},now?0:2600)}
{const st=step;step=dt=>{st(dt);RDO.t+=dt;if(RDO.on){if(!rdOk()||RDO.t>RDO.end)rdStop();else if(DSC.rk)lgTick()}else if(RDO.t>RDO.next&&rdOk()&&G.mode==='idle'&&!LGE.on)rdStart()};
 // the yachts have music of their own, and a new trip starts quiet
 const mi=miniIn;miniIn=k=>{rdStop(1);if(RDO.in){LGE.dest=null;DSC.rk=''}return mi(k)};const en=enter;enter=(...a)=>{const r=en(...a);if(!RDO.on)RDO.next=RDO.t+110+Math.random()*130;return r}}
