// ───────── The boat radio ───────── every boat has one (Rick, Dec 27): a splash-proof radio on the small ones, built-in speakers on the big ones (the things themselves are in 88k-deckradio). It plays songs and adverts in a shuffled order and never the same twice until all have been on.
// The songs are free ones from OpenTracks and two of Rick's own (86p), the adverts are packed by src/ads.py; see CREDITS.md. Without the network it plays the tunes written for this game (84e-disco). The settings have a switch for it, and so has the radio.
// Two channels, each with its own shuffled order: 0 Big Bight FM, 1 K-pop (written for this game, src/kpop.js; another song needs only a row with ch:1 here).
// Friends on one boat hear one programme: RDO.now = [how many it was, which one, when it began in seconds, on which channel]; who is ahead sets the tune
const RDO={t:0,on:0,next:6,end:0,k:'',in:null,src:null,g:null,vol:null,pan:null,id:0,bad:0,bag:{},now:null,ad:0,bt:null,ck:0},
 // they are packed for the game and are not sound files (src/radio.py): their makers ask that they are not handed on as such
 RDS=[{k:'s1',n:'Summer is here!!',by:'Keyta'},{k:'s2',n:'Cassette Tape Dream',by:'Sharou'},{k:'s3',n:'New Departure',by:'FLASH☆BEAT'},{k:'s4',n:'South Wind',by:'FLASH☆BEAT'},{k:'b1',by:'Rick',v:.85},{k:'b2',by:'Rick',v:.85},{k:'a1',ad:1},{k:'a2',ad:1},{k:'k1',ch:1,n:'Neon Tide',z:'霓虹潮'},{k:'k2',ch:1,n:'Sugar Reel',z:'糖果线轮'},{k:'k3',ch:1,n:'Midnight Ferry',z:'午夜渡轮'},/* Rick's voice for the station and its shops: a3 to a14 in English, a15 to a25 in Chinese; you hear those of your language */...Array.from({length:23},(_,i)=>({k:'a'+(i+3),ad:1,l:i<12?'en':'zh'})),/* two more from Rick, Dec 28 */{k:'b4',n:'Golden Hour Home Radio',v:.85},{k:'b5',ch:1,n:'Neon Pulse',v:.85}],
 RDC=[['Big Bight FM','Big Bight FM'],['K-pop','K-pop']],rdCh=()=>S.rch===1?1:0;
const rdOk=()=>G.on&&S.snd&&S.rdo!==0&&!TT.on&&!!RDK[G.boat]&&!PY.on&&!MG.on&&!MVR.on&&!G.moving;
async function rdGet(k){const r=await fetch('voice/radio/'+k+'.bin');if(!r.ok)throw 0;const a=await r.arrayBuffer(),h=new Uint8Array(a,0,4);if(a.byteLength<999||String.fromCharCode(...h)!=='BBR1')throw 0;const u=new Uint8Array(a.slice(4));for(let i=0;i<u.length;i++)u[i]^=(i*73+(i>>8)*151+91)&255;
 // 24 kHz is all a deck speaker gives, and half of the memory
 let x=snd.ctx;try{x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)}catch{}return new Promise((y,n)=>{const p=x.decodeAudioData(u.buffer,y,n);p?.catch?.(n)})}
function rdOwn(){const k=pick([...DSQ.map(q=>q.k),'jazz2'].filter(k=>k!==RDO.k)),q=DSL.find(q=>q.k===k);lgStop();RDO.k=DSC.rk=k;LGE.dest=RDO.in;RDO.end=RDO.t+(q.c?48:32)*240/q.bpm;feed(tr(`Radio: “${q.n[0]}”`,`电台：《${q.n[1]}》`))}
// the next one: a song out of the bag, and after every other song an advert
function rdPick(){const fill=ad=>{const L=RDS.map((q,i)=>i).filter(i=>RDS[i].ad?ad&&(!RDS[i].l||RDS[i].l===LANG):!ad&&(RDS[i].ch||0)===rdCh());for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(L.length>1&&L[0]===RDO.now?.[1])L.push(L.shift());return L},ad=++RDO.ad%3===0&&RDS.some(q=>q.ad),B=RDO.bag[ad?LANG:rdCh()]??=[];if(!B.length)B.push(...fill(ad));return B.shift()}
// a turn of the dial: noise that slides away
function rdDial(){const c=snd.ctx;if(!c||!RDO.in)return;const n=c.sampleRate*.45|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*.30*Math.sin(Math.PI*i/n)*(.6+.4*Math.sin(i*.0021*(1+i/n)));const s=c.createBufferSource();s.buffer=b;s.connect(RDO.in);s.start()}
function rdWire(c){if(RDO.in)return;const h=c.createBiquadFilter(),l=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?.()||c.createGain();h.type='highpass';l.type='lowpass';g.gain.value=0;h.connect(l);l.connect(g);g.connect(p);p.connect(snd.oM);RDO.in=h;RDO.lp=l;RDO.vol=g;RDO.pan=p;RDO.hear=null;rdHear(1)}
// how it sounds from where you are: a small radio is thin, a big boat's speakers have a bottom to them; further off is quieter, and a fish or a voice comes first
function rdHear(now){const g=RDO.vol,x=snd.ctx;if(!g||!x)return;const big=RDK[G.boat]?.b,q=drNear(),d=q?q.d:2,v=.40*(big?1:.92)/(1+Math.pow(d/(big?6:3.6),2))*(CB.on&&!czRad()?.55:1)*(G.F?.45:1)*(SPV.on||VOX.cur?.45:1),p=q?clamp(q.a*.55,-.55,.55):0,k=[v.toFixed(3),p.toFixed(2),big].join();if(k===RDO.hear&&!now)return;RDO.hear=k;const T=x.currentTime;g.gain.setTargetAtTime(v,T,now?.01:.25);RDO.pan.pan?.setTargetAtTime(p,T,.2);RDO.in.frequency.value=big?85:210;RDO.lp.frequency.value=big?9500:4300}
function rdStart(was){const c=snd.on();if(!c||c.state!=='running')return;rdWire(c);rdHear(1);
 RDO.on=1;RDO.end=RDO.t+25;rdDial();if(RDO.bad>1)return rdOwn();const now=RDO.now=was||[(RDO.now?.[0]||0)+1,rdPick(),Math.round(Date.now()/1e3),rdCh()],q=RDS[now[1]],id=++RDO.id;RDO.k=q.k;if(!was)pub();
 rdGet(q.k).then(b=>{if(id!==RDO.id||!RDO.on)return;const s=c.createBufferSource(),g=c.createGain(),o=was?clamp(Date.now()/1e3-now[2],0,b.duration-1):0;s.buffer=b;g.gain.value=q.v||1;s.connect(g);g.connect(RDO.in);s.start(0,o<4?0:o);RDO.src=s;RDO.g=g;RDO.bad=0;RDO.end=RDO.t+b.duration-(o<4?0:o)+.3;if(!q.ad&&q.n)feed(tr(`Radio: “${q.n}”`+(q.by?` by ${q.by}`:''),`电台：《${q.z||q.n}》`+(q.by?`，${q.by}`:'')))},()=>{RDO.bad++;if(id===RDO.id&&RDO.on)rdOwn()})}
function rdStop(now){if(!RDO.on)return;RDO.on=0;RDO.id++;RDO.next=RDO.t+(now?2:1.2+Math.random()*2);const x=snd.ctx;
 if(RDO.src){const s=RDO.src,g=RDO.g;RDO.src=RDO.g=null;try{if(now||!x)s.stop();else{g.gain.setTargetAtTime(0,x.currentTime,.25);s.stop(x.currentTime+1.2)}}catch{}return}
 if(!DSC.rk)return;const B=LGE.B;if(B&&x&&!now){B.m.gain.cancelScheduledValues(x.currentTime);B.m.gain.setTargetAtTime(0,x.currentTime,.4)}const end=()=>{if(RDO.on||PY.on||MS.on)return;lgStop();LGE.dest=null;DSC.rk=''};now?end():setTimeout(end,1100)}
// the knob on the radio
function rdNext(){snd.click();RDO.bad=0;rdStop(1);if(rdOk())rdStart()}
function rdTune(){S.rch=rdCh()?0:1;save();RDO.ad=0;rdNext()}
function rdPower(){snd.click();S.rdo=S.rdo===0?1:0;save();if(S.rdo===0)rdStop(1);else{RDO.bad=0;if(rdOk())rdStart()}}
// friends: the programme that is furthest on is the one everybody hears; a boat you have just joined has its own
const rdAhead=(a,b)=>!b||(a[0]!==b[0]?a[0]>b[0]:a[2]!==b[2]?a[2]<b[2]:a[1]<b[1]);
function rdMates(){if(RDO.bt!==M.bt){RDO.bt=M.bt;RDO.now=null;if(M.bt&&!isCap()){rdStop(1);RDO.next=RDO.t+4}}if(!M.bt)return;let q=null;for(const p of aboard()){if(p.sameTab)continue;const d=pz(p).dr;if(Array.isArray(d)&&d.length===4&&d.every(Number.isFinite)&&RDS[d[1]]&&Math.abs(Date.now()/1e3-d[2])<400&&rdAhead(d,q))q=d}
 if(q&&rdAhead(q,RDO.now)){const o=Date.now()/1e3-q[2];rdStop(1);RDO.now=[...q];S.rch=q[3]?1:0;if(rdOk()&&!G.F&&o<(RDS[q[1]].ad?15:100))rdStart([...q])}}
{const st=step;step=dt=>{st(dt);RDO.t+=dt;if((RDO.ck-=dt)<0){RDO.ck=.3;rdMates();if(RDO.on)rdHear()}if(RDO.on){if(!rdOk()||RDO.t>RDO.end)rdStop();else if(DSC.rk)lgTick()}else if(RDO.t>RDO.next&&rdOk()&&!LGE.on&&(!M.bt||isCap()||RDO.t>RDO.next+6))rdStart()};
 // the yachts have music of their own
 const mi=miniIn;miniIn=k=>{rdStop(1);if(RDO.in){LGE.dest=null;DSC.rk=''}return mi(k)};const en=enter;enter=(...a)=>{const r=en(...a);if(!RDO.on)RDO.next=RDO.t+5+Math.random()*4;return r};
 }
