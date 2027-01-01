// ───────── The way out ───────── "Leave" at the top left used to throw you straight back to the front page, and people pressed it to get up from a chair or to go out of a room (Rick, Dec 29).
// Now it asks where to: up from the seat, out of the room, away from the friends, or home. Only what applies is on the list, the nearest first
const LVA={e:null,ic:{
 /* a little one that hops off its stool (Rick, Dec 31) */up:'<g fill="currentColor" stroke="none"><circle cx="12" cy="6.300" r="4.300"/><path d="M8.900 11.300h6.200c.9 0 1.500.7 1.300 1.600l-.9 4.500c-.1.500-.5.8-1 .8h-.6l-.3-2.100h-3.200l-.3 2.100h-.6c-.5 0-.9-.3-1-.8l-.9-4.500c-.2-.9.4-1.600 1.300-1.600z"/></g><g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M8.600 12.600L4.700 8.900M15.400 12.600l3.900-3.700"/></g><g fill="none" stroke="#2a1238" stroke-linecap="round"><path d="M10.500 5.900v.2M13.500 5.900v.2" stroke-width="1.500"/><path d="M10.700 7.900c.8.8 1.800.8 2.600 0" stroke-width=".9"/></g><rect x="5.500" y="20" width="13" height="3" rx="1.500" fill="#ffa548" stroke="none"/><path d="M3.300 14.800v2.400M20.700 14.800v2.400" fill="none" stroke="#ffa548" stroke-width="1.600" stroke-linecap="round"/>',
 set:'<path d="M10.1 5.3L10.4 2.7L13.6 2.7L13.9 5.3L15.5 5.9L17.4 4.3L19.7 6.6L18.1 8.5L18.7 10.1L21.3 10.4L21.3 13.6L18.7 13.9L18.1 15.5L19.7 17.4L17.4 19.7L15.5 18.1L13.9 18.7L13.6 21.3L10.4 21.3L10.1 18.7L8.5 18.1L6.6 19.7L4.3 17.4L5.9 15.5L5.3 13.9L2.7 13.6L2.7 10.4L5.3 10.1L5.9 8.5L4.3 6.6L6.6 4.3L8.5 5.9z"/><circle cx="12" cy="12" r="3"/>',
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
 /* the settings, the same ones as on the fishing screen, from every place (Rick, Dec 31) */add('set','Settings','设置',()=>panel('set'));
 return L}
function lvaAlone(){const own=MR.on?MR.own:0,mine=MR.on?mrId():0,far=MR.on&&MR.fl>=10&&own!==mine;if(MR.on){if(typeof bgQuit!=='undefined')bgQuit();mrUp(1)}csnBye();NET.msg='';say(tr('You are on your own now.','现在只有你自己。'));/* the room of a friend is no longer open to you */if(far)mrTo(1,0,22.2,57.7,Math.PI/2)}
const lvaShut=()=>{LVA.e?.remove();LVA.e=null;$('mq')?.setAttribute('aria-expanded','false')};
// a small game that has not begun, or is over, holds nothing you could lose
const lvaAsk=()=>MG.on&&!(MG.over&&MG.k!=='mdr'&&MG.k!=='star')&&(!MG.wait||MR.on)&&MG.k!=='partyyacht';
function lvaOpen(go){if(LVA.e)return lvaShut();const w=el('div');w.id='lva';w.setAttribute('role','menu');for(const n of ['pointerdown','pointermove','pointerup','wheel'])w.addEventListener(n,e=>e.stopPropagation());
 const row=([i,t,f,c])=>{const b=el('button',c||'');b.setAttribute('role','menuitem');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${LVA.ic[i]}</svg>`;b.append(el('span','',t));b.onclick=e=>{e.stopPropagation();snd.click();lvaShut();f?.()};w.append(b)};
 const L=lvaRows();L.filter(r=>r[0]!=='set').forEach(row);if(L.length<2)row(['stay',tr('Stay here','继续留在这里'),null]);
 /* not where the gear is in sight (99zy6) */if(!GTR.on)row(L.find(r=>r[0]==='set'));row(['home',WDK.on?tr('Leave this boat','不等了，离开这条船'):MG.k==='star'?tr('Off this ship','离开这艘船'):['mdr','ice','pier'].includes(MG.k)||!PLAY[MG.k].quit?tr('Leave, back to the front page','退出，回主页面'):tr('Leave here','离开这里'),()=>go(),'end']);
 $('miniv').append(w);LVA.e=w;const q=$('mq').getBoundingClientRect(),m=$('miniv').getBoundingClientRect();w.style.left=Math.max(8,q.left-m.left)+'px';w.style.top=q.bottom-m.top+8+'px';$('mq').setAttribute('aria-expanded','true')}
{const m=$('mq'),o=m.onclick;m.setAttribute('aria-haspopup','menu');m.onclick=e=>{if(!lvaAsk())return o.call(m,e);e?.stopPropagation?.();snd.click();lvaOpen(()=>o.call(m,e))};
 // a tap beside it closes it, and so does Escape
 addEventListener('pointerdown',e=>{if(LVA.e&&!LVA.e.contains(e.target)&&e.target!==m)lvaShut()},true);
 addEventListener('keydown',e=>{if(e.code==='Escape'&&LVA.e){e.preventDefault();e.stopImmediatePropagation();lvaShut()}},true);
 const c=miniClear;miniClear=function(){lvaShut();c()}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#lva{position:absolute;z-index:30;display:grid;gap:4px;padding:6px;border-radius:18px;background:rgba(32,14,52,.95);box-shadow:0 10px 30px rgba(12,4,24,.45);max-height:calc(100% - 80px);overflow:auto;animation:lva .16s ease-out}@keyframes lva{from{opacity:0;transform:translateY(-6px)}}#lva button{display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 20px 6px 12px;border:0;border-radius:13px;background:none;color:#fff1dc;font:600 17px/1.2 Barlow,"PingFang SC","Noto Sans SC",sans-serif;text-align:left;cursor:pointer}#lva button:first-child{background:#ff5410;color:#fff}#lva button.end{margin-top:5px;color:#e6cfe0;position:relative}#lva button.end::before{content:'';position:absolute;left:12px;right:12px;top:-5px;height:1px;background:rgba(255,241,220,.22)}#lva svg{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}@media(hover:hover){#lva button:not(:first-child):hover{background:rgba(255,241,220,.12)}}@media(prefers-reduced-motion:reduce){#lva{animation:none}}`}));
