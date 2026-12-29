// ───────── Continue goes where you were (Rick, Dec 27: "why does it always go straight out to sea?") ─────────
// S.at is the last thing on the screen before this page: sea, map, or the name of another trip. in:1 while you are in the middle of it, so that somebody whose page was closed aboard a ship is not asked for the fare twice
const CTU={skip:{wait:1},up:0};
function ctNow(){if(!CTU.up/* while the page loads the map lies underneath */||TT.on||RIDE.on||!R3)return null;if(MG.on)return CTU.skip[MG.k]||MG.k!=='ice'&&!MINI[MG.k]?null:{k:MG.k,in:MG.over?0:1};if(G.on)return S.prc?{k:'practice',in:1}:G.boat==='pyacht'?{k:'partyyacht',in:1}:{k:'sea',in:1};return $('mapv').hidden?null:{k:'map',in:0}}
function ctKeep(o=ctNow()){if(!o||!played())return;const a=S.at;if(a&&a.k===o.k&&!!a.in===!!o.in)return;S.at=o;save()}
// where the button leads: the ice melts, a trip can be gone from the game, and somebody who never fished starts at sea
function ctTo(){if(!played())return'sea';if(S.planned)return'sea';const k=S.at?.k||'map';if(k==='sea'||k==='map')return k;if(k==='ice')return icOpen()?k:'map';return MINI[k]?k:'map'}
const ctFee=k=>S.at?.in&&(k==='partyyacht'||k==='star')?0:{partyyacht:PYFEE,star:MSFEE,...WSP.fee}[k]||0;
{const l=lastTrip;lastTrip=()=>{const k=ctTo();if(k!=='sea'&&k!=='map')return;l()};
 const t=titleUi;titleUi=()=>{t();if(!TT.on)return;CTU.up=1;if(!played())return;const k=ctTo();if(k==='sea')return;const f=ctFee(k);$('tgt').textContent=tr('Continue','继续');$('tgs').textContent=k==='map'?tr('Map, ','地图，')+PLACES[S.place].n:(k==='ice'?PLACES[(IBS[S.icl]||IBS.emerald).id].n:tr(...MINI[k].n))+(f?tr(', ','，')+money(f):'')};
 // a button of the other trips ends at the start screen: that one is over
 const mo=miniOut;miniOut=(...a)=>{const k=MG.on&&MG.k,r=mo(...a);if(k&&TT.on&&played()&&!CTU.skip[k]){S.at={k,in:0};save();titleUi()}return r};
 const g=$('tgo').onclick;$('tgo').onclick=e=>{const k=ctTo();if(k==='sea')return g(e);snd.on();snd.click();const free=S.at?.in;if(k==='map')return titleOut(1);if(k==='ice')return icGo(IBS[S.icl]?S.icl:'emerald');
  if(free&&k==='partyyacht')return void ylRun(()=>{FY.re=PY.fr=1;try{miniIn(k)}finally{FY.re=PY.fr=0}},tr('Coming aboard the Avalon','正在登上阿瓦隆号'),ylTip());
  if(free&&k==='star'&&lzOk(k)){MS.go=1;MS.h0=null;titleOut();try{miniIn(k)}finally{MS.go=0;MS.back=null}return}
  if(free&&k==='star')return void lzGo(k,()=>$('tgo').onclick());
  miniIn(k)};
 setInterval(ctKeep,2500);addEventListener('pagehide',()=>ctKeep());document.addEventListener('visibilitychange',()=>{if(document.hidden)ctKeep()})}
