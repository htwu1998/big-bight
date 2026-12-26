// ───────── The shoe cupboard and the cold-weather suit ───────── ankle deck boots, tall rubber boots, sandals (75j), a padded camouflage jacket and winter pants. The first four boots are the old deck boots
const SHOES=[{n:['Brown deck boots','棕色甲板靴']},{n:['White deck boots','白色甲板靴']},{n:['Black deck boots','黑色甲板靴']},{n:['Navy deck boots','藏青甲板靴']},
 {n:['Charcoal ankle boots','深灰钓鱼短靴'],c:'#4a5355',s:'#f0f2f1',gore:'#33393b',rim:'#33393b',stripe:'#33393b',tab:'#33393b'},
 {n:['Light gray ankle boots','浅灰钓鱼短靴'],c:'#b7b9c1',s:'#e6e6ec',gore:'#34363b',rim:'#34363b',stripe:'#292b30',tab:'#34363b'},
 {n:['Pink ankle boots','粉色钓鱼短靴'],c:'#e5bfb8',s:'#f6f1ea',gore:'#c67b84',rim:'#e0b2ad',stripe:'#dca9a6',tab:'#c67b84',heel:'#c67b84'},
 {n:['Tall black boots','黑色高筒水靴'],c:'#1d2022',s:'#131415',rim:'#1d2022',tall:1,cuff:'#0f1011',band:'#e8c31c'},
 {n:['Tall gray boots','灰色高筒水靴'],c:'#7b8186',s:'#17191a',rim:'#7b8186',tall:1,cuff:'#0f1011',lug:'#f0641e'},
 {n:['Tall camo boots','迷彩高筒水靴'],c:'#8d8062',s:'#17191a',rim:'#6b6148',tall:1,cuff:'#0f1011',lug:'#f0641e',camo:1},
 {n:['White buckle sandals','白色扣带凉鞋'],sand:['thick',0],c:'#f0ece2'},{n:['Pink strappy sandals','粉底细带凉鞋'],sand:['flat',0],c:'#e3bfa8'},{n:['Black strappy sandals','黑色细带凉鞋'],sand:['flat',1],c:'#1c1b1d'},{n:['Brown strappy sandals','棕色细带凉鞋'],sand:['flat',2],c:'#8c4a28'},{n:['Cream sneakers','米白板鞋'],snk:1,c:'#eadbb6',s:'#c98f4a',rim:'#c98f4a'}];
SHOES.forEach((o,i)=>{o.c??=BOOTC[i][0]});
const GLN=`float cN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define cH(v) fract(sin(dot(i+v,vec3(12.99,78.23,37.72)))*43758.5)
return mix(mix(mix(cH(vec3(0)),cH(vec3(1,0,0)),f.x),mix(cH(vec3(0,1,0)),cH(vec3(1,1,0)),f.x),f.y),mix(mix(cH(vec3(0,0,1)),cH(vec3(1,0,1)),f.x),mix(cH(vec3(0,1,1)),cH(vec3(1)),f.x),f.y),f.z);}
float cB(vec3 p){return .60*cN(p)+.27*cN(p*2.3+7.)+.13*cN(p*5.1+3.);}
// four tones laid over each other in torn patches
vec3 camo(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d){vec3 q=p*vec3(1.,1.55,1.);vec3 k=a;k=mix(k,b,smoothstep(.505,.515,cB(q+3.1)));k=mix(k,c,smoothstep(.535,.545,cB(q*1.12+19.7)));k=mix(k,d,smoothstep(.60,.61,cB(q*1.3+41.3)));return k;}`;
const gl3=v=>{const q=lin(v);return`vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`};
// paints by where a point sits on the body at rest
const wrPaint=(m,key,code,rough='')=>fx(m,'wr'+key,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vWn=normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWp,vWn;\n${GLN}`).replace('#include <color_fragment>',`#include <color_fragment>\n{vec3 p=vWp,n=normalize(vWn);float a=abs(p.x);vec3 k=diffuseColor.rgb;${code}\ndiffuseColor.rgb=k;}`);if(rough)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n{vec3 p=vWp;float a=abs(p.x);${rough}}`)});
const SHAZ=x=>x==='m'?.0145:.0625;
function shoeMat(i,x,sole){const o=SHOES[i],z=SHAZ(x).toFixed(4),k='shoe'+i+x+sole;if(PPL.m[k])return PPL.m[k];const m=bootFx(pMat(k,{color:lin(sole?o.s:o.c),roughness:sole?.6:.46,envMapIntensity:.85,side:THREE.DoubleSide}));
 let c='float dz=p.z-('+z+');';if(o.camo&&!sole)c+=`k=camo(p*17.,${gl3('#9c8d68')},${gl3('#6d6042')},${gl3('#3e3d27')},${gl3('#1c1a14')});k=mix(k,${gl3('#c0b28c')},smoothstep(.70,.74,cN(p*vec3(120.,18.,120.)))*.55);`;
 if(o.snk){/* a low sneaker: gum sole, cream leather, suede round the toe, the laces and the heel */const S=gl3('#c9bfcb'),L=gl3('#eadbb6'),xc=x==='m'?'.128':'.126';c+=`float top=dz>.03?mix(.076,.099,smoothstep(.03,.066,dz)):dz>-.018?.076+.0*dz:mix(.078,.112,smoothstep(-.018,-.040,dz));if(p.y>top)discard;
float xx=p.x*sign(p.x)-(${xc}+max(0.,-dz-.06)*.16),ax=abs(xx),ed=0.;`+(sole?`if(p.y<.0265){k=${gl3('#c98f4a')};if(abs(p.y-.0235)<.0008)k*=.7;}else k=dz<-.118?${S}:${L};`:`k=${L};
float ov=length(vec2(xx/.030,(dz+.118)/.040));if(dz<-.112&&ov>1.||p.y<.036&&dz<-.10){k=${S};ed=abs(ov-1.);if(ed<.05)k*=.86;}
else if(ov<.86&&dz<-.098){vec2 g=vec2(xx,dz)*vec2(150.,150.);if(length(fract(g)-.5)<.17)k*=.42;}
if(dz>-.108&&dz<-.022&&p.y>.050){float w=.013+.10*max(0.,-dz-.07)*0.;if(ax>w&&ax<w+.017){k=${S};if(min(ax-w,w+.017-ax)<.0014)k*=.84;}else if(ax<=w)k*=1.03;}
if(dz>.044&&p.y>.058){k=${S};if(p.y<.0595)k*=.82;}if(p.y>top-.010&&dz>-.02)k=mix(k,${S},.9);
if(dz>-.03&&dz<.035&&p.y>.040&&p.y<.066&&ax>.02){vec2 g=vec2(dz-p.y*.9,p.y)*vec2(62.,190.);if(abs(fract(g.x)-.5)<.05&&abs(fract(g.y)-.5)<.2)k*=.45;}`)}
 else if(sole){c+=`if(p.y>.10)k=${gl3(o.rim)};`;if(o.stripe)c+=`else if(p.y>.0285&&p.y<.0345)k=${gl3(o.stripe)};`;if(o.lug)c+=`else if(p.y<.020&&fract((p.z+a*.4)*17.)<.42)k=${gl3(o.lug)};`}
 else{if(o.gore)c+=`{float e=.128+.30*abs(dz)+pow(abs(dz)/.036,6.)*.03;if(p.y>e&&abs(n.x)>.55){k=${gl3(o.gore)}*(.86+.14*sin(p.z*1500.));if(p.y<e+.0035)k*=.6;}}`;if(o.heel)c+=`{float e=dz-.030-.25*max(0.,.10-p.y);if(e>0.&&p.y<.150-.2*max(0.,.05-e)){k=${gl3(o.heel)};if(e<.0025)k*=.8;}}`;c+=`{float t=(dz+.118);if(p.y<.085+.0&&abs(t)<.0016)k*=.86;}`;
  if(o.tall){c+=`if(p.y>.372)k=${gl3(o.cuff)}*(.8+.35*cN(p*vec3(60.,220.,60.)));`;if(o.band)c+=`else if(p.y>.362)k=${gl3(o.band)};`}}
 return wrPaint(m,k,c)}
// one ring of a leg or a boot: middle and half widths. b = which build
function wrRing(n,b,k,y,h=.02){const P=partGeo(n,b).attributes.position;let x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);if(X*k<=0||Math.abs(Y-y)>h)continue;x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z)}return x1>x0?[(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2]:null}
// the shaft of a tall boot, from the ankle boot's own opening to below the knee
function wrShaft(x,b,k){const lo=wrRing(x+'_boot'+(k<0?'L':'R'),b,k,.205,.03),J=PPL.J0[x],K=J[PPL.ix['R Calf']],up=wrRing(x+'_legs',b,k,.39,.05)||[K.x*k,K.z+.03,.055,.06];return y=>{const f=ldS(.17,.36,y);return[lerp(lo[0],up[0],f),lerp(lo[1],up[1],f),lerp(lo[2]+.002,up[2]+.013,f),lerp(lo[3]+.002,up[3]+.011,f)]}}
function wrTall(x,b,i){const key='tall'+x+b;if(PPL.g[key])return PPL.g[key];const P=[],I=[],Y=[[.165,-.010],[.180,.0005],[.21,.001],[.24,.0015],[.27,.0015],[.30,.0012],[.33,.001],[.355,.001],[.366,.001],[.370,.004],[.385,.006],[.405,.0055],[.420,.0045],[.428,.001],[.424,-.006],[.36,-.007]],M=30;for(const k of [-1,1]){const S=wrShaft(x,b,k),o=P.length/3;for(const [y,e] of Y){const [cx,cz,rx,rz]=S(y);for(let j=0;j<M;j++){const h=j/M*2*Math.PI,w=y>.2&&y<.36?.0016*Math.sin(h*2+y*70)*Math.sin(y*90):y>.37&&y<.425?.0014*Math.sin(h*17):0;P.push(cx+Math.cos(h)*(rx+e+w),y,cz+Math.sin(h)*(rz+e+w))}}for(let r=0;r<Y.length-1;r++)for(let j=0;j<M;j++){const a=o+r*M+j,q=o+r*M+(j+1)%M;I.push(a,a+M,q,q,a+M,q+M)}}
 return PPL.g[key]=ldGeo(Float32Array.from(P),null,I)}
// pants and legs go inside a tall boot
const wrTuck=(x,b)=>(P,n)=>{const S={'-1':wrShaft(x,b,-1),1:wrShaft(x,b,1)};for(let i=0;i<n;i++){const y=P[i*3+1];if(y>.425)continue;const k=P[i*3]<0?-1:1,[cx,cz,rx,rz]=S[k](Math.max(y,.17)),dx=P[i*3]-cx,dz=P[i*3+2]-cz,e=y<.24?.022:.009,q=Math.hypot(dx/(rx-e),dz/(rz-e));if(q>1){P[i*3]=cx+dx/q;P[i*3+2]=cz+dz/q}}};
// the loop at the back that you pull a boot on with
function wrTab(x,b){const key='tab'+x+b;if(PPL.g[key])return PPL.g[key];const P=[],I=[];for(const k of [-1,1]){const [cx,cz,,rz]=wrRing(x+'_boot'+(k<0?'L':'R'),b,k,.215,.025),z=cz+rz-.001,o=P.length/3,N=12;for(let i=0;i<=N;i++){const h=i/N*Math.PI,y=.222+.036*Math.sin(h)*(1),d=.0065*Math.cos(h);for(const w of [-.0085,.0085])P.push(cx+w,i&&i<N?y:.196,z+d*(i<N/2?1:1)+.004)}for(let i=0;i<N;i++){const a=o+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}return PPL.g[key]=ldGeo(Float32Array.from(P),null,I)}
// laces: five bars over the instep and a bow, lying on the shoe
function wrLace(x,b){const key='lace'+x+b;if(PPL.g[key])return PPL.g[key];const P=[],I=[],Z=SHAZ(x),xc=x==='m'?.128:.126;for(const k of [-1,1]){const G=partGeo(x+'_boot'+(k<0?'L':'R'),b),top=topMap(G.attributes.position,G.index.array,k,.19);const at=(u,dz,e)=>{const X=xc+Math.max(0,-dz-.06)*.16+u;return[X*k,Math.min(top(X,Z+dz),.112)+e,Z+dz]},rib=(L,w)=>{const o=P.length/3;L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],dx=c[0]-a[0],dz=c[2]-a[2],n=Math.hypot(dx,dz)||1,ex=-dz/n*w/2,ez=dx/n*w/2;P.push(p[0]-ex,p[1]-.0012,p[2]-ez,p[0],p[1]+.0010,p[2],p[0]+ex,p[1]-.0012,p[2]+ez)});for(let i=0;i<L.length-1;i++)for(let j=0;j<2;j++){const a=o+i*3+j;I.push(a,a+1,a+3,a+1,a+4,a+3)}};
 for(let r=0;r<5;r++){const dz=-.102+r*.0135,L=[];for(let i=0;i<=8;i++)L.push(at(lerp(-.021,.021,i/8),dz+.004*(i/8-.5),.0058));rib(L,.0086)}
 for(const s of [-1,1]){const L=[];for(let i=0;i<=14;i++){const h=i/14*2*Math.PI;L.push(at(s*(.014-.014*Math.cos(h)),-.040-.008*Math.sin(h)-.004*s,.009+.004*Math.sin(h/2)))}rib(L,.0052);const E=[];for(let i=0;i<=8;i++)E.push(at(s*(.002+.030*i/8),-.044-.018*i/8,.0045));rib(E,.0042)}}return PPL.g[key]=ldGeo(Float32Array.from(P),null,I)}
const footSkin=n=>ywMat('foot'+n,()=>Object.assign(new THREE.MeshStandardMaterial({color:lin(SKIN[n]).multiply(new THREE.Color(.98,.86,.72)),roughness:.58,envMapIntensity:.6}),{userData:{keep:1}}));
// everything below the ankle: parts go on with add1, extras with put
function shoesOn(add1,put,x,b,l){const o=SHOES[l.boot];if(l.boot<4)return 0;
 if(o.sand){const [F,G]=wrBare(x,b,o.sand);put(F,footSkin(l.skin));put(G,sndMat());return 1}
 if(o.snk){const key='ankle'+x+b;PPL.g[key]??=(()=>{const F=picFeet({G:partGeo(x+'_legs',b)},x).clone(),p=F.attributes.position,X=[...F.index.array];F.setIndex(X.filter((_,i)=>{const t=i-i%3;return Math.max(p.getY(X[t]),p.getY(X[t+1]),p.getY(X[t+2]))>.070}));F.userData.keep=1;return F})();put(PPL.g[key],footSkin(l.skin));put(wrLace(x,b),pMat('lace',{color:lin('#f6f0e2'),roughness:.85,envMapIntensity:.7,side:THREE.DoubleSide}))}
 for(const s of 'LR'){add1(x+'_boot'+s,shoeMat(l.boot,x,0));add1(x+'_sole'+s,shoeMat(l.boot,x,1))}
 if(o.tall)put(wrTall(x,b,l.boot),shoeMat(l.boot,x,0));if(o.tab)put(wrTab(x,b),pMat('tab'+o.tab,{color:lin(o.tab),roughness:.85,envMapIntensity:.6,side:THREE.DoubleSide}));return 1}
// bare feet for the angler, drawn in to meet the legs, with a sandal on them
function wrBare(x,b,[kind,ci]){const key='bare'+x+b+kind+ci;if(PPL.g[key])return PPL.g[key];const v={G:partGeo(x+'_legs',b)};const F=picFeet(v,x).clone(),p=F.attributes.position,t=SND[kind].t;for(let i=0;i<p.count;i++)p.setY(i,sndUp(p.getY(i),t));F.computeVertexNormals();F.userData.keep=1;return PPL.g[key]=[F,sndGeo(F,kind,ci,x)]}
// ── the padded jacket ── two kinds of camouflage, black panels on the chest, the shoulders and the sides
const JACK=[['#a3a88a','#c6c6ab','#5f6850','#33382f'],['#8fa9bb','#c0d0da','#54697c','#2a343f']];
const JKZ={m:0,f:.03};
function jackMat(j,x,tx){const k='jack'+j+x;if(PPL.m[k])return PPL.m[k];const c=JACK[j].map(gl3),B=gl3('#1b1d21'),z=JKZ[x].toFixed(3),m=pMat(k,{normalMap:pTex(tx+'_n',1),normalScale:new THREE.Vector2(1.25,1.25),color:'#fff',roughness:.82,envMapIntensity:.7,side:THREE.DoubleSide});
 return wrPaint(m,k,`k=camo(p*vec3(15.,13.,15.),${c.join(',')});float s=(a-.172)*.749+(p.y-1.380)*-.662,arm=step(.03,s)*step(.165,a),ov=(a-.172)*.662+(p.y-1.380)*.749,fr=step(p.z,.03+${z});vec3 B=${B};
float ln=0.;if(arm<.5){// chest panels, a storm flap down the middle, pockets
 if(fr>.5&&a>.030&&a<.128&&p.y>1.205+.10*max(0.,.07-a)&&p.y<1.345){k=B;float e=min(min(a-.030,.128-a),1.345-p.y);ln=1.-smoothstep(.0012,.0024,abs(e-.0045));if(abs(a-.080+(p.y-1.27)*.12)<.0022&&p.y>1.225&&p.y<1.325)k=vec3(.30,.32,.34);}
 if(fr>.5&&a<.024){k*=.90;if(a<.0026)k*=.35;if(abs(a-.0225)<.0012)k*=.55;}
 if(fr>.5&&a>.045&&a<.140&&p.y>.955&&p.y<1.075){float e=min(min(a-.045,.140-a),min(p.y-.955,1.075-p.y));if(e<.0018)k*=.5;if(p.y>1.040&&p.y<1.0425)k*=.45;if(a>.118)k=B;}
 if(abs(n.x)>.80&&p.y<1.24)k=B;if(p.y>1.40)k=mix(k,B,smoothstep(1.425,1.43,p.y)*(1.-fr));
}else{if(ov>.012&&s<.30){k=B;ln=1.-smoothstep(.0012,.0026,abs(s-.215));}if(ov<-.020&&s<.36)k=B;if(s>.50){k=B;}ln+=1.-smoothstep(.001,.002,abs(s-.497));}
k=mix(k,vec3(.60,.63,.66),clamp(ln,0.,1.)*.8);k*=.90+.20*cN(p*vec3(26.,40.,26.));`)}
// the padding: the cloth stands off the body, in soft rolls
const wrPuff=(n,b,d)=>(P,c)=>{const N=partGeo(n,b).attributes.normal;for(let i=0;i<c;i++){const y=P[i*3+1],a=Math.abs(P[i*3]),e=d*(.75+.35*Math.sin(y*62)*Math.sin(a*30+1))*(1-ldS(1.40,1.46,y)*.8)*ldS(.24,.36,y)*(1-ldS(.46,.52,(a-.172)*.749+(y-1.38)*-.662)*.8);P[i*3]+=N.getX(i)*e;P[i*3+1]+=N.getY(i)*e*.4;P[i*3+2]+=N.getZ(i)*e}};
// winter pants: black, thigh pockets with a flap, tougher cloth on the knees and the shins
function wpMat(x,tx){const k='wpant'+x;if(PPL.m[k])return PPL.m[k];return wrPaint(pMat(k,{normalMap:pTex(tx+'_n',1),normalScale:new THREE.Vector2(1.2,1.2),color:lin('#222529'),roughness:.88,envMapIntensity:.7}),k,`float fr=step(p.z,.02+${JKZ[x].toFixed(3)});if(p.y>.60&&p.y<.74&&abs(n.x)>.35&&a>.09){float e=min(p.y-.60,.74-p.y);if(e<.0025)k*=.45;if(p.y>.700&&p.y<.7035)k*=.4;if(p.y>.705)k*=1.18;}
if(fr>.5&&p.y>.38&&p.y<.56){k*=.72;if(min(p.y-.38,.56-p.y)<.002)k*=1.9;}if(fr>.5&&p.y>.565&&p.y<.568)k=vec3(.30);k*=.88+.25*cN(p*vec3(34.,22.,34.));`)}
// ── in the panel ──
const shoeRow=on=>`<h3>${tr('Shoes','鞋子')}</h3><div class="seg shoes">${SHOES.map((o,i)=>`<button data-look="boot" data-v="${i}" aria-pressed="${on===i}"><i style="background:${o.camo?'repeating-linear-gradient(115deg,#8d8062 0 5px,#3e3d27 5px 9px,#6d6042 9px 13px)':o.c}"></i>${tr(...o.n)}</button>`).join('')}</div>`;
document.head.append(Object.assign(document.createElement('style'),{textContent:'.shoes i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:7px;vertical-align:-2px;box-shadow:0 0 0 1px rgba(0,0,0,.28)}'}));
