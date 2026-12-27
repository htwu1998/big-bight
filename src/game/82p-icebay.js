// ───────── The bay under ice ───────── Emerald Bay in a rare hard winter: the ice, the snow, the low forest on the far shore, the island with its stone tea house, and the open lake past the mouth (Rick, Dec 27).
// A scene of its own like the reef in 82m: one unit is a meter, the ice lies at 0, the mouth of the bay is toward -z. 82q makes the things that stand on it, 82r plays in it. Nothing is shared with the boats, and all of it is thrown away when you leave
const IBY={s:null,W:118,isl:[34,-30,19,13],tent:[-9,84,1.8,3.05],edge:-158,far:-146};
const ibS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// how far from the shore, in meters: more than 0 is ice, less is land
function ibE(x,z){const c=10*Math.sin(z*.012),s=Math.tanh((x-c)/30),q=1+.06*Math.sin(z*.047+s*1.3)+.035*Math.sin(z*.11+s*2.6+.7);if(z>60)return IBY.W*(1-Math.hypot((x-c)/(IBY.W*q),(z-60)/112));const W=z<-195?46-(z+195)*2.2:lerp(IBY.W,46,ibS(-70,-185,z));return W*q-Math.abs(x-c)}
// and from the island's
const ibI=(x,z)=>{const [a,b,c,d]=IBY.isl,w=Math.atan2(z-b,x-a);return(Math.hypot((x-a)/c,(z-b)/d)-1-.07*Math.sin(w*3+1)-.05*Math.sin(w*5))*15};
// feet of water under the ice. The west side falls away close to the shore, the east side is a long shelf, and a trough runs out to the mouth
function ibD(x,z){const e=Math.min(ibE(x,z),ibI(x,z)*1.4);if(e<=0)return 0;const sh=lerp(12,34,ibS(-40,46,x))*(1+.35*Math.sin(z*.04+x*.02)),d=3+20*ibS(0,sh,e)+92*ibS(sh*.8,sh+24,e)+84*ibS(44,104,e)*(.55+.45*ibS(150,-20,z))+7*Math.sin(x*.09+1)*Math.sin(z*.07)*ibS(6,30,e);return Math.max(2,d)}
// the lie of the land
function ibL(x,z){const k=-ibE(x,z);if(k<=0)return 0;const n=.5+.5*Math.sin(x*.017+1.3)*Math.sin(z*.014+.4);return .5*ibS(0,3,k)+k*.09*ibS(0,60,k)+(16+26*n)*ibS(35,210,k)+1.1*Math.sin(x*.13)*Math.sin(z*.11+1)*ibS(6,30,k)}
// where feet may go
const ibOk=(x,z)=>ibE(x,z)>1.3&&ibI(x,z)>.9&&z>IBY.far;

const IBG={u:{uSu:{value:0},uWd:{value:.5},uWo:{value:0}},fn:`uniform float uT,uSu,uWd,uWo;uniform vec4 uTn;varying vec3 vP,vN;
 float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return ns(p)*.55+ns(p*2.03+7.1)*.29+ns(p*4.1+3.7)*.16;}
 /* how near a point is to a seam in the ice: the borders of large cells, straight like real cracks */float seam(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),r=g+vec2(h2(i+g),h2(i+g+57.3))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
 vec3 amb(vec3 n){return mix(vec3(.55,.61,.69),vec3(.94,.965,1.),n.y*.5+.5)+(vec3(.13,.125,.115)+vec3(.30,.24,.13)*uSu)*max(dot(n,normalize(vec3(-.45,.55,.5))),0.)-vec3(.07,.05,.02)*uSu;}
 /* under the tent the day comes in through cloth, and a lamp hangs there */float tnt(vec3 p){vec2 q=abs(p.xz-uTn.xy)-uTn.zw;return smoothstep(.12,-.22,max(q.x,q.y))*step(p.y,2.6);}
 vec3 roof(vec3 c,vec3 p){float k=tnt(p),r=length(p-vec3(uTn.x,1.75,uTn.y));return c*mix(vec3(1.),vec3(.47,.46,.48)+vec3(.58,.45,.30)/(1.+r*r*.55),k);}`,
 end:`gl_FragColor=vec4(clamp(c,0.,1.),1.);
 #include <colorspace_fragment>
 {float fD=distance(vP,cameraPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.800,.826,.850),1.-exp(-fD*fD*${(.0031**2).toFixed(9)}));}`,
 vs:`varying vec3 vP,vN;VARY void main(){mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(m)*normal);BODY gl_Position=projectionMatrix*viewMatrix*p;}`};
function ibMat(fs,o={}){return new THREE.ShaderMaterial({uniforms:{uT:U.uT,...IBG.u,uTn:{value:new THREE.Vector4(...IBY.tent)},...o.u},vertexShader:(o.vs||IBG.vs).replace('VARY',o.vy||'').replace('BODY',o.vb||''),fragmentShader:IBG.fn+(o.vy||'').replace(/attribute [^;]*;/g,'')+`void main(){${fs}${IBG.end}${o.al||''}}`,side:o.side??THREE.FrontSide,vertexColors:!!o.vc,toneMapped:false,transparent:!!o.tr,depthWrite:o.dw??!o.tr})}
// painted things that stand outside: their own colour, snow wherever a face looks up. sn: how much of it
const ibThing=(sn=1)=>ibMat(`vec3 n=normalize(vN);vec2 q1=vec2(vP.x+vP.z*.41,vP.y*1.2-vP.z*.55),q2=vec2(vP.z-vP.x*.33,vP.y*.9+vP.x*.62);float g=(ns(q1*1.1)+ns(q2*1.3))*.5,f=ns(q1*9.)*.5+ns(q2*8.)*.5;vec3 b=vC*(.62+.76*f);float s=smoothstep(.40,.60,n.y+(g-.5)*.42)*${sn.toFixed(2)};b=mix(b,vec3(.82,.85,.89),s);vec3 c=roof(b*amb(n),vP);`,{vc:1,vy:'varying vec3 vC;',vb:'vC=color;'});
const ibSnow=()=>ibMat(`vec3 n=normalize(vN);float g=ns(vP.xz*21.+vP.y*13.);vec3 c=roof(vec3(.80,.835,.885)*(.90+.16*g)*amb(n)*(.80+.2*smoothstep(-.2,.6,n.y)),vP);`);

// four snowed-up pines, painted once
function ibPines(){const c=canv(1024,512),x=c.getContext('2d'),R=seeded(77);x.lineCap='round';for(let v=0;v<4;v++){const cx=128+v*256,top=16+R()*30,wd=[92,74,104,60][v];x.fillStyle='#3d3029';x.fillRect(cx-4,120,8,392);
  for(let y=496;y>top;y-=5.2){const t=(y-top)/(496-top),hw=(3+wd*Math.pow(t,.86))*(.78+.3*Math.sin(y*.21+v)+R()*.16);for(let i=0;i<13;i++){const s=R()<.5?-1:1,l=hw*(.30+.70*R()),y0=y-6+R()*8,dr=l*(.26+R()*.2),a=.75+R()*.25;x.strokeStyle=`rgba(${20+R()*20|0},${34+R()*22|0},${32+R()*16|0},${a})`;x.lineWidth=2.2+R()*3;x.beginPath();x.moveTo(cx+s*2,y0);x.quadraticCurveTo(cx+s*l*.6,y0+dr*.25,cx+s*l,y0+dr);x.stroke();
    // the snow lies along the upper side of a bough
    if(R()<.62){const u0=.18+R()*.3,u1=u0+.25+R()*.45;x.strokeStyle=`rgba(${212+R()*30|0},${221+R()*24|0},${230+R()*20|0},${.72+R()*.28})`;x.lineWidth=1.8+R()*3.4;x.beginPath();x.moveTo(cx+s*l*u0,y0+dr*u0*.4-3);x.quadraticCurveTo(cx+s*l*(u0+u1)/2,y0+dr*.28-3,cx+s*l*Math.min(1,u1),y0+dr*Math.min(1,u1)**1.4-2);x.stroke()}}}
  x.strokeStyle='#e6ecf0';x.lineWidth=3;x.beginPath();x.moveTo(cx,top-6);x.lineTo(cx,top+14);x.stroke()}
 // the empty part keeps the colour of the needles, so no light rim shows from afar
 const im=x.getImageData(0,0,1024,512),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=120;d[i+1]=134;d[i+2]=140}const t=new THREE.DataTexture(new Uint8Array(d.buffer),1024,512);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
// every pine is one flat picture that turns to you. L: [x,y,z,height,which,shade]
function ibForest(L){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('normal',q.attributes.normal);const A=new Float32Array(L.length*4),B=new Float32Array(L.length*2);L.forEach((t,i)=>{A.set(t.slice(0,4),i*4);B.set(t.slice(4),i*2)});g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(B,2));g.instanceCount=L.length;
 const m=new THREE.Mesh(g,ibMat(`vec4 t=texture2D(uM,vB);if(t.a<.42)discard;vec3 c=t.rgb*vS*(.82+.26*vY);`,{u:{uM:{value:IBY.pine}},vy:'uniform sampler2D uM;varying vec2 vB;varying float vS,vY;',vs:`varying vec3 vP,vN;varying vec2 vB;varying float vS,vY;attribute vec4 iA;attribute vec2 iB;void main(){vec3 V=normalize(vec3(cameraPosition.x-iA.x,0.,cameraPosition.z-iA.z)),R=vec3(V.z,0.,-V.x);float y=position.y+.5;vP=iA.xyz+R*position.x*iA.w*.5*sign(iB.y)+vec3(0.,(y-.02)*iA.w,0.);vN=V;vB=vec2((position.x+.5+iB.x)*.25,1.-y);vS=abs(iB.y);vY=y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`}));m.frustumCulled=false;return m}

function ibBuild(){const s=IBY.s=new THREE.Scene(),g=IBY.g=new THREE.Group(),R=seeded(1207),low=S.gfx===2;s.add(g);s.fog=new THREE.FogExp2(new THREE.Color(.800,.826,.850).convertSRGBToLinear(),.0031);
 // light from everywhere, a little more of it from one side
 IBY.hl=new THREE.HemisphereLight('#eaf0f6','#cdd7e0',2.5);IBY.sn=new THREE.DirectionalLight('#fff8ee',.9);IBY.sn.position.set(-4.5,5.5,5);s.add(IBY.hl,IBY.sn);
 // the sky: one flat grey lid
 const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),new THREE.ShaderMaterial({uniforms:{uSu:IBG.u.uSu},side:THREE.BackSide,depthWrite:false,toneMapped:false,vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,fragmentShader:`varying vec3 vD;uniform float uSu;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(vD);vec2 q=d.xz/(max(d.y,0.)+.22);float n=ns(q*.9)*.6+ns(q*2.2+4.)*.4;gl_FragColor=vec4(mix(vec3(.800,.826,.850),vec3(.715,.748,.785)+.05*(n-.5),smoothstep(.0,.5,d.y)),1.);/* where the sun is, when the lid is thin enough */float a=max(dot(d,normalize(vec3(-.45,.55,.5))),0.);gl_FragColor.rgb+=uSu*(vec3(.20,.17,.10)*pow(a,5.)+vec3(.30,.27,.18)*pow(a,60.)+vec3(.35,.33,.28)*smoothstep(.9975,.9990,a))+uSu*.03;}`}));sky.frustumCulled=false;sky.renderOrder=-10;s.add(sky);
 {const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,toneMapped:false,vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vD;void main(){vec3 d=normalize(vD);float w=.35*pow(max(dot(d,normalize(vec3(-.45,.55,.5))),0.),3.);gl_FragColor=vec4(d.y>0.?mix(vec3(.62,.67,.73),vec3(.80,.84,.88),d.y)+w:mix(vec3(.50,.55,.60),vec3(.60,.64,.70),-d.y),1.);}`})));const p=new THREE.PMREMGenerator(R3);IBY.env=p.fromScene(e,.03);p.dispose();s.environment=IBY.env.texture;e.children[0].geometry.dispose();e.children[0].material.dispose()}
 // ground: ice, snow and the hills round it, finer where you walk
 {const n=low?130:200,f=new THREE.PlaneGeometry(2,2,n,n);f.rotateX(-Math.PI/2);const p=f.attributes.position,I=new Float32Array(p.count),q=u=>Math.sign(u)*(Math.abs(u)*170+Math.pow(Math.abs(u),3)*480);for(let i=0;i<p.count;i++){const x=q(p.getX(i)),z=q(p.getZ(i));p.setXYZ(i,x,ibL(x,z),z);I[i]=ibE(x,z)}f.setAttribute('aE',new THREE.BufferAttribute(I,1));f.computeVertexNormals();
  const m=new THREE.Mesh(f,ibMat(`float D=distance(vP,cameraPosition),near=smoothstep(34.,3.,D);vec2 p=vP.xz;vec3 n=normalize(vN),V=normalize(cameraPosition-vP);
   float a=fb(p*vec2(.42,1.15)),g=ns(p*19.),f=ns(p*61.),lk=smoothstep(.5,3.,vE),big=fb(p*.031+3.);
   /* wind has swept the snow off the ice in places */float ic=lk*smoothstep(.545,.625,big+.16*(a-.5)+.05*(g-.5)*near);
   float ed=vP.z+158.-6.*sin(p.x*.09)-3.*sin(p.x*.23+1.)-1.6*(a-.5),wt=smoothstep(.35,-.35,ed)*lk;
   vec3 dx=dFdx(vP),dy=dFdy(vP);float h=((a*.085+g*.010)*(1.-ic)+f*.0015)*(1.-smoothstep(5.,70.,D)),dt=dot(dx,cross(dy,n));vec3 gr=sign(dt)*(dFdx(h)*cross(dy,n)+dFdy(h)*cross(n,dx));n=normalize(abs(dt)*n-gr+n*1e-7);
   vec3 sn=vec3(.80,.835,.885)*(.90+.10*a+.06*g*near);sn+=.35*step(.985,h2(floor(p*150.)))*pow(near,3.);
   /* ice: milky and dark by turns, seams of old cracks, strings of bubbles */
   vec2 w=p+vec2(ns(p*.9),ns(p*.9+9.))*.55;float px=min(.5,fwidth(p.x)+fwidth(p.y)),s1=${low?'1.':'seam(w*.115)'},k1=smoothstep(.0045+px*.10,.0,s1)*smoothstep(.34,.52,ns(p*.11+5.))+.30*smoothstep(.055,.0,s1)*smoothstep(.4,.6,ns(p*.11+5.)),k2=px>${low?'-1.':'.12'}?0.:smoothstep(.006+px*.2,.0,seam(w*.43+7.))*smoothstep(.50,.66,ns(p*.21+2.))*.6,bb=smoothstep(.80,.92,ns(p*7.))*smoothstep(.5,.7,ns(p*.8+2.))*near;
   vec3 bl=mix(vec3(.115,.205,.255),vec3(.40,.53,.59),fb(p*.23+1.)*1.25-.22);bl=mix(bl,vec3(.72,.80,.85),clamp(k1*.9+k2*.7+bb*.45,0.,1.));bl=mix(bl,sn,.16+.25*g*near);
   float F=.03+.60*pow(1.-max(V.y,0.),5.);bl=mix(bl*amb(vec3(0.,1.,0.)),vec3(.62,.67,.72),F);
   vec3 c=mix(sn*amb(n),bl,ic);
   /* further up the hills the snow lies under trees */float fo=smoothstep(14.,46.,-vE)*(.50+.45*smoothstep(.35,.6,fb(p*.09)));c=mix(c,vec3(.115,.150,.155)*(.7+.9*ns(p*.5)),fo*.88);
   /* the open lake */{vec2 r=p*vec2(.5,1.6)+vec2(uT*.12,uT*.32);float q=ns(r)*.6+ns(r*2.7)*.4;vec3 wc=mix(vec3(.030,.060,.080),vec3(.42,.48,.53),(.10+.72*pow(1.-max(V.y,0.),4.))*(.55+.75*q));wc=mix(wc,vec3(.75,.80,.84),smoothstep(-1.6,.0,ed)*smoothstep(.42,.60,ns(p*1.7))*.8);c=mix(c,wc,wt);}
   c=mix(c,c*.74,smoothstep(1.3,.0,abs(ed))*(1.-wt)*lk);
   /* snow that runs along the ice in the wind */{float q=ns(vec2(p.x*.16-uWo*.16,p.y*.95+ns(p*.12)*3.)),r=ns(vec2(p.x*.42-uWo*.42,p.y*2.1));c=mix(c,vec3(.80,.84,.885),smoothstep(.50,.86,q*.65+r*.35)*clamp(uWd*.62-.10,0.,.6)*lk*(1.-wt)*(1.-tnt(vP)));}
   c=roof(c*mix(vec3(1.),vec3(.93,.92,.92),tnt(vP)*g),vP);`,{vy:'attribute float aE;varying float vE;',vb:'vE=aE;'}));m.frustumCulled=false;IBY.gr=m;g.add(m)}
 // the island, rock with snow on every ledge
 {const [a,b,c,d]=IBY.isl,n=54,f=new THREE.PlaneGeometry(2,2,n,n);f.rotateX(-Math.PI/2);const p=f.attributes.position,C=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=a+p.getX(i)*c*1.25,z=b+p.getZ(i)*d*1.25,k=-ibI(x,z)/15,r=Math.sin(x*.9+z*.4)*Math.sin(z*1.1-x*.3)+.5*Math.sin(x*2.1)*Math.sin(z*2.4);p.setXYZ(i,x,k>0?12.5*Math.pow(ibS(0,.95,k),.8)+r*.7*ibS(0,.2,k):-.6+k*3,z);const v=.17+.05*r;C.set([v*1.12,v,v*.93],i*3)}f.setAttribute('color',new THREE.BufferAttribute(C,3));f.computeVertexNormals();const m=new THREE.Mesh(f,ibThing(.96));g.add(m)}
 // forest: thick along the shore, a few on the island
 IBY.pine=ibPines();{const L=[],N=low?1200:3300;let t=0;while(L.length<N&&t++<N*9){const x=(R()-.5)*760,z=(R()-.5)*760,k=-ibE(x,z);if(k<4||k>150||R()>.14+.86*Math.exp(-k/24))continue;if(z>168&&z<206&&Math.abs(x+14)<17)continue;/* the way down to the ice */if(z>150&&Math.abs(x-4)<5)continue;L.push([x,ibL(x,z)-.15,z,(k<14?6:8.5)+R()*8,R()*4|0,(.86+R()*.2)*(R()<.5?-1:1)])}for(let i=0;i<34;i++){const [a,b,c,d]=IBY.isl,w=R()*6.28,r=.25+R()*.62,x=a+Math.cos(w)*c*r,z=b+Math.sin(w)*d*r;if(r<.42)continue;L.push([x,12.5*Math.pow(ibS(0,.95,-ibI(x,z)/15),.8)-.4,z,3.4+R()*4,R()*4|0,.94*(R()<.5?-1:1)])}g.add(ibForest(L))}
 // the tea house: four walls of stone and no roof any more
 {const [a,b]=IBY.isl,P=[],st='#7d7468',y=12;const B=(w,h,d,x,yy,z,c=st)=>P.push([new THREE.BoxGeometry(w,h,d),c,at4(a+x,y+yy,b+z)]);for(const [x,z,w,d] of [[0,-2.2,4.8,.5],[0,2.2,4.8,.5]]){B(1.6,3.4,d,x-1.6,1.4,z);B(1.6,3.4,d,x+1.6,1.4,z);B(1.7,.9,d,x,.1,z);B(1.7,.6,d,x,2.8,z,'#6d655b')}for(const x of [-2.2,2.2]){B(.5,3.4,1.5,x,1.4,-1.5);B(.5,3.4,1.5,x,1.4,1.5);B(.5,.7,1.7,x,2.75,0,'#6d655b')}for(const [x,z] of [[-2.2,-2.2],[2.2,-2.2],[2.2,2.2],[-2.2,2.2]])B(.7,.5,.7,x,3.3,z);g.add(merged(P,ibThing(1)))}
 // the old stone house at the head of the bay, granite below, dark timber above, steep roofs
 {const P=[],X=-14,Z=186,y=ibL(X,Z)-.3,roof=(w,h,d,x,yy,z,r)=>{const f=new THREE.BufferGeometry(),a=w/2,b=d/2,v=[[-a,0,b],[a,0,b],[0,h,b],[-a,0,-b],[a,0,-b],[0,h,-b]],I=[0,1,2,4,3,5,1,4,5,1,5,2,3,0,2,3,2,5,0,3,4,0,4,1];f.setAttribute('position',new THREE.Float32BufferAttribute(I.flatMap(i=>v[i]),3));f.computeVertexNormals();P.push([f,'#5a5148',at4(X+x,y+yy,Z+z,0,r||0,0)])},B=(w,h,d,x,yy,z,c)=>P.push([new THREE.BoxGeometry(w,h,d),c,at4(X+x,y+yy,Z+z)]);
  B(17,3.6,8,0,1.8,0,'#8a8074');B(16.4,2.4,7.4,0,4.6,0,'#4d382a');roof(9,4.4,18,0,5.7,0,Math.PI/2);for(const x of [-7.2,6.6]){B(5,6.6,6,x,3.3,-2.6,x<0?'#8a8074':'#4d382a');roof(6.2,4.2,7.4,x,6.5,-2.6)}B(1.5,11.4,1.5,2.4,5.7,1.2,'#7f766b');B(1.2,10,1.2,-3.8,5,2,'#7f766b');
  for(const [x,yy,z,w,h] of [[-2.6,1.7,-4.03,1.1,1.5],[-.6,1.7,-4.03,1.1,1.5],[1.6,1.4,-4.03,1.3,2.5],[-7.2,2,-5.63,1.4,1.7],[-7.2,4.9,-5.63,1.0,1.2],[6.6,2,-5.63,1.4,1.7],[6.6,4.9,-5.63,1.0,1.2],[-1.6,4.7,-3.73,1,1.1],[1.4,4.7,-3.73,1,1.1]])B(w,h,.06,x,yy,z,'#20262b');g.add(merged(P,ibThing(1)))}
 // boards: where you are, and where the ice stops being safe
 {const post=(t,x,z,r,bg,fg,w,h,sub='')=>{const G2=new THREE.Group(),P=[];for(const s of [-1,1])P.push([new THREE.BoxGeometry(.09,1.9,.09),'#5b4635',at4(s*(w/2-.12),.95,0)]);P.push([new THREE.BoxGeometry(w+.1,h+.1,.05),'#4a392b',at4(0,1.5,0)]);G2.add(merged(P,ibThing(1)));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:signArt(t,bg,fg,Math.round(256*w/h),256,sub),roughness:.8,envMapIntensity:.7}));m.position.set(0,1.5,.028);m.userData.sign=1;G2.add(m);G2.position.set(x,Math.max(0,ibL(x,z)),z);G2.rotation.y=r;g.add(G2)};
  post('EMERALD BAY',-3.6,117.5,Math.PI-.35,'#5b3f2a','#f3e6c8',1.9,.62);for(const x of [-30,4,34])post('THIN ICE',x,IBY.far-1.2,0,'#f2c418','#1c1a18',1.3,.5)}
 // a few flakes, going nowhere in particular
 {const n=low?160:380,A=new Float32Array(n*3);for(let i=0;i<n*3;i++)A[i]=(R()-.5)*18;const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(A,3));const m=IBY.fl=new THREE.Points(b,new THREE.ShaderMaterial({uniforms:{uT:U.uT,uWo:IBG.u.uWo},transparent:true,depthWrite:false,toneMapped:false,vertexShader:`uniform float uT,uWo;varying float vA;void main(){vec3 p=position+vec3(sin(uT*.5+position.y)*.5+uWo*.42,-uT*.42,cos(uT*.4+position.x)*.4);p=mod(p-cameraPosition+9.,18.)-9.+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);vA=smoothstep(9.,4.,-v.z)*smoothstep(.5,1.3,-v.z)*step(0.,p.y);gl_PointSize=clamp(22./-v.z,1.5,8.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(.97,.98,1.,vA*.75*smoothstep(.5,.15,length(gl_PointCoord-.5)));}`}));m.frustumCulled=false;m.renderOrder=20;s.add(m)}
 return s}
function ibClear(){const s=IBY.s;if(!s)return;s.traverse(o=>{if(o.userData?.keep)return;if(o.geometry&&!o.geometry.userData?.keep&&!o.userData.fish)o.geometry.dispose();for(const m of [].concat(o.material||[]))if(!m.userData?.keep&&!o.userData.fish&&m.isMaterial){if(m.map&&!o.userData.sign&&!m.map.userData?.keep)m.map.dispose();m.dispose()}});IBY.pine?.dispose();IBY.env?.dispose();IBY.s=IBY.g=IBY.pine=IBY.env=IBY.fl=IBY.gr=null}

// ── the plan of the bay ── drawn once: shore, open water and a line for every so many feet. Close lines are a drop-off; nothing else says so
const IBP={x0:-150,z0:-205,w:300,h:400,c:null};
function ibPlan(){if(IBP.c)return IBP.c;const k=2.4,c=IBP.c=canv(IBP.w*k,IBP.h*k),x=c.getContext('2d'),n=2.5,X=Math.round(IBP.w/n),Z=Math.round(IBP.h/n),px=i=>i*n*k,F=[],E=[];
 for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++){const a=IBP.x0+i*n,b=IBP.z0+j*n;F.push(ibD(a,b));E.push(Math.min(ibE(a,b),ibI(a,b)*1.4))}
 const at=(A,i,j)=>A[j*(X+1)+i],cut=(A,v,f)=>{for(let j=0;j<Z;j++)for(let i=0;i<X;i++){const q=[at(A,i,j),at(A,i+1,j),at(A,i+1,j+1),at(A,i,j+1)],C=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],P=[];for(let e=0;e<4;e++){const a=q[e]-v,b=q[(e+1)%4]-v;if(a<0!==b<0){const t=a/(a-b),u=C[e],w=C[(e+1)%4];P.push([px(lerp(u[0],w[0],t)),px(lerp(u[1],w[1],t))])}}for(let e=0;e+1<P.length;e+=2)f(P[e],P[e+1])}};
 x.fillStyle='#b8c6b4';x.fillRect(0,0,c.width,c.height);const R=seeded(5);
 for(let j=0;j<Z;j++)for(let i=0;i<X;i++){const e=at(E,i,j);if(e<=0)continue;const d=at(F,i,j),b=IBP.z0+j*n,t=clamp(d/200,0,1);x.fillStyle=b<IBY.edge?'#3f7396':`rgb(${lerp(247,176,t)|0},${lerp(250,207,t)|0},${lerp(251,226,t)|0})`;x.fillRect(px(i)-.5,px(j)-.5,n*k+1,n*k+1)}
 for(let i=0;i<620;i++){const a=IBP.x0+R()*IBP.w,b=IBP.z0+R()*IBP.h;if(Math.min(ibE(a,b),ibI(a,b))>-4)continue;x.fillStyle=R()<.5?'#8fa68e':'#a3b6a0';const X0=(a-IBP.x0)*k,Y0=(b-IBP.z0)*k;x.beginPath();x.moveTo(X0,Y0-8);x.lineTo(X0+4.5,Y0+4);x.lineTo(X0-4.5,Y0+4);x.fill()}
 x.lineCap='round';for(const [v,w,o] of [[10,1.3,.55],[20,1.3,.55],[40,2.4,.9],[60,1.3,.6],[80,2.4,.9],[100,1.3,.6],[120,2.4,.9],[140,1.3,.6],[160,2.4,.9],[180,1.3,.6]]){x.strokeStyle=`rgba(48,112,146,${o})`;x.lineWidth=w;x.beginPath();cut(F,v,(a,b)=>{x.moveTo(...a);x.lineTo(...b)});x.stroke()}
 x.strokeStyle='#56705f';x.lineWidth=3.4;x.beginPath();cut(E,.01,(a,b)=>{x.moveTo(...a);x.lineTo(...b)});x.stroke();
 // a figure on every second line, where there is room for it
 x.font='700 22px "Barlow Condensed",Barlow,sans-serif';x.textAlign='center';x.textBaseline='middle';const put=[];for(const v of [40,80,120,160])for(const z of [118,52,-4,-92]){for(const s of [-1,1]){let a=null;for(let i=s<0?-140:140;s<0?i<40:i>-40;i-=s*1.5)if(ibD(i,z)>=v){a=i;break}if(a===null)continue;const X0=(a-IBP.x0)*k,Y0=(z-IBP.z0)*k;if(put.some(q=>Math.hypot(q[0]-X0,q[1]-Y0)<58))continue;put.push([X0,Y0]);x.lineWidth=6;x.strokeStyle='rgba(236,244,248,.95)';const t=UNI?String(Math.round(v*.3048)):String(v);x.strokeText(t,X0,Y0);x.fillStyle='#24627f';x.fillText(t,X0,Y0)}}
 return c}
const ibAt=(x,z)=>[(x-IBP.x0)/IBP.w,(z-IBP.z0)/IBP.h];
