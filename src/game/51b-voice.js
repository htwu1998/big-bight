// ───────── Voices ───────── a captain on the speaker, a deckhand, two regulars at the rail, and you
const VOX={d:null,lang:'',buf:{},ch:{},cur:null,last:{},was:{}},voxOn=()=>!!S.snd&&S.vox!==0;
// what they speak, which need not be what is on the screen. Unset, it follows the screen
const vLang=()=>S.vlang==='zh'||S.vlang==='en'?S.vlang:LANG==='zh'?'zh':'en';
// changing the words on the screen leaves the voices alone: what was only following is written down first. A new player who has not fished yet picks one language for both
const vKeep=()=>{if(!S.vlang)S.vlang=vLang()};
// the written line under the film is in the language on the screen, whatever is being spoken
const vText=k=>VL[k]?.[LANG==='zh'?2:1]||'';
function voxLoad(){const l=vLang();if(!voxOn())return Promise.resolve(0);if(VOX.lang===l&&VOX.p)return VOX.p;VOX.lang=l;VOX.buf={};VOX.d=null;return VOX.p=fetch(`voice/${l}.json`).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(VOX.lang===l)VOX.d=d;return 1}).catch(e=>{console.warn('voices did not load',e);VOX.p=null;VOX.lang='';return 0})}
// how each voice reaches you: over the deck speaker, over the radio, from down the rail, or right here
function voxCh(fx){if(VOX.ch[fx])return VOX.ch[fx];const c=snd.ctx,i=c.createGain(),bq=(t,f,q=.7,g=0)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b},link=(...n)=>{for(let j=1;j<n.length;j++)n[j-1].connect(n[j])},crush=k=>{const w=c.createWaveShaper(),a=new Float32Array(1024);for(let j=0;j<1024;j++){const x=j/511.5-1;a[j]=Math.tanh(x*k)/Math.tanh(k)}w.curve=a;return w},echo=(from,t,fb,wet)=>{const d=c.createDelay(.6),g=c.createGain(),w=c.createGain(),l=bq('lowpass',2200);d.delayTime.value=t;g.gain.value=fb;w.gain.value=wet;link(from,d,l,w,snd.oV);link(l,g,d)};let e;
 if(fx==='pa'){e=bq('peaking',1500,.8,5);link(i,bq('highpass',380),crush(2.6),bq('lowpass',3600),e);echo(e,.135,.22,.26)}
 else if(fx==='radio'){e=bq('peaking',1700,1,6);link(i,bq('highpass',520,.9),crush(5),bq('lowpass',2700,.9),e)}
 else if(fx==='far'){e=bq('lowpass',2600);link(i,bq('highpass',220),e);echo(e,.07,.15,.35)}
 else{e=bq('peaking',2400,.8,2);link(i,e);echo(e,.043,.08,.12)}
 const p=c.createStereoPanner?.()||c.createGain();link(e,p,snd.oV);return VOX.ch[fx]={i,p}}
const voxBuf=k=>new Promise(ok=>{if(VOX.buf[k])return ok(VOX.buf[k]);const b=VOX.d?.[k];if(!b||!snd.ctx)return ok(null);const a=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,done=q=>ok(VOX.buf[k]=q);try{const r=snd.ctx.decodeAudioData(a,done,()=>ok(null));r?.catch?.(()=>ok(null))}catch{ok(null)}});
const myVox=()=>sexOf(lookOf(S.look))==='f'?'.f':'.m';
// say one of these lines. pri: 0 chatter, 1 news, 2 it is happening now. A bigger line cuts in, a smaller one is dropped
function vx(ks,o={}){ks=[].concat(ks);let L=ks.filter(k=>k!==VOX.was[ks[0]]);if(!L.length)L=ks;const k=L[Math.random()*L.length|0];VOX.was[ks[0]]=k;if(!VL[k])return'';if(!voxOn()||!snd.ctx||snd.ctx.state!=='running')return k;voxLoad();const p=o.pri??1,now=snd.ctx.currentTime,c=VOX.cur;
 if(c&&c.end>now+.12&&!o.over){if(p<=c.pri&&!(p===2&&c.end-now<.5))return k;try{c.g.gain.setTargetAtTime(0,now,.04);c.s.stop(now+.2)}catch{}}
 const who=VL[k][0],fx=o.fx||(who==='cap'?(typeof G!=='undefined'&&BOATS[G.boat]?.crew?'pa':'radio'):who==='me'?'me':'near'),me={pri:p,end:now+1.2,who};if(!o.over)VOX.cur=me;
 voxBuf(k+(who==='me'?myVox():who==='cap'&&capNow()==='dee'&&VOX.d?.[k+'.d']?'.d':'')).then(b=>{if(!b&&VOX.d&&!o.over&&VOX.cur===me){VOX.cur=null;spkKey(k,{pri:p});return}if(!b||!o.over&&VOX.cur!==me)return;const c=snd.ctx,s=c.createBufferSource(),g=c.createGain(),h=voxCh(fx),t=c.currentTime+(o.at||0);if(h.p.pan)h.p.pan.value=clamp(o.pan||0,-1,1);s.buffer=b;{const r=o.rate||who==='cap'&&!(k.startsWith('c_')&&!k.startsWith('c_sal'))&&CPS[capNow()]?.rate;/* a captain's own lines are their own voice, as recorded */if(r)s.playbackRate.value=r}g.gain.value=(o.vol??1)*(fx==='far'?1.0:fx==='pa'?.72:fx==='radio'?.6:1.7);s.connect(g);g.connect(h.i);s.start(t+(fx==='radio'?.09:0));me.s=s;me.g=g;me.end=t+b.duration;if(fx==='radio'){snd.hiss(.09,1900,.22,.9);setTimeout(()=>snd.ctx&&S.snd&&snd.hiss(.16,2100,.26,.8,1500),(b.duration+(o.at||0)+.12)*1000)}else if(fx==='pa')snd.hiss(.03,900,.16,1.2);o.on?.(b.duration)});return k}
const voxStop=()=>{const c=VOX.cur;VOX.cur=null;try{c?.g?.gain.setTargetAtTime(0,snd.ctx.currentTime,.03);c?.s?.stop(snd.ctx.currentTime+.15)}catch{}};
// ── who shouts what, and when ──
const CREWED=()=>hasMate(G.boat),vs=(crew,me,o)=>vx(CREWED()&&!(me&&Math.random()<.3)?crew:me||crew,o);
const VEV={
bite(){if(HL()<2)vs(['bit1','bit2'],['m_bit'],{pri:2})},
hook(F){const big=F.w>45||F.P>F.q.lift*2.2;VOX.run=0;setTimeout(()=>{if(G.F!==F)return;vs(big?['big1','hk4']:['hk1','hk2','hk3','hk5','hk4'],big?['m_big']:['m_hk1','m_hk2'],{pri:2});if(CREWED()&&big)vx('hk2',{over:1,fx:'far',at:1.1,pan:-.6})},240)},
run(F){const t=G.t;if(F.t<3.5||t-(VOX.run||-99)<16||F.v<5.5)return;VOX.run=t;vs(['run1','run2'],['m_run'],{pri:1})},
jump(){vs(['jmp1'],['m_jmp'],{pri:2})},
tired(){if(HL()<2&&CREWED())vx('tir1')},
color(){vs(['col1','col2'],['m_col'],{pri:2})},
gaff(c){if(CREWED()&&!LAN.hp)vx(useNet(c)?['net1']:['gaf1','gaf2'],{pri:2,at:.5})},
land(c){const big=c.w>60||c.w>SP[c.sp].rec*.5;if(CREWED()){vx(big?['ln4','ln5']:['ln1','ln2','ln3'],{pri:2});if(big||c.w>25)vx(['ln2','ln5'],{over:1,fx:'far',at:1.2,pan:.6})}else vx(big||c.w>18?['m_ln2']:['m_ln1'],{pri:2})},
lost(why){if(CREWED())vx(why==='snap'||why==='chafe'?['los2']:['los1','los3'],{at:.35});else vx(['m_los'],{at:.35})},
lion(){vs(['sea1'],['m_sea'],{pri:2})},
other(){vx(['ot1','ot2','ot3','ot4'],{pri:0,fx:'far',pan:Math.random()<.5?-.75:.75})},
ev(k){const c=BOATS[G.boat]?.crew;if(k==='dolphin')vx(c?['dol1','dol2']:hasMate(G.boat)?['dol1']:['m_whoa']);else if(k==='whale')vx(c?['wha1','wha2']:hasMate(G.boat)?['wha1']:['m_whoa']);else if(k==='birds')vx(['bird'])},
breach(){vx(CREWED()?['bre']:['m_whoa'],{pri:2})}};
const vev=(k,a)=>{try{if(!M.bt||k!=='other')VEV[k]?.(a)}catch(e){console.warn('voice',k,e)}};
// what the captain makes of the meter here
function arriveLine(){const H=G.here||[],sum=H.reduce((a,b)=>a+b.v,0);if(!G.P?.sea)return sum>5?['sch1','sch3']:['lak1'];if(!H.length||sum<4)return['slow1'];const top=H.slice(0,3).map(x=>x.k),tu=/bluefin|yellowfin/;if(tu.test(top[0]))return['tun1'];if(top.filter(k=>isBottom(k)).length>=2)return['bot1'];return sum>14?['sch2','sch3','sch1']:['sch1','sch3']}
