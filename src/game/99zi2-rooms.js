// ───────── One room each ───────── (Rick, Dec 29: "about ten real players, one room each, and even a stranger sees that a room is taken. It is given, with the furniture as it was at first")
// The server keeps the list (server/src/hotel.js) and gives everybody a room nobody else has. Without a line the number drawn on this machine stands until the server has been asked. Room 201 is number 0, sixteen on a floor
const HTL={taken:new Set(),t:-1e9,busy:0,on:0},roomIx=n=>(Math.floor(n/100)-2)*16+n%100-1,roomOf=i=>(2+(i>>4))*100+1+(i&15),homeIx=()=>{const i=roomIx(homeNo());return i>=0&&i<320?i:0},HTFL=2;/* how many floors the lift always goes to */
// friends of yours who have a room: the server for friends passes their number on (hr)
function htFriend(n){const f=Object.entries(OL.fr||{}).find(([c,s])=>s?.hr===n&&c!==S.bc);return f?tidy(f[1].nm)||tr('A friend','朋友'):''}
async function htAsk(now){if(HTL.busy||!netOk()||document.hidden||!now&&performance.now()-HTL.t<12e4)return;HTL.busy=1;HTL.t=performance.now();let r=null;try{const a=new AbortController(),t=setTimeout(()=>a.abort(),7000),q=await fetch(`${bagAt()}/hotel/mdr`,{method:'POST',signal:a.signal,body:JSON.stringify({me:myCode(),key:myBoatKey(),want:homeNo()})});clearTimeout(t);r=q.ok?await q.json():null}catch{}HTL.busy=0;if(!r?.room||!Array.isArray(r.taken))return;
 const was=homeNo(),n=num(r.room,201,2116)|0,sig=[...HTL.taken].join();HTL.taken=new Set(r.taken.map(v=>num(v,201,2116)|0));HTL.on=1;if(S.hms.ok!==n||was!==n){S.hms.mdr=n;S.hms.ok=n;save();if(was!==n&&typeof vb!=='undefined'&&vb&&!$('mapv')?.hidden)setChart(vb)}if(typeof MR!=='undefined'&&MR.on&&typeof mrRooms==='function'&&(was!==n||sig!==[...HTL.taken].join()))mrRooms(was!==n)}
// whoever has played before gets theirs right away, somebody new the first time they go home
setTimeout(()=>{if(codeOk(S.bc||'')&&S.hms?.ok!==homeNo())htAsk(1)},6000);
{const g=mrGo;mrGo=()=>{g();htAsk(1)}}
{const f=olMsg;olMsg=()=>({...f(),hr:S.hms?.ok||0})}
