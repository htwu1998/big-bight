// ───────── Dou Dizhu, the rules ───────── one deck with two jokers, one landlord with 20 cards against two with 17. A card is 0 to 53 as at the Guandan table: rank 2 up to ace + 13 × suit, 52 the small joker, 53 the big one
// v is how high a card stands: three 0, up to ace 11, two 12, small joker 13, big joker 14. Nothing here draws or waits, so it can be tested on its own
const ddV=c=>c>51?c-39:c%13?c%13-1:12,ddSort=H=>H.sort((a,b)=>ddV(b)-ddV(a)||a-b),ddCnt=C=>{const k=new Array(15).fill(0);for(const c of C)k[ddV(c)]++;return k};
// what a set of cards is: t = 1 2 3 31 32, 5 a run of singles, 22 of pairs, 33 of threes (331 with a single for each, 332 with a pair), 411 and 422 four with two singles or two pairs, bomb and rocket. v = how high, n = how many cards. The strongest reading comes first
function ddKinds(C){const n=C.length,k=ddCnt(C),O=[],add=(t,v,B=0)=>O.push({t,v,n,B});if(!n)return O;const R=k.map((q,v)=>q?v:-1).filter(v=>v>=0),top=Math.max(...R.map(v=>k[v]));
 if(R.length===1){if(n<4)add(String(n),R[0]);else add('bomb',R[0],1);if(n<4)return O}
 if(n===2&&k[13]&&k[14]){add('rocket',14,2);return O}
 const run=(a,m,L)=>{if(a<0||a+L>12)return 0;for(let i=a;i<a+L;i++)if(k[i]<m)return 0;return 1},all=(m,L)=>R.length===L&&R.every(v=>k[v]===m)&&run(R[0],m,L);
 if(n===4&&top===3)add('31',k.indexOf(3));if(n===5&&top===3&&R.length===2)add('32',k.indexOf(3));
 if(n>4&&all(1,n))add('5',R[0]+n-1);if(n>5&&n%2===0&&all(2,n/2))add('22',R[0]+n/2-1);if(n>5&&n%3===0&&all(3,n/3))add('33',R[0]+n/3-1);
 if(n===6&&top===4)for(const v of R)if(k[v]===4&&!(k[13]&&k[14]))add('411',v);if(n===8)for(let v=12;v>=0;v--)if(k[v]===4&&R.every(q=>q===v||k[q]===2||k[q]===4))add('422',v);
 for(const [w,t] of [[1,'331'],[2,'332']])if(n%(3+w)===0&&n/(3+w)>1){const L=n/(3+w);for(let a=12-L;a>=0;a--)if(run(a,3,L)){const r=k.map((q,v)=>v>=a&&v<a+L?q-3:q);if(w===1?!(r[13]&&r[14]):r.every(q=>q%2===0))add(t,a+L-1)}}
 return O}
const ddBeats=(a,b)=>!b||a.B>b.B||a.B===b.B&&(a.B?a.v>b.v:a.t===b.t&&a.n===b.n&&a.v>b.v);
const ddRead=(C,last)=>ddKinds(C).find(k=>ddBeats(k,last))||null;
// every play worth thinking about that beats the last one. What goes along with threes is taken from what is least use elsewhere
function ddMoves(H,last){const k=ddCnt(H),by=Array.from({length:15},()=>[]),O=[];for(const c of ddSort([...H]))by[ddV(c)].push(c);const put=C=>{const q=ddRead(C,last);if(q&&(!last||q.t===last.t||q.B))O.push({...q,c:C})},pick=(v,m)=>by[v].slice(-m),T=last?.t,L=last?last.n:0,is=(...t)=>!last||t.includes(T);
 const side=(m,q,no)=>{const A=[];for(let v=0;v<15&&A.length<q*m;v++)if(!no.has(v)&&k[v]===m)A.push(...pick(v,m));for(let v=0;v<15&&A.length<q*m;v++)if(!no.has(v)&&k[v]>m&&k[v]<4)A.push(...pick(v,m));return A.length===q*m?A:null};
 for(let v=0;v<15;v++){if(is('1')&&k[v])put(pick(v,1));if(is('2')&&k[v]>1)put(pick(v,2));if(k[v]>2){if(is('3'))put(pick(v,3));for(const [t,m] of [['31',1],['32',2]])if(is(t)){const s=side(m,1,new Set([v]));if(s)put([...pick(v,3),...s])}}if(k[v]===4){put(pick(v,4));for(const [t,m] of [['411',1],['422',2]])if(last&&T===t||!last&&H.length===4+2*m){const s=side(m,2,new Set([v]));if(s)put([...pick(v,4),...s])}}}
 for(const [t,m,min] of [['5',1,5],['22',2,3],['33',3,2]])for(let a=0;a<12;a++)for(let q=1;a+q<=12&&k[a+q-1]>=m;q++){if(q<min)continue;const C=[];for(let i=a;i<a+q;i++)C.push(...pick(i,m));if(is(t)&&(!last||L===q*m))put(C);if(m===3)for(const [u,w] of [['331',1],['332',2]])if(is(u)&&(!last||L===q*(3+w))){const s=side(w,q,new Set(Array.from({length:q},(_,i)=>a+i)));if(s)put([...C,...s])}}
 if(k[13]&&k[14])put([52,53]);return O}
// what a hand is worth: about how many turns it takes to get rid of it, less for cards that take a trick. Runs are tried first, then what is left is counted
const _ddm=new Map();
function ddCost(k){const key=k.join('');let b=_ddm.get(key);if(b!==undefined)return b;let s=0,sm=0,t=0;if(k[13]&&k[14])s-=.9;else{if(k[14]){s+=.05;sm++}if(k[13]){s+=.25;sm++}}
 for(let v=0;v<13;v++){const q=k[v],lo=v<8?(8-v)*.012:0;if(q===4)s-=.25;else if(q===3){s+=v>10?.55:1;t++}else if(q===2){s+=(v===12?.25:v===11?.62:1)+lo;if(v<11)sm++}else if(q===1){s+=(v===12?.42:v===11?.78:1)+lo;if(v<11)sm++}}
 s-=Math.min(t,Math.max(0,sm))*.92;b=s;
 for(const [m,min] of [[3,2],[2,3],[1,5]])for(let a=0;a<=12-min;a++){let q=0;while(a+q<12&&k[a+q]>=m)q++;for(let L=q;L>=min;L--){for(let i=a;i<a+L;i++)k[i]-=m;let c=ddCost(k)+(a+L>9?.8:1);if(m===3)c-=Math.min(L,k.reduce((n,x)=>n+(x===1||x===2?1:0),0))*.35;for(let i=a;i<a+L;i++)k[i]+=m;if(c<b)b=c;if(m===1&&L>min+3)L=Math.max(min+1,L-1)}}
 if(_ddm.size>60000)_ddm.clear();_ddm.set(key,b);return b}
// ── a hand ── seat s plays, then s + 1. The three cards at the side go to the one who bids highest
function ddNew(seed,first){let x=seed>>>0||1;const r=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296},D=Array.from({length:54},(_,i)=>i);for(let i=53;i>0;i--){const j=r()*(i+1)|0;[D[i],D[j]]=[D[j],D[i]]}return{h:[0,1,2].map(s=>ddSort(D.slice(s*17,s*17+17))),bot:ddSort(D.slice(51)),turn:first??(r()*3|0),bid:0,bidder:-1,asked:0,lord:-1,last:null,B:0,n:[0,0,0],end:0}}
const ddPower=H=>{const k=ddCnt(H);let s=k[14]*4+k[13]*3+k[12]*2+k[11]*.7+(k[13]&&k[14]?2:0);for(let v=0;v<12;v++)if(k[v]===4)s+=4;return s+Math.max(0,8-ddCost(k))*.55};
const ddBidThink=(G,s)=>{const p=ddPower(G.h[s]),w=p>10?3:p>8?2:p>6.4?1:0;return w>G.bid?w:0};
// a bid of 0 is a pass. Says true once there is a landlord, null when nobody wanted to be one
function ddBid(G,b){const s=G.turn;if(b>G.bid){G.bid=b;G.bidder=s}G.asked++;G.turn=(s+1)%3;if(G.bid<3&&G.asked<3)return false;if(G.bidder<0)return null;G.lord=G.turn=G.bidder;G.h[G.lord]=ddSort([...G.h[G.lord],...G.bot]);return true}
function ddPlay(G,C){const s=G.turn;let k=null;if(C){k=ddRead(C,G.last);if(!k||new Set(C).size!==C.length||C.some(c=>!G.h[s].includes(c)))return null;G.h[s]=G.h[s].filter(c=>!C.includes(c));G.last={...k,by:s,C};G.n[s]++;if(k.B)G.B++;if(!G.h[s].length){G.end=1;G.win=s;G.lw=s===G.lord;G.spr=G.lw?![0,1,2].some(q=>q!==s&&G.n[q]):G.n[G.lord]<2;return{k,end:1}}}else if(!G.last)return null;G.turn=(s+1)%3;let trick=0;if(G.last.by===G.turn){G.last=null;trick=1}return{k,trick}}
const ddMult=G=>Math.max(1,G.bid)*2**(G.B+(G.spr?1:0));
// what a guest plays. It sees its own cards and how many the others hold, never what they are
function ddThink(G,s=G.turn){const H=G.h[s],last=G.last,M=ddMoves(H,last);if(!M.length)return null;const k0=ddCnt(H),c0=ddCost(k0),lord=G.lord,me=s===lord,foe=q=>me?q!==s:q===lord,nx=(s+1)%3,few=Math.min(...[0,1,2].filter(foe).map(q=>G.h[q].length)),mate=me?-1:3-s-lord,rest=m=>{const k=[...k0];for(const c of m.c)k[ddV(c)]--;return k};
 let best=null,bs=1e9;const fin=M.find(m=>m.n===H.length);if(fin)return fin.c;
 for(const m of M){const c=ddCost(rest(m));let s2=c;
  if(!last){s2+=m.v*.022-m.n*.015+(m.B?1.2:0);if(c<1.05&&(m.v>10||m.B))s2-=.7;if(few===1&&m.t==='1')s2+=1.4-m.v*.09;if(few===2&&m.t==='2')s2+=.8-m.v*.05;if(mate===nx&&G.h[mate].length===1&&m.t==='1')s2-=1.6-m.v*.1}
  else{if(m.v>11&&!m.B&&last.v<7&&few>5)s2+=.45;if(m.B)s2+=few>6&&c>1.6?1.1:few>2&&c>1.6?.45:0;if(few===1&&m.t==='1')s2-=m.v*.05;if(c<1.05)s2-=.8}
  if(s2<bs){bs=s2;best=m}}
 if(!last)return best.c;
 // against the partner only to go on cheaply; against the other side the more so the fewer cards it has
 if(!foe(last.by)){if(best.B||bs>.9&&(last.v>7||best.v>9||last.n>4||nx===lord&&best.v<last.v+1&&last.v>5))return null;return bs<c0-.55?best.c:null}
 return bs<c0+(few<3?1.6:few<6?.55:few<9?.12:-.12)?best.c:null}
