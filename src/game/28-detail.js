// ───────── Fine detail and how light behaves in it ───────── skin that glows red at the edge of a shadow, knit you can count, hair in strands
const detOn=()=>typeof THREE!=='undefined'&&THREE.ShaderChunk;
// light goes a little way into skin and comes out red; a second, tighter highlight is the oil on top
const LPARS=!detOn()?'':THREE.ShaderChunk.lights_physical_pars_fragment.replace(/reflectedLight\.directSpecular \+= irradiance \* BRDF_GGX\([^;]*;\s*reflectedLight\.directDiffuse \+= irradiance \* BRDF_Lambert\( material\.diffuseColor \);/,`{float nl=dot(geometryNormal,directLight.direction);vec3 w=vec3(.44,.15,.07)*gSkin,dl=saturate((nl+w)/((1.+w)*(1.+w)));
 reflectedLight.directDiffuse+=dl*directLight.color*BRDF_Lambert(material.diffuseColor);reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material);
 if(gOil*gSkin>.02){PhysicalMaterial m2=material;m2.roughness=max(.16,material.roughness*.50);reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,m2)*.42*gOil*gSkin;}}`);
const LBEG=!detOn()?'':THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*);/,`{float sh=$1;float nl=dot(geometryNormal,directLight.direction);sh=max(sh,gSkin*.8*(1.-smoothstep(-.04,.26,nl)));directLight.color*=mix(vec3(sh),vec3(pow(sh,.62),sh,sh*.96),gSkin*.75);}`);
// wraps whatever a material already does, so prints, dyes and masks keep working
function fx(m,key,f){const a=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);m.onBeforeCompile=(s,r)=>{a.call(m,s,r);f(s)};m.customProgramCacheKey=()=>k+key;return m}
const detTex=n=>povTex(n,1),DETN=(mask,k)=>`#include <normal_fragment_maps>
#ifdef USE_NORMALMAP_TANGENTSPACE
{vec2 q=(gD.xy*2.-1.)*${k}*(${mask});normal=normalize(normal+tbn[0]*q.x+tbn[1]*q.y);}
#endif`;
function skinFx(m,scale,mask='1.',oil='.45',k='.55'){return fx(m,'skn'+mask.length+k,s=>{s.uniforms.tDet={value:detTex('skin_d.jpg')};s.uniforms.uDt={value:scale};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tDet;uniform float uDt;float gSkin=1.,gOil=0.;vec3 gD=vec3(.5,.5,1.);').replace('#include <color_fragment>',`gD=texture2D(tDet,vMapUv*uDt).rgb;gSkin=${mask};gOil=${oil};diffuseColor.rgb*=mix(1.,.64+.44*gD.b,gSkin);
#include <color_fragment>`).replace('#include <metalnessmap_fragment>','roughnessFactor=mix(roughnessFactor,clamp(.66-.14*gOil+(1.-gD.b)*.30,.3,1.),gSkin);\n#include <metalnessmap_fragment>').replace('#include <normal_fragment_maps>',DETN('gSkin',k)).replace('#include <lights_physical_pars_fragment>',LPARS).replace('#include <lights_fragment_begin>',LBEG)})}
// stretch knit: loops you can see up close, a soft edge where fibres catch the light
function clothFx(m,scale,k='.5',mask='1.'){return fx(m,'clo'+mask.length+k,s=>{s.uniforms.tKd={value:detTex('knit_d.jpg')};s.uniforms.uKd={value:scale};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tKd;uniform float uKd;vec3 gK=vec3(.5,.5,1.);').replace('#include <color_fragment>',`gK=texture2D(tKd,vMapUv*uKd).rgb;diffuseColor.rgb*=mix(1.,.62+.44*gK.b,${mask});
#include <color_fragment>`).replace('#include <normal_fragment_maps>',DETN(mask,k).replace('gD.xy','gK.xy')).replace('#include <opaque_fragment>',`{float f=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=diffuseColor.rgb*f*(reflectedLight.indirectDiffuse.g*.9+.03)*(${mask});}
#include <opaque_fragment>`)})}
// highlights that run across the strands, one white and one the colour of the hair
const HAIRL=(mask,uv)=>`#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction,Vw=normalize(vViewPosition),up=normalize((viewMatrix*vec4(0.,1.,.25,0.)).xyz),T=normalize(up-normal*dot(up,normal)+1e-4);float n=texture2D(tHr,${uv}).g-.5;vec3 H=normalize(L+Vw);float a=dot(normalize(T+normal*(.12+n*.22)),H),b=dot(normalize(T+normal*(-.10+n*.30)),H),lt=smoothstep(-.15,.45,dot(normal,L));vec3 lc=directionalLights[0].color*lt;outgoingLight+=(${mask})*lc*(pow(sqrt(max(0.,1.-a*a)),110.)*.05+pow(sqrt(max(0.,1.-b*b)),26.)*.30*(diffuseColor.rgb+.004));}
#endif
`;
