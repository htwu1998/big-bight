// ───────── Water on the glass ───────── on the title page a swell now and then comes up to the camera. It no longer goes under: some of the time the sea slaps the lens instead, and the drops run down the picture (Rick, Dec 27)
// Not every swell does it, and never twice in a few seconds. Drawn flat over the picture and under the words, so no button is ever covered
const TSP={c:null,D:[],on:0,t0:0,last:0,g0:9,w0:0,sheet:0};
function tspCanvas(){if(TSP.c?.isConnected)return TSP.c;const c=TSP.c=document.createElement('canvas');c.id='tsp';c.setAttribute('aria-hidden','true');$('titlev').prepend(c);return c}
function tspHit(k=1){const c=tspCanvas(),W=c.clientWidth||innerWidth,H=c.clientHeight||innerHeight,n=Math.round((30+Math.random()*26)*k*(W<600?.7:1)),R=Math.random;TSP.D.length=0;TSP.on=1;TSP.sheet=1;TSP.side=R()<.5?-1:1;
 for(let i=0;i<n;i++){const big=R()<.26,r=(big?17+R()*22:4+R()*10)*(W<600?.8:1),y=H*(1-Math.pow(R(),1.5)*.82);TSP.D.push({x:W*(.5+TSP.side*.08)+(R()-.5)*W*1.05,y,y0:H+30+R()*60,r,d:R()*.16,s:(big?16+R()*26:2+R()*7),life:2.6+R()*3.2,u:0,wob:R()*7,sq:.78+R()*.3,tr:[],k:Array.from({length:8},()=>.74+R()*.4)})}
 if(S.snd)try{snd.hiss(.55,620,.3*k,.7,240);snd.thud?.(.06,90)}catch(e){}}
// no two drops alike: a ring of eight points pushed in and out, the lower ones hanging heavier
function tspBlob(x,d,r){const K=d.k,n=K.length;x.beginPath();for(let i=0;i<=n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,k0=K[i%n],k1=K[(i+1)%n],p=[Math.cos(a0)*r*k0,Math.sin(a0)*r*k0*(Math.sin(a0)>0?1.18:1)],q=[Math.cos(a1)*r*k1,Math.sin(a1)*r*k1*(Math.sin(a1)>0?1.18:1)],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(!i)x.moveTo(...m);else x.quadraticCurveTo(...p,...m)}x.closePath()}
function tspDraw(dt){const c=TSP.c;if(!c||!TSP.on)return;const r=Math.min(1.5,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=Math.round(W*r);c.height=Math.round(H*r)}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);let live=0;
 // the first moment: a sheet of water over the lower part of the glass, gone in half a second
 if(TSP.sheet>0){TSP.sheet-=dt*1.7;const a=Math.max(0,TSP.sheet),g=x.createLinearGradient(0,H*(1-.75*a),0,H);g.addColorStop(0,'rgba(190,225,245,0)');g.addColorStop(.35,`rgba(200,230,248,${.42*a})`);g.addColorStop(1,`rgba(170,212,240,${.72*a})`);x.fillStyle=g;x.fillRect(0,0,W,H);live=1}
 for(const d of TSP.D){d.u+=dt;const u=d.u-d.d;if(u<0){live=1;continue}if(u>d.life)continue;live=1;const fly=Math.min(1,u/.16),e=1-(1-fly)*(1-fly),a=Math.min(1,(d.life-u)/.9)*Math.min(1,u/.05);if(fly>=1){const v=d.s*(.35+.65*Math.abs(Math.sin(u*1.3+d.wob)));d.y+=v*dt;d.x+=Math.sin(u*2.1+d.wob)*dt*1.6;if(d.r>11&&(!d.tr.length||d.y-d.tr.at(-1)[1]>7)){d.tr.push([d.x,d.y,u]);if(d.tr.length>26)d.tr.shift()}}
  const py=fly<1?lerp(d.y0,d.y,e):d.y,rr=d.r*(fly<1?.6+.4*e:1)*(1-.25*Math.max(0,u/d.life-.6)/.4);
  // the wet line a heavy drop leaves behind it
  if(d.tr.length>1){x.lineCap='round';for(let i=1;i<d.tr.length;i++){const q=d.tr[i],o=d.tr[i-1],k=Math.max(0,1-(u-q[2])/1.6)*a;if(k<=0)continue;x.strokeStyle=`rgba(225,240,250,${.16*k})`;x.lineWidth=rr*.5;x.beginPath();x.moveTo(o[0],o[1]);x.lineTo(q[0],q[1]);x.stroke()}}
  x.save();x.translate(d.x,py);x.scale(d.sq,1+(fly<1?.5*(1-e):.12*Math.min(1,d.s/20)));x.globalAlpha=a;
  const g=x.createRadialGradient(-rr*.15,-rr*.2,rr*.1,0,0,rr);g.addColorStop(0,'rgba(255,255,255,.05)');g.addColorStop(.62,'rgba(210,232,248,.10)');g.addColorStop(.86,'rgba(20,36,66,.17)');g.addColorStop(1,'rgba(12,22,44,.02)');x.fillStyle=g;tspBlob(x,d,rr);x.fill();
  // light comes through a drop upside down: bright below, and one hard glint above
  const h=x.createLinearGradient(0,-rr,0,rr);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.6,'rgba(255,255,255,0)');h.addColorStop(1,'rgba(255,255,255,.34)');x.fillStyle=h;tspBlob(x,d,rr*.9);x.fill();
  x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-rr*.3,-rr*.4,rr*.15,rr*.07,-.6,0,7);x.fill();x.restore()}
 if(!live){TSP.on=0;TSP.D.length=0;x.clearRect(0,0,W,H)}}
{const t0=titleTick;titleTick=(dt,f)=>{t0(dt,f);if(!TT.on||typeof LIC!=='undefined'&&LIC.on||TT.gap===undefined)return;const now=TT.t,d=clamp(now-(TSP.t0||now),0,.1);TSP.t0=now;if(TSP.last>now)TSP.last=0;
  if(!calmUI.matches&&!document.hidden&&now-TSP.last>6){const g=TT.gap,w=TT.sw;/* a swell that reaches the camera, or a steep one under a higher boat */if(g<.62&&TSP.g0>=.62&&w>TSP.w0){if(Math.random()<.7){TSP.last=now;tspHit(clamp(1.25-g,.7,1.2))}else TSP.last=now-3}else if(w>.14&&TSP.w0<=.14&&Math.random()<.3){TSP.last=now;tspHit(.6)}}TSP.g0=TT.gap;TSP.w0=TT.sw;if(TSP.on)tspDraw(d)};
 const o0=titleOut;titleOut=m=>{TSP.on=0;TSP.D.length=0;const c=TSP.c;if(c)c.getContext('2d').clearRect(0,0,c.width,c.height);return o0(m)}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#tsp{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}'}));
