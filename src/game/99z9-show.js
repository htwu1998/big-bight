// ───────── What the fight shows ───────── the fish's strength, your own, and the lever with two speeds, each with a switch of its own in the settings (Nick, Dec 28: he likes all three, but wants to be able to put them away). SHWK and shw() are in 53b
// They only change what you see. A tired fish is still tired, tired arms still wind slowly, and the red edge of the picture still says that you are done
// no lever: the reel shifts by itself, or it would stay in whatever gear it was left in. A lure gets the speed it likes, bait comes in fast, and in a fight it is fast when the fish gives line back and slow when it pulls. Never locked
const SGAU={k:1,at:-9};
function sgAuto(){if(shw('sgr'))return 0;if(IC.on){const s=IC.sit,F=s?.st==='fight'&&s.F;return F&&!(F.run>0)&&F.ten<.5&&F.e<.4?2:1}
 if(G.mode==='sink'){const M=lureMv();return M?rtLev(M)||1:2}const F=G.mode==='fight'&&G.F;if(!F||!G.q)return 1;
 const now=G.t;if(Math.abs(now-SGAU.at)>.7){const u=F.ten/G.q.B,k=(F.arm??100)>30&&(F.spent||F.mood==='charge'||F.mood==='light'||!/run|jump|heavy|dig/.test(F.mood)&&u<.45)?2:1;if(k!==SGAU.k){SGAU.k=k;SGAU.at=now}}return SGAU.k}
rsAuto=sgAuto;
function shwPut(){const c=document.body.classList;c.toggle('nofe',!shw('sfe'));c.toggle('nost',!shw('sst'));if(!shw('sgr'))RLK=0;RLV.at='';if(G.on||IC.on)rvUi()}
{const g0=gauge;gauge=()=>{g0();if(G.F&&!shw('sfe'))$('act').style.setProperty('--p',0)};const u0=ui;ui=()=>{shwPut();u0()};const a0=adopt;adopt=o=>{const r=a0(o);shwPut();return r}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`body.nofe #ftb,body.nost #fgs #stb,body.nost #fgs #arb,body.nofe.nost #fgs{display:none}body.nofe #fgs,body.nost #fgs{grid-template-columns:1fr}
/* the heart is a button too: it stays, without the number and without filling up */body.nost #wx .hc.hp{background:rgba(32,14,52,.78);animation:none}body.nost #wx .hc.hp b{display:none}`}));
shwPut();
