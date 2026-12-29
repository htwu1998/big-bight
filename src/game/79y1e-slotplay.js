// ───────── The slot machines under your hand ───────── (Rick, Dec 28)
// The buttons of the machine itself can be tapped: the round one spins, the three small ones are the stakes, the blue panel shows the payouts. On Lucky Catch the lever and the red button pull, yellow, green and white are the stakes
// Auto plays on by itself until you stop it (Stop, or the round button), the money or your strength runs out
// A friend's machine shows what theirs shows: the pictures, the stake, the win and their money (cs, cm, cc in 91a). An empty machine shows $0
SL.auto=0;const SLH={L:[],b:[],c:0,sp:0,bz:0,at:0,key:'',on:null,cur:0,ray:new THREE.Raycaster()},SLK=[...TKM.map(a=>a[0]),...TKF.map(a=>a[0])],SLW=['FREE SPINS ×2','FEEDING TIME','POP THE BUBBLES'],SLB3=['FOUR SPINS','CHILLIES','TWO BOARDS'];
acStart.push(()=>{SLH.L=[];SLH.b=[];SL.auto=0;const X=3.12+SLMV.x,Y=SLMV.y,no=new THREE.MeshBasicMaterial(),put=(m,k,g,x,y,z)=>{const h=new THREE.Mesh(g,no);h.visible=false;h.position.set(x,y,z);h.userData.keep=1;PY.g.add(h);SLH.L.push({m,k,h})},S1=r=>new THREE.SphereGeometry(r,10,8);
 const gr=new THREE.MeshStandardMaterial({color:'#2fe07a',emissive:'#1fd46a',emissiveIntensity:.75,roughness:.28}),st=new THREE.MeshStandardMaterial({color:'#c9ced2',metalness:.85,roughness:.25});
 for(const m of SL.m){if(m.i){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.047,.050,.030,28),gr),r=new THREE.Mesh(new THREE.TorusGeometry(.054,.007,8,32).rotateX(Math.PI/2),st);r.position.y=-.012;g.add(c,r);g.position.set(X-.37,Y+.920,m.z+.2);g.rotation.z=.2;g.traverse(o=>o.userData.keep=1);PY.g.add(g);SLH.b[m.i]={c,t:9};
   put(m,'spin',new THREE.CylinderGeometry(.062,.062,.045,20),X-.37,Y+.925,m.z+.2);for(let b=0;b<3;b++)put(m,b,S1(.028),X-.27,Y+.90,m.z+.028+b*.052);put(m,'pay',new THREE.BoxGeometry(.18,.05,.28),X-.31,Y+.905,m.z-.13)}
  else{put(m,'spin',S1(.09),2.85+SLMV.x,Y+1.27,m.z+.385);put(m,'spin',S1(.05),X-.32,Y+.86,m.z-.2);for(let b=0;b<3;b++)put(m,b,S1(.05),X-.32,Y+.86,m.z-.07+b*.13)}
  const a=m.art;if(a)m.art=(...q)=>slAs(m,()=>a(...q));slDraw(m)}});
// draw a machine as the one of whoever sits at it
function slAs(m,f){if(m===SL.on)return f();const c=CSH.fr,b=SL.bet;CSH.fr={c:m.fr?m.fr.c:0};SL.bet=m.fr?.bet||20;try{return f()}finally{CSH.fr=c;SL.bet=b}}
{const d=slDraw;slDraw=(m,t=0)=>slAs(m,()=>d(m,t))}
function slBet(b){const m=SL.on;if(!m||m.busy||SL.auto)return;SL.bet=b;m.win=0;slDraw(m);slBar()}
function slGo(m){if(S.cash>=SL.bet)slSpin();if(!m.busy&&SL.auto){SL.auto=0;slBar()}}
function slAuto(){const m=SL.on;if(!m)return;SL.auto=SL.auto?0:1;if(SL.auto&&!m.busy)slGo(m);else slBar()}
{const e=slEnd;slEnd=function(m,v,b){e.apply(this,arguments);if(!SL.auto)return;const n=SLH.n=(SLH.n||0)+1;acWait(v?1.9:.8).then(()=>{if(SL.auto&&SL.on===m&&!m.busy&&n===SLH.n)slGo(m)})};
 const s=slSit;slSit=()=>{const m=SL.m[slIx()];if(m.fr)return say(tr(`${m.fr.nm} is playing this one`,`${m.fr.nm} 正在玩这台`));SL.auto=0;s()};
 // the hand goes to the round button, not to a lever that is not there
 const p=slPull;slPull=async m=>{if(!m.i)return p(m);const B=SLH.b[m.i],at=[2.72+SLMV.x,SLMV.y+.985,m.z+.2];acHand('R',at,{c:.35,v:13});await acWait(.26);acHand('R',[at[0],at[1]-.022,at[2]],{c:.35,v:24});B.t=0;snd.click();snd.tone(660,.09,'square',.05,880);await acWait(.16);acHand('R',null)}}
// ── a tap on the machine ──
function slHit(e){const m=SL.on;if(!m||$('acm')||e.target?.closest?.('button,a,input,#acb,#acm,#cstop'))return null;const r=$('cv').getBoundingClientRect();if(!r.width)return null;SLH.ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),MG.cam);let b=null,d=1e9;for(const q of SLH.L)if(q.m===m){const h=SLH.ray.intersectObject(q.h)[0];if(!h)continue;/* two under one finger: the one whose middle is nearer */const u=h.point.distanceTo(q.h.getWorldPosition(V3()))/(q.k==='spin'?1.6:1);if(u<d){d=u;b=q}}return b}
function slTap(k){const m=SL.on;if(!m)return;if(k==='spin'){if(SL.auto)return slAuto();if(!m.busy&&S.cash>=SL.bet)slSpin();return}if(m.busy||SL.auto)return;snd.click();if(k==='pay')slTable();else slBet(SLB[k])}
{let d=null;addEventListener('pointerdown',e=>{d=SL.on?[e.clientX,e.clientY]:null},true);addEventListener('pointerup',e=>{if(!d||!SL.on||Math.hypot(e.clientX-d[0],e.clientY-d[1])>12)return;const h=slHit(e);if(h)slTap(h.k)},true);
 let c=null;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const h=SL.on&&!e.buttons&&slHit(e);if(c&&(!h||c!==e.target)){c.style.cursor='';c=null}if(h&&!c){c=e.target;c.style.cursor='pointer'}},true)}
// ── what yours tells ──
avMe=()=>SL.on?[3,0,0,0,1,SL.on.i,0]:[3,0,0,0,0,0,0];
avShow=()=>{const m=SL.on;if(!m)return null;const go=m.v.some(Boolean),ok=!go&&(!m.busy||SLH.sp),g=[];if(ok&&!m.F)for(let r=0;r<m.p.length;r++)for(let y=0;y<3;y++){const s=m.strip[r][((Math.floor(m.p[r])+1-y)%60+60)%60];g.push(m.hp?HPK.indexOf(s):m.tk?SLK.indexOf(s):s)}
 const w=!ok?0:m.F?hpHeld(m.F)*m.bet+(m.base||0):m.N?m.N.got*m.bet+(m.base||0):m.win>1?m.win:0,L=m.tk?SLW:SLB3,t=(m.tk?m.word:m.bun)||'';return[SLH.c%1000,m.busy?1:0,m.busy&&m.i?m.bet:SL.bet,Math.round(w),L.reduce((a,x,i)=>a+(t.includes(x)?2**i:0),0),...(m.T?m.T.to.map(v=>Math.round(v)):[0,0,0]),...g]};
// ── what theirs shows ──
function slMates(dt){const L=coop()?ynAll():[],t=U.uT.value;for(const m of SL.m){const p=L.find(p=>{const c=pz(p).cs;return Array.isArray(c)&&c[0]===3&&c[4]===1&&c[5]===m.i});if(!p||m===SL.on){if(m.fr){m.fr=null;m.win=0;m.v.fill(0);m.bun=m.word='';if(m!==SL.on)slDraw(m)}continue}
  const z=pz(p),q=Array.isArray(z.cm)?z.cm:[],f=m.fr??={n:-1,t0:0,at:0,g:''},n=num(q[0],0,999)|0,st=num(q[1],0,1)|0,g=q.slice(8),N=m.p.length,al=g.length>=N*3;f.nm=nameOf(p);f.c=typeof z.cc==='number'&&z.cc>=0?z.cc:null;f.bet=num(q[2],1,1e6,20);f.f=[5,6,7].map(i=>num(q[i],0,8));m.bet=f.bet;m.lit=null;
  if(f.n!==n){if(st&&f.n>=0){f.t0=t;m.v.fill(24);m.win=0;f.g=''}f.n=n}
  for(let r=0;r<N;r++)if(m.v[r]){m.p[r]=(m.p[r]+m.v[r]*dt)%60;if(al&&t-f.t0>.5+r*.3||t-f.t0>12){m.v[r]=0;m.p[r]=Math.floor(m.p[r])}}
  const go=m.v.some(Boolean);if(!go&&al&&f.g!==g.join()){f.g=g.join();for(let r=0;r<N;r++){m.p[r]=Math.floor(m.p[r]);for(let y=0;y<3;y++){const v=num(g[r*3+y],0,99)|0,K=m.hp?HPK:m.tk?SLK:null;m.strip[r][((m.p[r]+1-y)%60+60)%60]=K?K[Math.min(K.length-1,v)]:Math.min(SLS.length-1,v)}}}
  if(!go)m.win=num(q[3],0,1e9);const b=num(q[4],0,7)|0,w=(m.tk?SLW:SLB3).filter((_,i)=>b>>i&1).join('  +  ');if(m.tk)m.word=w;else m.bun=w;
  if(t<f.at||!acNearY(SLMV.y)||Math.hypot(YWK.x-2-SLMV.x,YWK.z-m.z)>8)continue;f.at=t+(go||m.win?.05:.3);slDraw(m,t)}}
{const P=PLAY.partyyacht,k=P.tick;P.tick=function(dt){k.call(this,dt);if(!PY.on||!SL.m?.length||!SLH.L.length)return;const m=SL.on,d=Math.min(dt,.06);
  for(const b of SLH.b)if(b&&b.t<1){b.t=Math.min(1,b.t+d/.42);b.c.position.y=-.011*Math.sin(Math.PI*Math.min(1,b.t*1.15))}
  // somebody got up: the money goes with them
  if(SLH.on!==m){const o=SLH.on;SLH.on=m;SL.auto=m?SL.auto:0;if(o&&SL.m.includes(o)){o.win=0;slDraw(o)}}
  if(m){if(m.busy&&!SLH.bz){SLH.c++;SLH.sp=0}SLH.bz=m.busy?1:0;if(m.v.some(v=>v>9))SLH.sp=1}else SLH.bz=0;
  slMates(d);
  if((SLH.at-=dt)<0){SLH.at=.3;if(coop()){const s=JSON.stringify([avMe(),avShow(),m?Math.round(S.cash):0]);if(s!==SLH.key){SLH.key=s;M.last='';pub()}}}}}
