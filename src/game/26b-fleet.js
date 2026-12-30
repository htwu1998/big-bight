// ───────── Boats of your own ───────── a skiff to start with, then a cabin boat, an express cruiser, an offshore power boat and a sportfishing yacht
// deck and stations as in 26-spots. A station's sixth number is how much higher that spot is than the deck. way = how to get to the bow: along the side deck
Object.assign(BOATS,{
cabin:{n:'Cabin boat',sea:1,d:'25 feet with a pilothouse and a long bench by the window. Dry, warm, with a kettle and a fridge.',deck:.62,cost:0,max:4,roll:.72,st:[[0,-2.75,0,'Bow','船头',.76],[.42,2.30,90,'Starboard side','右舷'],[0,2.45,180,'Stern','船尾'],[-.42,2.30,-90,'Port side','左舷']],way:[[.95,1.75,0],[1.30,.95,.55],[1.28,-.4,.60],[1.10,-1.9,.66]],land:[[1.51,2.05,90,1.17,.50],[-1.51,2.05,-90,1.17,.50]]},
express:{n:'Express cruiser',sea:1,d:'37 feet, twin diesels, a teak cockpit and a cabin under the bow. The one-boat answer to everything.',deck:.80,cost:0,max:6,roll:.55,st:[[0,-4.3,0,'Bow','船头',1.22],[.86,2.95,90,'Starboard side','右舷'],[.78,3.45,138,'Starboard corner','右后角'],[0,3.45,180,'Stern','船尾'],[-.78,3.45,-138,'Port corner','左后角'],[-.86,2.95,-90,'Port side','左舷']],way:[[1.15,2.15,0],[1.62,1.45,.62],[1.66,.9,.68],[1.58,-1.7,.72],[.9,-3.6,1.05]],land:[[1.95,2.85,90,1.48,.52],[-1.95,2.85,-90,1.48,.52]]},
sport:{n:'Offshore power boat',sea:1,d:'39 feet of open deck with three or four outboards. Nothing on the ocean gets there sooner.',deck:.70,cost:0,max:6,roll:.6,st:[[0,-5.22,0,'Bow','船头',.50],[.30,-3.35,66,'Starboard bow','右前'],[.66,2.45,90,'Starboard side','右舷'],[.60,3.45,138,'Starboard corner','右后角'],[0,3.55,180,'Stern','船尾'],[-.60,3.45,-138,'Port corner','左后角'],[-.66,2.45,-90,'Port side','左舷'],[-.30,-3.35,-66,'Port bow','左前']],side:[[1.12,1.3,0],[1.12,-2.4,0]],land:[[1.71,2.30,90,1.29,.50],[-1.71,2.30,-90,1.29,.50]]},
yacht:{n:'Sportfishing yacht',sea:1,mate:1,d:'50 feet with a flybridge, a salon, a fighting chair and a deckhand who does your gaffing.',deck:.88,cost:0,max:6,roll:.36,st:[[0,-7.0,0,'Bow','船头',1.55],[1.32,3.75,90,'Starboard side','右舷'],[1.30,4.75,138,'Starboard corner','右后角'],[.95,4.75,180,'Stern','船尾'],[0,3.98,180,'Fighting chair','战斗椅',-.17],[-1.30,4.75,-138,'Port corner','左后角'],[-1.32,3.75,-90,'Port side','左舷']],way:[[1.70,3.05,0],[2.06,1.9,.80],[2.04,-3.2,1.05],[1.3,-6.0,1.70]],land:[[2.47,4.1,90,1.66,.54],[-2.47,4.1,-90,1.66,.54]]}});
for(const [k,n,d] of [['cabin','驾驶舱船','25 英尺，带驾驶舱，靠窗一条长沙发。干爽暖和，有热水壶和小冰箱。'],['express','快速游艇','37 英尺，双柴油机，柚木后甲板，船头下面有船舱。什么都能干的一条船。'],['sport','外海动力艇','39 英尺全开放甲板，三台或四台舷外机。海上没有比它更快到的。'],['yacht','海钓游艇','50 英尺，有飞桥、客厅、战斗椅，还有水手帮你搭钩。']]){reg(BOATS[k],'n',n);reg(BOATS[k],'d',d);BOATS[k].st=BOATS[k].st.map(([x,z,h,n,zh,y=0])=>{const o={x,z,h:h*Math.PI/180,n,y};reg(o,'n',zh);return o})}
BOATS.skiff.st[0].y=0;
const HULLS=['skiff','cabin','express','sport','yacht'],own=k=>HULLS.includes(k);
// sell = what the fish box adds at the dock, because fish that stay colder sell for more
// reach = miles on a calm day for each engine, soft = how much of a rough day still gets through, box = pounds of fish, len = feet
const FLEET={
skiff:{len:24,price:0,reach:[45,60,70],soft:1,hunt:0,real:'Boston Whaler, Grady-White and other 22 to 25 foot center consoles'},
cabin:{len:25,price:9000,sell:1.15,reach:[80,110],soft:.62,box:520,hunt:.04,bunk:2,real:'Parker 2520, Defiance 250',eng:[['Single 300 hp','单机 300 马力',0,1.25,.78,.02,'Easy on gas and room to work around it.','省油，后面也好走动。'],['Twin 200 hp','双机 200 马力',3400,1.65,.62,.05,'A second engine to get you home, and 110 miles of range.','多一台引擎更安心，能跑 110 英里。']],gyro:2800},
express:{len:37,price:18000,sell:1.3,reach:[130,160],soft:.46,box:900,hunt:.07,bunk:4,real:'Cabo 35 Express, Luhrs 37',eng:[['Twin 420 hp diesels','双柴油机 420 马力',0,1.8,.64,.04,'Steady, quiet and good for years.','安静稳当，用很多年都不坏。'],['Twin 540 hp diesels','双柴油机 540 马力',8000,2.3,.52,.07,'Cruises at 30 knots with the fish box full.','装满鱼也能跑 30 节。']],gyro:4800,tower:6500},
sport:{len:39,price:30000,sell:1.4,reach:[140,170],soft:.56,box:1200,hunt:.08,real:'Contender 39 ST, Yellowfin 39',eng:[['Triple 400 hp','三机 400 马力',0,2.4,.40,.08,'60 miles an hour with your hat in your pocket.','时速 60 英里，帽子先收好。'],['Quad 425 hp','四机 425 马力',10500,3.1,.32,.12,'Over 70 miles an hour. First boat on every bird pile.','时速超过 70 英里，每群鸟你都第一个到。']],gyro:5300,tower:6300},
yacht:{len:50,price:75000,sell:1.75,reach:[260,300],soft:.28,box:2500,hunt:.14,bunk:6,mate:90,real:'Viking 48 Convertible, Hatteras GT50',eng:[['Twin 900 hp diesels','双柴油机 900 马力',0,3.4,.50,.05,'A cruising speed of 28 knots and beds for six.','巡航 28 节，能睡六个人。'],['Twin 1,200 hp diesels','双柴油机 1,200 马力',14000,4.2,.42,.09,'36 knots, in a boat with a kitchen.','带厨房的船，还能跑 36 节。']],gyro:6000,tower:7500}};
// your current boat out of the ones you own. Lakes get the skiff, because it is the one that fits on a trailer
const hulls=()=>HULLS.filter(k=>k==='skiff'||k==='kayak'||(S.fl?.own||[]).includes(k)),myHull=P=>{const k=S.fl?.use;return P&&!P.sea&&k!=='kayak'||!hulls().includes(k)?'skiff':k};
const hasMate=k=>!!(BOATS[k].crew||BOATS[k].mate);
const BDEF={hull:0,eng:0,cool:0,radar:0,tower:0,top:1,deck:0,vin:1,gyro:0,name:''},BDEFK={cabin:{hull:1},express:{hull:0,deck:1,vin:0},sport:{hull:2,vin:0},yacht:{hull:0,deck:1,vin:0}};
const boatSet=(k=G?.on&&own(G.boat)?G.boat:myHull())=>({...BDEF,...BDEFK[k],...(k==='skiff'?S.bt:S.bts?.[k]),kind:k});
// what is drawn: as a guest you see the captain's paint and name (99zy3-slip), your own settings are never touched
let boatGuest=null;const boatLook=(k=G?.on&&own(G.boat)?G.boat:myHull())=>boatGuest?.(k)||boatSet(k);
const engRow=(k=myHull(),b=boatSet(k))=>FLEET[k].eng?.[clamp(b.eng|0,0,1)];
// gas and wear per hour, time between spots, better odds on big fish
const engOf=(k=G?.on&&own(G.boat)?G.boat:myHull())=>{const r=engRow(k);return r?{gas:r[3],run:r[4],hunt:r[5]}:ENG[boatSet(k).eng]||ENG[0]};
const sellOf=(k=G.boat)=>own(k)&&G.P?.sea?FLEET[k].sell||1:1;
const coolCap=(k=G?.on&&own(G.boat)?G.boat:myHull())=>k==='skiff'?COOL[boatSet(k).cool]||150:FLEET[k].box;
const softOf=(k,b=boatSet(k))=>FLEET[k].soft*(b.gyro?.68:1);
const wearOfBoat=(k=myHull())=>k==='kayak'?0:k==='skiff'?S.wear||0:S.bts?.[k]?.wear||0,setWear=(k,v)=>{if(k==='skiff')S.wear=v;else S.bts={...S.bts,[k]:{...S.bts?.[k],wear:v}}};
// models for the bigger boats load the first time one is needed
const FLOAD={};function hullLoad(k,then,see){if(k==='skiff'||POV.d[k])return then?.();(FLOAD[k]||(FLOAD[k]=packGet(`pov/${k}.json`).then(d=>{POV.d[k]=d}).catch(e=>{delete FLOAD[k];console.warn('boat did not load',e);throw e}))).then(()=>then?.(),()=>{/* a bad signal must not leave you standing on the wrong boat: ask again */if(then)setTimeout(()=>{if(W3.bk===k||see?.())hullLoad(k,then,see)},4000)})}
