// ───────── Tap a friend ───────── the people aboard were scenery you could only wave at from a menu three taps away. Now: tap the person, or walk up to them, and the things you would do face to face are right there — a wave, a cheer, a word, the net when their fish is up, a photo when the moment is good. And when a friend lands one, one tap cheers them while the moment is still warm. Nothing new goes over the wire: it is all the gestures, words, net and photo calls the boat already carries (86, 99zb, 86c)
const MT={n:new Map(),last:new Map(),tm:0};
const mtShut=()=>$('mtap')?.remove(),mtHide=()=>{const b=$('mcp');if(b)b.hidden=true;clearTimeout(MT.tm)};
// ── the cheer, and the pill that offers it ──
function mtCheer(id){mtHide();lvDo(1);if(!lvOpen())lvSay(tr('Nice one!','漂亮！'))}
function mtCheerShow(id){const m=M.mates.get(id);if(!m?.p)return;let b=$('mcp');if(!b){b=el('button');b.id='mcp';b.hidden=true;b.innerHTML='<b></b>';b.onclick=e=>{e.stopPropagation();const i=b.dataset.id;mtHide();if(i)mtCheer(i)};$('fishv').append(b)}
 const q=pz(m.p),c=catchOK(q.ct);b.dataset.id=id;b.lastChild.textContent=tr(`🙌 ${nameOf(m.p)}: ${c?lbs(c.w)+' '+lc(SP[c.k].n):''} — tap to cheer`,`🙌 ${nameOf(m.p)}：${c?SP[c.k].n+' '+lbs(c.w):''} — 点一下欢呼`);b.hidden=false;clearTimeout(MT.tm);MT.tm=setTimeout(mtHide,9000)}
// a catch is news the moment it lands: watch the counts hear() keeps, and offer the cheer once, briefly
{const h0=hear;hear=ch=>{h0(ch);if(!M.bt)return;const live=new Set();for(const [id,m] of M.mates){live.add(id);const c=m.ct||0,was=MT.n.get(id);MT.n.set(id,c);if(was===undefined||c<=was)continue;MT.last.set(id,Date.now());const q=m.p&&pz(m.p);if(!q||blkHas(q.pc)||q.aw)continue;if(!G.on||GP.on||FRE.self||/^(fight|land|card)$/.test(G.mode))continue;mtCheerShow(id)}for(const id of[...MT.n.keys()])if(!live.has(id)){MT.n.delete(id);MT.last.delete(id)}}}
// ── the person menu ──
function mtOpen(id){const m=M.mates.get(id),p=m?.p;if(!p||p.sameTab)return;mtShut();mtHide();snd.click();const q=pz(p),w=el('div','pop');w.id='mtap';w.setAttribute('role','dialog');w.setAttribute('aria-label',nameOf(p));
 const hd=el('div','hd'),c=el('canvas'),tx=el('div');tx.append(el('b','',nameOf(p)+(p===captain()?tr(', captain','，船长'):'')),el('small','',cmWhere(p)));hd.append(c,tx);w.append(hd);later(()=>c.isConnected&&drawMe(c,1,lookOf(q.lk)));
 const g=blkHas(q.pc)?null:catchOK(q.bg&&{...q.bg,n:1});w.append(el('p','note',g?tr(`Best so far: ${lbs(g.w)} ${lc(SP[g.k].n)}`,`目前最大：${SP[g.k].n} ${lbs(g.w)}`):tr('No fish yet','还没有鱼')));
 const r=el('div','r'),b=(t,f,cls='')=>{const x=el('button',cls,t);x.onclick=e=>{e.stopPropagation();w.remove();f()};r.append(x);return x};
 LVG.slice(0,3).forEach((gg,i)=>b(gg[2]+' '+tr(gg[0],gg[1]),()=>{lvDo(i);feed(tr('You: ','你：')+tr(gg[0],gg[1]))}));
 const md=num(q.md,0,9)|0,help=typeof nhList==='function'?nhList().find(e=>e.id===id&&e.st<3&&!e.by):null;
 if(help&&nhFree())b(nhWord(help),()=>nhGo(help),'on');
 else if((md===3||md===5)&&!lvOpen())b(tr('Cheer them on','给他们加油'),()=>{lvDo(1);lvSay(tr('Fish on!','中鱼了！'))},'on');
 if(MT.last.get(id)&&Date.now()-MT.last.get(id)<6e4)b(tr('Nice one!','漂亮！'),()=>mtCheer(id),'on');
 if(!lvOpen())b('💬 '+tr('Say something','说句话'),lvTalk);
 if(gpCan())b('📷 '+tr('Everybody, photo!','来，大家合影！'),gpCall,'on');
 else if(!lvOpen())b('📷 '+tr('Ask for a photo','喊大家合影'),()=>lvSay(tr('Photo?','合个影？')));
 w.append(r);$('fishv').append(w);for(const n of ['pointerdown','click'])w.addEventListener(n,e=>e.stopPropagation())}
addEventListener('pointerdown',e=>{if($('mtap')&&!e.target.closest?.('#mtap'))mtShut()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('mtap'))mtShut()});
// ── tapping the person themselves ── a tap, not a drag: where their head is on the glass, nearest wins
const _mtv=V3();
function mtSpot(m){const g=m.g;if(!g||!g.visible||!g.parent)return null;g.getWorldPosition(_mtv);const d=_mtv.distanceTo(cam.position);if(d>40)return null;_mtv.y+=1.45*(g.scale.x||1);_mtv.project(cam);if(_mtv.z>1||_mtv.z<-1)return null;const r=$('cv').getBoundingClientRect();return{x:r.left+(_mtv.x+1)/2*r.width,y:r.top+(1-_mtv.y)/2*r.height}}
{let d=null;addEventListener('pointerdown',e=>{d=(e.target===$('cv')||e.target===window.cv)?[e.clientX,e.clientY,e.pointerId]:null},true);
 addEventListener('pointerup',e=>{const s=d;d=null;if(!s||e.pointerId!==s[2]||Math.hypot(e.clientX-s[0],e.clientY-s[1])>12)return;if(!G.on||!M.bt||open||GP.on||FRE.self||GUN.on||DRN.on||PY.on||!$('photo').hidden)return;let b=null,bd=68;for(const [id,m] of M.mates){if(!m.p||m.p.sameTab)continue;const q=pz(m.p);if(q.md===7||q.aw)continue;const s2=mtSpot(m);if(!s2)continue;const dd=Math.hypot(e.clientX-s2.x,e.clientY-s2.y);if(dd<bd){bd=dd;b=id}}if(b)mtOpen(b)},true)}
// ── and on foot: stand next to somebody and their name is the button ──
BW.acts.push(()=>{if(!M.bt)return null;let b=null,bd=1.8;for(const [id,m] of M.mates){if(!m.p||m.p.sameTab||!m.g?.visible)continue;const q=pz(m.p);if(q.md===7||q.aw||Math.abs(m.g.position.y-FRE.y)>2)continue;const d=Math.hypot(m.g.position.x-FRE.x,m.g.position.z-FRE.z);if(d<bd){bd=d;b=[id,m]}}return b?[['👋 '+nameOf(b[1].p),()=>mtOpen(b[0]),1]]:null});
document.head.append(Object.assign(document.createElement('style'),{textContent:`#mtap{z-index:9;top:calc(64px + env(safe-area-inset-top,0px));bottom:auto;right:12px;left:auto;width:min(330px,calc(100vw - 24px));max-height:calc(100% - 84px);overflow:auto;color:var(--ink)}#mtap .hd{display:flex;gap:10px;align-items:center;margin-bottom:6px}#mtap .hd canvas{width:46px;height:46px;border-radius:10px;flex:none}#mtap .hd b{display:block;font:700 19px/1.15 var(--cond),"PingFang SC",sans-serif}#mtap .hd small{font-size:14.5px;line-height:1.25;color:var(--soft)}#mtap .note{margin:0 0 9px}#mtap .r{display:grid;grid-template-columns:1fr 1fr;gap:7px}#mtap .r button{min-height:48px;border-radius:11px;background:#fff;color:var(--ink);font:700 16px/1.15 Barlow,"PingFang SC",sans-serif;padding:4px 8px;cursor:pointer}#mtap .r .on{background:var(--gari,#ff8a3c)}
#mcp{position:absolute;left:50%;transform:translateX(-50%);top:calc(152px + env(safe-area-inset-top));display:flex;align-items:center;min-height:46px;padding:0 18px;border-radius:23px;background:var(--gari);color:#241003;font:700 17px/1.15 var(--cond),"PingFang SC",sans-serif;cursor:pointer;white-space:nowrap;max-width:calc(100vw - 24px);z-index:2;pointer-events:auto}#mcp[hidden]{display:none}@media(max-width:480px){#mcp{top:calc(204px + env(safe-area-inset-top))}}`}));
