// ───────── Harbor Isles, the rules and the computer players ───────── (Rick, Dec 29: "add one like Catan") our own name, pictures and words, and our own code: the repository that was pointed out carries no license, nothing of it is in here
// 19 six-sided lands, 54 corners, 72 edges. Lands 1 to 5 give wood, brick, wool, grain, ore; 0 is the desert. The game is a list of numbers like the others
const ISH=[],ISV=[],ISE=[],ISP=[];
{const vk=new Map(),ek=new Map(),R3=Math.sqrt(3);for(let r=-2;r<3;r++)for(let q=Math.max(-2,-2-r);q<=Math.min(2,2-r);q++){const h={x:R3*(q+r/2),z:1.5*r,v:[],e:[]},n=ISH.length;for(let k=0;k<6;k++){const a=(k-.5)*Math.PI/3,x=h.x+Math.cos(a),z=h.z+Math.sin(a),key=Math.round(x*50)+'.'+Math.round(z*50);let i=vk.get(key);if(i===undefined){vk.set(key,i=ISV.length);ISV.push({x,z,h:[],e:[],n:[],p:0})}h.v.push(i);ISV[i].h.push(n)}for(let k=0;k<6;k++){const a=h.v[k],b=h.v[(k+1)%6],key=Math.min(a,b)+'.'+Math.max(a,b);let i=ek.get(key);if(i===undefined){ek.set(key,i=ISE.length);ISE.push({a,b,x:(ISV[a].x+ISV[b].x)/2,z:(ISV[a].z+ISV[b].z)/2,h:[]});ISV[a].e.push(i);ISV[b].e.push(i);ISV[a].n.push(b);ISV[b].n.push(a)}h.e.push(i);ISE[i].h.push(n)}ISH.push(h)}
 // nine harbors on the coast; ISV.p = 1 + which one
 const C=ISE.map((e,i)=>[i,Math.atan2(e.z,e.x)]).filter(([i])=>ISE[i].h.length===1).sort((a,b)=>a[1]-b[1]);[0,3,6,10,13,16,20,23,26].forEach((k,n)=>{const i=C[k+1][0];ISP.push(i);ISV[ISE[i].a].p=ISV[ISE[i].b].p=n+1})}
// what things cost: wood, brick, wool, grain, ore
const ISC={r:[1,1,0,0,0],h:[1,1,1,1,0],c:[0,0,0,2,3],d:[0,0,1,1,1]},ISX={ro:1,h:2,r:3,c:4,d:5,kn:6,rb:7,rd:8,pl:9,mo:10,bt:11,tr:12,no:13,dc:14,en:15,of:16};
const isSum=a=>a.reduce((x,y)=>x+y,0),isPip=n=>n?6-Math.abs(7-n):0,isT=(G,h)=>G.hx[h]>>4,isN=(G,h)=>G.hx[h]&15,isOwn=v=>v?((v-1)>>1):-1,isCity=v=>v>0&&(v-1)%2===1,isHas=(G,s,c)=>c.every((n,i)=>G.h[s][i]>=n),isPay=(G,s,c,k=-1)=>c.forEach((n,i)=>G.h[s][i]+=k*n),isLeft=(G,t)=>19-G.h.reduce((n,a)=>n+a[t],0),isAlive=G=>[0,1,2,3].filter(s=>G.who[s]);
const isCnt=(G,s)=>{let h=0,c=0,r=0;for(const v of G.V)if(isOwn(v)===s)isCity(v)?c++:h++;for(const e of G.E)if(e===s+1)r++;return{h,c,r}};
function isMap(rnd=Math.random){const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};let hx;for(let k=0;k<900;k++){const T=mix([0,1,1,1,1,2,2,2,3,3,3,3,4,4,4,4,5,5,5]),N=mix([2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);let j=0;hx=T.map(t=>t*16+(t?N[j++]:0));const red=h=>[6,8].includes(hx[h]&15);if(!ISE.some(e=>e.h.length>1&&red(e.h[0])&&red(e.h[1])))break}return{hx,pt:mix([0,0,0,0,1,2,3,4,5])}}
function isNew(who,goal=10,rnd=Math.random){const L=[0,1,2,3].filter(s=>who[s]),{hx,pt}=isMap(rnd),f=L[Math.floor(rnd()*L.length)];return{v:1,who:who.slice(),ph:2,cur:0,ac:f,sd:f,st:0,d:0,rb:hx.findIndex(q=>!(q>>4)),gl:goal,lr:0,la:0,pd:0,fr:0,so:0,ds:0,oq:0,bk:3,lv:0,f,kn:[0,0,0,0],pt,nw:[0,0,0,0,0],dk:[14,5,2,2,2],og:[0,0,0,0,0],ow:[0,0,0,0,0],en:0,e:[0,0,0,0],hx,V:Array(54).fill(0),E:Array(72).fill(0),h:[0,1,2,3].map(()=>[0,0,0,0,0]),dv:[0,1,2,3].map(()=>[0,0,0,0,0])}}
// ── on the wire ── small numbers go five to one
const isP=(a,b=100)=>a.reduce((n,v)=>n*b+v,0),isU=(n,k,b=100)=>{const a=[];for(let i=0;i<k;i++){a.unshift(n%b);n=Math.floor(n/b)}return a},ISK=['v','ph','cur','ac','sd','st','d','rb','gl','lr','la','pd','fr','so','ds','oq','bk','lv','f','en'],ISN=ISK.length+4+7+4+19+54+72+8;
const isPack=G=>[...ISK.map(k=>G[k]),...G.who,isP(G.kn),isP(G.pt,6),isP(G.nw),isP(G.dk),isP(G.og),isP(G.ow),0,...G.e,...G.hx,...G.V,...G.E,...G.h.map(a=>isP(a)),...G.dv.map(a=>isP(a))];
function isOpen(a){if(!Array.isArray(a)||a.length!==ISN||!a.every(v=>Number.isSafeInteger(v)&&v>=0))return null;/* the version comes first, as in every game */const G={};let i=0;for(const k of ISK)G[k]=a[i++];const T=n=>a.slice(i,i+=n);G.who=T(4);G.kn=isU(a[i++],4);G.pt=isU(a[i++],9,6);G.nw=isU(a[i++],5);G.dk=isU(a[i++],5);G.og=isU(a[i++],5);G.ow=isU(a[i++],5);i++;G.e=T(4);G.hx=T(19);G.V=T(54);G.E=T(72);G.h=T(4).map(n=>isU(n,5));G.dv=T(4).map(n=>isU(n,5));
 return[0,2,6].includes(G.ph)&&G.cur<4&&G.ac<4&&G.sd<4&&G.st<9&&G.rb<19&&G.lr<5&&G.la<5&&G.lv<54&&G.f<4&&G.gl<21&&G.who.every(w=>w<200)&&G.hx.every(q=>(q>>4)<6&&(q&15)<13)&&G.V.every(v=>v<9)&&G.E.every(v=>v<5)&&G.d<67&&[0,1,2,3,4].every(t=>isLeft(G,t)>=0)?G:null}
const isWho=G=>G.ph===2?G.ac:-1;
// ── where one may build ──
const isFree=(G,v)=>!G.V[v]&&ISV[v].n.every(n=>!G.V[n]),isVs=(G,s,start)=>ISV.map((_,v)=>v).filter(v=>isFree(G,v)&&(start||ISV[v].e.some(e=>G.E[e]===s+1))),isCs=(G,s)=>G.V.flatMap((q,v)=>q===1+s*2?[v]:[]);
const isTouch=(G,s,v)=>isOwn(G.V[v])===s||!G.V[v]&&ISV[v].e.some(e=>G.E[e]===s+1),isEs=(G,s)=>G.st===1?ISV[G.lv].e.filter(e=>!G.E[e]):ISE.flatMap((q,e)=>!G.E[e]&&(isTouch(G,s,q.a)||isTouch(G,s,q.b))?[e]:[]);
// the longest road: no edge twice, and somebody else's house cuts it
function isRoad(G,s){let m=0;const U=new Set(),go=(v,n)=>{if(n>m)m=n;if(n&&G.V[v]&&isOwn(G.V[v])!==s)return;for(const e of ISV[v].e)if(G.E[e]===s+1&&!U.has(e)){U.add(e);go(ISE[e].a===v?ISE[e].b:ISE[e].a,n+1);U.delete(e)}};const S=new Set();G.E.forEach((o,e)=>{if(o===s+1){S.add(ISE[e].a);S.add(ISE[e].b)}});for(const v of S)go(v,0);return m}
function isLrs(G){const L=[0,1,2,3].map(s=>isRoad(G,s)),m=Math.max(...L),w=L.flatMap((n,s)=>n===m?[s]:[]);if(m<5)G.lr=0;else if(!(G.lr&&L[G.lr-1]===m))G.lr=w.length===1?w[0]+1:0}
const isPts=(G,s,all=1)=>{const c=isCnt(G,s);return c.h+c.c*2+(G.lr===s+1?2:0)+(G.la===s+1?2:0)+(all?G.dv[s][1]:0)};
const isRate=(G,s,t)=>{let r=4;G.V.forEach((q,v)=>{const p=ISV[v].p;if(p&&isOwn(q)===s){const k=G.pt[p-1];if(k===t+1)r=2;else if(!k&&r>3)r=3}});return r};
const isRob=(G,h,s)=>[...new Set(ISH[h].v.map(v=>isOwn(G.V[v])))].filter(o=>o>=0&&o!==s&&isSum(G.h[o])>0);
// ── a move ──
const isEv=(G,k,s,a=0,b=0)=>{G.en++;G.e=[ISX[k],s,a,b]},isNxt=(G,s)=>{for(let i=1;i<5;i++)if(G.who[(s+i)%4])return(s+i)%4;return s};
function isTurn(G){G.sd=G.ac=isNxt(G,G.sd);G.st=2;G.pd=0;G.fr=0;G.nw=[0,0,0,0,0];G.oq=0}
// what a throw brings. When the stock can not serve everybody, nobody gets that kind, unless only one is owed
function isGain(G,n){const W=[0,1,2,3].map(()=>[0,0,0,0,0]);G.hx.forEach((q,h)=>{if((q&15)===n&&h!==G.rb&&q>>4)for(const v of ISH[h].v){const s=isOwn(G.V[v]);if(s>=0&&G.who[s])W[s][(q>>4)-1]+=isCity(G.V[v])?2:1}});for(let t=0;t<5;t++){const n2=W.reduce((a,w)=>a+w[t],0),l=isLeft(G,t);if(n2>l){const o=W.filter(w=>w[t]);if(o.length===1)o[0][t]=l;else for(const w of W)w[t]=0}}return W}
function isSteal(G,s,o,rnd){const L=G.h[o].flatMap((n,t)=>Array(n).fill(t));if(!L.length)return 0;const t=L[Math.floor(rnd()*L.length)];G.h[o][t]--;G.h[s][t]++;return t+1}
// who has to throw cards away after a seven, one after the other
function isDrop(G){for(let i=0;i<4;i++){const s=(G.sd+i)%4;if(G.ds>>s&1){G.ac=s;G.st=4;return}}G.ac=G.sd;G.st=5}
function isAsk(G,s){for(let i=1;i<4;i++){const o=(s+i)%4;if(G.oq>>o&1){G.ac=o;G.st=8;return}}G.oq=0;G.ac=G.sd;G.st=3}
const isNo=(a,t=5)=>!Array.isArray(a)||a.length!==t||a.some(n=>!Number.isInteger(n)||n<0||n>19);
function isDo(G,s,m,a,_,rnd=Math.random){if(G.ph!==2)return false;const me=G.h[s],C=isCnt(G,s);
 if(m==='cx'){if(G.st!==8||s!==G.sd)return false;G.oq=0;isAsk(G,s);G.v++;return true}
 if(s!==G.ac)return false;
 if(m==='h'&&G.st===0){if(!isFree(G,a))return false;G.V[a]=1+s*2;G.lv=a;G.st=1;const n=isAlive(G).length;if(G.so>=n)for(const h of ISV[a].h){const t=isT(G,h);if(t&&isLeft(G,t-1))me[t-1]++}isEv(G,'h',s,a)}
 else if(m==='r'&&G.st===1){if(!isEs(G,s).includes(a))return false;G.E[a]=s+1;isEv(G,'r',s,a);const L=isAlive(G),n=L.length,i0=L.indexOf(G.f);G.so++;if(G.so>=n*2){G.sd=G.ac=G.f;G.st=2}else{const k=G.so<n?G.so:2*n-1-G.so;G.sd=G.ac=L[(i0+k)%n];G.st=0}}
 else if(m==='ro'&&G.st===2){const x=1+Math.floor(rnd()*6),y=1+Math.floor(rnd()*6),n=x+y;G.d=x*10+y;isEv(G,'ro',s,x,y);if(n===7){G.ds=0;for(const o of isAlive(G))if(isSum(G.h[o])>7)G.ds|=1<<o;G.bk=3;isDrop(G)}else{isGain(G,n).forEach((w,o)=>w.forEach((c,t)=>G.h[o][t]+=c));G.st=3}}
 else if(m==='h'&&G.st===3){if(C.h>4||!isHas(G,s,ISC.h)||!isVs(G,s).includes(a))return false;isPay(G,s,ISC.h);G.V[a]=1+s*2;isLrs(G);isEv(G,'h',s,a)}
 else if(m==='c'&&G.st===3){if(C.c>3||!isHas(G,s,ISC.c)||G.V[a]!==1+s*2)return false;isPay(G,s,ISC.c);G.V[a]=2+s*2;isEv(G,'c',s,a)}
 else if(m==='r'&&(G.st===3||G.st===7)){if(C.r>14||!isEs(G,s).includes(a))return false;if(G.st===3){if(!isHas(G,s,ISC.r))return false;isPay(G,s,ISC.r)}else G.fr--;G.E[a]=s+1;isLrs(G);isEv(G,'r',s,a);if(G.st===7&&(!G.fr||C.r>13||!isEs(G,s).length)){G.fr=0;G.st=G.bk}}
 else if(m==='d'&&G.st===3){const n=isSum(G.dk);if(!n||!isHas(G,s,ISC.d))return false;isPay(G,s,ISC.d);let i=Math.floor(rnd()*n),k=0;while(i>=G.dk[k])i-=G.dk[k++];G.dk[k]--;G.dv[s][k]++;G.nw[k]++;isEv(G,'d',s)}
 else if(['kn','rd','pl','mo'].includes(m)){const k={kn:0,rd:2,pl:3,mo:4}[m];if(G.st!==2&&G.st!==3||G.pd||G.dv[s][k]-G.nw[k]<1)return false;if(m==='rd'&&(C.r>14||!isEs(G,s).length))return false;if(m==='pl'&&(isNo(a)||isSum(a)!==2||a.some((n,t)=>n>isLeft(G,t))))return false;if(m==='mo'&&!(a>=0&&a<5))return false;G.dv[s][k]--;G.pd=1;G.bk=G.st;let b=0;
  if(m==='kn'){G.kn[s]++;if(G.kn[s]>2&&(!G.la||G.kn[s]>G.kn[G.la-1]))G.la=s+1;G.st=5}else if(m==='rd'){G.fr=Math.min(2,15-C.r);G.st=7}else if(m==='pl')a.forEach((n,t)=>me[t]+=n);else for(let o=0;o<4;o++)if(o!==s){b+=G.h[o][a];me[a]+=G.h[o][a];G.h[o][a]=0}isEv(G,m,s,m==='mo'?a:m==='pl'?isP(a,10):0,b)}
 else if(m==='rb'&&G.st===5){if(!(a>=0&&a<19)||a===G.rb)return false;G.rb=a;const L=isRob(G,a,s);if(L.length>1){G.st=6;isEv(G,'rb',s,a)}else{const t=L.length?isSteal(G,s,L[0],rnd):0;G.st=G.bk;isEv(G,'rb',s,a,t?L[0]*10+t:0)}}
 else if(m==='st'&&G.st===6){if(!isRob(G,G.rb,s).includes(a))return false;const t=isSteal(G,s,a,rnd);G.st=G.bk;isEv(G,'rb',s,G.rb,a*10+t)}
 else if(m==='dc'&&G.st===4){if(isNo(a)||isSum(a)!==isSum(me)>>1||a.some((n,t)=>n>me[t]))return false;isPay(G,s,a);G.ds&=~(1<<s);isEv(G,'dc',s,isSum(a));isDrop(G)}
 else if(m==='bt'&&G.st===3){const [g,w]=a||[],r=isRate(G,s,g);if(!(g>=0&&g<5&&w>=0&&w<5)||g===w||me[g]<r||!isLeft(G,w))return false;me[g]-=r;me[w]++;isEv(G,'bt',s,g*10+w,r)}
 else if(m==='of'&&G.st===3){const [g,w]=a||[];if(isNo(g)||isNo(w)||!isSum(g)||!isSum(w)||g.some((n,t)=>n&&w[t])||!isHas(G,s,g))return false;const L=isAlive(G).filter(o=>o!==s&&isHas(G,o,w));if(!L.length)return false;G.og=g.slice();G.ow=w.slice();G.oq=L.reduce((n,o)=>n|1<<o,0);isEv(G,'of',s);isAsk(G,s)}
 else if((m==='ya'||m==='na')&&G.st===8){if(m==='ya'){if(!isHas(G,s,G.ow)||!isHas(G,G.sd,G.og))return false;const o=G.sd;isPay(G,s,G.ow);isPay(G,o,G.ow,1);isPay(G,o,G.og);isPay(G,s,G.og,1);G.oq=0;isEv(G,'tr',o,s)}else{G.oq&=~(1<<s);isEv(G,'no',s,G.oq?1:0)}isAsk(G,G.sd)}
 else if(m==='en'&&G.st===3){isEv(G,'en',s);isTurn(G)}
 else return false;
 if(isPts(G,G.sd)>=G.gl&&G.so>=isAlive(G).length*2){G.ph=6;G.cur=G.sd;G.st=3;G.ac=G.sd}
 G.v++;return true}
const isJoin=(G,s,p)=>{if(G.ph!==2||!G.V.some(v=>isOwn(v)===s)&&G.who[s]!==1)return false;G.who[s]=p;G.v++;return true};
// somebody gets up for good: what they built stays, their turn is skipped
function isLeave(G,s){if(G.ph!==2||!G.who[s])return false;G.who[s]=0;G.v++;const L=isAlive(G);if(G.st<2&&G.so<(L.length+1)*2){G.ph=0;return true}if(L.length<2){G.ph=6;G.cur=L[0]??0;return true}G.ds&=~(1<<s);G.oq&=~(1<<s);if(G.sd===s)isTurn(G);else if(G.ac===s)G.st===4?isDrop(G):isAsk(G,G.sd);return true}
// ── the computer players ──
const isInc=(G,s)=>{const I=[0,0,0,0,0];G.V.forEach((q,v)=>{if(isOwn(q)===s)for(const h of ISV[v].h){const t=isT(G,h);if(t)I[t-1]+=isPip(isN(G,h))*(isCity(q)?2:1)}});return I};
function isWorth(G,s,v,I=isInc(G,s)){let w=0;const N=I.slice();for(const h of ISV[v].h){const t=isT(G,h);if(t){const p=isPip(isN(G,h));w+=p*([1.05,1.05,.85,1.10,1.10][t-1])*(N[t-1]?1:1.35);N[t-1]+=p}}const p=ISV[v].p;if(p){const k=G.pt[p-1];w+=k?N[k-1]>5?2.2:.6:1.3}return w}
// the way to the best free corner: [worth, first edge, roads still needed]
function isWay(G,s,rnd){const D=new Map(),Q=[],I=isInc(G,s);let b=null;for(const e of isEs(G,s))for(const [f,t] of [[ISE[e].a,ISE[e].b],[ISE[e].b,ISE[e].a]])if(isTouch(G,s,f)&&!D.has(t)&&!isTouch(G,s,t)){D.set(t,[e,1]);Q.push(t)}while(Q.length){const v=Q.shift(),[e,n]=D.get(v);if(isFree(G,v)){const w=isWorth(G,s,v,I)/(n+.8)+rnd()*.2;if(!b||w>b[0])b=[w,e,n]}if(n<4&&!G.V[v])for(const q of ISV[v].e){const t=ISE[q].a===v?ISE[q].b:ISE[q].a;if(!G.E[q]&&!D.has(t)){D.set(t,[e,n+1]);Q.push(t)}}}return b}
const isBest=(L,f)=>L.reduce((b,q)=>{const w=f(q);return b&&b[0]>=w?b:[w,q]},null)?.[1];
// what the hand is saved for
function isGoals(G,s,rnd){const C=isCnt(G,s),L=[],w=C.r<15?isWay(G,s,rnd):null;if(C.c<4&&C.h)L.push('c');if(C.h<5&&isVs(G,s).length)L.unshift('h');else if(w)L.push('r');if(isSum(G.dk))L.push('d');return[L,w]}
function isThink(G,s,rnd=Math.random){const me=G.h[s],st=G.st,C=isCnt(G,s),play=k=>!G.pd&&G.dv[s][k]-G.nw[k]>0;
 if(st===0)return['h',isBest(isVs(G,s,1),v=>isWorth(G,s,v)+rnd()*.8)];
 if(st===1)return['r',isBest(isEs(G,s),e=>{const t=ISE[e].a===G.lv?ISE[e].b:ISE[e].a;return Math.max(0,...ISV[t].n.filter(v=>v!==G.lv&&isFree(G,v)).map(v=>isWorth(G,s,v)))+rnd()})];
 const onMe=ISH[G.rb].v.some(v=>isOwn(G.V[v])===s);if(st===2)return play(0)&&onMe?['kn']:['ro'];
 if(st===4){const n=isSum(me)>>1,D=[0,0,0,0,0],H=me.slice(),[L]=isGoals(G,s,rnd),k=ISC[L[0]||'c'];for(let i=0;i<n;i++){const t=isBest([0,1,2,3,4].filter(t=>H[t]),t=>H[t]-k[t]*1.5+rnd()*.3);H[t]--;D[t]++}return['dc',D]}
 if(st===5){const P=[0,1,2,3].map(o=>isPts(G,o,0));return['rb',isBest(G.hx.map((_,h)=>h).filter(h=>h!==G.rb),h=>{let w=rnd()*.5;const p=isPip(isN(G,h));for(const v of ISH[h].v){const o=isOwn(G.V[v]);if(o===s)w-=p*3;else if(o>=0&&G.who[o])w+=p*(isCity(G.V[v])?2:1)*(1+P[o]*.12)+(isSum(G.h[o])?1:0)}return w})]}
 if(st===6)return['st',isBest(isRob(G,G.rb,s),o=>isPts(G,o,0)+isSum(G.h[o])*.4+rnd())];
 const [L,way]=isGoals(G,s,rnd);
 if(st===7)return['r',way?way[1]:isBest(isEs(G,s),()=>rnd())];
 if(st===8){/* somebody asks: what comes has to help, what goes may not hurt, and nobody helps the one who is about to win */if(isPts(G,G.sd,0)>=G.gl-2)return['na'];const N=me.map((n,t)=>n+G.og[t]-G.ow[t]),miss=H=>Math.min(...L.slice(0,2).map(k=>ISC[k].reduce((n,c,t)=>n+Math.max(0,c-H[t]),0)),9);const d=miss(me)-miss(N),fair=isSum(G.og)-isSum(G.ow);return d>0&&fair>=-1||d===0&&fair>0&&G.ow.every((n,t)=>!n||me[t]>n)?['ya']:['na']}
 // the turn itself
 if(C.c<4&&C.h&&isHas(G,s,ISC.c))return['c',isBest(isCs(G,s),v=>isWorth(G,s,v))];
 const V=isVs(G,s);if(C.h<5&&V.length&&isHas(G,s,ISC.h))return['h',isBest(V,v=>isWorth(G,s,v))];
 if(play(0)&&(onMe||G.kn[s]>=1&&G.la!==s+1||rnd()<.10))return['kn'];
 if(play(2)&&way&&C.r<14)return['rd'];
 const need=k=>ISC[k].map((c,t)=>Math.max(0,c-me[t]));
 if(play(3))for(const k of L){const n=need(k);if(isSum(n)===2&&n.every((q,t)=>q<=isLeft(G,t)))return['pl',n]}
 if(play(4)){const t=isBest([0,1,2,3,4],t=>G.h.reduce((n,a,o)=>n+(o!==s?a[t]:0),0));if(G.h.reduce((n,a,o)=>n+(o!==s?a[t]:0),0)>=3)return['mo',t]}
 const save=L[0]==='h'||L.includes('h');if(way&&C.r<15&&isHas(G,s,ISC.r)&&(!V.length||C.h>4||me[0]>1&&me[1]>1)&&(way[2]<4||rnd()<.3))return['r',way[1]];
 for(const k of L){const n=need(k),m=isSum(n);if(!m||m>2)continue;const w=n.findIndex(q=>q>0);let sp=0;const G4=[0,1,2,3,4].map(t=>{const x=me[t]-ISC[k][t],r=isRate(G,s,t);sp+=Math.max(0,Math.floor(x/r));return x>=r?t:-1}).filter(t=>t>=0);if(sp>=m&&G4.length&&isLeft(G,w))return['bt',[isBest(G4,t=>me[t]-isRate(G,s,t)),w]]}
 if(isSum(G.dk)&&isHas(G,s,ISC.d)&&(!save||isSum(me)>5||rnd()<.35))return['d'];
 // too many cards in the hand are lost to the next seven
 if(isSum(me)>8){const g=isBest([0,1,2,3,4].filter(t=>me[t]>=isRate(G,s,t)),t=>me[t]);if(g!==undefined){const w=isBest([0,1,2,3,4].filter(t=>t!==g&&isLeft(G,t)),t=>-me[t]);if(w!==undefined&&me[w]<me[g]-isRate(G,s,g))return['bt',[g,w]]}}
 return['en']}
