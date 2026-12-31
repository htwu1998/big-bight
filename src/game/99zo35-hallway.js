// ───────── The room service trolley, and other people's doors ───────── (Rick, Dec 31: "a trolley in this hallway now and then, that makes it real", "come near a door that says OWNED and it tells you that the room is taken, but they are not a friend of yours", "with the right code you may look round, but change nothing")
// Where the trolley stands follows the clock and the floor, so whoever walks the hall with you sees the same one: four times in ten one, before one of the doors, for a quarter of an hour
const HWY={g:null,b:[99,99,99,99],k:'',said:-1,far:0,v:null};
const hwAt=(f=MR.hf|0,t=Date.now())=>{const q=Math.floor(t/9e5),R=seeded(q*31+f*977+5);R();if(R()<.60)return null;const i=Math.floor(R()*16),[x,s]=mrAt(i),side=R()<.5?-1:1;return{x:clamp(x+side*1.28,-20,21),z:s?58.70:56.70,s,v:Math.floor(R()*3)}};
// brass frame, white cloth, silver domes, a bottle in ice, a rose
function hwBuild(){const g=new THREE.Group(),P=[],C=[],K=mrKit(P),L=mrKit(C),w=.92,d=.48,sv='#d5d9dc';
 for(const x of [-1,1])for(const z of [-1,1]){K.cy(.011,.011,.80,mrGold,x*(w/2-.03),.44,z*(d/2-.03),10);K.tor(.030,.012,'#2b3136',x*(w/2-.03),.042,z*(d/2-.03),0,0);K.cy(.012,.012,.03,sv,x*(w/2-.03),.042,z*(d/2-.03),10,Math.PI/2)}
 K.bx(w,.022,d,'#7a4a2c',0,.20,0);K.bx(w,.03,d,'#7a4a2c',0,.835,0);for(const z of [-1,1])K.cy(.010,.010,w,mrGold,0,.29,z*(d/2-.01),8,0,Math.PI/2);
 // the handle
 for(const z of [-1,1])K.cy(.010,.010,.16,mrGold,w/2+.02,.90,z*.17,8,0,-.5);K.cy(.012,.012,.36,mrGold,w/2+.06,.965,0,10,Math.PI/2);
 // the cloth: over the top, and hanging down on the long sides
 L.bx(w+.04,.008,d+.05,'#fdfcf8',0,.856,0);for(const z of [-1,1]){L.bx(w+.04,.24,.008,'#f6f3ea',0,.738,z*(d/2+.022));L.bx(w+.04,.014,.010,'#1f4560',0,.640,z*(d/2+.023))}
 const dome=(x,z,r)=>{K.cy(r*1.16,r*1.10,.012,sv,x,.868,z,36);K.put(new THREE.SphereGeometry(r,32,12,0,7,0,Math.PI/2),'#e6eaec',at4(x,.874,z,0,0,0,1,.86,1));K.cy(.006,.008,.022,sv,x,.874+r*.86+.008,z,10);K.ball(.012,mrGold,x,.874+r*.86+.026,z,1,1,1,12)};dome(-.27,.02,.125);dome(.03,-.05,.100);
 // ice bucket and the neck of a bottle, two glasses, a rose
 K.cy(.075,.060,.15,sv,.31,.935,-.10,28);K.tor(.075,.006,'#eef1f2',.31,1.010,-.10,Math.PI/2,0);for(let i=0;i<7;i++)K.cu(.030,.026,.030,'#eef7fb',.31+Math.cos(i*.9)*.045,1.008,-.10+Math.sin(i*.9)*.045,i,.3*i);K.cy(.018,.034,.20,'#2f5a3a',.325,1.075,-.095,16,0,-.22);K.cy(.0195,.0195,.055,mrGold,.349,1.180,-.095,14,0,-.22);
 for(const [x,z] of [[.20,.13],[.31,.14]]){K.cy(.026,.026,.004,'#e8f2f6',x,.863,z,20);K.cy(.0035,.0035,.075,'#e8f2f6',x,.90,z,8);K.cy(.028,.016,.060,'#dbe9ef',x,.965,z,20)}
 K.cy(.012,.018,.10,'#cfe0e6',-.03,.912,.14,14);K.cy(.003,.003,.14,'#4f7a44',-.03,1.0,.14,6);K.ball(.026,'#c22a3a',-.03,1.078,.14,1,.9,1,14);K.ball(.017,'#e0485a',-.03,1.092,.14,1,.9,1,12);
 // napkins and a newspaper on the lower board
 for(let i=0;i<3;i++)L.cu(.20,.022,.16,['#fdfcf8','#f3efe4','#fdfcf8'][i],-.26,.224+i*.024,0);L.bx(.30,.018,.22,'#eae6da',.14,.221,.01,.2);L.bx(.26,.002,.03,'#3a3f45',.14,.232,-.06,.2);
 mrMesh(g,P,mrMat({roughness:.28,metalness:.18,envMapIntensity:1.2}));mrMesh(g,C,mrMat({roughness:.92}));return g}
function hwTick(dt){if(MR.fl!==1){HWY.said=-1;return}if((HWY.t=(HWY.t||0)-dt)<0){HWY.t=.4;const a=hwAt(),k=a?[a.x,a.z,MR.hf|0].join():'-';if(k!==HWY.k||HWY.g&&HWY.g.parent!==MR.g1){HWY.k=k;if(!HWY.g){HWY.g=hwBuild()}if(HWY.g.parent!==MR.g1)MR.g1.add(HWY.g);HWY.g.visible=!!a;const B=a?[a.x-.50,a.x+.50,a.z-.27,a.z+.27]:[99,99,99,99],on=a&&Math.abs(MR.x-a.x)<.9&&Math.abs(MR.z-a.z)<.7;/* never on top of you */if(on){HWY.k='';HWY.g.visible=false;B.fill(99)}B.forEach((v,i)=>HWY.b[i]=v);if(a){HWY.g.position.set(a.x,MRD.UY,a.z);HWY.g.rotation.y=a.s?Math.PI:0}}}
 // a door that is somebody's: said once each time you come to it
 const i=hwDoor();if(i<0){if(++HWY.far>20)HWY.said=-1;return}HWY.far=0;if(HWY.said!==i){HWY.said=i;prSay(tr('Somebody lives here, but they are not on your friends list','这个房间已有人，但是他不是你的好友'),3400)}}
// the taken door you stand at, that belongs to nobody you know: its number in the house, or -1
function hwDoor(){if(MR.fl!==1||MR.act||MR.fd)return-1;const f=MR.hf|0;let b=-1,m=1.15;for(let q=0;q<16;q++){const [x,s]=mrAt(q),d=Math.hypot(MR.x-x,MR.z-(s?58.7:56.7));if(d>=m)continue;const i=f*16+q,n=roomOf(i);if(!HTL.taken.has(n)||htFriend(n)||n===homeNo()||mrDoorNo(mrId())===i||[...MR.m.values()].some(w=>mrDoorNo(w.nid)===i))continue;m=d;b=i}return b}
{MRC[1].push(HWY.b);const t=PLAY.mdr.tick;PLAY.mdr.tick=function(...a){t.apply(this,a);if(MR.on===1&&MR.g1)hwTick(Math.min(a[0]||0,.1))};const f=mrFree;mrFree=()=>{HWY.g=null;HWY.k='';f()}}
