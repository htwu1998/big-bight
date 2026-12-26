// ───────── The skipper's stereo ───────── on a boat with a crew the skipper now and then puts a song on in the wheelhouse: one of the tunes written for this game (84e-disco), through a small speaker.
// It plays one song and goes quiet again for a few minutes. The settings have a switch for it
const RDO={t:0,on:0,next:150,end:0,k:'',in:null};
const rdOk=()=>G.on&&S.snd&&S.rdo!==0&&!!BOATS[G.boat]?.crew&&!PY.on&&!MG.on&&!MVR.on&&!G.moving;
function rdStart(){const c=snd.on();if(!c||c.state!=='running')return;const k=pick([...DSQ.map(q=>q.k),'jazz2'].filter(k=>k!==RDO.k)),q=DSL.find(q=>q.k===k);
 if(!RDO.in){const h=c.createBiquadFilter(),l=c.createBiquadFilter(),g=c.createGain();h.type='highpass';h.frequency.value=260;l.type='lowpass';l.frequency.value=3300;g.gain.value=.42;h.connect(l);l.connect(g);g.connect(snd.out);RDO.in=h}
 lgStop();RDO.k=DSC.rk=k;LGE.dest=RDO.in;RDO.on=1;RDO.end=RDO.t+(q.c?48:32)*240/q.bpm;snd.tone(2400,.03,'square',.03);feed(tr(`The skipper puts a song on: “${q.n[0]}”`,`船长打开了音响：《${q.n[1]}》`))}
function rdStop(now){if(!RDO.on)return;RDO.on=0;RDO.next=RDO.t+260+Math.random()*280;const B=LGE.B,x=snd.ctx;if(B&&x&&!now){B.m.gain.cancelScheduledValues(x.currentTime);B.m.gain.setTargetAtTime(0,x.currentTime,.9)}setTimeout(()=>{if(RDO.on||PY.on||MS.on)return;lgStop();LGE.dest=null;DSC.rk=''},now?0:2600)}
{const st=step;step=dt=>{st(dt);RDO.t+=dt;if(RDO.on){if(!rdOk()||RDO.t>RDO.end)rdStop();else lgTick()}else if(RDO.t>RDO.next&&rdOk()&&G.mode==='idle'&&!LGE.on)rdStart()};
 // the yachts have music of their own, and a new trip starts quiet
 const mi=miniIn;miniIn=k=>{rdStop(1);if(RDO.in){LGE.dest=null;DSC.rk=''}return mi(k)};const en=enter;enter=(...a)=>{const r=en(...a);if(!RDO.on)RDO.next=RDO.t+110+Math.random()*130;return r}}
