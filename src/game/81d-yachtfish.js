// ───────── Fishing off the yacht ───────── the bathing platform is a fishing spot of its own: same water, same rods, with the party behind you
// the yacht lies turned against the island, so everything on it is turned the same way here: x, z and heading aboard become x, z and heading on the water
const FY={c:Math.cos(-PYISLE),s:Math.sin(-PYISLE),re:0,cr:[]},fyAt=(x,z)=>[x*FY.c+z*FY.s,z*FY.c-x*FY.s];
Object.assign(BOATS,{pyacht:{n:'The Avalon',sea:1,d:'Fish off the bathing platform.',deck:1.02,cost:0,max:1,roll:.12,mate:1,st:[[.7,26.75,180,'Stern','船尾'],[-3.8,27.0,-90,'Port corner','左后角'],[3.8,27.0,90,'Starboard corner','右后角']].map(([x,z,h,n,zh])=>{const [X,Z]=fyAt(x,z),o={x:X,z:Z,h:nrm(h*Math.PI/180+PYISLE),n};reg(o,'n',zh);return o}),
 land:[[.7,28.5,180],[4.4,27.1,90],[-4.4,27.1,-90]].map(([x,z,h])=>[...fyAt(x,z),h+PYISLE*180/Math.PI,1.02,.5,1])}});
reg(BOATS.pyacht,'n','阿瓦隆号');reg(BOATS.pyacht,'d','站在亲水平台上钓鱼。');LENS.pyacht=LENS.skiff;
for(const [o,f,e,z] of I18)if(o===BOATS.pyacht||BOATS.pyacht.st.includes(o))o[f]=tr(e,z);
const fyOn=()=>G.on&&G.boat==='pyacht';
function fyBuild(){const o=new THREE.Group(),g=new THREE.Group(),K=new PYKit();pyHull(K);pyRooms(K);K.build(g);g.traverse(q=>q.userData.keep=1);g.rotation.y=-PYISLE;o.add(g);o.userData.fy=g;shady(o);const L=PYCREW.filter(d=>d[2]===1&&d[5]==='dance');FY.cr=[[PYCREW.find(d=>d[7].nm==='guard'),-1.5,21.9,172],[L[0],1.15,20.9,60],[L[1],2.05,20.75,-70]].map(([d,x,z,h],i)=>({d:['beach',x,0,z,h,...d.slice(5)],t:i*1.7,g:null}));return o}
function fyFree(){for(const c of FY.cr)if(c.g){c.g.removeFromParent();freeP(c.g)}FY.cr=[];const g=boatG?.userData.fy;if(g){rig.remove(boatG);g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.geometry.dispose()});boatG=null;[W3.deckL.distance,W3.deckL.decay]=FY.l}}
{const bb=buildBoat;buildBoat=k=>{fyFree();if(k!=='pyacht')return bb(k);if(boatG){rig.remove(boatG);boatFree(boatG)}W3.bk=k;W3.scan=W3.wet=null;boatG=fyBuild();rig.add(boatG);const D=W3.deckL;FY.l??=[D.distance,D.decay];D.distance=17;D.decay=.8};
 // the people on the platform come aboard one at a time, and move only while you can see them
 const dr=draw3;draw3=dt=>{const g=boatG?.userData.fy;if(g&&G.on&&PPL.ok){const c=FY.cr.find(c=>!c.g);if(c)pyMan(c,g);const back=Math.abs(nrm(G.hdg+G.yaw-PYISLE))<1.9;FY.t=(FY.t||0)+dt;if(FY.t>.04){for(const c of FY.cr)if(c.g){c.t+=FY.t;if(back)c.pose(c.g.userData.rig,c.t)}FY.t=0}}dr(dt)};
 // the ship is not also over there, and the boats around it keep their places
 const ps=pyvShow;pyvShow=()=>{if(G.boat!=='pyacht')return ps();PYV.g?.removeFromParent();TF.at?.removeFromParent();const g=TF.at=new THREE.Group();g.rotation.y=-PYISLE;TF.L=tfPut(g,S.trip?.boat==='pyacht'?null:myHull(PLACES.catalina));scene.add(g)};
 // in the picture you stand on the platform with the decks behind you
 const sg=stage;stage=(...a)=>{const r=sg(...a);if(G.boat==='pyacht'){boatG.rotation.y=PYISLE;boatG.position.set(-.7,-.25,-24.7)}return r};
 const dp=deckPlan;deckPlan=()=>{if(!fyOn())return dp();const st=BOATS.pyacht.st,h=st.map(s=>s.h);st.forEach(s=>s.h=nrm(s.h-PYISLE));dp();st.forEach((s,i)=>s.h=h[i]);$('plan')?.querySelectorAll('button').forEach((b,i)=>b.style.left=(i?30:13)+'%')};
 const gs=goSpot;goSpot=(...a)=>fyOn()?say(tr('The Avalon is at anchor','阿瓦隆号抛着锚，不挪位置'),1):gs(...a)}
// ── over the side, and back to the party ──
function fyGo(b){PY.back=null;miniClear();MG.on=0;$('miniv').hidden=true;document.body.classList.remove('title');$('fishv').hidden=false;S.place='catalina';S.trip=b?.trip||null;enter('catalina',{b:'pyacht',s:0,h:b?.hour??S.hour,w:b?.w0||{...wxFor('catalina'),rk:Math.random()}});G.out=b?.out||0;if(!S.trip){tripStart();S.trip.yt=1;S.trip.tank=30}relight(1);chrome();ui();save();say(tr('Fishing off the stern of the Avalon','在阿瓦隆号船尾开钓'))}
function fyIn(){if(!PY.on||PY.gate||JS.on||AC.on)return;const b=PY.back;/* the empty room for friends closes here, and opens again when you come back up (91a) */if(M.bt)csnBye();pyFree();fyGo(b)}
function fyBack(){if(!fyOn()||G.moving||G.walk||open)return;if(G.mode!=='idle')return say(tr('Reel in first','先把线收回来'),1);const b={out:G.out,w0:G.w0,hour:S.hour,trip:S.trip,st:0};linesUp();capHush();buildBoat('skiff');FY.re=PY.fr=1;PY.h0=S.hour;miniIn('partyyacht');PY.h0=null;FY.re=PY.fr=0;if(PY.on){PY.back=b;miniUi()}}
{const mo=miniOut;miniOut=to=>{const b=PY.back;if(!to&&b?.trip?.boat==='pyacht')return fyGo(b);mo(to)};
 // no second search when you only stepped down to fish
 const gt=pyGate;pyGate=()=>{if(!FY.re)return gt();PY.gate=0;const c=PY.cr.find(c=>c.d[7].nm==='guard');if(c){c.d=[...c.d];c.d[1]=-1.5;c.d[3]=21.9;c.away=1}Object.assign(YWK,{x:.7,y:1,ey:1,z:23.2,yaw:0,pit:.02});wkSet();wkUi();skiBar();$('mc').textContent=''};
 AC.spots.unshift({k:'fish',near:()=>csnAlone()&&acNearY(1.0)&&YWK.z>19.6,btn:()=>[[tr('Fish off the stern','在船尾钓鱼'),fyIn]]});
 $('bdeck').onclick=()=>deckPlan();const e=$('bspot'),o=e.onclick,l=e.lastElementChild;e.onclick=v=>fyOn()?fyBack():o.call(e,v);
 const en=enter;enter=(...a)=>{en(...a);const y=G.boat==='pyacht';if(y||e.dataset.fy){e.dataset.fy=y?1:'';const c=S.trip?.cap;l.dataset.en=y?'Back aboard':c?'Route':'Move spot';l.dataset.zh=y?'回船上玩':c?'航线':'换钓点';l.textContent=tr(l.dataset.en,l.dataset.zh)}}}
