// ───────── Ceilings on the yacht ───────── boarded wood with shadow gaps, painted borders with panel joints, recessed lamps, speakers and air slots
YRUV.ceilw=.9;YRM.ceilw=D=>({map:yrTex('walnut'),roughness:.5,envMapIntensity:.7,emissive:'#ffffff',emissiveMap:yrTex('walnut'),emissiveIntensity:.30,side:D});
// a star ceiling, the kind made of light fibres: a dark blue cloth, a faint Milky Way across it, points of three sizes that breathe, and now and then a shooting star. It works in metres, so every panel is cut from one sky
const ycStarM=()=>POV.m.pystars||(POV.m.pystars=Object.assign(new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:U.uT},vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vP;uniform float uT;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec3 star(vec2 p,float n,float r,float keep,float s){vec2 q=p*n,i=floor(q),c=vec2(h1(i+s),h1(i+s+17.3))*.7+.15;float k=h1(i+s+41.7);if(k>keep)return vec3(0.);float d=length(q-i-c)/n,w=max(length(fwidth(p))*.8,.0008),R=r*(.6+.8*h1(i+s+5.1)),a=smoothstep(R+w,R-w*.5,d)*min(1.,R/w),t=.72+.28*sin(uT*(.6+2.*h1(i+s+9.4))+k*90.);vec3 col=mix(vec3(1.,.86,.66),vec3(.72,.85,1.),h1(i+s+63.));return col*(a+.10*exp(-d*d/(R*R*14.)))*t;}
void main(){vec2 p=vP;float u=dot(p,normalize(vec2(.55,1.)))-.0,v=dot(p,normalize(vec2(1.,-.55)));float n=ns(p*1.7)*.55+ns(p*4.1+7.)*.3+ns(p*9.3)*.15,band=exp(-pow((v+.35*sin(u*.8)-.1)/.75,2.));
vec3 c=mix(vec3(.003,.007,.022),vec3(.008,.017,.050),ns(p*.6))+band*n*n*vec3(.085,.080,.150)+band*pow(n,4.)*vec3(.22,.13,.10);
c+=star(p,9.,.0034,.75,0.)*.9+star(p+3.1,19.,.0018,.35+.45*band,20.)*.7+star(p+9.7,2.6,.0068,.5,50.)*1.6;
float T=uT/7.,g=floor(T),f=fract(T)*9.;if(f<1.){vec2 a=vec2(h1(vec2(g,1.))*4.-2.,h1(vec2(g,2.))*15.-1.),d=normalize(vec2(h1(vec2(g,3.))-.5,.6)),q=p-a-d*f*1.9;float l=-dot(q,d),e=abs(dot(q,vec2(-d.y,d.x)));c+=vec3(.9,.95,1.)*step(0.,l)*smoothstep(.7,0.,l)*smoothstep(.006,.0,e)*sin(f*3.14);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),{userData:{keep:1}}));
const ycStars=(K,x,y,z,w,l)=>K.put('stars',new THREE.PlaneGeometry(w,l).rotateX(Math.PI/2),'#ffffff',at4(x,y,z));
// a field of boards running fore and aft, cut to the shape w(z) and left out inside the holes [x0,x1,z0,z1]
function ycBoards(K,y,z0,z1,w,o={}){const p=o.p||.142,g=.014,X=Math.max(w(z0),w(z1),w((z0+z1)/2)),n=Math.floor(X/p),N=60,H=o.holes||[],T=['#ffffff','#f1e2d2','#fff4e6','#e6d3c0','#f8ead9'];
 for(let i=-n;i<n;i++){const a=i*p,x=a+p/2,r=Math.max(Math.abs(a),Math.abs(a+p));let run=null;const put=(s,e)=>{if(e-s<.12)return;K.box('ceilw',p-g,.022,e-s,x,y-.034,(s+e)/2,T[((i*7)%5+5)%5])};
  for(let j=0;j<=N;j++){const z=lerp(z0,z1,j/N),ok=w(z)>=r&&!H.some(h=>x>h[0]&&x<h[1]&&z>h[2]&&z<h[3]);if(ok&&run===null)run=z;if((!ok||j===N)&&run!==null){put(run,ok?z:lerp(z0,z1,(j-1)/N));run=null}}}
 K.grid('matte',N,1,(u,v)=>{const z=lerp(z0,z1,u),h=Math.max(0,Math.min(X,w(z))-.02);return[lerp(h,-h,v),y-.021,z]},'#1a120c')}
// the raised edge round a field of boards, with a thin brass line
function ycEdge(K,y,z0,z1,w){for(const s of [-1,1]){const e=(a,b,h,k,c)=>K.grid(k,50,2,(u,v)=>{const z=lerp(z0,z1,u),q=[[a,0],[a,-h],[b,-h]][Math.round(v*2)];return[s*(w(z)+q[0]),y+q[1],z]},c);e(-.03,.07,.060,'ceil','#f4f1ea');e(.09,.075,.060,'ceil','#f4f1ea');e(-.032,-.022,.062,'steel',BRASS)}
 for(const z of [z0,z1]){const h=w(z)+.09;K.box('ceil',h*2,.060,.10,0,y-.030,z,'#f4f1ea');K.box('steel',h*2-.12,.006,.010,0,y-.061,z+(z===z0?.045:-.045),BRASS)}}
// joints between painted panels
const ycJoint=(K,x,y,z,w,d)=>K.box('matte',w,.004,d,x,y-.002,z,'#8b857a');
// a round speaker behind a white grille, and a long air slot
const ycSpeaker=(K,x,y,z)=>{K.put('gloss',new THREE.TorusGeometry(.105,.009,6,30).rotateX(Math.PI/2),'#f1eee6',at4(x,y-.004,z));K.cyl('mesh',.102,.102,.006,x,y-.003,z,'#b9b5aa',28)};
const ycSlot=(K,x,y,z,l,ry=0)=>{K.box('ceil',.13,.010,l,x,y-.005,z,'#f7f4ee',ry);for(const q of [-.03,0,.03])K.box('matte',.014,.004,l-.06,x+q*Math.cos(ry),y-.011,z-q*Math.sin(ry),'#2a2d2f',ry)};
function pyCeilings(K){const {d2,d3,top}=PYD,A=d2-.35,B=d3-.31,C=top-.19;
 // ── over the dance floor and the bar ── boards, and a wide star ceiling above the floor
 {const w=z=>Math.min(3.62,pyW2(z)-.86),S=[-2.28,2.28,10.0,14.25],cx=0,cz=(S[2]+S[3])/2,sw=S[1]-S[0],sl=S[3]-S[2];ycBoards(K,A,8.35,14.75,w,{holes:[S]});ycEdge(K,A,8.35,14.75,w);yrTray(K,cx,A-.030,cz,sw,sl);ycStars(K,cx,A-.040,cz,sw-.09,sl-.09);
  for(const s of [-1,1]){for(const z of [9.0,10.5,12.0,13.5])yrDown(K,s*2.62,A-.047,z);ycSpeaker(K,s*2.62,A-.047,11.25);ycSpeaker(K,s*2.62,A-.047,14.15)}for(const x of [-.9,.9])yrDown(K,x,A-.047,9.2);for(const s of [-1,1])for(const z of [9.4,11.2,13.0])ycJoint(K,s*4.12,A,z,.62,.010)}
 // ── over the pool table ──
 {const w=z=>Math.min(3.10,pyW3(z)-.80);ycBoards(K,B,5.30,10.05,w);ycEdge(K,B,5.30,10.05,w);for(const s of [-1,1]){for(const z of [5.9,7.4,8.9])yrDown(K,s*2.2,B-.047,z);ycSpeaker(K,s*2.2,B-.047,8.15);for(const z of [6.6,8.4])ycJoint(K,s*3.5,B,z,.60,.010)}for(const z of [5.9,9.5])yrDown(K,0,B-.047,z)}
 // ── under the hardtop, over the sun bar ── boards in three bays with a line of light between
 {const w=z=>Math.min(1.98,pyWT(z)-.55);for(const [a,b] of [[-6.1,-3.5],[-3.1,-.1],[.3,2.9]]){ycBoards(K,C,a,b,w);ycEdge(K,C,a,b,w);for(const s of [-1,1])yrDown(K,s*1.25,C-.047,(a+b)/2);yrDown(K,0,C-.047,(a+b)/2)}for(const z of [-3.3,.1])K.box('glow',3.5,.010,.03,0,C-.006,z,'#ffe2b0');for(const s of [-1,1])ycSpeaker(K,s*2.5,C,-1.4)}
 // ── casino and dining ── stars over the tables, boards over dinner, cross beams, a cornice, joints and air slots in the painted part
 const tray=(x,y,z,W,L,bx,bz)=>{const h=W/2-.10;K.box('matte',W-.14,.004,L-.14,x,y-.012,z,'#1a120c');const n=Math.round(h*2/.142),p=h*2/n;for(let i=0;i<n;i++)K.box('ceilw',p-.012,.014,L-.16,x-h+(i+.5)*p,y-.020,z,['#ffffff','#f1e2d2','#fff4e6','#e6d3c0'][i*3%4]);for(let i=1;i<bx;i++)K.box('ceil',.12,.045,L-.1,x-W/2+W*i/bx,y-.0225,z,'#f4f1ea');for(let i=1;i<bz;i++)K.box('ceil',W-.1,.045,.12,x,y-.0225,z-L/2+L*i/bz,'#f4f1ea')};
 for(const z of [4.3,.1])ycStars(K,0,A-.016,z,5.52,3.42);tray(-1.3,A-.01,-4.6,2.4,3.4,1,2);yrTray(K,1.66,A,-4.6,2.4,3.4);tray(1.66,A-.01,-4.6,2.4,3.4,1,2);
 for(const s of [-1,1]){K.box('ceil',.10,.10,14.9,s*3.50,A-.05,.5,'#f4f1ea');K.box('ceil',.05,.05,14.9,s*3.425,A-.025,.5,'#f4f1ea');for(const z of [5.3,3.3,1.1,-.9])ycJoint(K,s*3.13,A-.008,z,.52,.010);for(const z of [4.3,.1])ycSlot(K,s*3.12,A-.008,z,1.1)}
 K.box('walnut',7.0,.07,.30,0,A-.045,-5.12);for(const q of [-.153,.153])K.box('steel',7.0,.008,.008,0,A-.08,-5.12+q,BRASS);
 // ── card room ──
 tray(0,B-.01,.35,5.4,7.4,3,4);tray(0,B-.01,-6.0,3.6,2.6,2,1);for(const s of [-1,1]){K.box('ceil',.10,.10,12.8,s*3.10,B-.05,-1.5,'#f4f1ea');ycSlot(K,s*2.35,B-.008,-5.6,1.2)}
 // ── galley ── painted panels
 for(const x of [-1.65,0,1.65])ycJoint(K,x,A-.002,-10.1,.010,5.9);for(const z of [-9.3,-11.1])ycJoint(K,0,A-.002,z,5.4,.010)}
