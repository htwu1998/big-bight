// ───────── The fishing kayak ───────── ten feet, one seat, yours from the first day. A bigger boat carries it out to the island, lakes you launch from the beach
Object.assign(BOATS,{kayak:{n:'Fishing kayak',sea:1,d:'Ten feet, one seat and nothing between you and the fish. A bigger boat drops you at the island. On a lake you launch from the beach.',deck:.13,cost:0,max:1,roll:1.15,st:[[0,.22,0,'Facing the bow','朝船头',-.70],[.03,.22,90,'Facing starboard','朝右舷',-.70],[-.03,.22,-90,'Facing port','朝左舷',-.70]]}});
{const B=BOATS.kayak;reg(B,'n','钓鱼皮划艇');reg(B,'d','10 英尺，一个座位，离鱼最近。去海岛由大船捎你过去，湖里从岸边直接下水。');B.st=B.st.map(([x,z,h,n,zh,y])=>{const o={x,z,h:h*Math.PI/180,n,y};reg(o,'n',zh);return o})}
HULLS.splice(1,0,'kayak');
FLEET.kayak={len:10,price:0,reach:[30,42],soft:1,box:90,hunt:0,real:'Ascend 10T, Old Town and other 10 to 12 foot sit-on-top fishing kayaks',eng:[['Paddle','单桨',0,.45,1.5,0,'Quiet, light, and good for your shoulders.','安静轻便，还能练肩膀。'],['Pedal drive','脚踏驱动',900,.45,1.15,.03,'Your legs do the work, so both hands stay on the rod.','用腿蹬水，两只手都能留给鱼竿。']]};
BDEFK.kayak={hull:5};
