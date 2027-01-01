// ───────── Environment materials, held against photographs (Dec 31) ───────── wraps, not edits: the files that own the land, the rocks and the kelp keep their code, and what stands between them and the water changes here.
// Reference, in game-making words: a rock is darkest where the sea keeps it wet (the near-black band at the waterline on any granite breakwater, Buzzards Bay's "black zone"), dry rock above it is grey-brown and uneven, never one warm wash; a kelp canopy at the surface is golden brown to amber and translucent where the sun comes through (Macrocystis, fucoxanthin), not one dark olive; a shore's wet band fades out up the beach instead of ending on an altitude line, and dry sand breaks up in grain instead of lying flat.
// Rocks: wet at the waterline, rougher when dry, and a broad mottle over the face so no two stretches read the same
const envLandM=landM;
landM=o=>{
 const m=envLandM(o);
 if(o&&o.rock&&!m.userData.envWet){
  m.userData.envWet=1;
  const prev=m.onBeforeCompile;
  m.onBeforeCompile=s=>{
   prev(s);
   s.fragmentShader=s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=.93+.14*texture2D(tG,vWp.xz/97.).g;
{float ew=1.-smoothstep(.05,.85,vWp.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.37,.33),ew*.88);}`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.48,(1.-smoothstep(.05,.85,vWp.y))*.85);`);
  };
  m.customProgramCacheKey=()=>'landrock';
 }
 return m;
};
// Kelp canopy: the instance colours widen toward deep olive green on some fronds and amber on others, and the sun through the blades carries an amber backlight, the way the dive kelp below already grades brown to gold
const envKelp=kelpPatch,envFr=x=>x-Math.floor(x);
kelpPatch=(g,lake)=>{
 const before=g.children.length;envKelp(g,lake);
 for(let i=before;i<g.children.length;i++){
  const m=g.children[i];if(!m.isInstancedMesh||!m.instanceColor)continue;
  const C=m.instanceColor,col=new THREE.Color(),deep=new THREE.Color('#3d4d16'),amber=new THREE.Color('#b0822a');
  for(let j=0;j<C.count;j++){
   col.fromBufferAttribute(C,j);
   const t=envFr(Math.sin(j*12.9898)*43758.5453);
   if(t<.3)col.lerp(deep,(.3-t)*1.6);else if(t>.72)col.lerp(amber,(t-.72)*1.8);
   col.multiplyScalar(.92+.2*envFr(Math.sin(j*78.233)*12543.2));
   C.setXYZ(j,col.r,col.g,col.b);
  }
  C.needsUpdate=true;
  const fs=m.material.fragmentShader;
  if(fs&&fs.includes('uSunC*s*.7*(1.-uGrey)')){
   m.material.fragmentShader=fs.replace('uSunC*s*.7*(1.-uGrey)','uSunC*s*.85*(1.-uGrey)+vC*vec3(1.2,.7,.25)*pow(max(dot(normalize(V+uSun),vec3(0.,1.,0.)),0.),6.)*.30*(1.-uGrey)');
   m.material.needsUpdate=true;
  }
 }
};
// Shores: the wet band the terrain paints below 2.4 m gets a fading tail up the beach instead of a hard edge, sand shores get the dark wet line at the water they never had, and dry sand and lake shore break up in two scales of grain
const envTerrain=terrain;
terrain=(L,seed,far)=>{
 const m=envTerrain(L,seed,far);
 if(!far){
  const P=m.geometry.attributes.position,C=m.geometry.attributes.color,N=m.geometry.attributes.normal,wet=lin('#3b342c'),wsand=lin('#97835f'),c=new THREE.Color();
  for(let i=0;i<P.count;i++){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N.getY(i);c.fromBufferAttribute(C,i);
   if(!L.sand&&!L.bath&&y>1.6&&y<3.8)c.lerp(wet,.26*(1-smooth3(1.6,3.8,y))*(.35+.65*smooth3(.2,.75,ny)));
   if(L.sand&&y<1.2)c.lerp(wsand,.5*(1-smooth3(0,1.2,y)));
   if((L.sand||L.bath)&&y<9&&ny>.65)c.multiplyScalar(1+(nz(x*.33+seed*7.1,z*.33)-.5)*.13+(nz(x*1.7,z*1.7+seed)-.5)*.07);
   C.setXYZ(i,c.r,c.g,c.b);
  }
  C.needsUpdate=true;
 }
 return m;
};
