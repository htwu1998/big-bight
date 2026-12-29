// ───────── Stuck? ───────── wherever you walk about: push the stick for two seconds without getting anywhere and a button comes up that puts you back where you last walked freely (Rick, Dec 28)
// The same button is always in the settings while you are on foot. A second tap goes all the way back to where you came in
const UST={k:'',tr:[],st:null,a:null,t:0,on:0,last:0};
// where am I on foot: a name for the place and the floor, the spot, how hard the stick is pushed, and how to be put somewhere else
function usNow(){const push=(mv,K)=>Math.max(Math.hypot(mv?.[0]||0,mv?.[1]||0),K&&(K.f||K.b||K.l||K.r)?1:0),clr=o=>{o.k={};o.mv=[0,0];o.j=o.l=null};
 if(!MG.on){if(!G.on||!FRE.on||FRE.self||CB.sit||GUN.on)return null;const ky=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>FRE.keys.has(k))?1:0;return{k:'b'+G.boat+(CB.on?CB.k:''),p:[FRE.x,FRE.y,FRE.z,FRE.fy||0],in:Math.max(Math.hypot(FRE.mx,FRE.mz),ky),set:p=>{FRE.keys.clear();FRE.ptr.clear();FRE.mx=FRE.mz=0;$('frk')&&($('frk').style.transform='');Object.assign(FRE,{x:p[0],y:p[1],z:p[2],fy:p[3],way:0,stuck:0})},far:()=>{if(CB.on)return 0;freOff(1);G.walk=null;G.moving=0;freOn();return 1}}}
 if(PY.on){if(!PY.ws||JS.on||AC.on||PY.gate)return null;return{k:'y',p:[YWK.x,YWK.y,YWK.z],in:push(YWK.mv,YWK.k),set:p=>{clr(YWK);[YWK.x,YWK.y,YWK.z]=p;YWK.ey=p[1];YWK.at=null;wkSet()}}}
 if(IC.on)return IC.mode!=='walk'||IC.ov?null:{k:'i',p:[IC.x,0,IC.z],in:push(IC.mv,IC.k),set:p=>{clr(IC);IC.x=p[0];IC.z=p[2]}};
 if(MR.on)return MR.act||MR.fd?null:{k:'h'+MR.fl,p:[MR.x,0,MR.z],in:push(PR.mv,PR.k),set:p=>{clr(PR);MR.x=p[0];MR.z=p[2];MR.cx=null}};
 if(PR.on)return MS.on&&(MS.act||MS.ride||MS.lv&&OC.on)||PR.w?null:{k:'p'+(MS.on?[MS.lv,!!MS.ww,!!MS.br].join():MG.k),p:[PR.x,PR.fy||0,PR.z],in:push(PR.mv,PR.k),set:p=>{clr(PR);PR.x=p[0];PR.z=p[2];if(PR.fy!==undefined)PR.fy=p[1]}};
 return null}
const usD=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])+Math.abs(a[1]-b[1]);
function usTick(){const N=open||document.hidden?null:usNow();if(!N){usBtn(0);UST.a=null;UST.t=0;return}
 if(N.k!==UST.k){UST.k=N.k;UST.tr=[];UST.st=N.p.slice();UST.a=null}
 if(!UST.a||usD(UST.a,N.p)>.30){const l=UST.tr.at(-1);if(UST.a&&(!l||usD(l,N.p)>1.1)){UST.tr.push(N.p.slice());if(UST.tr.length>14)UST.tr.shift()}UST.a=N.p.slice();UST.t=0;if(UST.on&&performance.now()-UST.last>1500)usBtn(0)}
 else if(N.in>.45&&(UST.t+=.2)>2)usBtn(1);else if(N.in<.1&&UST.on&&(UST.off=(UST.off||0)+.2)>6)usBtn(0);if(N.in>.1)UST.off=0}
function usGo(){const N=usNow();if(!N)return;snd.click();const again=performance.now()-UST.last<9000;UST.last=performance.now();let p=null;if(!again)while(UST.tr.length){const q=UST.tr.pop();if(usD(q,N.p)>.7){p=q;break}}
 if(!p){if(again&&N.far?.()){UST.st=null;UST.k='';UST.t=0;usBtn(0);return}p=UST.st}if(p)N.set(p.slice());UST.a=null;UST.t=0;UST.off=0;buzz(20);say(again?tr('Back where you came in','回到进来的地方了'):tr('Back where you last walked. Tap again to go further back','回到刚才走过的地方。还不行就再点一次'))}
function usBtn(on){let b=$('usb');if(on&&!b){b=el('button');b.id='usb';b.innerHTML=hic('unstick')+`<span>${tr('Unstick','脱困')}</span>`;b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();usGo()};document.body.append(b);UST.off=0}else if(!on&&b)b.remove();UST.on=on}
Object.assign(HIC,{unstick:'<path d="M5 12a7 7 0 107-7H7.500M11 1.500L7 5l4 3.500"/>'});
setInterval(()=>{try{usTick()}catch(e){if(!UST.er){UST.er=1;console.warn('stuck',e)}}},200);
{const p0=setPanel;setPanel=B=>{p0(B);if(!usNow())return;const r=el('div','row bx');r.append(el('div'),el('button','go',tr('Unstick','脱困')));r.firstChild.append(el('b','',tr('Can’t move?','走不动了？')),el('small','',tr('Puts you back where you last walked','回到刚才能走的地方')));r.lastChild.onclick=()=>{closePanel(1);setTimeout(usGo,60)};B.prepend(r)}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#usb{position:fixed;z-index:7;left:50%;top:calc(66px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;align-items:center;gap:8px;min-height:50px;padding:0 20px 0 14px;border:0;border-radius:25px;background:#ff6a1c;color:#1c0d04;font:700 18px/1 Barlow,"PingFang SC","Noto Sans SC",sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.3)}#usb svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#usb:focus-visible{outline:3px solid #fff;outline-offset:2px}`}));
