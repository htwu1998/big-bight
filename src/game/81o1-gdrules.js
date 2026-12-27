// ───────── Guandan, the rules ───────── two decks, two against two, 27 cards each. A card is 0 to 107: twice 0–51 (rank 2 up to ace + 13 × suit), 52 the small joker, 53 the big one
// L is the level, a rank 0 to 12: its cards stand above the ace, and the two of hearts are wild. Nothing here draws or waits, so it can be tested on its own
const gdJ=c=>c%54>51?c%54-51:0,gdR=c=>c%54%13,gdS=c=>c%54/13|0,gdPr=(r,L)=>r===L?13:r,gdP=(c,L)=>gdJ(c)?13+gdJ(c):gdPr(gdR(c),L),gdWild=(c,L)=>!gdJ(c)&&gdR(c)===L&&gdS(c)===1,gdSort=(H,L)=>H.sort((a,b)=>gdP(b,L)-gdP(a,L)||gdS(a)-gdS(b)||a-b);
// a window of k ranks in a row that ends at t. The ace also stands below the two
const gdRow=(t,k)=>Array.from({length:k},(_,i)=>(t-k+1+i+13)%13);
// what a set of cards can be: t = 1 2 3 32 5 222 33 or bomb, v = how high, B = the size of a bomb (a straight flush lies between five and six alike, four jokers above all). The strongest reading comes first
function gdKinds(C,L){const n=C.length,W=C.filter(c=>gdWild(c,L)),w=W.length,N=C.filter(c=>!gdWild(c,L)),J=N.filter(gdJ),O=[],R=[...new Set(N.filter(c=>!gdJ(c)).map(gdR))],k=r=>N.filter(c=>!gdJ(c)&&gdR(c)===r).length,add=(t,v,B=0)=>O.push({t,v,B,n});if(!n)return O;
 if(J.length){if(n===1)add('1',13+gdJ(J[0]));if(n===2&&J.length===2&&gdJ(J[0])===gdJ(J[1]))add('2',13+gdJ(J[0]));if(n===4&&J.length===4)add('bomb',0,99);if(n===5&&J.length===2&&gdJ(J[0])===gdJ(J[1])&&R.length<2&&(!R.length||k(R[0])+w===3)&&R.length)add('32',gdPr(R[0],L));return O}
 if(R.length<2){const v=gdPr(R[0]??L,L);if(n<4)add(String(n),v);else if(n<11)add('bomb',v,n)}
 const fit=(t,q,m)=>{const S2=gdRow(t,q);return R.every(r=>S2.includes(r)&&k(r)<=m)};
 if(n===5){if(R.length===2)for(const [a,b] of [[R[0],R[1]],[R[1],R[0]]])if(k(a)<4&&k(b)<3)add('32',gdPr(a,L));const f=N.every(c=>gdS(c)===gdS(N[0]));for(let t=3;t<13;t++)if(fit(t,5,1))f?add('bomb',t,5.5):add('5',t)}
 if(n===6){for(let t=1;t<13;t++)if(fit(t,3,2))add('222',t);for(let t=0;t<13;t++)if(fit(t,2,3))add('33',t)}
 return O.sort((a,b)=>b.B-a.B||b.v-a.v)}
const gdBeats=(a,b)=>!b||(a.B!==b.B&&(a.B||b.B)?a.B>b.B:a.t===b.t&&a.v>b.v);
// the reading that beats what lies there, if there is one
const gdRead=(C,L,last)=>gdKinds(C,L).find(k=>gdBeats(k,last))||null;
// every sensible play from a hand: natural cards first, wild ones only where something is missing
function gdMoves(H,L,last){const W=H.filter(c=>gdWild(c,L)),by=Array.from({length:13},()=>[]),J=[[],[]],O=[];for(const c of H)if(gdJ(c))J[gdJ(c)-1].push(c);else if(!gdWild(c,L))by[gdR(c)].push(c);
 const put=(c,t,v,B=0)=>{const k={t,v,B,n:c.length,c};if(gdBeats(k,last))O.push(k)},get=(P)=>{const c=[];let w=0;for(const [r,k] of P){c.push(...by[r].slice(0,k));w+=Math.max(0,k-by[r].length)}return w<=W.length?[...c,...W.slice(0,w)]:null},want=t=>!last||last.t===t;
 for(let k=1;k<4;k++)if(want(String(k))){for(let r=0;r<13;r++){if(!by[r].length&&!(r===L&&W.length>=k))continue;const c=get([[r,k]]);if(c)put(c,String(k),gdPr(r,L))}if(k<3)J.forEach((j,i)=>j.length>=k&&put(j.slice(0,k),String(k),14+i))}
 if(want('32'))for(let a=0;a<13;a++)if(by[a].length&&(!last||last.B||gdPr(a,L)>last.v)){for(let b=0;b<13;b++)if(b!==a&&by[b].length){const c=get([[a,3],[b,2]]);if(c)put(c,'32',gdPr(a,L))}const c=get([[a,3]]);if(c)for(const j of J)if(j.length>1)put([...c,...j],'32',gdPr(a,L))}
 for(const [t,q,m,a] of [['5',5,1,3],['222',3,2,1],['33',2,3,0]])if(want(t))for(let i=a;i<13;i++){const P=gdRow(i,q).map(r=>[r,m]);if(P.some(([r])=>!by[r].length)&&t!=='5')continue;const c=get(P);if(!c||c.length!==q*m)continue;if(t==='5'){const N=c.filter(x=>!gdWild(x,L));if(N.every(x=>gdS(x)===gdS(N[0]))){const d=N.findIndex(x=>by[gdR(x)].some(y=>gdS(y)!==gdS(x)));if(d<0)continue;const x=N[d];c[c.indexOf(x)]=by[gdR(x)].find(y=>gdS(y)!==gdS(x))}}put(c,t,i)}
 for(let r=0;r<13;r++)if(by[r].length)for(let k=4;k<=by[r].length+W.length;k++)if(k>=by[r].length||k<=by[r].length)put(get([[r,k]]),'bomb',gdPr(r,L),k);
 for(let s=0;s<4;s++)for(let t=3;t<13;t++){const c=[];let w=0;for(const r of gdRow(t,5)){const q=by[r].find(x=>gdS(x)===s);q!==undefined?c.push(q):w++}if(c.length&&w<=W.length)put([...c,...W.slice(0,w)],'bomb',t,5.5)}
 if(J[0].length+J[1].length===4)put([...J[0],...J[1]],'bomb',0,99);return O}
// about how many turns a hand still needs. Bombs and the highest cards cost little, since they bring the lead back
const GDM=new Map();
function gdTurns(H,L){if(!H.length)return 0;const n=Array(16).fill(0);let w=0;for(const c of H)gdWild(c,L)?w++:gdJ(c)?n[13+gdJ(c)]++:n[gdR(c)]++;if(w===H.length)return 1;const base=()=>{let T=0,P=0,s=0;for(let r=0;r<16;r++){const k=n[r];if(!k)continue;const hi=r>13?1:r===L?.8:r===12?.5:0;if(k>3)s+=.2;else if(k===3)T+=1-.2*hi+(12-Math.min(r,12))*.012;else if(k===2){P++;s-=.35*hi}else s+=1-.6*hi+(12-Math.min(r,12))*.018}return s+T+Math.max(0,P-T)};
 const V=[];for(let t=3;t<13;t++)V.push([gdRow(t,5),1]);for(let t=1;t<13;t++)V.push([gdRow(t,3),2]);for(let t=0;t<13;t++)V.push([gdRow(t,2),3]);
 const go=(i,d)=>{const key=L+':'+i+':'+d+':'+n.join('');const m=GDM.get(key);if(m!==undefined)return m;let b=base();if(d)for(let j=i;j<V.length;j++){const [R,m]=V[j];if(R.some(r=>n[r]<m||n[r]>3))continue;for(const r of R)n[r]-=m;b=Math.min(b,1+go(j,d-1));for(const r of R)n[r]+=m}if(GDM.size>60000)GDM.clear();GDM.set(key,b);return b};return Math.max(.2,go(0,3)-.5*w)}
// ── a hand ── h = the four hands, turn, last = what has to be beaten (with by), out = who is done, in order. Seats 0 and 2 play together, and so do 1 and 3
function gdNew(seed,L){const r=mjRnd(seed),d=Array.from({length:108},(_,i)=>i);for(let i=107;i>0;i--){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}return{L,h:[0,1,2,3].map(s=>gdSort(d.slice(s*27,s*27+27),L)),turn:r()*4|0,last:null,out:[],n:0}}
const gdIn=(G,s)=>G.h[s].length>0,gdTake=(G,s,C)=>{G.h[s]=G.h[s].filter(c=>!C.includes(c))};
// tribute: the last one gives the best card to the first, and gets one back that is no higher than a ten. When both partners came last, both give. Two big jokers among those who give, and nobody has to
function gdTrib(G,ord){const two=(ord[0]+2)%4===ord[1],A=two?[ord[2],ord[3]]:[ord[3]];if(A.reduce((n,s)=>n+G.h[s].filter(c=>gdJ(c)===2).length,0)===2){G.turn=ord[0];return null}const best=s=>G.h[s].filter(c=>!gdWild(c,G.L)).reduce((a,b)=>gdP(b,G.L)>gdP(a,G.L)?b:a),X=A.map(s=>({s,c:best(s)}));if(two){const d=gdP(X[1].c,G.L)-gdP(X[0].c,G.L);if(d>0||!d&&(ord[0]+1)%4===X[1].s)X.reverse()}X.forEach((x,i)=>{x.to=ord[i];gdTake(G,x.s,[x.c]);G.h[x.to].push(x.c);gdSort(G.h[x.to],G.L)});G.turn=X[0].s;return X}
const gdBackOk=(G,s)=>{const f=G.h[s].filter(c=>!gdJ(c)&&gdR(c)<9&&gdR(c)!==G.L);return f.length?f:[G.h[s][G.h[s].length-1]]};
function gdBack(G,x,c){gdTake(G,x.to,[c]);G.h[x.s].push(c);gdSort(G.h[x.s],G.L)}
// one turn: cards, or null to pass. Answers with what was played, and says when the trick or the hand is over
function gdPlay(G,C){const s=G.turn;let k=null;if(C){k=gdRead(C,G.L,G.last);if(!k||!C.every(c=>G.h[s].includes(c))||new Set(C).size!==C.length)return null;gdTake(G,s,C);G.last={...k,c:C,by:s};if(!gdIn(G,s))G.out.push(s)}else if(!G.last)return null;G.n++;const r={s,k,trick:0,end:0};if(G.out.length>2||G.out.length===2&&(G.out[0]+2)%4===G.out[1]){for(let q=0;q<4;q++)if(!G.out.includes(q)&&G.out.length===2&&(G.out[0]+2)%4===G.out[1])continue;G.ord=[...G.out,...[0,1,2,3].filter(q=>!G.out.includes(q)).sort((a,b)=>G.h[a].length-G.h[b].length||(a+(G.s0||0))%4-(b+(G.s0||0))%4)];r.end=1;G.turn=-1;return r}
 let q=s;for(;;){q=(q+1)%4;if(q===G.last.by){r.trick=1;G.turn=gdIn(G,q)?q:(q+2)%4;r.wind=!gdIn(G,q);G.last=null;break}if(gdIn(G,q)){G.turn=q;break}}return r}
// how many levels the winners go up: three for first and second, two for first and third, one for first and last
const gdUp=ord=>[0,3,2,1][ord.indexOf((ord[0]+2)%4)];
// ── what a guest does ── from the own cards and from how many the others still hold
function gdThink(G,s=G.turn){const H=G.h[s],L=G.L,last=G.last,M=gdMoves(H,L,last);if(!M.length)return null;const done=M.filter(m=>m.n===H.length);if(done.length)return done.sort((a,b)=>b.B-a.B)[0].c;
 const p=(s+2)%4,F=[(s+1)%4,(s+3)%4].map(q=>G.h[q].length).filter(Boolean),foe=Math.min(...F),pn=G.h[p].length,now=gdTurns(H,L),mate=last?.by===p,W=c=>c.filter(x=>gdWild(x,L)).length;let best=null,bs=1e9;
 const rest=m=>gdTurns(H.filter(c=>!m.c.includes(c)),L);let N=M;if(N.length>70){N=[...M].sort((a,b)=>a.v-b.v).filter((m,i)=>m.t!=='32'||m.c.slice(3).every(c=>H.filter(x=>gdP(x,L)===gdP(c,L)).length<4))}
 for(const m of N){const r=rest(m);let v=(r-now)*10+m.v*.42-m.n*.25+(m.B?0:W(m.c)*5);if(m.B)v+=r<=1.4?-6:last?(foe<=5?2:foe<=10?9:r<=3?8:19)+(last.B?2:0):24;else if(!last){if(foe===1&&m.t==='1')v+=m.v>14?0:26-m.v;if(foe===2&&m.t==='2')v+=m.v>13?0:18-m.v;if(foe===3&&m.t==='3'||foe===5&&m.n===5)v+=6;if(pn===1&&m.t==='1'||pn===2&&m.t==='2')v-=14}if(mate)v+=m.B?30:(last.v>8||pn<7||last.n>4?16:0)+m.v*.5;if(v<bs){bs=v;best=m}}
 if(!last)return best.c;const by=G.h[last.by].length,stop=mate?-6:by<=4?20:by<=8?12:foe<=8?8:4;return bs<=stop?best.c:null}
// which card goes back after a tribute: the one the hand misses least
const gdBackBest=(G,s)=>gdBackOk(G,s).map(c=>[gdTurns(G.h[s].filter(x=>x!==c),G.L)+gdR(c)*.01,c]).sort((a,b)=>a[0]-b[0])[0][1];
