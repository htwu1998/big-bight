// ───────── Aboard in her slip ───────── (Rick, Dec 29: "go aboard without going to sea, and everything works as it does out there: eating, washing the boat") from the quay of the hotel you step onto any boat you own. She lies at the origin like at sea, the harbor stands around her (79l), so cabin, fridge, hose, radio and friends are the real ones
// The place is hidden like the pier (83): G.P is 'slip', S.place stays the water you were last on, S.trip.slip marks a trip without clock, bill or wear. No fishing in here; the big button casts off instead
const SLIPB={from:'catalina',k:'skiff',x:0,z:20,oth:[],t:0,out:0,h0:null},slOn=()=>G.on&&G.P?.id==='slip';
{const hide=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,configurable:true,writable:true}),s={k:'slip',n:'Your slip',b:235,kind:'blue',ft:12,mul:{},i:0,fam:[]},P={id:'slip',n:'Marina del Rey',s:'Marina del Rey',sea:1,x:PLACES.mdr.x,y:PLACES.mdr.y,ft:12,u:800,fact:'',goal:['halibut',8],fish:{}};
 reg(s,'n','你的泊位');reg(P,'n','玛丽安德尔湾');reg(P,'s','玛丽安德尔湾');hide(PLACES,'slip',P);hide(SPOTS,'slip',[s]);hide(MILES,'slip',0);hide(CLIME,'slip',CLIME.monica);hide(LAND3,'slip',{...LAND3.cortes,ex:undefined});CODE.pl.push('slip');for(const [o,f,e,z] of I18)if(o===P||o===s)o[f]=tr(e,z)}
// ── her stern lines ── (Rick, Dec 29: two stiff white sticks hung in the air) each runs from the corner of her stern, wherever that is on this hull, in a slack curve to a cleat on the dock, and the rest of it lies there in a coil
const SLROPE={};
function slEnds(k,g,l){if(SLROPE[k])return SLROPE[k];const M=[];g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.material?.isShaderMaterial&&!o.material?.transparent&&o.geometry?.attributes.position)M.push(o)});if(!M.length)return null;
 const C=new THREE.Raycaster(),hit=(x,y,z,d,f)=>{C.set(g.localToWorld(V3(x,y,z)),d.clone().transformDirection(g.matrixWorld));C.far=f;return C.intersectObjects(M,false)[0]?.distance},B=V3(0,0,-1),D=V3(0,-1,0),E=[];
 for(const e of [-1,1]){let p=null;for(let w=2.4;w>.4&&!p;w-=.2)for(const y of [.75,.5,1.0]){const q=hit(e*w,y,l/2+3,B,6);if(q==null)continue;const z=l/2+3-q,t=hit(e*(w-.06),y+1.2,z-.10,D,1.5);p=V3(e*(w-.06),t==null?y:y+1.2-t,z-.06);break}E.push(p||V3(e*.9,.9,l/2-.1))}return SLROPE[k]=E}
function slLines(L,g,k,x,z,l,n=0){if(L.userData.off)return;let E=SLROPE[k];if(!E){if(!g){g=tfBoat(k,{});g.userData.tmp=1}E=slEnds(k,g,l);if(!E){if(n<40)setTimeout(()=>slLines(L,g,k,x,z,l,n+1),500);return}}
 const P=[],c='#efe9d8',my='#8f979b',Y=MRD.DY,zb=MRD.PZ0+.34;for(const p of E){const e=Math.sign(p.x),a=V3(x+p.x,p.y+.02,z+p.z),b=V3(x+p.x+e*.75,Y+.10,zb),T=b.clone().sub(a),h=T.length(),q=[];for(let i=0;i<=12;i++){const u=i/12;q.push(a.clone().addScaledVector(T,u).add(V3(0,-.16*h*4*u*(1-u)*.5,0)))}/* it comes over the edge of the dock, not through it */for(const v of q)if(v.z>MRD.PZ0-.05)v.y=Math.max(v.y,Y+.05);
  const m=new THREE.Matrix4(),put=(o,c,t=m)=>P.push([o,c,t]);put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),36,.019,7),c);
  // the cleat with three turns, a turn on her corner, and the coil
  put(new THREE.BoxGeometry(.34,.035,.05),my,at4(b.x,Y+.115,b.z));for(const s of [-1,1])put(new THREE.BoxGeometry(.05,.10,.05),my,at4(b.x+s*.06,Y+.06,b.z));for(let i=0;i<3;i++)put(new THREE.TorusGeometry(.075,.018,6,18),c,at4(b.x,Y+.05+i*.022,b.z,Math.PI/2+.10*(i-1),0));put(new THREE.TorusGeometry(.045,.018,6,14),c,at4(a.x,a.y,a.z,Math.PI/2,0));for(let i=0;i<5;i++)put(new THREE.TorusGeometry(.10+i*.040,.019,6,30),c,at4(b.x+e*.46,Y+.022,b.z+.16,Math.PI/2,0));put(new THREE.TorusGeometry(.17,.019,6,28),c,at4(b.x+e*.44,Y+.055,b.z+.18,Math.PI/2+.06,0))}
 L.add(new THREE.Mesh(shape(P),vmat({roughness:.9})))}
// the harbor around her: my slip at the origin, the other boats where they lie
function slHarbor(){const g=harbor(1),n=1-U.uDay.value;g.position.set(-SLIPB.x,0,-SLIPB.z);if(RIDE.lm)RIDE.lm.emissiveIntensity=.3+2.2*n;for(const m of RIDE.wm||[])m.emissiveIntensity=1.1*n;if(g.userData.em?.emissiveIntensity!==undefined)g.userData.em.emissiveIntensity=1.2*n;SLIPB.g=g;
 for(const o of SLIPB.oth){const b=tfBoat(o.k,{});b.position.set(o.x,0,o.z);g.add(b)}
 const L=new THREE.Group();g.add(L);slLines(L,null,G.boat||SLIPB.k,SLIPB.x,SLIPB.z,SLIPB.l||7);return g}
{const bl=buildLand;buildLand=P=>{bl(P);if(P?.id!=='slip')return;try{landG.add(slHarbor())}catch(e){console.error('slip',e)}};
 const lw=localWx;localWx=()=>{lw();if(G.P?.id==='slip'&&G.w){G.w.wind=Math.min(9,G.w.wind*.45);G.w.swell=.12;/* the sun over the hotel as when you walk about it (99zm) */G.P.dh=S.hour<17?2.5:0}};
 const en=enter;enter=(id,t)=>{if(id==='slip'&&!SLIPB.mine){/* a friend's boat */const l=(FLEET[t?.b]?.len||24)*.305;Object.assign(SLIPB,{k:t?.b,x:0,z:MRD.PZ0-.55-l/2,l,oth:[],w:.5});if(S.place!=='slip')SLIPB.from=S.place;SLIPB.h0??=S.hour}SLIPB.mine=0;const r=en(id,t);if(id==='slip'){S.place=SLIPB.from;localWx();G.lit=null;relight(1)}else if(S.trip?.slip){/* the captain took her out with you aboard: this is a trip now */delete S.trip;SLIPB.h0=null;tripStart(1,t||{})}return r};
 const ts=tripStart;tripStart=(...a)=>{if(!slOn())return ts(...a);S.place='slip';try{ts(...a)}finally{S.place=SLIPB.from}Object.assign(S.trip,{id:'slip',slip:1,len:0,relax:0,lone:0,cost:null,no:{},evs:[]});delete S.trip.lim;TR.brk=TR.warn=0;TR.call=1e9};
 const ct=closeTrip;closeTrip=()=>{if(!S.trip?.slip)return ct();delete S.trip;save();return null};
 const pr=press;press=(...a)=>{if(slOn()&&G.mode==='idle'&&!G.pause&&!FRE.on){snd.wake();return slSail()}return pr(...a)};
 const u0=ui;ui=()=>{u0();{const b=$('back')?.lastElementChild,t=slOn()?tr('Quay','码头'):tr('Map','地图');if(b&&b.textContent!==t)b.textContent=t}if(!slOn()||G.mode!=='idle')return;const t=tr('Cast off','开船出海');actSay(t,'');$('act').setAttribute('aria-label',t);$('cue').hidden=true;$('may').hidden=true;$('sonar').hidden=true;$('rg').style.visibility=$('lf').style.visibility=$('bspot').style.visibility='hidden'};
 const om=openMap;openMap=(...a)=>slOn()&&!G.moving?slBack():om(...a);
 const pn=panel;panel=(k,...a)=>slOn()&&k==='spots'?slSail():pn(k,...a);
 const gs=goSpot;goSpot=(...a)=>slOn()?slSail():gs(...a);
 const mr=mrGo;mrGo=(...a)=>slOn()?slBack():mr(...a)}
// step aboard. oth: the other boats in their slips, x and z in the measure of the hotel
function slBoard(k,at,oth){if(!R3||G.on)return;const own1=CN.own&&NET.code&&NET.code===M.bt?M.bt:null;if(hulls().includes(k)){S.fl={own:S.fl?.own||[],use:k};S.boat='skiff'}Object.assign(SLIPB,{k,x:at.x,z:at.z,l:at.l,oth:oth||[]},PLACES[S.place]?.sea&&Object.keys(PLACES).includes(S.place)?{from:S.place}:null);const h=PY.hr??S.hour;SLIPB.h0??=S.hour;
 CN.keep=1;try{miniClear();MG.on=0;$('miniv').hidden=true;document.body.classList.remove('title')}finally{CN.keep=0}if(own1){CN.own=CN.in=0;M.wasCap=true}else csnBye();
 $('mapv').hidden=true;$('fishv').hidden=false;S.planned=0;CP.go=null;SLIPB.mine=1;enter('slip',{b:k,s:0,h,w:{...wxFor('catalina'),rk:Math.random()}});tripStart(1);G.out=0;chrome();ui();pub();boatBadge();save();slHello()}
function slHello(){say(tr('Welcome aboard. She stays in her slip.','上船了，船还拴在泊位上。'));SLIPB.w=.5}
{const of=openFish;openFish=t=>{of(t);if(slOn())slHello()}}
// everybody off: the lines, the rod and the panels as when you head in, but the line to your friends stays up
function slOff(keep){const b=M.bt,lb=leaveBoat;SLIPB.out=1;if(FRE.on)freOff(1);if(keep&&b)leaveBoat=()=>{};try{closeTrip();openMapNow()}finally{leaveBoat=lb;SLIPB.out=0;if(SLIPB.h0!=null){S.hour=SLIPB.h0;SLIPB.h0=null}}return keep&&b}
function slBack(){if(!slOn())return;const cap=isCap(),k=G.boat,h=S.hour,b=slOff(1);snd.click();if(b){CN[cap?'own':'in']=1}miniIn('mdr');if(MR.on&&typeof mrTo==='function'){const s=MR.bt.find(q=>q.k===k);MR.fl=0;MR.own=0;MR.x=s?s.x:0;MR.z=MRD.PZ0+1.1;PR.yaw=0;PR.pit=-.04;MR.cx=null;MR.near='-';mrLight(h);mrShow()}if(b){M.bt=b;M.last='';pub();hear()}}
function slSail(){if(!slOn())return;if(M.bt&&!isCap())return say(tr(`${nameOf(captain())} takes her out`,`等 ${nameOf(captain())} 开船`));snd.click();const c=M.bt&&NET.code===M.bt?M.bt:null,n=c&&aboard().length>1;if(n)NET.board=0;const b=slOff(n);if(n){M.bt=b;M.want=1;M.wasCap=true;M.last=''}choose(S.place,1);panel('trip');if(n)say(tr('Your friends come along when you cast off.','你一开船，朋友们就在船上了。'))}
// no rod in here: you walk about, and the big button takes her out
{const f0=freOff;freOff=q=>slOn()&&!SLIPB.out&&q!==1?slSail():f0(q);
 const n0=freOn;freOn=()=>{if(!slOn())return n0();const c=[G.cx,G.cz,G.hdg,G.yaw],L=BOATS[G.boat].st.filter(s=>!s.up),me=M.bt?Math.max(0,aboard().findIndex(p=>p.sameTab)):0,Q=[...L].sort((a,b)=>b.z-a.z),s=Q[me%Q.length]/* friends do not stand inside each other */;if(SLIPB.w){/* you came over the stern */G.cx=s.x;G.cz=s.z;G.eye=BOATS[G.boat].deck+(s.y||0)+1.72;G.hdg=0;G.yaw=0}n0();if(FRE.on&&SLIPB.w){SLIPB.w=0;hush()}else if(!FRE.on)[G.cx,G.cz,G.hdg,G.yaw]=c};
 const s0=step;let w=0;step=dt=>{s0(dt);if(!slOn()||FRE.on||open||G.mode!=='idle'||G.pause||G.walk||G.moving||GUN.on||DRN.on||!$('photo').hidden){w=0;return}if((w+=dt)>.35){w=0;freOn()}};
 const u0=freUi;freUi=()=>{u0();const R=$('frr');if(!slOn()||!FRE.on||FRE.self)return;const t=tr('Cast off','开船');R.firstChild.innerHTML=hic('wheel')+`<small>${t}</small>`;R.setAttribute('aria-label',t)}}
// near the stern you step back onto the quay
BW.acts.push(()=>{if(!slOn()||BW.dn||BW.cl||DF.c||CB.on)return null;const st=BOATS[G.boat].st,z1=Math.max(...st.filter(s=>!s.up).map(s=>s.z));return FRE.z>z1-1.0?[[tr('Onto the quay','回码头'),slBack,1]]:null});
// the captain went ashore: so do the friends aboard
{const s0=step;let t=0;step=dt=>{s0(dt);if(!slOn()||!M.bt||isCap()||(t-=dt)>0)return;t=.5;const q=pz(captain());if(Array.isArray(q.cs)&&q.cs[0]===7&&!q.tr)slBack()}}

// ───────── What the captain painted ───────── a friend aboard sees the captain's own boat: hull, drawing, engines, tower, name. bp = [hull, eng, deck, vin, radar, tower, top, wr, nf, nc, nb, nk], bn = her name
const BPF=['hull','eng','deck','vin','radar','tower','top','wr','nf','nc','nb','nk'],BPM=[6,2,3,3,2,1,1,99,40,40,40,40];
// somebody's boat out of what they tell, as settings to draw it with
function boatOf(q){const p=q?.bp;if(!Array.isArray(p)||p.length<8)return null;const o={cool:0,gyro:0,name:tidy(q.bn||'')};BPF.forEach((f,i)=>o[f]=num(p[i],0,BPM[i])|0);return o}
{const a=lvAll;lvAll=()=>{const o=a(),on=M.bt&&G.on&&isCap()&&own(G.boat);if(on){const b=boatSet(G.boat);o.bp=BPF.map(k=>b[k]|0);o.bn=tidy(b.name||'')||null}else o.bp=o.bn=null;return o};
 LVS.add('bp');LVS.add('bn');
 boatGuest=k=>!M.bt||!G.on||k!==G.boat||isCap()?null:boatOf(pz(captain()));
 let sig='',t=0;const s0=step;step=dt=>{s0(dt);if(!M.bt||!G.on||(t-=dt)>0)return;t=1;const b=boatGuest(G.boat);if(!b)return void(sig='');const s=G.boat+JSON.stringify(b);if(sig===s||G.mode!=='idle'||G.walk||G.moving||G.pause||CB.on)return;sig=s;const v=boatG?.visible;buildBoat(G.boat);if(boatG)boatG.visible=v}}
HIC.wheel='<circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="1.7"/><path d="M12 2.500v7.800M12 13.700v7.800M2.500 12h7.800M13.700 12h7.800M5.300 5.300l5.500 5.500M13.200 13.200l5.500 5.500M18.700 5.300l-5.500 5.500M10.800 13.200l-5.500 5.500"/>';
