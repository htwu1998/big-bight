// ───────── The anglers far away ───────── the game's own men and women (75-people) are light already: your own is the fine one, everybody else the plain one. From 5 m and from 12 m (as the eye sees it)
// a figure is drawn thinner still: every part gets two shorter lists of triangles between the corners it has (75n-thin). They are worked out one part at a time when nothing else is going on,
// the first time somebody wearing the part stands that far off; until then she is drawn whole. The picture women have their levels in their files (75l-layers) and are left alone here
const FAR={L:[],Q:[],busy:0,rev:0,n:0,d:matchMedia('(pointer:coarse)').matches?[2.8,6.5]:[5,12]/* on a phone everybody is small in the picture, so she may be thinner sooner */},lodOf=g=>g?.userData.of||g;
function farAsk(g){g.userData.far=null;FAR.Q.push(g);farRun()}
function farRun(){if(FAR.busy||!FAR.Q.length)return;FAR.busy=1;const go=()=>{FAR.busy=0;const g=FAR.Q.shift();try{const X=g.index?.array,P=g.attributes.position?.array,n=X?X.length/3:0;g.userData.far=false;
   // a part of a few triangles stays as it is, and so does the fine figure's own cloth: that one is yours and near
   if(P&&n>=140&&n<=9000&&!g.attributes.position.isInterleavedBufferAttribute){const a=lodThin(P,X,Math.round(n*.42)),b=lodThin(P,a,Math.round(n*.2));g.userData.far=[a,b].map(I=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.morphAttributes=g.morphAttributes;q.morphTargetsRelative=g.morphTargetsRelative;q.setIndex(new THREE.BufferAttribute(I,1));q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;q.userData={keep:1,of:g};return q});FAR.rev++}}catch(e){g.userData.far=false}farRun()};
 window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):setTimeout(go,120)}
// a figure made by human() is looked after from then on, with all that is put on her later
function farOn(g){FAR.L.push(new WeakRef(g));return g}
function farSet(g,lv){g.traverse(q=>{if(!q.isSkinnedMesh)return;const now=q.geometry,g0=lodOf(now);if(g0.userData.R)return;if(!lv){if(now!=g0)q.geometry=g0;return}const f=g0.userData.far;if(f===undefined){if(q.visible)farAsk(g0);return}const w=f?f[lv-1]:g0;if(now!=w)q.geometry=w})}
// before every picture: who stands how far from the eye that takes it
// whoever stands nearest in front of you is the one you hear: while a line plays (51b-voice, 81u-sysvoice) that figure's lips move (liveFace, 75b-body). Your own voice and the skipper on the speaker move nobody's
function faceTalk(g,sec){const e=performance.now()/1000+sec;g.traverse(q=>{if(q.isSkinnedMesh&&q.userData.mood!==undefined)q.userData.talk=e})}
const fvP=new THREE.Vector3(),fvD=new THREE.Vector3(),fvQ=new THREE.Vector3();
function farVoice(c){const v=VOX.cur;if(!v){FAR.vc=FAR.tg=null;return}if(v!==FAR.vc){FAR.vc=v;FAR.tg=null;if(!v.who||v.who==='me'||v.who==='cap')return;c.getWorldPosition(fvP);c.getWorldDirection(fvD);let bd=7;for(const r of FAR.L){const g=r.deref();if(!g||!g.parent||!g.visible||g.userData.me)continue;let on=true;for(let q=g;q;q=q.parent)if(!q.visible){on=false;break}if(!on)continue;fvQ.setFromMatrixPosition(g.matrixWorld);fvQ.y+=1.5;fvQ.sub(fvP);const d=fvQ.length();if(d<bd&&fvQ.dot(fvD)>d*.25){bd=d;FAR.tg=g}}}
 if(FAR.tg&&snd.ctx&&snd.ctx.currentTime<v.end)faceTalk(FAR.tg,.22)}
function farPass(c){farVoice(c);const L=FAR.L,tk=++FAR.n%40===0;for(let i=L.length-1;i>=0;i--){const g=L[i].deref();if(!g){L[i]=L[L.length-1];L.pop();continue}if(!g.parent||!g.visible)continue;const u=g.userData,d=lodD(g,c),lv=LOD.fix>=0?LOD.fix:d<FAR.d[0]?0:d<FAR.d[1]?1:2;if(lv===u.flv&&u.frv===FAR.rev&&!tk)continue;if(!lv&&!u.flv&&!tk){u.frv=FAR.rev;continue}u.flv=lv;u.frv=FAR.rev;farSet(g,lv)}}
