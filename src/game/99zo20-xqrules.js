// ───────── Xiangqi, the rules and the computer player ───────── (Rick, Dec 29: "add Chinese chess")
// Everything is inside one function that needs nothing from outside: the page uses it for the rules, a worker of its own thinks with it, so the room never stands still while the computer looks for a move
// Board: 90 points, i = row * 9 + column, row 0 is black's back line, row 9 red's. 1 to 7 are red's general, advisor, elephant, horse, chariot, cannon, soldier; 8 to 14 black's. A move is from * 90 + to
const xqEngine=()=>{
const VAL=[0,6000,120,120,270,600,285,30],ST=[12,11,10,9,8,9,10,11,12,0,0,0,0,0,0,0,0,0,0,13,0,0,0,0,0,13,0,14,0,14,0,14,0,14,0,14].concat(Array(18).fill(0),[7,0,7,0,7,0,7,0,7,0,6,0,0,0,0,0,6,0,0,0,0,0,0,0,0,0,0,5,4,3,2,1,2,3,4,5]);
// where a piece stands well, seen from red
const W=[...Array(15)].map(()=>new Int32Array(90));for(let p=1;p<8;p++)for(let i=0;i<90;i++){const r=i/9|0,c=Math.abs(i%9-4),v=VAL[p]+(p===7?(r>4?(r===5?6:0)+(c===0?4:0):[4,52,50,42,30][r]-c*(r?6:0)):p===4?(r===9?-14:r>6?0:r>4?6:r>0?16:2)-c*3+(r===9&&c===3?-4:0):p===5?(r===9?(c===4?-16:0):r<2?8:4)-(r===9?0:c):p===6?(c===0?10:0)+(r>6?2:r<2?6:0)-(r===9?4:0):p===1?(r===9?8-c*4:-20-(9-r)*14):p===2?(r===8?4:0):r===7&&c===0?8:0);W[p][i]=v;W[p+7][89-i]=v}
const HD=[[-2,-1,-1,0],[-2,1,-1,0],[2,-1,1,0],[2,1,1,0],[-1,-2,0,-1],[1,-2,0,-1],[-1,2,0,1],[1,2,0,1]],D4=[[-1,0],[1,0],[0,-1],[0,1]],DX=[[-1,-1],[-1,1],[1,-1],[1,1]];
// every move by the pattern of the piece; whether the own general is left in check is looked at elsewhere. Two generals that see each other: one takes the other
function gen(b,s,cap){const L=[],o=s*7,en=q=>q&&(q>7?1:0)!==s;for(let i=0;i<90;i++){const p=b[i]-o;if(p<1||p>7)continue;const r=i/9|0,c=i%9,to=j=>{const q=b[j];if(q?(q>7?1:0)!==s:!cap)L.push(i*90+j)};
  if(p===5||p===6){for(const [a,e] of D4){let R=r+a,C=c+e,j=0;for(;R>=0&&R<10&&C>=0&&C<9;R+=a,C+=e){const k=R*9+C,q=b[k];if(!j){if(!q){if(!cap)L.push(i*90+k)}else{if(p===5){if(en(q))L.push(i*90+k);break}j=1}}else if(q){if(en(q))L.push(i*90+k);break}}}}
  else if(p===4){for(const [a,e,x,y] of HD){const R=r+a,C=c+e;if(R>=0&&R<10&&C>=0&&C<9&&!b[(r+x)*9+c+y])to(R*9+C)}}
  else if(p===7){const f=s?1:-1,R=r+f;if(R>=0&&R<10)to(R*9+c);if(s?r>4:r<5){if(c>0)to(i-1);if(c<8)to(i+1)}}
  else if(p===3){for(const [a,e] of DX){const R=r+a*2,C=c+e*2;if(R>=0&&R<10&&C>=0&&C<9&&(s?R<5:R>4)&&!b[(r+a)*9+c+e])to(R*9+C)}}
  else{for(const [a,e] of p===2?DX:D4){const R=r+a,C=c+e;if(C>2&&C<6&&(s?R>=0&&R<3:R>6&&R<10))to(R*9+C)}if(p===1){const f=s?1:-1;for(let R=r+f;R>=0&&R<10;R+=f){const q=b[R*9+c];if(q){if(q===(s?1:8))L.push(i*90+R*9+c);break}}}}}return L}
const check=(b,s)=>{const k=s?8:1;return gen(b,1-s,1).some(m=>b[m%90]===k)};
function legal(b,s){return gen(b,s).filter(m=>{const f=m/90|0,t=m%90,q=b[t];if(q===(s?1:8))return false;b[t]=b[f];b[f]=0;const ok=!check(b,s);b[f]=b[t];b[t]=q;return ok})}
// ── looking ahead ── how deep, how many milliseconds, how much luck there is in the choice
let nd=0,end=0,ki=[],hi=new Int32Array(8100);const STOP={};
function sort(b,L,ply){const S=L.map(m=>{const q=b[m%90];return q?1e6+W[q][m%90]*8-VAL[(b[m/90|0]-1)%7+1]:m===ki[ply]?9e5:hi[m]});return L.map((m,i)=>i).sort((x,y)=>S[y]-S[x]).map(i=>L[i])}
function look(b,s,d,al,be,sc,ply){if((++nd&511)===0&&end&&Date.now()>end)throw STOP;const q=d<=0;if(q){if(sc>=be||ply>14)return sc;if(sc>al)al=sc}const L=sort(b,gen(b,s,q),ply),k=s?1:8;for(const m of L)if(b[m%90]===k)return 9000-ply;let best=q?sc:-9000+ply;
 for(const m of L){const f=m/90|0,t=m%90,p=b[f],c=b[t],n=sc+W[p][t]-W[p][f]+(c?W[c][t]:0);b[t]=p;b[f]=0;let v;try{v=-look(b,1-s,d-1,-be,-al,-n,ply+1)}finally{b[f]=p;b[t]=c}if(v>best){best=v;if(v>al){al=v;if(v>=be){if(!c){ki[ply]=m;hi[m]+=d*d}break}}}}return best}
const LV=[[1,400,90],[1,400,90],[4,900,12],[8,1500,5]];
// ban: moves that would lose or draw by going round and round, with their worth
function think(B,s,lv=2,ban=[],rnd=Math.random){const b=Int8Array.from(B),[D,ms,luck]=LV[lv],A=new Map(ban.map(q=>[q[0],q[1]]));let R=legal(b,s).map(m=>({m,v:0,l:(rnd()-.5)*2*luck}));if(!R.length)return -1;let sc=0;for(let i=0;i<90;i++)if(b[i])sc+=(b[i]>7?1:0)===s?W[b[i]][i]:-W[b[i]][i];nd=0;ki=[];hi.fill(0);end=0;const till=Date.now()+ms;let pick=R[0].m;
 for(let d=1;d<=D;d++){let best=-1e9,bm=-1;try{for(const r of R){const f=r.m/90|0,t=r.m%90,p=b[f],c=b[t],n=sc+W[p][t]-W[p][f]+(c?W[c][t]:0);b[t]=p;b[f]=0;let v;try{v=-look(b,1-s,d-1,-1e5,-(best-r.l-1),-n,1)}finally{b[f]=p;b[t]=c}if(A.has(r.m))v=Math.min(v,A.get(r.m));r.v=v+r.l;if(r.v>best){best=r.v;bm=r.m}}}catch(e){if(e!==STOP)throw e;/* what was looked at first is the best of the round before, so a better one is a real find */if(bm>=0)pick=bm;break}
  pick=bm;R.sort((x,y)=>y.v-x.v);if(best>8000||best<-8000)break;end=till;if(Date.now()>till)break}
 return pick}
return{ST,VAL,gen,check,legal,think}};
const XQE=xqEngine();
// ── one game ── a list of numbers like the other board games: version, the four chairs (0 is red, 2 is black), phase (2 playing, 6 over), who won (chair, 4 = a draw), whose turn, why it is over, moves made, moves since a piece was taken, what one side asks of the other, how strong the computer is, the 90 points, the last hundred moves with what they took
const XQN=13,xqNew=(who,lv=2)=>({v:1,who:[who[0],0,who[2],0],ph:2,cur:0,sd:0,res:0,n:0,qt:0,of:0,lv,b:XQE.ST.slice(),h:[]}),xqPack=G=>[G.v,...G.who,G.ph,G.cur,G.sd,G.res,G.n,G.qt,G.of,G.lv,...G.b,...G.h];
function xqOpen(a){if(!Array.isArray(a)||a.length<XQN+90||a.length>XQN+190||!a.every(v=>Number.isSafeInteger(v)&&v>=0))return null;const G={v:a[0],who:a.slice(1,5),ph:a[5],cur:a[6],sd:a[7],res:a[8],n:a[9],qt:a[10],of:a[11],lv:a[12],b:a.slice(XQN,XQN+90),h:a.slice(XQN+90)},c=Array(15).fill(0);for(const p of G.b){if(p>14)return null;c[p]++}for(let p=1;p<8;p++)if(c[p]>[0,1,2,2,2,2,2,5][p]||c[p+7]>[0,1,2,2,2,2,2,5][p]||p===1&&c[1]*c[8]!==1)return null;return(G.ph===2||G.ph===6)&&G.cur<5&&G.sd<2&&G.res<8&&G.of<5&&G.lv<4&&G.who.every(w=>w<200)&&G.h.every(m=>m<121500&&m%8100%90<90)?G:null}
const xqWho=G=>G.ph===2?G.sd*2:-1,xqLast=G=>{const m=G.h.at(-1);return m===undefined?null:[m%8100/90|0,m%8100%90,m/8100|0]};
function xqOver(G,w,why){G.ph=6;G.cur=w;G.res=why;G.of=0}
// back along the moves: did these pieces stand like this before? The third time ends it. If one side did nothing but give check all the while, that side has lost
function xqRound(G){const b=G.b.slice(),k=b.join();let n=0,me=1-G.sd,A=[true,true];for(let i=G.h.length-1,s=me;i>=0;i--,s=1-s){const m=G.h[i],q=m/8100|0,f=m%8100/90|0,t=m%90;if(q)return null;if(A[s]&&!XQE.check(b,1-s))A[s]=false;b[f]=b[t];b[t]=0;if(s!==me&&b.join()===k&&++n===2)return A[me]===A[1-me]?[4,5]:[A[me]?(1-me)*2:me*2,4]}return null}
function xqMove(G,m){const f=m/90|0,t=m%90,q=G.b[t];G.b[t]=G.b[f];G.b[f]=0;G.h.push(q*8100+m);if(G.h.length>100)G.h.shift();G.sd=1-G.sd;G.n++;G.qt=q?0:G.qt+1;G.of=0}
function xqBack(G){const m=G.h.pop();if(m===undefined)return false;const f=m%8100/90|0,t=m%8100%90;G.b[f]=G.b[t];G.b[t]=m/8100|0;G.sd=1-G.sd;G.n=Math.max(0,G.n-1);G.qt=Math.max(0,G.qt-1);return true}
// take back: the last move of that side, and the answer to it
const xqUndo=(G,s)=>{const n=G.sd===s?2:1;if(G.h.length<n)return false;for(let i=0;i<n;i++)xqBack(G);return true};
function xqDo(G,c,m,a){const s=c/2;if(G.ph!==2||s%1||s<0||s>1)return false;
 if(m==='mv'){if(G.sd!==s||!XQE.legal(G.b,s).includes(a))return false;xqMove(G,a);const L=XQE.legal(G.b,G.sd),r=L.length?xqRound(G):null;if(!L.length)xqOver(G,c,XQE.check(G.b,G.sd)?1:2);else if(r)xqOver(G,r[0],r[1]);else if(G.qt>=120)xqOver(G,4,6)}
 else if(m==='rs')xqOver(G,2-c,3);
 else if(m==='un'){if(G.who[2-c]===1){if(!xqUndo(G,s))return false}else{if(G.of||G.h.length<(G.sd===s?2:1))return false;G.of=1+s}}
 else if(m==='dr'){if(G.of||G.who[2-c]<2)return false;G.of=3+s}
 else if(m==='ok'){const o=G.of;if(!o||(o-1)%2===s)return false;G.of=0;if(o>2)xqOver(G,4,7);else xqUndo(G,1-s)}
 else if(m==='no'){if(!G.of)return false;G.of=0}
 else return false;G.v++;return true}
const xqJoin=(G,c,p)=>{if(c%2||G.ph!==2)return false;G.who[c]=p;G.v++;return true},xqLeave=(G,c)=>xqDo(G,c,'rs');
// moves that would close the circle a third time
function xqBan(G){if(G.qt<6)return[];return XQE.legal(G.b,G.sd).flatMap(m=>{const H={...G,b:G.b.slice(),h:G.h.slice()};xqMove(H,m);const r=xqRound(H);return r?[[m,r[0]===4?0:r[0]===G.sd*2?8000:-8000]]:[]})}
