// ───────── Everybody is in the picture on the way out ───────── the film of the boat casting off showed the one at the helm and the deckhand, never the friends who came along (Rick, Dec 28)
// The captain's phone and the guests' phones show the same people: the captain at the wheel, everybody else along the deck with a name over the head
const FMT={L:null,n:'',c:null};
function fmList(){const g=TG.gst;if(RIDE.home||!g&&!M.want&&!M.bt)return[];const all=lvMates().filter(p=>!pz(p).dv),c=g?all.find(p=>Array.isArray(pz(p).ld)):null,L=all.filter(p=>p!==c).map(p=>({lk:pz(p).lk,nm:nameOf(p)}));if(g){L.unshift({lk:S.look,nm:tidy(S.nick)||tr('You','你')});FMT.c=c?nameOf(c):null}else FMT.c=null;return L.slice(0,9)}
function fmMake(){FMT.L=[];const F=RIDE,L=fmList(),B=BOATS[F.bk];if(!L.length||F.bk==='kayak')return;
 // the deckhand stays ashore when friends are aboard, as he does while you fish
 if(F.dh){F.dh.removeFromParent();freeP(F.dh);F.dh=null}
 const at=[];for(const o of [F.me,F.an,...(own(F.bk)?[]:(W3.crew||[]).map(c=>c.g))])if(o)at.push([o.position.x,o.position.z]);
 const st=B.st.map((s,i)=>mateAt(i,F.bk)).map(s=>({x:s.x-Math.sin(s.h)*.16,z:s.z+Math.cos(s.h)*.16,y:B.deck+(s.y||0),h:s.h}));st.sort((a,b)=>b.z-a.z);
 for(const p of L){const far=s=>Math.min(9,...at.map(a=>Math.hypot(a[0]-s.x,a[1]-s.z)));let s=st.find(s=>far(s)>.95)||st.slice().sort((a,b)=>far(b)-far(a))[0];if(!s)break;at.push([s.x,s.z]);const g=person({...lookOf(p.lk||null)},'stand',{small:1}),w={g,t:{k:0,h:0},v:0,ph0:Math.random()*9,at:FMT.L.length};g.position.set(s.x,s.y,s.z);/* half of them look ahead, half out over the water */g.rotation.y=-(w.at%2?s.h:nrm(s.h)*.35);shady(g);rig.add(g);w.lab=nameTag(p.nm,FCOL[w.at%FCOL.length]);g.add(w.lab);FMT.L.push(w)}
 if(FMT.c&&(F.me||F.an)){const l=FMT.cl=nameTag(FMT.c,FCOL[FMT.L.length%FCOL.length]);(F.me||F.an).add(l)}}
function fmFree(){for(const w of FMT.L||[]){w.g.removeFromParent();freeP(w.g);w.lab.material.map.dispose();w.lab.material.dispose()}FMT.L=null;FMT.cl=null;FMT.n=''}
const _fmv=new THREE.Vector3();
function fmTag(l,c){if(!l?.parent)return;const d=l.parent.getWorldPosition(_fmv).distanceTo(c.position),k=clamp(d*Math.tan(c.fov*Math.PI/360)*.20,.5,7)/(l.parent.scale.x||1);l.scale.set(.96*k,.24*k,1);l.position.y=1.90/(l.parent.scale.y||1)+.13*k}
{const t0=filmTick;filmTick=(dt,f)=>{const F=RIDE;if(F.on&&!FMT.L&&PPL.ok&&F.cam)try{fmMake()}catch(e){console.warn('friends in the film',e);FMT.L=FMT.L||[]}t0(dt,f);if(!F.on||!FMT.L?.length)return;const d=Math.min(dt,.06),n=F.n!==FMT.n;FMT.n=F.n;for(const w of FMT.L){/* a wave to whoever is watching, one after the other */if(n)w.wv=.9+w.at*.55;if(w.wv>0&&(w.wv-=d)<=0&&!['run','jetty'].includes(F.n))w.gx={k:0,t:0};lvPose0(w,d,0,null,true);fmTag(w.lab,F.cam)}if(FMT.cl)fmTag(FMT.cl,F.cam)};
 const o0=filmOut;filmOut=(...a)=>{fmFree();return o0(...a)}}
