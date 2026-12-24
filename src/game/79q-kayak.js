// ───────── The kayak in the rest of the game ───────── trip lengths, camera distances, the boatyard page, and what a kayak can not do
LENS.kayak=[[4,'Half day','半天'],[8,'Full day','全天'],[0,'No clock','不限时']];BVW.kayak=[6.4,.62,0];TVW.kayak={me:[0,.14,-.32,8],v:[5.0,6.8,1.7,.95,-.1,.72]};
BOATS.kayak.land=[[.47,-.10,90,.38,.36],[-.47,-.10,-90,.38,.36]];
{const kit=kitOf;kitOf=h=>{const o=kit(h);if(h==='kayak'){delete o.gyro;delete o.radar}return o};
 const page=boatPanel;boatPanel=B=>{page(B);if(BSH.k!=='kayak')return;const sv=B.querySelector('[data-bo=svc]')?.closest('.led');sv?.remove();for(const k of ['deck','vin']){const w=B.querySelector(`.sws [data-bo=${k}]`)?.parentNode;w?.previousElementSibling?.remove();w?.remove()}for(const n of B.querySelectorAll('.note'))if(/skiff|小艇/.test(n.textContent)&&!B.querySelector('.hls').contains(n))n.textContent=tr('This one goes to the lakes too.','去湖里也能开它。')};
 const far=tunaIn;tunaIn=()=>myHull()==='kayak'?say(tr('Bluefin school too far out for a kayak. Choose a bigger boat first.','金枪鱼群离岸太远，皮划艇去不了，先换一条大船。'),1):far()}
