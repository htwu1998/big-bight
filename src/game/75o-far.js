// ───────── The anglers far away ───────── the game's own men and women (75-people) are light already: your own is the fine one, everybody else the plain one. From 5 m and from 12 m (as the eye sees it)
// a figure is drawn thinner still: every part gets two shorter lists of triangles between the corners it has (75n-thin). They are worked out one part at a time when nothing else is going on,
// the first time somebody wearing the part stands that far off; until then she is drawn whole. The picture women have their levels in their files (75l-layers) and are left alone here
const FAR={L:[],Q:[],busy:0,rev:0,n:0,d:[5,12]},lodOf=g=>g?.userData.of||g;
function farAsk(g){g.userData.far=null;FAR.Q.push(g);farRun()}
function farRun(){if(FAR.busy||!FAR.Q.length)return;FAR.busy=1;const go=()=>{FAR.busy=0;const g=FAR.Q.shift();try{const X=g.index?.array,P=g.attributes.position?.array,n=X?X.length/3:0;g.userData.far=false;
   // a part of a few triangles stays as it is, and so does the fine figure's own cloth: that one is yours and near
   if(P&&n>=140&&n<=9000&&!g.attributes.position.isInterleavedBufferAttribute){const a=lodThin(P,X,Math.round(n*.42)),b=lodThin(P,a,Math.round(n*.2));g.userData.far=[a,b].map(I=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.morphAttributes=g.morphAttributes;q.morphTargetsRelative=g.morphTargetsRelative;q.setIndex(new THREE.BufferAttribute(I,1));q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;q.userData={keep:1,of:g};return q});FAR.rev++}}catch(e){g.userData.far=false}farRun()};
 window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):setTimeout(go,120)}
// a figure made by human() is looked after from then on, with all that is put on her later
function farOn(g){FAR.L.push(new WeakRef(g));return g}
function farSet(g,lv){g.traverse(q=>{if(!q.isSkinnedMesh)return;const now=q.geometry,g0=lodOf(now);if(g0.userData.R)return;if(!lv){if(now!=g0)q.geometry=g0;return}const f=g0.userData.far;if(f===undefined){if(q.visible)farAsk(g0);return}const w=f?f[lv-1]:g0;if(now!=w)q.geometry=w})}
// before every picture: who stands how far from the eye that takes it
function farPass(c){const L=FAR.L,tk=++FAR.n%40===0;for(let i=L.length-1;i>=0;i--){const g=L[i].deref();if(!g){L[i]=L[L.length-1];L.pop();continue}if(!g.parent||!g.visible)continue;const u=g.userData,d=lodD(g,c),lv=LOD.fix>=0?LOD.fix:d<FAR.d[0]?0:d<FAR.d[1]?1:2;if(lv===u.flv&&u.frv===FAR.rev&&!tk)continue;if(!lv&&!u.flv&&!tk){u.frv=FAR.rev;continue}u.flv=lv;u.frv=FAR.rev;farSet(g,lv)}}
