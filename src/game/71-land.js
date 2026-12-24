// ───────── Hillsides up close ───────── brush that casts its own shade, dry grass between, layered rock where it is steep
const landTx=()=>povTex('land_d.jpg',1),LANDM={};
function landM(o={}){const k=JSON.stringify(o);if(LANDM[k])return LANDM[k];const m=new THREE.MeshStandardMaterial({vertexColors:!o.rock,color:o.col||'#ffffff',roughness:.95,envMapIntensity:.35});m.userData.keep=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:landTx()},uRk:{value:o.rock?1:0},uFar:{value:o.far?1:0},uSn:U.uSun,uDy:U.uDay});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWp,vWn;uniform sampler2D tG;uniform float uRk,uFar,uDy;uniform vec3 uSn;float gStp,gCov,gBr,gH;
float brush(vec2 p){return max(texture2D(tG,p/150.).r,texture2D(tG,vec2(p.x*.83+p.y*.55,p.y*.83-p.x*.55)/92.+.37).r*.86);}
float rockH(vec3 p,vec3 n){p+=vec3(sin(p.y*.21+p.z*.13),sin(p.x*.16+p.z*.12)+1.7*sin(p.x*.047-p.z*.036),sin(p.y*.19+p.x*.12))*1.5;float a=texture2D(tG,vec2(p.x+p.z*.35,p.y*1.15)/46.).b,b=texture2D(tG,vec2(p.z-p.x*.25,p.y*1.15)/41.+.5).b,w=smoothstep(.25,.75,abs(n.x)/(abs(n.x)+abs(n.z)+1e-3));return mix(a,b,w)*.75+texture2D(tG,vec2(p.x+p.z,p.y)/11.).b*.25;}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=vWp.xz;vec3 g=texture2D(tG,p/118.).rgb,g2=texture2D(tG,p.yx/23.+.2).rgb;float big=texture2D(tG,p/610.+.13).g;gStp=max(uRk,1.-smoothstep(.56,.80,vWn.y+(g.g-.5)*.34));
 float gr=diffuseColor.g/max(.001,diffuseColor.r);gCov=smoothstep(.84,1.22,gr+(big-.5)*.55)*(1.-gStp*.86)*(1.-uFar*.75);float h=brush(p);gBr=smoothstep(.10,.38,h)*smoothstep(.02,.55,gCov+h*.25-.10);
 // shade thrown downhill from each bush, away from the sun
 float sh=0.,rk=.5;if(gCov>.02&&gBr<.98)sh=brush(p+normalize(uSn.xz+1e-4)*2.6)*smoothstep(.02,.55,gCov);if(gStp>.01)rk=rockH(vWp,vWn);gH=mix(h*gBr*2.1,rk*mix(2.3,1.1,uRk),gStp);
 vec3 grass=diffuseColor.rgb*mix(vec3(1.12,1.02,.86),vec3(.98,1.,.94),big)*(.70+.62*g.g)*(.86+.28*g2.g),bush=diffuseColor.rgb*vec3(.50,.66,.46)*(.55+.85*h)*(.80+.40*g2.g),rock=diffuseColor.rgb*vec3(1.06,1.,.94)*mix(.56+.86*rk,.70+.50*rk+.20*(g2.g-.5),uRk);
 diffuseColor.rgb=mix(mix(grass*(1.-.34*smoothstep(.1,.6,sh)*(1.-gBr)*uDy),bush,gBr),rock,gStp*(1.-gBr));}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=1.-smoothstep(500.,2200.,length(vWp));vec2 dh=clamp(vec2(dFdx(gH),dFdy(gH)),-1.6,1.6)*k*.85;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-gd);}`)};m.customProgramCacheKey=()=>'land';return LANDM[k]=m}
const landReady=()=>{const i=landTx().image;return!!(i&&i.complete)};
