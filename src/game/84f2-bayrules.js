// ───────── Bay Runner, the rules ───────── the big machine by the casino stairs (Rick's two photographs, Dec 26): a board of stops runs round the reels, and a skipper who grows from 2 × 2 to 5 × 5
// Five reels and ten lines as in 84f. Three things can turn up on any spin, alone, in pairs or all together: red gives more spins, green more grounds of your own, purple more huts. Any of them starts the run round the board. A meter fills now and then and gives free games
// A run spin: five by five pictures, the skipper lands somewhere and takes what he covers; bags go in the four slots, and four bags make him a size bigger. Then the boat moves by the number shown and you get what the stop is worth
// A spin costs 20 units, one a line and ten for the board. Nothing here draws or waits, so it can be tested on its own. k: home, land, ferry, note, fog, moor, rip
const BRT=[['HARBOR','home',0],['REDONDO','land',4],['HERMOSA','land',5],['BOTTLE','note',0],['VENICE','land',6],['FERRY','ferry',10],['MALIBU','land',8],
 ['FOG BANK','fog',0],['POINT DUME','land',9],['ANACAPA','land',10],['BOTTLE','note',0],['SANTA CRUZ','land',11],['SANTA ROSA','land',12],['GAVIOTA','land',13],
 ['FREE MOORING','moor',0],['SAN NICOLAS','land',14],['BOTTLE','note',0],['CORTES BANK','land',16],['TANNER BANK','land',17],['FERRY','ferry',10],['SAN CLEMENTE','land',19],
 ['RIP CURRENT','rip',0],['14 MILE BANK','land',21],['TWO HARBORS','land',23],['BOTTLE','note',0],['LONG POINT','land',26],['CASINO POINT','land',30],['AVALON','land',40]],
 BRC={cost:20,hit:.028,join:.22,coin:.2,spins:6,more:3,own:5,own2:14,huts:2,huts2:14,pass:5,moor:1,free:8,fx:2,fill:25,step:.25,bag:.125},BRB=[1,2,5,10],
 // the wheel at the harbor: what it can give and how often
 BRW=[['MINI',20,.60],['MINOR',50,.30],['MAJOR',200,.095],['GRAND',2000,.005]],
 // what a picture under the skipper is worth: the pictures of 84f from the seven on; 10 is a bag
 BRV=[0,10,6,4,3,2,2,1,1,1,0],BRF=[['EXTRA SPINS','#ff3a22'],['EXTRA GROUNDS','#25e06a'],['EXTRA HUTS','#a855ff']],
 // a ground: visited it pays its worth, your own three times that. Each hut adds the worth once more, the fifth is a lodge and counts for three
 brLand=(v,own,h)=>v*((own?3:1)+(h>4?7:h));
function brRun(tr,r=Math.random){const N=BRT.length,lands=BRT.map((s,i)=>s[1]==='land'?i:-1).filter(i=>i>=0),own=Array(N).fill(0),huts=Array(N).fill(0),any=L=>L[r()*L.length|0],hut=()=>{const L=lands.filter(i=>own[i]&&huts[i]<5);if(!L.length)return-1;const i=any(L);huts[i]++;return i};
 for(let k=tr[1]?BRC.own2:BRC.own;k>0;){const i=any(lands);if(!own[i]){own[i]=1;k--}}for(let k=tr[2]?BRC.huts2:BRC.huts;k>0;k--)hut();
 const R={tr,own:[...own],huts:[...huts],n:BRC.spins+(tr[0]?BRC.more:0),S:[],sum:0};let left=R.n,p=0,size=2,bags=0;
 while(left-->0&&R.S.length<60){const g=Array.from({length:25},()=>{if(r()<BRC.bag)return 10;let i=0;while(!i)i=f5Pick(r());return i}),x=r()*(6-size)|0,y=r()*(6-size)|0,s={g,size,x,y,take:0,bag:0,E:[]};
  for(let a=0;a<size;a++)for(let b=0;b<size;b++){const c=g[(y+b)*5+x+a];s.take+=BRV[c];if(c===10)s.bag++}
  const put=n=>{let up=0;while(n-->0)if(++bags>3){bags=0;if(size<5){size++;up++}else s.top=(s.top||0)+25}return up};s.up=put(s.bag);
  const d=s.d=1+(r()*6|0);s.from=p;let q=(p+d)%N,g2=0;if(p+d>N){g2+=BRC.pass;s.E.push(['pass',BRC.pass])}s.q=q;const [,k,v]=BRT[q];
  if(k==='rip'){s.E.push(['rip',0]);q=0}
  if(k==='land'){const w=brLand(v,own[q],huts[q]);g2+=w;s.E.push(['land',w,q,own[q]]);if(!own[q])own[q]=1;else if(huts[q]<5){huts[q]++;s.E.push(['hut',0,q])}}
  else if(k==='ferry'){g2+=v;s.E.push(['ferry',v,q])}
  else if(k==='moor'){left+=BRC.moor;s.E.push(['moor',0,q])}
  else if(k==='note'){const t=r();if(t<.4){s.up+=put(2);s.E.push(['bags',2,q])}else if(t<.7){const a=[hut(),hut()].filter(i=>i>=0);s.E.push(['huts',0,q,a])}else{g2+=15;s.E.push(['cash',15,q])}}
  if(q===0){let t=r(),i=0;while(i<3&&(t-=BRW[i][2])>=0)i++;g2+=BRW[i][1];s.E.push(['wheel',BRW[i][1],i])}
  p=s.end=q;s.win=s.take+(s.top||0)+g2;s.size2=size;s.bags=bags;s.left=left;s.own=[...own];s.huts=[...huts];R.sum+=s.win;R.S.push(s)}return R}
// one paid spin, all of it decided at once. m: how full the meter is
function brSpin(m=0,r=Math.random){const pic=()=>Array.from({length:5},()=>[f5Pick(r()),f5Pick(r()),f5Pick(r())]),g=pic(),w=f5Win(g,10,1),o={g,w:w.w,line:w.sum,coin:[-1,-1,-1],run:null,free:null,m};
 if(r()<BRC.hit){const a=r()*3|0,tr=[0,1,2].map(i=>i===a||r()<BRC.join?1:0);o.run=brRun(tr,r);o.tr=tr}
 // a coin of each colour that turns up lands in one window; it sets its colour off or only feeds it
 const used=new Set();for(let i=0;i<3;i++)if(o.tr?.[i]||r()<BRC.coin){let c;do c=r()*15|0;while(used.has(c));used.add(c);o.coin[i]=c}
 if(r()<BRC.step){o.fed=1;if(++o.m>=BRC.fill){o.m=0;o.free=Array.from({length:BRC.free},()=>{const q=pic(),v=f5Win(q,10,BRC.fx);return{g:q,w:v.w,sum:v.sum}})}}
 o.units=o.line+(o.run?.sum||0)+(o.free?o.free.reduce((s,q)=>s+q.sum,0):0);return o}
// what comes back over time: the lines and the free games exactly, the run by playing n of them
function brRtp(n=60000,r=Math.random){const f=f5Rtp().rtp;let s=0,q=0,h=0,mx=0,L=0;const J=BRC.join;for(let i=0;i<n;i++){const a=r()*3|0,R=brRun([0,1,2].map(k=>k===a||r()<J?1:0),r);s+=R.sum;q+=R.sum*R.sum;mx=Math.max(mx,R.sum);L+=R.S.length;if(R.S.some(e=>e.size2>3))h++}const run=s/n,free=BRC.step/BRC.fill*BRC.free*10*f*BRC.fx;return{rtp:(10*f+free+BRC.hit*run)/BRC.cost,run,err:Math.sqrt((q/n-run*run)/n)*BRC.hit/BRC.cost,max:mx,spins:L/n,big:h/n,free}}
