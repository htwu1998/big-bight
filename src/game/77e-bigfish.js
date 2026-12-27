// ───────── A big fish, a big boat ───────── the photo of a fish too long to hold up, on any boat larger than the skiff. She lies broadside to the lens. A fish you keep lies on the rail of the cockpit with you behind it,
// one that goes back or is too heavy to lift lies in the water along her side while you lean over the rail. 77-photo sets the stage, this says where everything goes
// the place at the rail: [how far out the rail is, how far back, height of its top over the sea, how far inside you stand, which side]. The side you were fishing from
function bfSpot(kind){const L=BOATS[kind].land.filter(q=>Math.abs(q[2])===90),x=G.st>=0&&BOATS[kind].st[G.st]?.x||1,q=L.find(q=>q[0]*x>0)||L[0];return{x:Math.abs(q[0]),z:q[1],cap:q[3],inn:Math.max(.46,q[4]),sg:Math.sign(q[0])}}
// on the rail, or alongside: nothing protected leaves the water, a high rail or a very heavy fish is not a place for it
function bfWay(kind,c,len,D,ang){const sp=len*D.len,wet=SP[c.sp].protect||D.ray||c.w>420||ang%3===1;/* the rail of a party boat is too high for it: there the deckhand takes the tail */return wet||sp>4?'side':kind==='party'?sp<3.4&&c.w<300?'two':'side':'rail'}
// the hands: one on the fish or the rail, the other up in the air. All in the figure's own size
function bfPose(g,way,o){const r=g.userData.rig;if(!r)return;const k=1/(g.userData.tall||g.scale.x||1),y=o.y*k,z=-o.z*k,low=clamp((1.02-y)/.35,0,1);
 stance(r,{lean:way==='side'?.10+.12*low:.02+.10*low,step:.05,wide:.06,dip:.03+.05*low,hd:way==='side'?-.10:.02,hy:way==='side'?.10:0,sw:.03});
 const h=V3(-.27,y+.045,z+.085);r.reach('L UpperArm','L Forearm','L Hand',h,V3(-.9,-.25,.45));r.hand('L',V3(.10,-.10,-1),V3(.05,-1,.12),[.20,.24,.28,.34],.15);
 r.reach('R UpperArm','R Forearm','R Hand',V3(.36,1.66,-.13),V3(.8,-.7,.1));r.hand('R',V3(.12,1,-.05),V3(0,0,-1),.10,.05);r.done()}
// the tail rope of a fish that stays in the water: a turn round the tail and up to the rail
function bfRope(tail,rail){const m=tail.clone().lerp(rail,.5);m.y-=.10;const c=new THREE.CatmullRomCurve3([tail,m,rail]),g=new THREE.Group(),M=std('#e9e2cf',{roughness:.9});g.add(new THREE.Mesh(new THREE.TubeGeometry(c,18,.009,6),M),new THREE.Mesh(new THREE.TorusGeometry(.055,.011,6,16),M));g.children[1].position.copy(tail);g.children[1].rotation.y=Math.PI/2;return g}
// whoever else stands right there steps out of the picture
const bfClear=(x,z,r=1.25)=>boatG.children.filter(o=>o.visible&&o.userData.rig&&Math.hypot(o.position.x-x,o.position.z-z)<r);
