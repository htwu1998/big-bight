// ───────── Seeing each other ───────── where your friends walk, what their hands are doing, a wave, and words over their heads. Boat code friends only; nothing is kept
// lv = [0 at the rail, 1 on the dock, 2 walking about the boat; x, y, z, heading, hands]. gx = [gesture, when]. tx = {t, n}: what you said and when. ps, fh, gp: the photo together (86c)
const LV={g:null,x:null,hold:0,at:0,seen:new Map(),bub:new Map(),log:[],msg:''};
const WDK={on:0},GP={on:0,call:null,ps:null,fh:null};   // the dock where you wait (86b), the photo (86c)
// hands: 4 a drink, 5 a selfie, 6 the glasses, 7 the hose, 8 a fish, 9 the net, 10 dancing, 11 a rod on the dock, 13 sitting
// 14 lying down, 12 holding on (88), 15 at the rod holder (88h)
const lvAct=()=>RH.an?15:LAN.on?9:G.mode==='card'&&G.catch?8:FRE.on?CB.sit?CB.sit.u.k==='bed'?14:13:bwAct()||(FRE.dr?4:FRE.self?5:FRE.glass?6:DKW.on?7:LV.hold):0;
const lvR=v=>Math.round(v*20)/20;
function lvPos(){if(WDK.on)return[1,lvR(WDK.x),0,lvR(WDK.z),lvR(nrm(WDK.h)),WDK.act||0];if(!M.bt||!G.on||PY.on)return null;const a=lvAct();if(FRE.on&&CB.sit){const [x,z,ry,h]=CB.sit.u.s,y=(CB.on?CBR[CB.k].d:ALU[G.boat].d);return a===14?[2,lvR(x),lvR(y+h+.10),lvR(CB.on?Math.min(z+1.66,CBR[CB.k].z1-.18):z+1.66),lvR(Math.PI),a]:[2,lvR(x),lvR(y+h-.51),lvR(z),lvR(nrm(-ry)),a]}return FRE.on?[2,lvR(FRE.x),lvR(FRE.y),lvR(FRE.z),lvR(nrm(FRE.yaw)),a]:a?[0,0,0,0,0,a]:null}
const lvHost=()=>!!M.bt&&!G.on&&!PY.on;
// before the boat leaves nobody is on it yet, so the name, the clothes and where the captain wants to go are told from here
function lvAll(){const o={lv:lvPos(),gx:LV.g,tx:LV.x,gp:GP.call,ps:GP.ps,fh:GP.fh};if(NET.want||lvHost()){o.nm=tidy(S.nick)||null;o.lk=packLook()}if(lvHost())o.tr={p:S.place,s:0,b:boatFor(PLACES[S.place]),h:Math.round(S.hour*20)/20,mo:S.month,oc:'',w:null};return o}
// one message for everything that changed. Walking and looking about go out five times a second at most, words and waves at once
const LVS=new Set([...STAND,'lv','ps']);
netSend=()=>{if(!NET.up)return;const on=NET.me.bt===NET.code&&!!NET.me.bt;if(!on&&!NET.want&&!lvHost())return;const o={...lvAll(),...(on?NET.me:{})},alone=NET.list.every(p=>p.sameTab||p.presence.aw),d={},now=Date.now();let n=0,quick=0;
 for(const k in o){if(k==='j'||alone&&LVS.has(k))continue;const s=JSON.stringify(o[k]);if(NET.sent[k]!==s){d[k]=o[k];n++;if(!LVS.has(k))quick=1}}
 if(!n||!quick&&now-LV.at<170)return;LV.at=now;for(const k in d)NET.sent[k]=JSON.stringify(d[k]);netPut(d)};
{const p0=pub;pub=function(){p0();netSend()}}
// ── what somebody did just now ──
const LVG=[['Wave','挥手','👋'],['Cheer','欢呼','🙌'],['Thumbs up','点赞','👍'],['Dance','跳舞','💃'],['Point at the water','指海面','👉']],LVT=[2.8,2.6,2.4,9,2.6];
const lvMates=()=>NET.list.filter(p=>!p.sameTab);
const lvOpen=()=>NET.list.some(p=>pz(p).hn>=0);   // strangers on an open boat: no typing there
function lvBub(id,t){LV.bub.get(id)?.s?.removeFromParent();LV.bub.set(id,{t,u:performance.now()+4200+t.length*130,s:null})}
function lvHear(){const live=new Set();for(const p of lvMates()){const q=pz(p),id=p.peer;live.add(id);let s=LV.seen.get(id);const g=Array.isArray(q.gx)?num(q.gx[1],0,9e15):0,x=q.tx&&typeof q.tx==='object'?num(q.tx.n,0,9e15):0;if(!s){LV.seen.set(id,{g,x});continue}
  if(g!==s.g){s.g=g;if(g){s.gx={k:num(q.gx[0],0,LVG.length-1)|0,t:0};if(s.gx.k===1)snd.tone(720,.10,'triangle',.05,980)}}
  if(x!==s.x){s.x=x;const t=lvTidy(q.tx?.t);if(t&&!(q.hn>=0)){lvBub(id,t);lvLog(nameOf(p),t);snd.tone(940,.05,'sine',.06,1180)}}}
 for(const id of LV.seen.keys())if(!live.has(id)){LV.seen.delete(id);LV.bub.get(id)?.s?.removeFromParent();LV.bub.delete(id)}}
const lvTidy=s=>[...String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200c\u200e-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g,'').trim()].slice(0,40).join('');
{const n0=netNews;netNews=()=>{n0();lvHear();wtHear();gpHear()}}
const lvDo=k=>{LV.g=[k,Date.now()];LV.me={k,t:0};snd.click();pub()};
function lvSay(t){t=lvTidy(t);if(!t||lvOpen())return false;const now=Date.now();if(LV.x&&now-LV.x.n<700)return false;LV.x={t,n:now};lvBub('me',t);lvLog(tr('You','你'),t);pub();return true}
// the last few lines, for whoever looked away
function lvLog(who,t){if(G.on&&!WDK.on)return feed(`${who}${tr(': ','：')}${t}`);const w=lvLogAt();if(!w)return;const p=el('p');p.append(el('b','',who),el('span','',t));w.append(p);while(w.children.length>4)w.firstChild.remove();setTimeout(()=>p.classList.add('off'),14e3)}
function lvLogAt(){const h=WDK.on?$('miniv'):RIDE.on?$('filmv'):null;if(!h)return null;let w=$('lvl');if(!w||w.parentElement!==h){w?.remove();w=el('div');w.id='lvl';w.setAttribute('aria-live','polite');h.append(w)}return w}
// ── typing ── a bar that stays above the keyboard, with a few lines you can just tap
const LVLN=()=>G.on?[['Fish on!','中鱼了！'],['Nice one!','漂亮！'],['Come look at this','快来看这个'],['Photo?','合个影？']]:[['I’m here!','我到了！'],['Ready when you are','可以出发了'],['Two minutes','等我两分钟'],['What are we fishing for?','今天钓什么？']];
function lvTalk(){if($('lvt'))return lvShut();const w=el('div'),f=el('form'),i=el('input'),b=el('button','go',tr('Say','说')),q=el('div','q');w.id='lvt';i.id='lvi';i.maxLength=40;i.autocomplete='off';i.enterKeyHint='send';i.placeholder=tr('Say something, it shows over your head','说点什么，会出现在你头上');i.setAttribute('aria-label',i.placeholder);b.type='submit';f.append(i,b);
 for(const t of LVLN()){const c=el('button','',tr(...t));c.type='button';c.onclick=()=>{lvSay(tr(...t));lvShut()};q.append(c)}w.append(q,f);f.onsubmit=e=>{e.preventDefault();if(lvSay(i.value)||!i.value.trim())lvShut()};
 for(const n of ['pointerdown','pointermove','pointerup','touchstart'])w.addEventListener(n,e=>e.stopPropagation());for(const n of ['keydown','keyup'])w.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&e.key==='Escape')lvShut()});
 document.body.append(w);const v=window.visualViewport,fit=()=>{if(!w.isConnected){v?.removeEventListener('resize',fit);v?.removeEventListener('scroll',fit);return}w.style.bottom=(v?Math.max(0,innerHeight-v.height-v.offsetTop):0)+'px'};v?.addEventListener('resize',fit);v?.addEventListener('scroll',fit);fit();i.focus()}
function lvShut(){$('lvt')?.remove()}
// ── words over a head ──
function lvBubble(t){const F='600 30px Barlow,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif',c=canv(16,16),x=c.getContext('2d');x.font=F;const L=[];let a='';for(const w of t.match(/[\u2e80-\uffff]|[^\s\u2e80-\uffff]+\s*|\s+/g)||[t]){if(a&&x.measureText(a+w).width>330){L.push(a);a=''}a+=w}L.push(a);const n=Math.min(4,L.length),wd=Math.min(380,Math.max(...L.map(l=>x.measureText(l).width))+36),W=Math.ceil(wd)+8,H=n*38+40;c.width=W;c.height=H;const y=c.getContext('2d');y.font=F;y.fillStyle='#fffaf0';y.strokeStyle='rgba(20,30,40,.35)';y.lineWidth=2;y.beginPath();y.roundRect?y.roundRect(4,4,W-8,H-24,16):y.rect(4,4,W-8,H-24);y.fill();y.stroke();y.beginPath();y.moveTo(W/2-11,H-21);y.lineTo(W/2,H-3);y.lineTo(W/2+11,H-21);y.fill();y.fillStyle='#1b1230';y.textAlign='center';y.textBaseline='middle';L.slice(0,n).forEach((l,i)=>y.fillText(l.trim(),W/2,4+20+i*38,W-20));
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T,depthTest:false,fog:false,toneMapped:false}));s.userData={w:W/200,h:H/200,keep:1};s.renderOrder=32;s.center.set(.5,0);return s}
function lvBubAt(g,id,d,y=2.16){const b=LV.bub.get(id);if(!b)return;if(performance.now()>b.u){if(b.s){b.s.removeFromParent();b.s.material.map.dispose();b.s.material.dispose()}LV.bub.delete(id);return}b.s??=lvBubble(b.t);if(b.s.parent!==g)g.add(b.s);/* never wider than a phone held upright */const W=typeof MG!=='undefined'&&MG.on&&MG.cam||cam,k=Math.min(clamp(d/4.2,.4,2.6),Math.max(.12,d*1.8*Math.tan((W?.fov||60)*Math.PI/360)*(W?.aspect||1)/b.s.userData.w))/(g.scale.x||1);b.s.scale.set(b.s.userData.w*k,b.s.userData.h*k,1);b.s.position.y=y}
// ── things in the hand ── made once and shared
const LVP={},lvMat=(c,o)=>LVP['m'+c]||(LVP['m'+c]=(m=>{m.userData.keep=1;return m})(std(c,{roughness:.5,...o})));
function lvProp(k){const g=LVP[k]||(LVP[k]=(g=>{const p=(q,c,x=0,y=0,z=0,o)=>{q.userData.keep=1;const m=add(g,q,lvMat(c,o),x,y,z);m.userData.keep=1;return m},cy=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
  if(k===4){p(cy(.033,.033,.115,18),'#c8322b');p(cy(.026,.032,.012,18),'#d5dadd',0,.063,0,{metalness:.9,roughness:.3})}
  else if(k===5){p(new THREE.BoxGeometry(.078,.158,.009),'#14191d');p(new THREE.PlaneGeometry(.070,.148),'#9fc4d8',0,0,.0052)}
  else if(k===6)for(const s of [1,-1]){p(cy(.026,.032,.13).rotateX(Math.PI/2),'#1b2126',s*.034,0,-.03);p(cy(.021,.021,.03).rotateX(Math.PI/2),'#2c353b',s*.034,0,.05)}
  else if(k===7){p(cy(.016,.024,.16).rotateX(Math.PI/2),'#e0702a',0,0,-.06);p(cy(.013,.013,.5).rotateX(1.1),'#2f7f5a',0,-.12,.22);p(cy(.10,.006,1.7,10).rotateX(Math.PI/2+.16),'#e6f6ff',0,-.14,-.98,{transparent:true,opacity:.34,depthWrite:false})}
  else if(k===9){p(cy(.014,.014,1.7).rotateX(Math.PI/2),'#cfd6d9',0,0,-.55,{metalness:.7});p(new THREE.TorusGeometry(.25,.012,8,28).rotateX(Math.PI/2),'#dfe5e7',0,0,-1.65,{metalness:.7});p(new THREE.SphereGeometry(.245,16,7,0,6.29,Math.PI/2,Math.PI/2).scale(1,1.2,1),'#cfe3e3',0,0,-1.65,{transparent:true,opacity:.42,side:THREE.DoubleSide,wireframe:true})}
  else if(k===11){p(cy(.0035,.012,2.1,8).translate(0,.78,0),'#20485c');p(cy(.017,.018,.34,12),'#2a2d2f',0,-.02,0);p(cy(.034,.034,.05,18).rotateZ(Math.PI/2),'#c8a450',0,.08,.045,{metalness:.8})}
  return g})(new THREE.Group()));return g.clone()}
function lvHold(m,k,f){const key=k+(f?f.k+f.w:'');if(m.pk!==key){m.pr?.removeFromParent();m.pr=null;m.pk=key;const h=m.g.userData.rig.root.parent;if(k===8&&f){const c=swimClone(f.k);c.userData.own.uAm.value=.02;c.visible=true;c.traverse(o=>{o.userData={...o.userData,keep:1}});c.scale.setScalar(inches(f.k,f.w)*.0254/(h.scale.x||1));m.pr=c;h.add(c)}else if(LVK.has(k)){m.pr=lvProp(k);h.add(m.pr)}}return m.pr}
const LVK=new Set([4,5,6,7,9,11]);
// ── how somebody looks from outside ── m = {g, t:{h}, v, act}. The legs come from walking or sitting, the arms from what they are doing
// from one thing to the next without a jump: the pose it had melts into the new one
function lvPose(m,dt,a=0,f=null){const r=m.g.userData.rig;if(!r)return;const h=m.g.rotation.y,tn=dt?Math.abs(nrm(h-(m.lh??h)))/dt:0;m.lh=h;m.tn=lerp(m.tn||0,Math.min(tn,3),1-Math.exp(-dt*9));r.sd??=1+Math.random()*17;r.eye=m.eye||null;r.eyg=m.g;const v=m.v||0,go=Math.max(v,m.tn>.45?.30+.12*m.tn:0),K=(go>.12?'w':'i')+(m.gx?'g'+m.gx.k:'a'+a);
 if(m.K!==K&&m.K!==undefined){m.bq=r.b.map(b=>b.quaternion.clone());m.bp=r.root.position.clone();m.bu=0}m.K=K;m.v=go;lvPose0(m,dt,a,f,go<=.12);m.v=v;
 if(m.bq){m.bu+=dt/.38;const u=smooth3(0,1,m.bu);if(u>=1)m.bq=null;else{r.b.forEach((b,i)=>b.quaternion.copy(_qa.copy(m.bq[i]).slerp(b.quaternion,u)));r.root.position.lerpVectors(m.bp,r.root.position.clone(),u)}}}
// nobody talks with their hands when there is nobody there
const LVSIT=[['lap','lap'],['lap','talk','lap','talk']],LVSTD=[['rest','hip','clasp','rest','chin','hip'],undefined];
function lvPose0(m,dt,a,f,idle){const g=m.g,r=g.userData.rig;if(!r)return;if(a===14){lvHold(m,0);m.ph0??=Math.random()*9;m.t??={k:0,h:0};m.t.k=3;return ynPose(m,dt)}m.ph??=0;m.ph0??=Math.random()*9;m.v??=0;m.t??={k:0,h:0};const T=U.uT.value+m.ph0,q=m.gx;let e=-1;if(q){q.t+=dt;if(q.t>LVT[q.k]){m.gx=null;if(m.s)m.s.gx=null}else e=q.k}
 const big=f&&(!SP[f.k]||inches(f.k,f.w)*.0254>1.5);if(a===8&&(!f||big))a=0;const dance=(a===10||e===3)&&m.v<.35;
 if(dance){r.ds=m.ds??=Math.random()*6|0;lvHold(m,0);bodyDance(r,T);return}if(r.root.quaternion.y)r.root.quaternion.identity();
 m.t.k=a===13?1:0;if(idle&&!f){g.rotation.order='YXZ';g.rotation.x=0;m.t.k?aSit(r,T,{h:.51,N:LVSIT[m.eye?1:0]}):aStand(r,T,LVSTD[m.eye||!m.w?1:0])}else ynPose(m,dt);const A=(s,p,pole,d,n,c=.35,th=.3)=>{r.reach(s+' UpperArm',s+' Forearm',s+' Hand',p,pole);r.hand(s,d,n,c,th)},P=lvHold(m,e>=0?0:a,f),W=Math.sin(T*9),at=(s,x,y,z)=>{const h=r.p[r.i(s+' Hand')];P?.position.set(h.x+x,h.y+y,h.z+z)};
 if(e===0){/* a body made from pictures keeps the elbow open: a thick sleeve does not fold that far */const o=g.userData.lady?1:0;A('R',V3(.34+.12*o+.09*W,1.66-.13*o-(a===13?.36:0),-.12-.13*o),V3(.8,-.7,.1),V3(.12+.35*W,1,-.05),V3(0,0,-1),.10,.05)}
 else if(e===1){for(const s of 'LR'){const k=s==='L'?-1:1;A(s,V3(k*.27,1.78+.06*Math.abs(W),-.10),V3(k,-.3,.2),V3(k*.2,1,0),V3(0,0,-1),.12,.05)}}
 else if(e===2)gestHand(r,'R','up');
 else if(a===15){const u=(Math.sin(T*2.6)+1)/2;A('R',V3(.13,1.02+.14*u,-.46),V3(.8,-.6,.4),V3(-.2,.1,-1),V3(-1,0,0),1.1,.7);A('L',V3(-.05,1.16+.16*u,-.52),V3(-.8,-.6,.3),V3(.6,.1,-1),V3(.2,-1,0),1.1,.7)}
 else if(e===4)A('R',V3(.24,1.42,-.52),V3(.8,-.6,.3),V3(-.02,.06,-1),V3(-1,-.2,0),[.05,1.35,1.4,1.45],.9);
 else if(a===4){const u=smooth3(.2,.5,(T*.22)%1)*(1-smooth3(.72,.92,(T*.22)%1));A('R',V3(lerp(.24,.075,u),lerp(1.12,1.50,u),lerp(-.30,-.20,u)),V3(.9,-.6,.1),V3(-.5,.15,-1),V3(-.9,0,.4),.85,.6);if(P){at('R',-.045,.03,-.07);P.rotation.set(u*.95,0,0)}}
 else if(a===5){A('R',V3(.30,1.46,-.52),V3(.8,-.7,.2),V3(.05,.25,-1),V3(-.4,-1,0),.45,.3);if(P){at('R',-.01,.09,-.09);P.rotation.set(-.12,.18,0)}}
 else if(a===6){for(const s of 'LR'){const k=s==='L'?-1:1;A(s,V3(k*.095,1.545,-.17),V3(k,-.75,-.1),V3(-k*.25,.55,-1),V3(-k,0,.2),.75,.4)}if(P){P.position.set(0,1.625,-.19);P.rotation.set(0,0,0)}}
 else if(a===7){A('R',V3(.20,1.12,-.40),V3(.8,-.6,.4),V3(-.1,-.15,-1),V3(-1,0,0),.95,.6);A('L',V3(.02,1.02,-.30),V3(-.8,-.6,.3),V3(.6,-.1,-1),V3(.2,1,0),.9,.5);if(P){at('R',-.02,.01,-.09);P.rotation.set(-.10+.06*Math.sin(T*2),.22*Math.sin(T*1.3),0)}}
 else if(a===8&&P){const D=P.userData,L=P.scale.x,h=(ART[f.k]?.h||.4)*L,w=clamp(L*.24,.055,.3),y=1.06,z=-.38-Math.min(.1,h*.12);for(const s of 'LR'){const k=s==='L'?-1:1;A(s,V3(k*w,y-.012,z+.085),V3(k*.8,-.75,.55),V3(-k*.12,.02,-1),V3(0,1,.05),[.22,.25,.28,.3],.12)}P.position.set((D.len/2-(D.bill?D.bill*1.2:0))*L,y+h*.42+.03,z);P.rotation.set(0,0,0)}
 else if(a===9){A('R',V3(.22,1.27,-.10),V3(.9,-.3,.6),V3(-.1,-.3,-1),V3(-1,.1,0),1.05,.7);A('L',V3(.10,1.19,-.44),V3(-.8,-.7,.2),V3(.7,-.2,-1),V3(.3,-1,0),1.05,.7);if(P){P.position.set(.13,1.20,-.36);P.rotation.set(-.34+.05*Math.sin(T*3),.05,0)}}
 else if(a===11){A('R',V3(.10,1.04,-.24),V3(.8,-.6,.5),V3(-.3,.1,-1),V3(-1,0,0),1.05,.7);A('L',V3(-.04,1.12,-.40),V3(-.8,-.7,.2),V3(.7,.1,-1),V3(.3,-1,0),1.0,.7);if(P){P.position.set(.03,1.10,-.33);P.rotation.set(-1.02+.03*Math.sin(T*1.6),0,0)}}
 else return;r.done()}
// ── friends on the boat you share ──
{const d0=drawMates;drawMates=dt=>{d0(dt);for(const [id,m] of M.mates){const q=m.p&&pz(m.p);if(!q||q.md===7)continue;const L=Array.isArray(q.lv)?q.lv:[],pl=num(L[0],0,2)|0,a=num(L[5],0,20)|0,w=m.lv||(m.lv={t:{k:0,h:0}}),s=LV.seen.get(id),u=m.g.userData;if(w.g!==m.g){w.g=m.g;w.pk='';w.pr=null}
  if(s?.gx&&w.gx!==s.gx)w.gx=s.gx;w.s=s;const go=pl===2||a||w.gx,k=1-Math.exp(-dt*8);
  if(pl===2){const x=num(L[1],-30,30),y=num(L[2],-3,14),z=num(L[3],-40,40),h=-num(L[4],-7,7),x0=w.x??m.g.position.x,z0=w.z??m.g.position.z;if(w.x===undefined||Math.hypot(x-x0,z-z0)>6){w.x=w.x===undefined?x0:x;w.z=w.z===undefined?z0:z;w.y=m.g.position.y;w.h=m.g.rotation.y}
   [w.x,w.z]=bwGo(w,x,z,y,k,dt);w.y=lerp(w.y,y,k);w.h+=nrm(h-w.h)*k;w.v=lerp(w.v||0,Math.min(2.6,Math.hypot(w.x-x0,w.z-z0)/Math.max(.001,dt)),1-Math.exp(-dt*7));m.g.position.set(w.x,w.y,w.z);m.g.rotation.y=w.h;m.h=-w.h}else{w.x=w.z=undefined;w.v=0;/* on the way to another place at the rail: up and down with the deck, and holding on along the side */if(m.way?.length&&m.hy!==undefined){m.g.position.y=BOATS[G.boat].deck+m.hy;if(m.sd&&!go){if(u.rm)u.rm.visible=u.ln.visible=false;lvPose(w,dt,12);w.pk='h';if(LV.bub.has(id)){m.g.getWorldPosition(_mv);lvBubAt(m.g,id,_mv.distanceTo(cam.position),2.20)}continue}}}
  if(u.rm)u.rm.visible=u.ln.visible=!go;if(go&&m.g.visible)lvPose(w,dt,a,a===8&&dfCa(q)||catchOK(q.ct&&{...q.ct,n:1}));else if(!go&&w.pk){lvHold(w,0);m.g.rotation.x=0}
  if(LV.bub.has(id)){m.g.getWorldPosition(_mv);lvBubAt(m.g,id,_mv.distanceTo(cam.position),2.20)}}}}
// ── the button while you walk about ──
Object.assign(HIC,{talk:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'});
function lvMenu(){const o=$('lvm');if(o)return o.remove();snd.click();const w=el('div','pop');w.id='lvm';const r=el('div','r'),b=(t,f,c='')=>{const q=el('button',c,t);q.onclick=()=>{w.remove();f()};return q};w.append(el('h3','',tr('With your friends','和朋友互动')));if(!lvOpen())r.append(b('💬 '+tr('Say something','说句话'),lvTalk,'on'));LVG.forEach((g,i)=>r.append(b(g[2]+' '+tr(g[0],g[1]),()=>{lvDo(i);feed(tr('You: ','你：')+tr(g[0],g[1]))})));if(gpCan())r.append(b('📷 '+tr('Everybody, photo!','来，大家合影！'),gpCall,'on'));w.append(r);$('fishv').append(w);for(const n of ['pointerdown','click'])w.addEventListener(n,e=>e.stopPropagation())}
{const u0=freUi;freUi=()=>{u0();const B=$('frb');if(!FRE.on||FRE.self||!B||!M.bt||aboard().length<2)return;const b=el('button','gl');b.id='fr-k';b.innerHTML=hic('talk')+`<span>${tr('Friends','互动')}</span>`;b.setAttribute('aria-label',tr('Talk and wave','说话和动作'));b.title=tr('Talk and wave','说话和动作');b.onclick=e=>{e.stopPropagation();lvMenu()};B.prepend(b)};
 let n=0;const h0=hear;hear=ch=>{h0(ch);const k=aboard().length;if(k!==n){n=k;if(FRE.on)freUi()}};if(NET.hear)NET.hear=()=>hear();const f0=freOff;freOff=q=>{$('lvm')?.remove();LV.hold=0;return f0(q)}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#lvt{position:fixed;left:0;right:0;bottom:0;z-index:60;display:grid;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(32,14,52,.92)}#lvt form{display:flex;gap:8px;max-width:620px;width:100%;margin:0 auto}#lvt input{flex:1;min-width:0;min-height:48px;border:0;border-radius:12px;padding:0 14px;background:#fffaf0;color:#1b1230;font:600 17px/1 Barlow,"PingFang SC","Noto Sans SC",sans-serif}#lvt .q{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;max-width:620px;width:100%;margin:0 auto}#lvt .q button{flex:none;min-height:40px;padding:0 13px;border-radius:20px;background:rgba(255,255,255,.14);color:#fff;font:600 15px/1 Barlow,"PingFang SC",sans-serif;cursor:pointer}
#lvl{position:absolute;left:calc(14px + var(--sl,0px));top:calc(64px + env(safe-area-inset-top,0px));display:grid;gap:4px;max-width:min(300px,52vw);pointer-events:none;z-index:2}#lvl p{margin:0;justify-self:start;padding:5px 10px;border-radius:10px;background:rgba(32,14,52,.66);color:#fff;font:500 15px/1.3 Barlow,"PingFang SC","Noto Sans SC",sans-serif;overflow-wrap:anywhere;transition:opacity 1s}#lvl p.off{opacity:0}#lvl b{margin-right:7px;color:#ffb27a}
#lvm{bottom:auto!important;top:50%;transform:translateY(-50%);z-index:4;color:var(--ink);max-width:420px!important}#lvm h3{margin:0 0 8px;font:700 22px/1.1 var(--cond),"PingFang SC",sans-serif}#lvm .r{display:grid;grid-template-columns:1fr 1fr;gap:7px}#lvm .r button{min-height:48px;border-radius:11px;background:#fff;color:var(--ink);font:700 16px/1.15 Barlow,"PingFang SC",sans-serif;padding:4px 8px;cursor:pointer}#lvm .r .on{background:var(--gari,#ff8a3c)}`}));
