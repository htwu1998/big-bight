// ───────── Other guests every visit ───────── who eats, who stands at the roulette table and who sits at the cards is drawn anew each time you board: the nine picture women and the drawn men and women in other clothes.
// The crew, the dancers and anybody with a name stay who they are. Friends in one room draw the same people: the seed is the room and the half hour
const GST={stops:new Set(['roulette','dine','mahjong','texas','guandan','ddz','bar','sun','pool']),all:null,seed:0},GSM=[2,2,2,2,12,3,0,1,4,5,11],GSF=[7,7,7,13,13,14,8,9,15];
const gstIs=d=>{const o=d[7]||{};return GST.stops.has(d[0])&&!o.o&&!o.chef&&!o.nm&&!o.tn&&!o.belly&&!o.santa&&['sit','stand','perch'].includes(d[5])};
// two more places at the far side of the dining table: taken on some evenings, empty on others
PYCREW.push(['dine',-2.18,1,-4.6,90,'sit',9,{shirt:2,opt:1}],['dine',-2.18,1,-3.75,90,'sit',3,{shirt:7,opt:1}]);
// the small tables (73c PYTB): a couple by the window every evening, the other places taken on some evenings
PYCREW.push(['dine',PYTB.x2,1,PYTB.two[0]-.68,180,'sit',8,{shirt:4}],['dine',PYTB.x2,1,PYTB.two[0]+.68,0,'sit',5,{shirt:1}],['dine',PYTB.x2,1,PYTB.two[1]-.68,180,'sit',1,{shirt:8,opt:1}],['dine',PYTB.x2,1,PYTB.two[1]+.68,0,'sit',13,{shirt:5,opt:1}],['dine',PYTB.x1,1,PYTB.one[0]+.60,0,'sit',6,{shirt:10}],['dine',PYTB.x1,1,PYTB.one[1]+.60,0,'sit',10,{shirt:3,opt:1}]);
function gstMix(seed){GST.all??=PYCREW.slice();/* tables that came with a later file have guests too */for(const d of PYCREW)if(!GST.all.includes(d)&&!GST.last?.includes(d))GST.all.push(d);GST.seed=seed;const R=seeded(seed|0||1),n=k=>Math.floor(R()*k),pick=L=>L[n(L.length)],W=['sky','knit','dots','chiffon','red','cap','cami','gold','anchor'];for(let i=W.length-1;i>0;i--){const j=n(i+1);[W[i],W[j]]=[W[j],W[i]]}
 /* who comes aboard tonight: the people of 99f (GSR), shuffled. Each keeps their own face, clothes and name; only where they are changes. Should there ever be more places than people, the rest are strangers drawn as before */
 const POOL=typeof GSR==='undefined'?[]:GSR.slice();for(let i=POOL.length-1;i>0;i--){const j=n(i+1);[POOL[i],POOL[j]]=[POOL[j],POOL[i]]}
 const out=[];let din=0;for(const d of GST.all){if(!gstIs(d)){out.push(d);continue}const r=R(),sit=d[5]==='sit';/* a place that is not always taken */if(d[7].opt&&R()<.45)continue;if(d[0]==='dine')din++;let face,o;const p=POOL.pop();
  if(p){face=p[2];o={...p[3],gid:p[0]}}
  else if(r<.70){face=pick(GSM);const hat=R()<.22;o={shirt:n(12),pants:n(8),hat:hat?n(3):4,hatc:n(10),hcol:n(6),beard:R()<.28?1:0,print:R()<.25?1+n(5):0}}
  else{face=pick(GSF);o=!sit&&R()<.6?{wear:'dress',print:n(4),ds:1+n(4),hcol:n(6)}:{shirt:n(12),pants:n(8),hat:4,print:R()<.3?1+n(5):0}}
  out.push([d[0],d[1],d[2],d[3],d[4],d[5],face,o])}
 PYCREW.length=0;PYCREW.push(...out);return GST.last=out}
const gstSeed=()=>{const c=M.bt||NET.code||CN.go?.c||'';if(!c)return(Date.now()^Math.random()*2**31)|0;let h=Math.floor(Date.now()/18e5)|0;for(const ch of c)h=Math.imul(h^ch.charCodeAt(0),0x45d9f3b)|0;return h||1};
{const P=PLAY.partyyacht,st=P.start;P.start=function(){try{gstMix(gstSeed())}catch(e){console.warn(e)}return st.apply(this,arguments)}}
