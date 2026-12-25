// ───────── Open party boats ───────── fifteen places at the rail and anybody may come aboard. The harbor (server/src/harbor.js) sends you to a boat with room, or has you take a new one out
// Nobody can write to anybody here: people go by a boat name made from a number, and the four calls are all there is to say
const OP={on:0,busy:0,not:[],tm:0,n:0};
const opPlace=()=>PLACES[S.place].sea&&S.place!=='monica'?S.place:'catalina',opIs=()=>aboard().some(p=>pz(p).hn>=0);
async function opFind(again){if(G.on||OP.busy||!netOk())return;if(!again){OP.not=[];OP.n=0}if(M.bt)netHome();const id=opPlace();OP.busy=1;OP.on=id;clearTimeout(OP.tm);netSay(tr('Looking for a boat with room…','正在找有空位的船…'));let j=null;
 try{const a=new AbortController(),t=setTimeout(()=>a.abort(),9000),r=await fetch(`${bagAt()}/harbor/${id}`,{method:'POST',signal:a.signal,body:JSON.stringify({not:OP.not})});clearTimeout(t);if(r.ok)j=await r.json()}catch{}OP.busy=0;if(!OP.on||G.on)return;
 if(!codeOk(j?.code||'')){OP.on=0;return netSay(tr('Can’t reach the harbor right now. Try again in a moment.','暂时连不上港口，稍后再试。'),1)}
 S.place=id;S.boat='party';OP.n++;
 if(j.make){/* nobody is out yet, so you are the first aboard and others hop on along the way */NET.open=id;M.want=1;M.bt=j.code;M.j=Date.now();M.wasCap=true;M.ct=M.bg=M.sh=M.rq=null;M.n=0;netOpen(j.code,1,BOATS.party.max);OP.on=0;/* one of the five captains runs the trip, so nobody aboard can steer it */CP.go=capPlan();save();netSay('');closePanel(1);openFish();feed(tr('You are first aboard. Others hop on as you go','你是第一个上船的，其他人会陆续上来'));return}
 NET.open='';netOpen(j.code,0);/* a boat that will not leave the dock is not worth the wait */OP.tm=setTimeout(()=>{if(OP.on&&!G.on&&NET.want){OP.not.push(j.code);netQuit();opFind(1)}},4e4)}
// the boat filled up or went home on the way there: ask for the next one
function opNext(n){if(!OP.on||NET.board||G.on||n!==4404&&n!==4429||OP.n>4)return false;const c=NET.code;NET.board=0;netDrop();Object.assign(NET,{code:'',want:'',crew:new Map(),list:[]});if(n===4404&&!OP.not.includes(c+'?')&&OP.n<3){/* the first one aboard may still be on the way */OP.not.push(c+'?');setTimeout(()=>{if(OP.on&&!G.on){OP.n++;netOpen(c,0)}},1800)}else{OP.not.push(c);setTimeout(()=>opFind(1),300)}return true}
{const e=enter;enter=(...a)=>{OP.on=0;clearTimeout(OP.tm);return e(...a)};const q=netHome;netHome=()=>{NET.open='';q()};const l=leaveBoat;leaveBoat=()=>{NET.open='';l()};}
// on the friends page
function opRow(H,btn){const P=PLACES[opPlace()],n=BOATS.party.max,s=H(tr('Open party boat','拼船出海'),`<p class="note">${tr(`Leave from ${P.n} with whoever is around, up to ${n} people. Everyone goes by a boat name, and nobody can write.`,`和正好在线的人一起从${P.n}出发，最多 ${n} 人。大家都用船名，也不能打字。`)}</p>`),k=el('div','btns fr2'),b=btn(tr('Hop on','上船'),()=>opFind());b.id='opgo';k.append(b);s.append(k)}
const opMe=()=>{const h=NET.crew.get(NET.id)?.hn;return h>=0?boatName(h):''};
