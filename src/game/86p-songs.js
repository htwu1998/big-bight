// ───────── Three songs of our own ───────── Rick brought them (Dec 27): "photo" while you stand for the picture with the catch, "trip" on the page after the trip, "night" while you fish after dark. Packed by src/songs.py, played over the whole mix, not through the skipper's small speaker (86i)
// one at a time: q = which one plays, s its source, g its loudness, t when it may start (again)
const BGS={q:'',s:null,g:null,id:0,t:0,b:{},bad:{},N:{photo:{f:'b1',v:.62,gap:1.5,in:.5},trip:{f:'b2',v:.55,gap:1.5,in:.8},night:{f:'b2',v:.30,gap:100,in:3}}};
const bgPhoto=()=>typeof GP!=='undefined'&&!!GP.on,bgTrip=()=>open==='review'&&!!TR.r;
const bgNight=()=>G.on&&!TT.on&&S.sng!==0&&U.uNight.value>.55&&!G.moving&&!RIDE.on&&!PY.on&&!MG.on&&!MVR.on&&!LGE.on&&!RDO.on&&!rdOk()&&G.mode!=='card';
const bgWant=()=>!S.snd||document.hidden?'':bgPhoto()?'photo':bgTrip()?'trip':bgNight()?'night':'';
// a phone keeps half as many samples: a song laid out in memory is large, so it is let go when it is over
async function bgGet(k){const r=await fetch(`voice/radio/${BGS.N[k].f}.bin`);if(!r.ok)throw r.status;const a=await r.arrayBuffer();if(a.byteLength<999||String.fromCharCode(...new Uint8Array(a,0,4))!=='BBR1')throw 'pack';const u=new Uint8Array(a.slice(4));for(let i=0;i<u.length;i++)u[i]^=(i*73+(i>>8)*151+91)&255;
 let x=snd.ctx;try{x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,TXPH?24000:44100)}catch{}return new Promise((y,n)=>{const p=x.decodeAudioData(u.buffer,y,n);p?.catch?.(n)})}
function bgStop(T=.5){const {s,g}=BGS;BGS.id++;BGS.q='';BGS.s=BGS.g=null;if(!s)return;s.onended=null;try{const x=s.context.currentTime;g.gain.cancelScheduledValues(x);g.gain.setTargetAtTime(0,x,T);s.stop(x+T*5)}catch{}}
function bgStart(k){const c=snd.on();if(!c||c.state!=='running')return;const id=++BGS.id,N=BGS.N[k];BGS.q=k;
 bgGet(k).then(b=>{if(id!==BGS.id)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=0;s.connect(g);g.connect(snd.oM);s.onended=()=>{if(BGS.s!==s)return;BGS.q='';BGS.s=BGS.g=null;BGS.t=performance.now()+N.gap*1e3};s.start();BGS.s=s;BGS.g=g;bgLoud(N.in)},e=>{console.warn('song',k,e);if(id!==BGS.id)return;BGS.q='';BGS.bad[k]=(BGS.bad[k]||0)+1;BGS.t=performance.now()+4000})}
// quieter while a fish is on, and under a voice
function bgLoud(T=.5){const {g,s,q}=BGS;if(!g)return;const v=BGS.N[q].v*(q==='night'&&G.F?.35:1)*(SPV.on||VOX.cur?.55:1);if(g._v===v)return;g._v=v;const x=s.context.currentTime;g.gain.cancelScheduledValues(x);g.gain.setTargetAtTime(v,x,T)}
function bgTick(){const w=bgWant();if(BGS.q&&(BGS.q!==w||BGS.s&&BGS.s.context!==snd.ctx)){const o=BGS.q;bgStop(w?.35:.7);/* out for a moment only: it does not begin again at once */BGS.t=performance.now()+(o==='night'&&!w?20e3:0)}
 if(w&&!BGS.q&&(performance.now()>=BGS.t||BGS.last!==w&&w!=='night')&&(BGS.bad[w]||0)<3)bgStart(w);BGS.last=w;bgLoud()}
setInterval(()=>{try{bgTick()}catch(e){console.warn('songs',e)}},300);
