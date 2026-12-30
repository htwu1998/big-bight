// ───────── The way out ───────── "Leave" at the top left used to throw you straight back to the front page, and people pressed it to get up from a chair or to go out of a room (Rick, Dec 29).
// Now it asks where to: up from the seat, out of the room, away from the friends, or home. Only what applies is on the list, the nearest first
const LVA={e:null,ic:{
 up:'<circle cx="9" cy="4.500" r="2.200"/><path d="M9 8v6M9 14l-3 7M9 14l3 7M5.500 11h7M18 14V5M15 8l3-3 3 3"/>',
 door:'<path d="M5 21V4l9-1.500V21M3 21h18M11 12v1.500M17 12h5M19.500 9.500L22 12l-2.500 2.500"/>',
 lift:'<rect x="5" y="3" width="14" height="18" rx="1.500"/><path d="M12 3v18M8.500 10l0 4M7.300 12.800l1.200 1.500 1.200-1.500M15.500 14v-4M14.300 11.200l1.200-1.500 1.200 1.500"/>',
 off:'<circle cx="8" cy="8" r="3"/><path d="M2 20c0-3.600 2.600-6 6-6 1.500 0 2.800.4 3.900 1.200M16 8.500l5 5M21 8.500l-5 5"/>',
 home:'<path d="M3 6l6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500"/>',
 stay:'<path d="M5 12.500l4.500 4.500L19 7.500"/>'}};
// the friends you share this place with
const lvaMates=()=>!!(M.bt&&csnIn()&&NET.list.some(p=>!p.sameTab));
// getting up from a machine is that machine's own business: its button knows what to pay out first
const lvaUp=()=>[...document.querySelectorAll('#msb button')].find(b=>!b.disabled&&/^(Get up|Stand up|起来|起身|站起来)$/.test(b.textContent.trim()));
function lvaRows(){const L=[],k=MG.k,add=(i,en,zh,f,c)=>L.push([i,tr(en,zh),f,c]);
 if(MR.on&&k==='mdr'){if(MR.act)add('up','Get up','站起来',()=>mrUp());
  if(MR.fl>=10)add('door','Out to the corridor','出房间，到走廊',()=>mrOutRoom());else if(MR.fl===1)add('lift','Down to the lobby','坐电梯到大堂',()=>mrLift())}
 else if(typeof IC!=='undefined'&&IC.on){if(IC.sit&&!/fight|land/.test(IC.sit.st))add('up','Get up','站起来',()=>icStand())}
 else{const b=lvaUp();if(b)add('up','Get up','站起来',()=>b.click())}
 if(lvaMates())add('off','Leave the friends, stay here','退出联机，自己留下',()=>lvaAlone());
 return L}
function lvaAlone(){const own=MR.on?MR.own:0,mine=MR.on?mrId():0,far=MR.on&&MR.fl>=10&&own!==mine;if(MR.on){if(typeof bgQuit!=='undefined')bgQuit();mrUp(1)}csnBye();NET.msg='';say(tr('You are on your own now.','现在只有你自己。'));/* the room of a friend is no longer open to you */if(far)mrTo(1,0,22.2,57.7,Math.PI/2)}
const lvaShut=()=>{LVA.e?.remove();LVA.e=null;$('mq')?.setAttribute('aria-expanded','false')};
// a small game that has not begun, or is over, holds nothing you could lose
const lvaAsk=()=>MG.on&&!(MG.over&&MG.k!=='mdr'&&MG.k!=='star')&&(!MG.wait||MR.on)&&MG.k!=='partyyacht';
function lvaOpen(go){if(LVA.e)return lvaShut();const w=el('div');w.id='lva';w.setAttribute('role','menu');for(const n of ['pointerdown','pointermove','pointerup','wheel'])w.addEventListener(n,e=>e.stopPropagation());
 const row=([i,t,f,c])=>{const b=el('button',c||'');b.setAttribute('role','menuitem');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${LVA.ic[i]}</svg>`;b.append(el('span','',t));b.onclick=e=>{e.stopPropagation();snd.click();lvaShut();f?.()};w.append(b)};
 const L=lvaRows();L.forEach(row);if(!L.length)row(['stay',tr('Stay here','继续留在这里'),null]);
 row(['home',WDK.on?tr('Leave this boat','不等了，离开这条船'):MG.k==='star'?tr('Off this ship','离开这艘船'):['mdr','ice','pier'].includes(MG.k)||!PLAY[MG.k].quit?tr('Leave, back to the front page','退出，回主页面'):tr('Leave here','离开这里'),()=>go(),'end']);
 $('miniv').append(w);LVA.e=w;const q=$('mq').getBoundingClientRect(),m=$('miniv').getBoundingClientRect();w.style.left=Math.max(8,q.left-m.left)+'px';w.style.top=q.bottom-m.top+8+'px';$('mq').setAttribute('aria-expanded','true')}
{const m=$('mq'),o=m.onclick;m.setAttribute('aria-haspopup','menu');m.onclick=e=>{if(!lvaAsk())return o.call(m,e);e?.stopPropagation?.();snd.click();lvaOpen(()=>o.call(m,e))};
 // a tap beside it closes it, and so does Escape
 addEventListener('pointerdown',e=>{if(LVA.e&&!LVA.e.contains(e.target)&&e.target!==m)lvaShut()},true);
 addEventListener('keydown',e=>{if(e.code==='Escape'&&LVA.e){e.preventDefault();e.stopImmediatePropagation();lvaShut()}},true);
 const c=miniClear;miniClear=function(){lvaShut();c()}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#lva{position:absolute;z-index:30;display:grid;gap:4px;padding:6px;border-radius:18px;background:rgba(32,14,52,.95);box-shadow:0 10px 30px rgba(12,4,24,.45);max-height:calc(100% - 80px);overflow:auto;animation:lva .16s ease-out}@keyframes lva{from{opacity:0;transform:translateY(-6px)}}#lva button{display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 20px 6px 12px;border:0;border-radius:13px;background:none;color:#fff1dc;font:600 17px/1.2 Barlow,"PingFang SC","Noto Sans SC",sans-serif;text-align:left;cursor:pointer}#lva button:first-child{background:#ff5410;color:#fff}#lva button.end{margin-top:5px;color:#e6cfe0;position:relative}#lva button.end::before{content:'';position:absolute;left:12px;right:12px;top:-5px;height:1px;background:rgba(255,241,220,.22)}#lva svg{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}@media(hover:hover){#lva button:not(:first-child):hover{background:rgba(255,241,220,.12)}}@media(prefers-reduced-motion:reduce){#lva{animation:none}}`}));
