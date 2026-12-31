// ───────── The speaker and the map in your room ───────── (Rick, Dec 28) a big disc of grey cloth on three oak legs plays the station of the boats (86i), and on the wall over it hangs a map of California
// One programme for everybody in the hotel: whoever turns the dial, takes the next song or switches it off does it for all (RDO.now, sent as `dr`)
const MRHF=[-.21,49.34];                                                     // where it stands: x, z. Its face looks at the sofa
function mrHifi(g,K,Y){const [x,z]=MRHF,o=new THREE.Group(),P=[],k=mrKit(P),oak='#c99a66',R=.46,tl=-.20,y0=.69;o.position.set(x,Y,z);o.rotation.y=Math.PI/2;g.add(o);
 // legs: two in front, close under the rim, one behind. They taper to the floor
 const leg=(a,b)=>{const q=span(V3(...a),V3(...b),.021);k.put(new THREE.CylinderGeometry(.0225,.014,V3(...a).distanceTo(V3(...b)),14),oak,q[1]);k.cy(.016,.016,.012,'#2b2f33',b[0],.006,b[2],14)};
 leg([-.17,.50,.075],[-.33,.008,.20]);leg([.17,.50,.075],[.33,.008,.20]);leg([0,.62,-.10],[0,.008,-.30]);
 // the disc leans back a little: a thin bright rim, a dark shell behind it, cloth in front that swells
 const D=k.at(at4(0,y0,0,tl,0,0)),prof=(L,c,m)=>D.put(new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(...q)),72).rotateX(Math.PI/2),c,m||at4(0,0,0));
 prof([[R-.012,.040],[R+.008,.046],[R+.020,.036],[R+.020,-.010],[R-.004,-.022],[R-.02,-.022]],'#eef0f1');prof([[R-.012,-.018],[R*.86,-.075],[R*.5,-.115],[0,-.125]],'#d3d6d8');
 mrMesh(o,P,MR.m0??=mrMat());
 const c=new THREE.LatheGeometry([[0,.066],[R*.3,.0635],[R*.6,.057],[R*.85,.048],[R-.012,.040]].map(q=>new THREE.Vector2(...q)),72).rotateX(Math.PI/2),p=c.attributes.position,u=c.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/R*.5+.5,p.getY(i)/R*.5+.5);c.computeVertexNormals();
 // woven wool: light and dark threads, lines pressed into it from the middle
 const f=new THREE.Mesh(c,MR.fb??=mrMat({vertexColors:false,roughness:1,envMapIntensity:.35,side:THREE.DoubleSide,map:mrTx(1024,1024,(q,w)=>{q.fillStyle='#c3c7ca';q.fillRect(0,0,w,w);const r=seeded(5);for(let i=0;i<26000;i++){const v=r();q.fillStyle=v<.5?`rgba(84,90,96,${.10+r()*.24})`:`rgba(255,255,255,${.10+r()*.26})`;const X=(r()*256|0)*4,Y=(r()*256|0)*4;(X+Y)/4&1?q.fillRect(X,Y,6+r()*5,2):q.fillRect(X,Y,2,6+r()*5)}q.translate(w/2,w/2);const a=q.createRadialGradient(0,0,w*.2,0,0,w*.5);a.addColorStop(0,'rgba(20,22,26,0)');a.addColorStop(1,'rgba(20,22,26,.16)');q.fillStyle=a;q.fillRect(-w/2,-w/2,w,w)})}));
 f.position.y=y0;f.rotation.x=tl;f.castShadow=f.receiveShadow=true;o.add(f);
 // a small light in the rim says that it is on
 const l=MR.led=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.008,12),new THREE.MeshBasicMaterial({color:'#8fe3ff',toneMapped:false}));const m=at4(0,y0,0,tl,0,0).multiply(at4(0,R+.020,.013));l.applyMatrix4(m);o.add(l)}
// ── the map ── drawn on the relief and the outline the chart of the game already has (maps/ca, public domain). Signs in the world are in English
function mrCali(g,K,Y){const w=1.20,h=1.46,x=-.57,y=Y+1.80,z=47.72,W=1200,H=1460,t=mrTx(W,H,q=>{q.fillStyle='#1f5a72';q.fillRect(0,0,W,H)}),m=mrPlane(g,w,h,mrMat({vertexColors:false,map:t,roughness:.72,envMapIntensity:.3}),x+.012,y,z,0,Math.PI/2),q=K.at(at4(x+.004,y,z,0,Math.PI/2));
 for(const [a,b,c,d] of [[0,h/2+.022,w+.13,.055],[0,-h/2-.022,w+.13,.055],[-w/2-.022,0,.055,h],[w/2+.022,0,.055,h]]){q.bx(c,d,.045,'#5a3b26',a,b,.012);q.bx(c>d?c-.10:.012,c>d?.012:d-.0,.05,mrGold,a-(c>d?0:Math.sign(a)*.024),b-(c>d?Math.sign(b)*.024:0),.012)}
 const im=new Image(),ok=new Promise((r,n)=>{im.onload=r;im.onerror=n});im.src='maps/ca.webp';Promise.all([fetch('maps/ca.json').then(r=>r.json()),ok,document.fonts.load('80px "Yellowtail"').catch(()=>{}),document.fonts.load('italic 800 80px "Barlow Condensed"').catch(()=>{})]).then(([o])=>{if(!MR.on)return;mrCaliDraw(t.image.getContext('2d'),W,H,o,im);t.needsUpdate=true}).catch(e=>console.warn('map',e))}
// the line of the state: along the 42nd parallel, down past Tahoe, the Colorado, and the border
const MRCA=[[-124.6,42],[-120,42],[-120,39],[-114.63,35],[-114.57,34.83],[-114.43,34.6],[-114.38,34.46],[-114.14,34.30],[-114.43,34.08],[-114.53,33.93],[-114.50,33.70],[-114.53,33.55],[-114.72,33.40],[-114.68,33.24],[-114.68,33.03],[-114.47,32.93],[-114.53,32.76],[-114.72,32.72],[-117.12,32.534],[-118,32.45],[-121,32.6],[-126,38],[-125.5,42]];
function mrCaliDraw(c,W,H,o,im){const lo0=-125.02,la1=42.42,s=W/((-113.86-lo0)*81.9),X=l=>(l-lo0)*81.9*s,Y=l=>(la1-l)*100*s,[a,b,d,e]=o.b,kx=(X(d)-X(a))/8192,ky=(Y(b)-Y(e))/o.h,L=new Path2D(o.l),st=new Path2D();MRCA.forEach(([p,q],i)=>st[i?'lineTo':'moveTo'](X(p),Y(q)));st.closePath();
 const land=f=>{c.save();c.translate(X(a),Y(e));c.scale(kx,ky);f(1/kx);c.restore()};
 // the sea: deep blue, lighter in bands toward the coast
 const g=c.createLinearGradient(0,0,W*.7,H);g.addColorStop(0,'#123f58');g.addColorStop(1,'#1c5f78');c.fillStyle=g;c.fillRect(0,0,W,H);land(u=>{c.lineJoin='round';for(const [w,k] of [[150,'rgba(70,150,170,.20)'],[100,'rgba(90,170,185,.24)'],[56,'rgba(120,195,200,.30)'],[22,'rgba(170,222,218,.45)']]){c.strokeStyle=k;c.lineWidth=w*u;c.stroke(L)}});
 // the land around it is pale, the state has its colors and stands out
 const rel=()=>c.drawImage(im,X(a),Y(e),X(d)-X(a),Y(b)-Y(e));c.save();land(()=>c.clip(L));c.restore();
 const lay=(pre,post)=>{const n=canv(W,H),q=n.getContext('2d');q.save();q.translate(X(a),Y(e));q.scale(kx,ky);q.clip(L);q.setTransform(1,0,0,1,0,0);pre?.(q);q.drawImage(im,X(a),Y(e),X(d)-X(a),Y(b)-Y(e));post(q);q.restore();return n};
 c.drawImage(lay(null,q=>{q.fillStyle='rgba(226,214,188,.74)';q.fillRect(0,0,W,H)}),0,0);
 const ca=lay(q=>q.clip(st),q=>{q.globalCompositeOperation='multiply';const v=q.createLinearGradient(X(-124),Y(41),X(-115),Y(33));v.addColorStop(0,'#a9cf8f');v.addColorStop(.38,'#e7dc9a');v.addColorStop(.62,'#f1c983');v.addColorStop(1,'#eaa56c');q.fillStyle=v;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over'});
 c.save();c.shadowColor='rgba(40,24,10,.55)';c.shadowBlur=22;c.shadowOffsetX=5;c.shadowOffsetY=7;c.drawImage(ca,0,0);c.restore();
 c.save();land(()=>0);c.beginPath();c.lineJoin='round';c.strokeStyle='#6b3f24';c.lineWidth=5;{c.save();const n=new Path2D();MRCA.slice(0,19).forEach(([p,q],i)=>n[i?'lineTo':'moveTo'](X(i?p:-124.2),Y(q)));c.setLineDash([16,9]);c.stroke(n);c.restore()}c.restore();land(u=>{c.strokeStyle='#5a3a24';c.lineWidth=2.6*u;c.stroke(L)});
 // lettering
 const put=(t,x,y,f,col,o={})=>{c.save();c.translate(x,y);if(o.r)c.rotate(o.r);c.font=f;c.textAlign=o.a||'center';c.textBaseline='middle';if('letterSpacing' in c&&o.s)c.letterSpacing=o.s+'px';c.lineJoin='round';if(o.w){c.lineWidth=o.w;c.strokeStyle=o.k||'#fff8e6';c.strokeText(t,0,0)}c.fillStyle=col;c.fillText(t,0,0);c.restore()},BC='"Barlow Condensed","Arial Narrow",sans-serif',YT='"Yellowtail","Brush Script MT",cursive';
 c.save();c.shadowColor='rgba(60,30,10,.35)';c.shadowOffsetY=6;c.shadowBlur=4;put('California',W*.715,H*.112,`168px ${YT}`,'#c8452a',{w:20,r:-.05});c.restore();
 put('PACIFIC OCEAN',X(-123.2),Y(35.55),`italic 700 40px ${BC}`,'rgba(224,243,244,.85)',{s:12,r:.80});
 const dot=(lo,la,n,o={})=>{const x=X(lo),y=Y(la);c.beginPath();c.arc(x,y,7.5,0,7);c.fillStyle='#fffaf0';c.fill();c.lineWidth=4;c.strokeStyle='#4a2c1c';c.stroke();put(n,x+(o.dx??18),y+(o.dy??0),`700 ${o.z||36}px ${BC}`,o.c||'#3a2216',{a:o.a||'left',w:7,k:o.k||'rgba(255,248,230,.9)'})},sea={c:'#f4fbfa',k:'rgba(16,58,78,.9)',a:'right',dx:-18};
 dot(-122.42,37.77,'San Francisco',sea);dot(-121.89,36.60,'Monterey',sea);dot(-119.70,34.42,'Santa Barbara',{...sea,dy:10});dot(-117.16,32.72,'San Diego',{...sea,dy:-8});dot(-121.49,38.58,'Sacramento');dot(-120.04,39.09,'Lake Tahoe',{dx:20,dy:-20});dot(-118.24,34.05,'Los Angeles',{dy:-20});dot(-124.16,40.80,'Eureka',{});dot(-118.42,33.38,'Catalina',{...sea,dy:14});
 put('Sierra Nevada',X(-119.15),Y(37.55),`46px ${YT}`,'#5a3a24',{r:.86,w:6,k:'rgba(255,248,230,.55)'});put('Mojave Desert',X(-116.45),Y(34.98),`44px ${YT}`,'#8a4a22',{w:6,k:'rgba(255,248,230,.55)'});
 // home: a little house at the marina
 {const x=X(-118.45),y=Y(33.98);c.save();c.translate(x-34,y+20);c.beginPath();c.arc(0,0,27,0,7);c.fillStyle='#ff6a1c';c.fill();c.lineWidth=5;c.strokeStyle='#fffaf0';c.stroke();c.fillStyle='#fff';c.beginPath();for(const [i,[a,b]] of [[0,-16],[16,-2],[11,-2],[11,13],[3,13],[3,4],[-3,4],[-3,13],[-11,13],[-11,-2],[-16,-2]].entries())c[i?'lineTo':'moveTo'](a,b);c.fill();c.restore();put('Marina del Rey',x-72,y+24,`700 38px ${BC}`,'#ffd9a0',{a:'right',w:7,k:'rgba(16,58,78,.9)'})}
 // the rose, a boat, and lines of the compass over the sea
 {c.save();c.translate(W*.165,H*.80);c.strokeStyle='rgba(224,243,244,.16)';c.lineWidth=2;for(let i=0;i<16;i++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(i*Math.PI/8)*330,Math.sin(i*Math.PI/8)*330);c.stroke()}for(const [n,r,w,p,q] of [[45,78,15,'#c9b48a','#8f7a52'],[0,122,19,'#fff6e0','#c8452a']])for(let i=0;i<4;i++){c.save();c.rotate((n+i*90)*Math.PI/180);c.beginPath();c.moveTo(0,-r);c.lineTo(w,-w);c.lineTo(0,0);c.fillStyle=q;c.fill();c.beginPath();c.moveTo(0,-r);c.lineTo(-w,-w);c.lineTo(0,0);c.fillStyle=p;c.fill();c.restore()}c.beginPath();c.arc(0,0,9,0,7);c.fillStyle='#fff6e0';c.fill();put('N',0,-150,`italic 800 50px ${BC}`,'#fff6e0');c.restore()}
 // a frame of its own, and the hand it is by, at the bottom right
 c.strokeStyle='#fff4da';c.lineWidth=20;c.strokeRect(10,10,W-20,H-20);c.strokeStyle='#8a5a34';c.lineWidth=4;c.strokeRect(24,24,W-48,H-48);
 {const x=W-196,y=H-104;c.save();c.shadowColor='rgba(40,24,10,.4)';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle='#fff6e0';c.beginPath();c.roundRect?.(x-154,y-66,308,134,14)??c.rect(x-154,y-66,308,134);c.fill();c.restore();c.strokeStyle='#c79a4b';c.lineWidth=4;c.strokeRect(x-145,y-57,290,116);put('GAME CREATED BY',x,y-34,`700 28px ${BC}`,'#8a5a34',{s:3});put('Nick Wu',x,y+18,`88px ${YT}`,'#16324a',{r:-.04})}}
// ── the station at home ── n 1: you come in, 0: every frame, -1: you leave
function mrStation(n,dt){if(n>0){rdStop(1);RDO.next=RDO.t+2.5;rdHome={ok:()=>!!S.snd&&MR.on&&!rdOff(),say:t=>{if(MR.fl>=10&&!MR.fd)prSay(t,3200)},
   // how it reaches you: full in the room, through the door in the bedroom, over the balcony, hardly in the hallway, not at all downstairs
   hear(){if(MR.fl>=10&&rnOff())return[0,0,42,620];const [x,z]=MRHF,d=Math.hypot(MR.x-x,MR.z-z),q=(SPV.on||VOX.cur?.45:1);if(MR.fl>=10){const bed=MR.x<-.65,out=MR.z<46,a=Math.sin(Math.atan2(x-MR.x,-(z-MR.z))-PR.yaw);return[.52/(1+Math.pow(d/8,2))*(bed?.62:out?.5:1)*q,clamp(-a*-.5,-.5,.5)*clamp(d,0,1),42,bed?2600:out?5200:11500]}if(MR.fl===1){const [dx,s]=mrDoor(mrId()),D=Math.hypot(MR.x-dx,MR.z-(s?58.7:56.7));return[.10/(1+D*D/4)*q,0,60,620]}return[0,0,42,620]},
   // the switch is one for all
   flip(){const now=RDO.now;if(rdOff()){RDO.now=[now[0],-1,0,rdCh()];RDO.bad=0;rdStart();if(MR.own===mrId())S.hrd=1}else{rdStop(1);RDO.now=[(now?.[0]||0)+1,999,Math.round(Date.now()/1e3),rdCh()];if(MR.own===mrId())S.hrd=0}save();mrTell()}};
  MR.to=mrTo2;if(MR.inv)setTimeout(()=>{if(MR.on&&MR.inv&&!$('ols'))mrCall();MR.inv=0},900);if(!M.bt&&S.hrd===0)RDO.now=[(RDO.now?.[0]||0)+1,999,Math.round(Date.now()/1e3),rdCh()];return}
 if(n<0){rdStop(1);if(rdOff())RDO.now=null;rdHome=MR.to=MR.led=null;return}
 rdRun(dt);const on=!!RDO.on;if(MR.led&&MR.led.visible!==on)MR.led.visible=on}
// its keys: beside it, and wherever you sit in the room
const mrDial=()=>!S.snd?[]:rdOff()?[[tr('Music on','播放音乐'),rdPower]]:[[tr('Next song','下一首'),rdNext],[tr('Radio: '+rdNx()[0],'换台：'+rdNx()[1]),rdTune],[tr('Music off','关闭音乐'),rdPower]];
const mrDialSit=()=>[...mrDial().map(([t,f])=>[t,()=>{f();msBtns(mrDialSit())},{alt:1}]),mrOff()];
// a friend who came over stands in the room of the one who called, or on the floor where they are
function mrTo2(){let i=0;const go=()=>{if(!MR.on)return;const p=csnMates().find(p=>num(pz(p).cs[0],0,9)===7);if(!p){if(++i<20)setTimeout(go,150);return}const f=num(pz(p).cs[6],0,999)|0,o=+String(p.peer).slice(1)||0;f>=10?mrTo(f,f-10,3.4,55.2,.05):f===2?pvGo():f===1?mrUpTo(Math.max(0,(num(pz(p).hr?.[2],0,20)|0)-1)):mrTo(0,0,2.2,58.9,0)};go()}
