// ───────── Ways to stand ───────── twelve of them (Rick, Dec 31), on top of the standing that breathes (75s). bodyPose(rig, time, name). A hand is told the usual way: wrist, elbow, fingers, palm, curl, thumb; x is counted outwards from the middle, so left and right are written alike
// The names are kept with a person (look.po) and in your own save: add, do not rename
const POSES={
 easy:{n:['Relaxed','放松']},
 cross:{n:['Arms crossed','抱臂'],o:{lean:-.03,hd:.03},L:[[-.075,1.175,-.225],[.9,-.6,.1],[-1,.10,-.10],[-.1,0,1],.25,.2],R:[[-.055,1.215,-.255],[.9,-.6,.1],[-1,.22,.25],[0,-.1,1],.35,.3]},
 hip:{n:['Hand on hip','叉腰'],o:{pr:.05,sw:-.05,hx:.02,hy:-.12},R:[[.205,1.02,-.015],[1,-.1,.35],[-.55,-.25,-1],[-1,-.15,.15],.45,.1]},
 hips:{n:['Both hands on hips','双手叉腰'],o:{lean:-.04,wide:.03},R:[[.205,1.02,-.005],[1,-.1,.35],[-.55,-.25,-1],[-1,-.15,.15],.45,.1],L:[[.205,1.02,-.005],[1,-.1,.35],[-.55,-.25,-1],[-1,-.15,.15],.45,.1]},
 pocket:{n:['Hands in pockets','插兜'],o:{lean:-.02,sh:.05,wide:.02},R:[[.195,.955,-.055],[.9,-.2,.75],[-.28,-1,-.12],[-1,.1,.2],.25,.1],L:[[.195,.955,-.055],[.9,-.2,.75],[-.28,-1,-.12],[-1,.1,.2],.25,.1]},
 peace:{n:['Peace sign','比耶'],o:{hy:.10,sw:.05,pr:-.03},R:[[.205,1.445,-.265],[.8,-1,.15],[.10,1,-.05],[0,0,-1],[.02,.02,1.55,1.6],1.0,.16]},
 thumb:{n:['Thumbs up','点赞'],o:{sw:.03,hy:.05},R:[[.215,1.235,-.340],[.7,-1,.25],[-.35,.05,-1],[-1,0,.35],1.55,-.55]},
 phone:{n:['On the phone','看手机'],o:{hd:-.30,sh:.02},R:[[.045,1.205,-.300],[.8,-1,.15],[-.25,.75,-.6],[-.15,.65,.75],[.45,.5,.55,.6],.35],L:[[-.035,1.150,-.235],[.8,-.9,.15],[-1,.25,-.35],[0,.75,.6],.5,.3],prop:'phone'},
 think:{n:['Thinking','思考'],o:{hd:-.05,hy:-.10,sw:.03},R:[[.055,1.420,-.205],[.6,-1,-.05],[-.30,.95,.25],[-.45,.1,1],[.35,1.1,1.25,1.3],.35],L:[[-.105,1.105,-.215],[.9,-.6,.1],[-1,.05,-.12],[0,-.4,1],.3,.2]},
 back:{n:['Looking back','回头'],o:{tw:-.38,hy:-.62,pr:.03,hd:.04},R:[[.205,1.02,.005],[1,-.1,.35],[-.55,-.25,-1],[-1,-.15,.15],.45,.1]},
 wave:{n:['Waving','挥手'],o:{hd:.05,sw:.03},R:[[.31,1.60,-.13],[.8,-.8,.1],[.12,1,-.05],[0,0,-1],.10,.05],w:1},
 hair:{n:['Hand in hair','撩发'],o:{sw:.07,hy:.16,pr:.05,hx:.02},R:[[.150,1.615,-.015],[1,-.15,-.35],[-.55,.70,.45],[-.85,-.35,.05],.35,.2]},
 cup:{n:['With a drink','端着饮料'],o:{sw:-.02,hy:-.06},R:[[.165,1.165,-.300],[.7,-1,.2],[-.60,.10,-1],[-1,.02,.55],[.75,.8,.85,.9],.75],L:[[.185,.955,-.055],[.9,-.2,.75],[-.28,-1,-.12],[-1,.1,.2],.25,.1],prop:'cup'}};
const PONM=Object.keys(POSES);
function bodyPose(r,t=0,name='easy'){const P=POSES[name];if(!P||name==='easy')return bodyStand(r,t);const u=t+(r.sd||0)*3,f=r.x==='f',o={head:.75,...P.o};mvStance(r,o,t,'stand')||stance(r,{lean:0,step:.025,wide:.03,dip:.012,...o});const br=Math.sin(u*1.3)*.003;
 for(const s of 'LR'){const a=P[s],k=s==='L'?-1:1;if(!a){if(r.mvh&&r.mv)continue;r.reach(s+' UpperArm',s+' Forearm',s+' Hand',V3(k*(.262+r.wd),.905,-.03),V3(k*.7,-.1,1));r.hand(s,V3(-k*.06,-1,-.22),V3(-k,-.05,-.25),[.35,.42,.48,.55],.25);continue}
  const [w,e,d,n,c,th,sp]=a,W=V3(k*w[0]*(f?.90:1)+r.hip.x*.8+(Math.abs(w[0])>.18&&w[1]<1.1?k*r.wd:0),w[1]*(f?.962:1)+r.hip.y*.6+br,w[2]*(f?.93:1)-(w[2]<-.15?r.bk*.2:0));if(P.w&&s==='R'){const z=Math.sin(u*5.2)*smo(-.2,.3,Math.sin(u*.55));W.x+=z*.045}
  r.reach(s+' UpperArm',s+' Forearm',s+' Hand',W,V3(k*e[0],e[1],e[2]));r.hand(s,V3(k*d[0]+(P.w?Math.sin(u*5.2)*.18*smo(-.2,.3,Math.sin(u*.55)):0),d[1],d[2]),V3(k*n[0],n[1],n[2]),c,th,sp||0)}
 r.done()}
// what is held in it, put into the hand once: a telephone, a paper cup with a lid
function poseProp(g,name){const P=POSES[name],r=g?.userData.rig;if(!r)return;if(r.pop){r.pop.removeFromParent();r.pop=null}if(!P?.prop)return;const h=r.i('R Hand'),H=r.hR,m=new THREE.Group(),M=(q,c,o)=>{const s=new THREE.Mesh(q,pMat('po'+c,{color:lin(c),roughness:.5,envMapIntensity:.8,...o}));s.castShadow=true;s.userData.keep=1;m.add(s);return s},G=(k,f)=>PPL.g[k]||(PPL.g[k]=Object.assign(f(),{userData:{keep:1}}));
 /* y along the palm's outside, x along the fingers */const side=V3().crossVectors(H.d,H.n).normalize();if(P.prop==='phone'){M(G('pophone',()=>new THREE.BoxGeometry(.148,.008,.072)),'#1b1d22',{roughness:.25,envMapIntensity:1.2});const s=M(G('posc',()=>new THREE.PlaneGeometry(.140,.066).rotateX(-Math.PI/2)),'#dfeaf2',{emissive:lin('#bcd6ea'),emissiveIntensity:.35});s.position.y=.0045;m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(H.d,H.n,V3().crossVectors(H.d,H.n)));m.position.copy(H.d).multiplyScalar(.085).addScaledVector(H.n,.026)}
 else{M(G('pocup',()=>new THREE.CylinderGeometry(.036,.027,.105,20)),'#f3efe4');const b=M(G('poband',()=>new THREE.CylinderGeometry(.0352,.0312,.045,20,1,true)),'#2f6a5e');b.scale.set(1.015,1,1.015);const l=M(G('polid',()=>new THREE.CylinderGeometry(.036,.0385,.012,20)),'#2a2623');l.position.y=.057;const up=side.y>0?side:side.clone().negate();m.quaternion.setFromUnitVectors(V3(0,1,0),up.clone());m.position.copy(H.d).multiplyScalar(.075).addScaledVector(H.n,.045)}
 r.b[h].add(m);r.pop=m;return m}
