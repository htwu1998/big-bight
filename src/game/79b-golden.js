// ───────── Golden hour ───────── the light on the start screen, and the name of the game standing in the sky behind the angler
// The sun is where it really is over Avalon. The middle of the day is kept late and warm, so the picture never goes flat
function goldSun(now=new Date()){const q={};for(const p of new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(now))q[p.type]=+p.value;
 const h=TT.at??q.hour+q.minute/60,off=((q.hour-now.getUTCHours()+36)%24)-12,N=(Date.UTC(q.year,q.month-1,q.day)-Date.UTC(q.year,0,0))/864e5,D=Math.PI/180,B=2*Math.PI*(N-81)/364,eot=(9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B))/60,dec=-23.44*D*Math.cos(2*Math.PI*(N+10)/365),la=33.34*D;
 const half=Math.acos(clamp((-.0145-Math.sin(la)*Math.sin(dec))/(Math.cos(la)*Math.cos(dec)),-1,1))/D/15,noon=12-eot-(-118.33/15-off),up=noon-half,dn=noon+half;
 // clock time against the hour the scene is lit for
 const K=[[0,20.5],[up-1.1,20.5],[up-.5,20.05],[up-.15,5.75],[up+.6,6.35],[up+1.6,6.95],[noon-1.5,17.35],[noon+.5,17.55],[dn-1.5,18.15],[dn-.35,18.62],[dn+.1,18.95],[dn+.5,19.5],[dn+1.1,20.2],[dn+1.6,20.5],[24,20.5]];
 let i=1;while(i<K.length-1&&K[i][0]<=h)i++;const [a,x]=K[i-1],[b,y]=K[i],jump=Math.abs(y-x)>3,look=jump?x:lerp(x,y,clamp((h-a)/(b-a),0,1)),M=Math.round(h*60)%1440,H=M/60|0,c=tr(`${H%12||12}:${String(M%60).padStart(2,'0')} ${H<12?'am':'pm'}`,`${H}:${String(M%60).padStart(2,'0')}`);
 return{h,up,dn,look,k:look<5?'night':look<7.2?'dawn':look<18.4?'day':look<19.75?'gold':'night',word:S.place==='catalina'?tr(`${c} in Avalon`,`阿瓦隆 ${c}`):tr(`${c} in California`,`加州 ${c}`)}}
// what the start screen does not show waits its turn: this opens once the picture is up, or as soon as anybody goes somewhere else
let FST=null;const early=()=>FST||(FST=new Promise(r=>{const a=performance.now(),f=()=>{G.on||MG.on||open||RIDE.on||!TT.on&&!$('mapv').hidden||TT.on&&TT.me&&TT.t>.3&&PPL.ok&&POV.d.boat||performance.now()-a>15000?r():setTimeout(f,90)};setTimeout(f,90)}));
// the sharp pictures of your angler come after everything you need to fish
let LST=null;const late=()=>LST||(LST=early().then(()=>new Promise(r=>{const a=performance.now();(function f(){POV.d.lures||performance.now()-a>20000?r():setTimeout(f,150)})()})));
// the color laid over the sky: from the top of the screen down to the horizon, and how strong
const GOLD={dawn:[['#4f63b4','#a88ac6','#f7b0a4','#ffd9ae'],1.12],day:[['#4f86dc','#a6bef0','#ffd2b4','#fff0d8'],1.8],gold:[['#3d2f8f','#a24fa0','#ef7f86','#ffb27a'],1],night:[['#4a44a8','#7d58b4','#c783b6','#f2b6a8'],1.9],glownight:[['#7c5fae','#a566b4','#db86ae','#f6b69e'],2.1]};
const GH={g:null};
{const bb=buildBoat;buildBoat=k=>{bb(k);if(TT.on&&TT.me&&k===TT.k)titleStand()}}
function goldMake(){const quad=o=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,...o}));m.frustumCulled=false;m.castShadow=m.receiveShadow=false;GH.g.add(m);return m},tex=()=>{const c=document.createElement('canvas');c.width=c.height=2;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t};
 GH.g=new THREE.Group();GH.g.matrixAutoUpdate=false;GH.sky=quad({map:tex(),blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});GH.sky.renderOrder=60;GH.word=quad({map:tex()});GH.word.renderOrder=61;scene.add(GH.g);
 // the lettering may arrive after the picture
 for(const f of ["40px Yellowtail","40px 'Ma Shan Zheng'"])document.fonts?.load?.(f,LANG==='zh'?'开竿':'Big').then(()=>{GH.key='';if(TT.on)titleSize()},()=>{})}
function goldOff(){if(GH.g)GH.g.visible=false;if(W3.deckL)W3.deckL.intensity=0}
// where the lens stands for this screen, and where the name goes, in screen pixels
const GD=30;
function goldFrame(c,w,h,wide){c.aspect=w/h;c.fov=wide?31:40;const k=GH.k=wide?Math.min(w/952,h/538):Math.min(w/390,h/844*1.05),mx=wide?Math.max(626*k,w*.5):w*.5;GH.ox=w/2-mx;GH.oy=wide?-h*.012:h*.052;c.setViewOffset(w,h,GH.ox,GH.oy,w,h);c.updateProjectionMatrix();GH.w=w;GH.h=h;GH.kw=wide&&h<450?k*.84:k;GH.key=GH.key||'';goldDraw()}
function goldDraw(){if(!GH.g)goldMake();const {w,h,k}=GH,u=GH.u=2*GD*Math.tan(TT.cam.fov*Math.PI/360)/h,put=(m,x,y,W,H)=>{m.scale.set(W*u,H*u,1);m.position.set((x+W/2-w/2+GH.ox)*u,-(y+H/2-h/2+GH.oy)*u,-GD)},gl=glowOn(),key=[w,h,LANG,TT.wide,TT.sun.k,gl].join();put(GH.sky,-2,-2,w+4,h*.76);
 const H=Math.ceil((TT.wide?262:318)*k);put(GH.word,0,0,w,H);if(GH.key===key)return;GH.key=key;
 {/* with the glow on, the color goes in before the light is developed, where it bites harder */const [C,f]=GOLD[(gl&&TT.sun.k==='night'?'glow':'')+TT.sun.k],mx=gl?.25:0,cv2=GH.sky.material.map.image;cv2.width=2;cv2.height=256;const x=cv2.getContext('2d'),g=x.createLinearGradient(0,0,0,256);C.forEach((q,i)=>g.addColorStop([0,.32,.6,.8][i],mixHex(q,'#ffffff',mx)));g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,2,256);GH.sky.material.color.setScalar(f);GH.sky.material.map.dispose();GH.sky.material.map.needsUpdate=true}
 const cv3=GH.word.material.map.image,r=Math.min(2,R3.getPixelRatio()*1.25);cv3.width=Math.ceil(w*r);cv3.height=Math.ceil(H*r);const x=cv3.getContext('2d'),zh=LANG==='zh',ink=(t,X,Y,s,deg,X0,Y0)=>{x.save();x.scale(r*GH.kw,r*GH.kw);x.translate(X0,Y0);x.rotate(deg*Math.PI/180);x.font=`${s}px ${zh?"'Ma Shan Zheng','STKaiti','KaiTi'":"Yellowtail,'Brush Script MT'"},cursive`;x.textBaseline='alphabetic';x.fillStyle='#7a1f63';x.fillText(t,X,Y+(TT.wide?4:3));x.fillStyle='#fff1dc';x.fillText(t,X,Y);x.restore()},pad=TT.wide?0:(w/k-390)/2;
 if(TT.wide)zh?ink('开竿',0,0,206,-4,34,222):ink('Big Bight',0,0,174,-4,42,188);else if(zh){ink('开',0,0,188,-5,pad+14,206);ink('竿',0,0,188,-5,pad+186,262)}else{ink('Big',0,0,146,-5,pad+16,164);ink('Bight',0,0,146,-5,pad+68,258)}
 GH.word.material.map.dispose();GH.word.material.map.needsUpdate=true;$('titlev').classList.add('sky')}
function goldTick(c,t){if(!GH.g)return;GH.g.visible=true;c.updateMatrixWorld();GH.g.matrix.copy(c.matrixWorld);GH.g.matrixWorldNeedsUpdate=true;const m=TT.me.position,nt=U.uNight.value;{const e=R3.toneMappingExposure,w=glowOn()?[1.75,1.46,1.14]:[2.9,2.0,1.35];GH.word.material.color.setRGB(w[0]/e,w[1]/e,w[2]/e)}if(W3.deckL){W3.deckL.position.set(m.x+1.5,m.y+1.75,m.z+1.9);W3.deckL.intensity=lerp(TT.fl??4,7,nt)}
}
// the time under the menu and the light over the boat go by the real clock, not by the pictures drawn: also with a page open, on a slow phone, with little motion, and at once when you come back to the tab
function goldClock(){if(!TT.on||!TT.sun||!GH.g||document.hidden)return;const s=goldSun(),e=$('tclk');if(e&&e.textContent!==s.word)e.textContent=s.word;const turn=W3.lt&&(Math.abs(s.look-W3.lt[0])>.12||s.k!==TT.sun.k);TT.sun=s;if(!turn||open||typeof LIC!=='undefined'&&LIC.on)return;setLight(s.look,TT.w,TT.P0);goldDraw();if(calmUI.matches)titleTick(0,1)}
setInterval(goldClock,1000);document.addEventListener('visibilitychange',goldClock);
