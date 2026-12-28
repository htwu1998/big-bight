// ───────── Where you go over the side ───────── (Rick, Dec 28: "put tanks on the boat, on the big ones only, and a wetsuit folded beside them, so you see that you dive from here, and not from anywhere at any time") a rack with three tanks and a white locker, the suit folded on it, mask, snorkel and fins. Walk up to it with your hands free
// [x, z of the middle of its back, which way it faces]. A boat that is not in here has no room for the gear, and nobody dives from it
const DVDK={express:[1.36,2.62,-Math.PI/2],sport:[1.22,1.95,-Math.PI/2],yacht:[1.76,3.30,-Math.PI/2],longhaul:[1.36,2.0,-Math.PI/2],party:[0,2.62,0]};
let DVDG=null;
// x along the wall, 0 to .33 out from it, y up from the deck
function dvdModel(){if(DVDG)return DVDG;const g=DVDG=new THREE.Group(),K=new PYKit(),O='#ff6a1c',St='#dfe5e8',Bk='#1a1f23';
 const lath=(k,L,x,y,z,c)=>K.put(k,new THREE.LatheGeometry(L.map(([r,h])=>new THREE.Vector2(r,h)),28),c,at4(x,y,z));
 [-.47,-.255,-.04].forEach((x,i)=>{const z=.165;lath('gloss',[[0,.02],[.084,.022],[.0895,.05],[.0895,.52],[.084,.565],[.064,.602],[.034,.622],[.020,.628]],x,0,z,i===1?'#e9e7de':'#e8b21c');lath('matte',[[0,.0],[.092,.0],[.095,.012],[.095,.085],[.0898,.09]],x,0,z,Bk);
  for(const h of [.20,.44])lath('matte',[[.0898,h],[.0925,h+.004],[.0925,h+.046],[.0898,h+.05]],x,0,z,Bk);K.cyl('steel',.017,.020,.05,x,.648,z,St,16);K.cyl('steel',.012,.012,.075,x+.03,.655,z,St,12,0,Math.PI/2);K.cyl('matte',.021,.021,.026,x+.075,.655,z,Bk,16,0,Math.PI/2);K.box('matte',.035,.045,.035,x-.004,.690,z,i===1?O:Bk)});
 // the rack that keeps them from rolling
 for(const h of [.17,.46])for(const z of [.055,.275])K.tube('steel',[-.60,h,z],[.09,h,z],.011,St);for(const x of [-.60,-.3625,-.1475,.09]){for(const z of [.055,.275])K.tube('steel',[x,.0,z],[x,.46,z],.011,St);for(const h of [.17,.46])K.tube('steel',[x,h,.055],[x,h,.275],.009,St)}
 // one of them is ready: the hose, the second stage with its orange cover, the gauge
 {const P=[[-.045,.69,.18],[-.02,.73,.24],[.03,.66,.30],[.03,.50,.315],[-.01,.40,.318]];for(let i=1;i<P.length;i++)K.tube('matte',P[i-1],P[i],.0065,Bk);K.cyl('gloss',.034,.034,.030,-.012,.385,.325,Bk,22,Math.PI/2);K.cyl('gloss',.022,.022,.006,-.012,.385,.342,O,20,Math.PI/2)}
 // the locker
 K.cush('gloss',.50,.36,.33,.37,.185,.168,'#f1f0e9',0,0,.022);K.cush('gloss',.52,.045,.35,.37,.382,.170,'#fbfaf4',0,0,.016);K.box('steel',.07,.022,.010,.37,.325,.337,St);K.box('matte',.44,.005,.004,.37,.352,.334,'#9aa3a6');
 // the suit, folded: legs, body, sleeves crossed on top, the collar with its zip
 {const y=.407,x=.33,z=.165;K.cush('matte',.31,.036,.27,x,y+.018,z,'#20262b',0,0,.016);K.cush('matte',.30,.036,.26,x+.004,y+.052,z+.002,'#2a3238',.02,0,.016);K.cush('matte',.29,.034,.25,x,y+.085,z,'#2b6c8c',-.02,0,.015);for(const s of [-1,1]){K.cush('matte',.062,.026,.235,x+s*.112,y+.108,z+.006,'#20262b',s*.03,0,.012);K.cush('matte',.064,.008,.030,x+s*.112,y+.122,z+.085,O,s*.03,0,.003)}K.box('matte',.10,.003,.022,x,y+.103,z+.05,'#f1ece0');K.put('matte',new THREE.TorusGeometry(.052,.013,10,26).scale(1.15,.75,1).rotateX(Math.PI/2),'#14181b',at4(x,y+.112,z-.085));K.box('steel',.005,.004,.07,x,y+.128,z-.03,St)}
 // mask and snorkel on the lid beside it
 {const x=.565,y=.432,z=.16;K.put('matte',new THREE.TorusGeometry(.046,.012,10,26).scale(.72,1.0,1).rotateX(Math.PI/2),Bk,at4(x,y,z-.045));K.put('matte',new THREE.TorusGeometry(.046,.012,10,26).scale(.72,1.0,1).rotateX(Math.PI/2),Bk,at4(x,y,z+.045));K.cyl('tint',.031,.031,.004,x,y+.008,z-.045,'#7fc3d6',22);K.cyl('tint',.031,.031,.004,x,y+.008,z+.045,'#7fc3d6',22);K.tube('gloss',[x+.045,y-.004,z-.13],[x+.045,y-.004,z+.13],.0095,O)}
 // fins, standing against the front of the locker
 for(const [x,a] of [[.27,.05],[.46,-.06]]){const b=(k,w,h,d,X,Y,Z,c)=>K.cush(k,w,d,h,X,Y,Z,c,0,Math.PI/2-.20,Math.min(d*.45,.012));b('gloss',.165,.27,.013,x,.145,.398,'#2f7f96');for(const s of [-1,1])b('matte',.014,.29,.030,x+s*.083,.150,.398,Bk);b('matte',.100,.13,.070,x,.315,.372,Bk)}
 K.build(g,()=>1);g.traverse(o=>{if(o.isMesh){o.geometry.userData.keep=1;o.castShadow=o.receiveShadow=true}});return g}
const DVD={g:null,b:null,s:null};
const dvdSea=()=>{const P=G.on?G.P:G.P||PLACES[S.place];return!!P?.sea};
function dvdPlace(){DVD.g=DVD.s=null;DVD.b=boatG;const D=DVDK[W3.bk],B=BOATS[W3.bk];if(!boatG||!D||!B||!dvdSea())return;const g=DVD.g=dvdModel().clone(true);g.traverse(o=>o.userData={...o.userData,keep:1});g.position.set(D[0],B.deck,D[1]);g.rotation.y=D[2];boatG.add(g);
 // your scooter stands in front of the tanks, nose up against the rack
 const s=DVD.s=dvScoG(1);s.rotation.set(1.36,0,0);s.position.set(-.26,.17,.405);s.traverse(o=>{if(o.isMesh)o.castShadow=true});s.visible=dvHas('sc')&&(!M.bt||isCap());g.add(s)}
const dvdNear=()=>{const D=DVDK[G.boat];if(!D||!DVD.g||DVD.b!==boatG||!FRE.on||CB.on||Math.abs(FRE.y-BOATS[G.boat].deck)>.5)return false;const x=D[0]+Math.sin(D[2])*.3,z=D[1]+Math.cos(D[2])*.3;return Math.hypot(FRE.x-x,FRE.z-z)<1.25};
function dvdGo(){if(!dbtOk()||G.mode!=='idle'||G.moving)return;snd.click();DVP.tab='dives';panel('dives')}
{const b0=buildBoat;buildBoat=(...a)=>{const r=b0(...a);try{dvdPlace()}catch(e){console.warn('dive gear on deck',e)}return r};
 const o0=freOn;freOn=()=>{if(DVD.b!==boatG||!DVD.g&&DVDK[G.boat]&&dvdSea())try{dvdPlace()}catch{}if(DVD.s)DVD.s.visible=dvHas('sc')&&(!M.bt||isCap());return o0()};
 BW.acts.push(()=>dvdNear()&&dbtOk()&&!BW.dn&&!BW.cl&&!DF.c&&!HM.ph&&!G.moving?[[tr('Dive','下水'),dvdGo,1]]:null)}
