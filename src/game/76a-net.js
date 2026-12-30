// ───────── Boats over the internet ───────── for every copy of the game outside Claude. One line to a small server per boat (see server/)
// The game's own address runs the server too. LIVE turns to 1 once that address works: the old address then gets friends mode and offers to move saves over
const NEW_HOME='https://bigbight.app',LIVE=0;
const NET={at:window.claude?'':/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?`ws://${location.hostname}:8787`:/(^|\.)(bigbight\.app|workers\.dev)$/.test(location.hostname)?'wss://'+location.host:LIVE?NEW_HOME.replace('http','ws'):'',ws:null,up:0,code:'',host:0,max:4,id:0,me:{},sent:{},crew:new Map(),list:[],board:0,want:'',msg:'',n:0,since:0,tm:0,heard:0,hear:null};
const netOk=()=>!!NET.at,ABC='abcdefghjkmnpqrstuvwxyz23456789',newCode=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(b=>ABC[b%31]).join('');
const codeIn=s=>String(s||'').toLowerCase().replace(/^.*#boat-/,'').replace(/[^a-z0-9]/g,'').slice(0,5),codeOk=c=>/^[a-hj-km-np-z2-9]{5}$/.test(c),codeUp=()=>(NET.code||M.bt||'').toUpperCase();
const netKey=(()=>{let k='';return()=>{if(k)return k;const K='big-bight-key';try{k=sessionStorage.getItem(K)||''}catch{}if(k.length<16){k=newCode()+newCode()+newCode()+newCode();try{sessionStorage.setItem(K,k)}catch{}}return k}})();
// your own boat keeps one code for good, so friends find it again next time. The key lets you back on it after the browser was closed
const myBoatKey=()=>{if(!S.bk||S.bk.length<16){S.bk=newCode()+newCode()+newCode()+newCode();save()}return S.bk},myCode=()=>{if(!codeOk(S.bc||'')){S.bc=newCode();save()}return S.bc};
const inviteUrl=()=>(LIVE&&/github\.io$/.test(location.hostname)?NEW_HOME+'/':location.href.split(/[?#]/)[0])+'#boat-'+NET.code;
// the same shape the Claude version hands out, so the rest of the game cannot tell them apart
const netRoom={peers:()=>NET.list,presence(o){NET.me=o;if(o.bt){const first=!NET.board;NET.board=1;netSend();if(first)netNews()}else if(NET.board)netQuit();return Promise.resolve()}};
function netNews(){NET.list=[...NET.crew].map(([id,p])=>({peer:'p'+id,by:null,kind:'viewer',sameTab:id===NET.id,presence:id===NET.id&&NET.me.bt===NET.code?{...NET.me,j:p.j,aw:0}:/* without a line of your own the others are the ones you can not reach: what they did last does not go on for minutes */NET.dark&&id!==NET.id?{...p,aw:1}:p}));NET.hear?.();
 if(NET.want){const b=boatsOut().find(x=>x.bt===NET.want);if(b){NET.want='';netSay('');joinBoat(b.bt);if(!M.bt&&!LTS.jn)netQuit()}else if(NET.up)netSay(tr('Found the boat. You hop on as soon as the captain casts off.','找到船了，船长一出发你就上船。'))}
 inviteChip()}
// only what changed goes out, and nothing about how you stand while there is nobody to see it
const STAND=['y','a','r','md'];
function netSend(){const o=NET.me;if(!NET.up||o.bt!==NET.code||/* no signal: what is waiting goes first, and the newest later, not every step in between */NET.ws?.bufferedAmount>6e3)return;const alone=NET.list.every(p=>p.sameTab||p.presence.aw),d={};let n=0;for(const k in o){if(k==='j'||alone&&STAND.includes(k))continue;const s=JSON.stringify(o[k]);if(NET.sent[k]!==s){NET.sent[k]=s;d[k]=o[k];n++}}if(n)netPut(d)}
const netPut=d=>{try{NET.ws?.readyState===1&&NET.ws.send(JSON.stringify(d))}catch{}};
function netOpen(code,host,max=4){netDrop();Object.assign(NET,{code,host,max,crew:new Map(),list:[],board:0,n:0,since:0,dark:0,want:host?'':code});netDial()}
function netDrop(){clearTimeout(NET.tm);const w=NET.ws;NET.ws=null;NET.up=0;NET.sent={};if(w){w.onclose=w.onmessage=null;try{w.close(1000)}catch{}}}
function netQuit(){netPut({bye:1});netDrop();Object.assign(NET,{code:'',board:0,want:'',crew:new Map(),list:[]});NET.hear?.();inviteChip()}
function netDial(){clearTimeout(NET.tm);if(!NET.code)return;const old=NET.ws;NET.ws=null;if(old){old.onclose=old.onmessage=null;try{old.close()}catch{}}
 let w;try{w=new WebSocket(`${NET.at}/boat/${NET.code}?key=${NET.host&&NET.code===S.bc?myBoatKey():netKey()}&make=${NET.host}&max=${NET.max}${NET.open?'&open='+NET.open:''}`)}catch{return netLost()}
 NET.ws=w;w.onclose=()=>{if(NET.ws===w){NET.ws=null;netLost()}};setTimeout(()=>{if(NET.ws===w&&w.readyState===0)w.close()},9000);
 w.onmessage=e=>{NET.heard=Date.now();if(e.data==='pong')return;let d;try{d=JSON.parse(e.data)}catch{return}if(d.no)return netNo(d.no);
  if(d.hi){const again=NET.since&&NET.board;Object.assign(NET,{up:1,id:d.hi,n:0,since:0,dark:0,sent:{},crew:new Map(Object.entries(d.crew||{}).map(([i,p])=>[+i,p]))});if(NET.host&&d.max!==NET.max)netPut({max:NET.max});if(again)feed(tr('Back in touch with your boat','已重新连上你的船'));netNews();netSend();return}
  if(d.u)for(const i in d.u)NET.crew.set(+i,{...NET.crew.get(+i),...d.u[i]});if(d.x)NET.crew.delete(d.x);netNews();netSend()}}
function netLost(){const now=Date.now();NET.up=0;NET.sent={};NET.lost=now;if(!NET.since){NET.since=now;setTimeout(()=>{if(NET.since===now&&!NET.up&&NET.board&&!NET.dark){NET.dark=1;netNews()}},5000)}NET.n++;
 if(!NET.board&&!NET.host&&NET.n>3){netQuit();return netSay(tr('Can’t reach the boat right now. Check your signal and try again. You can still fish solo.','暂时连不上船。检查一下网络再试，也可以先自己钓。'),1)}
 if(NET.board&&NET.n===3)feed(tr('Lost touch with your boat. Trying again…','和船失去联系，正在重连…'));
 if(now-NET.since>18e4&&!document.hidden){say(G.on?tr('No signal to your friends. You are fishing solo now.','连不上朋友了，现在是你自己在钓。'):tr('No signal to the boat server. Pick “Friends can join” again when you have one.','连不上服务器。有信号后再选一次“朋友可以加入”。'),1);leaveBoat();netQuit();if(open==='trip')renderPanel();return}
 NET.tm=setTimeout(netDial,Math.min(15e3,400*2**Math.min(6,NET.n-1)));inviteChip()}
function netNo(n){const was=NET.board;if(opNext(n))return;/* while the signal comes and goes, a call of ours from before can arrive after the newer one and take the seat from it. That is still us: call once more instead of leaving the boat */if(n===4410&&was&&NET.lost&&Date.now()-NET.lost<9e4){NET.lost=0;netDrop();NET.tm=setTimeout(netDial,1200);return}/* the server took our waiting messages for a flood: the seat is kept, so call again instead of leaving the friends */if(n===4400&&was&&(NET.rude=(NET.rude||[]).filter(t=>Date.now()-t<12e4)).length<4){NET.rude.push(Date.now());netDrop();NET.since=NET.since||Date.now();NET.tm=setTimeout(netDial,900*NET.rude.length);return}if(n===4409&&NET.host&&!was){M.bt=newCode();netOpen(M.bt,1,NET.max);return inviteChip()}
 // your phone slept at the dock and the seat ran out: take the same code again
 if(n===4404&&NET.host&&!was&&M.bt)return netOpen(M.bt,1,NET.max);
 const t=n===4429?tr('That boat is full.','那条船满员了。'):n===4403?tr('The captain took you off this boat.','船长把你请下了这条船。'):n===4410?tr('You opened this boat somewhere else.','你在别处打开了这条船。'):n===4404?was?tr('That boat already went home. You are fishing solo now.','那条船已经回港了，现在是你自己在钓。'):tr('No boat with that code. Check it with your friend. A boat goes home when everyone leaves.','没有找到这个船号。跟朋友核对一下，大家都下船后船就回港了。'):tr('The boat server hung up. Try again in a moment.','服务器断开了，稍后再试。');
 netDrop();if(M.bt)leaveBoat();else netQuit();NET.code='';was?say(t,1):netSay(t,1);if(open==='trip')renderPanel()}
function netSay(t,bad){NET.msg=t;NET.bad=bad;const e=$('nst');if(e){e.textContent=t;e.hidden=!t}else if(t)say(t,bad)}
function netJoin(c){c=codeIn(c);if(!codeOk(c))return netSay(tr('A boat code has five letters and numbers.','船号是五位字母和数字。'),1);if(G.on)return;if(M.bt)netHome();netSay(tr('Calling the boat…','正在呼叫…'));netOpen(c,0)}
async function invite(){const P=PLACES[G.on?G.P.id:S.place],me=tidy(S.nick),t=tr(`${me?me+'’s':'My'} boat is at ${P.n}. Hop on with code ${codeUp()}`,`${me||'我'}的船在${P.s||P.n}，船号 ${codeUp()}，快上船`);
 try{if(navigator.share)return await navigator.share({title:document.title,text:t,url:inviteUrl()})}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t+' '+inviteUrl());say(tr('Invite copied. Paste it to a friend.','邀请已复制，发给朋友吧。'))}catch{say(tr(`Your boat code is ${codeUp()}`,`你的船号是 ${codeUp()}`))}}
// the button on the water: your code for as long as there is a seat left, small once somebody is aboard
function inviteChip(){const b=$('inv');if(!b)return;const n=aboard().length,on=netOk()&&!!M.bt&&G.on&&n<seatsOn();b.hidden=!on;if(on){b.classList.toggle('few',n>1);b.textContent=!NET.up?tr(`${codeUp()}: no signal`,`${codeUp()}：没信号`):n>1?`${codeUp()} ${n}/${seatsOn()}`:tr(`Invite friends: ${codeUp()}`,`邀请朋友：${codeUp()}`)}codeRow()}
// ── the code is there as soon as you say friends can join, so it can go out before the boat does ──
// your boat waits at the dock under its code, and anyone who joins early hops on when you cast off
function netHome(){M.bt=null;netQuit()}
function netWant(){if(!netOk()||!M.on||G.on)return;const n=seatsOn();if(M.want&&n>1){if(!M.bt){if(NET.want)netQuit();openBoat();setTimeout(()=>$('tcode')?.scrollIntoView({block:'center',behavior:'smooth'}),80)}else if(NET.max!==n){NET.max=n;netPut({max:n})}}else if(M.bt)netHome()}
// every way of leaving the dock comes through here
function netCast(){if(NET.want)netQuit();netWant();if(!netOk()&&M.on&&M.want&&!M.bt)openBoat()}
const codeWords=()=>{const n=NET.list.filter(p=>!p.sameTab&&!pz(p).aw).length;return!NET.up?tr('Getting the boat ready…','正在备船…'):n?tr(`${n} waiting for you to cast off`,`${n} 个朋友在等你出发`):tr('Send it now. Friends hop on when you cast off.','现在就可以发给朋友，你一出发他们就上船。')};
function codeHtml(){const n=seatsOn();if(n<2)return`<p class="note" style="margin-top:7px">${tr('A kayak has one seat. Pick another boat above to bring friends.','皮划艇只能坐一个人。想带朋友，在上面换一条船。')}</p>`;return`<div class="rows" style="margin-top:7px"><div class="row on"><div><b id="tcode" style="font:700 30px/1.1 var(--cond);letter-spacing:.08em;user-select:text;-webkit-user-select:text">${codeUp()}</b><small id="tcodew">${codeWords()}</small></div><button class="go" id="tinv">${tr('Invite','邀请')}</button></div></div><p class="note" style="margin-top:7px">${tr(`Your boat code, for up to ${n} people. ${boatFor(PLACES[S.place])==='party'?'':'You are the captain, so you pick the spots.'}`,`这是你的船号，最多 ${n} 人。${boatFor(PLACES[S.place])==='party'?'':'你是船长，钓点由你决定。'}`)}</p>`}
function codeRow(){const c=$('tcode');if(!c)return;c.textContent=codeUp();$('tcodew').textContent=codeWords()}
document.addEventListener('click',e=>{if(e.target.closest?.('#tinv'))invite()});
// the friends part of the crew page
function netPanel(){const w=el('div'),L=el('div','rows'),i=el('input');w.append(el('h3','',tr('Fish together','一起钓鱼')));L.style.margin='9px 0 8px';
 i.id='nick';i.maxLength=16;i.placeholder=tr('Your name on the boat','你在船上的名字');i.setAttribute('aria-label',i.placeholder);i.value=tidy(S.nick);i.autocomplete='off';i.oninput=()=>{S.nick=tidy(i.value);save();pub()};w.append(i);
 const row=(big,a,b,g)=>{const r=el('div','row'),m=el('div');m.append(typeof a==='string'?el('b','',a):a);if(b)m.append(el('small','',b));r.append(el('span','big',big),m,g||'');L.append(r)};
 if(M.bt){const g=el('button','go',tr('Invite','邀请'));g.onclick=invite;row(String(aboard().length||1),tr(`Boat code ${codeUp()}`,`船号 ${codeUp()}`),aboard().map(p=>p.sameTab?tr('You','你'):nameOf(p)).join(tr(', ','、'))||codeWords(),g)}
 if(G.on&&!M.bt&&S.trip?.cap)row('+',tr('Bring friends aboard','叫朋友上船'),tr('The captain runs this trip. Next time, pick “Friends can join” before you cast off.','这趟由船长带队。下次出发前选“朋友可以加入”。'));else if(G.on&&!M.bt&&!TC.on&&!MG.on&&seatsOn()>1){const g=el('button','go',tr('Get a code','生成船号'));g.onclick=()=>{snd.click();openBoat();pub();renderCrew($('pbody'))};row('+',tr('Bring friends aboard','叫朋友上船'),tr('Your trip goes on, and friends can hop on with the code.','行程照常，朋友凭船号上船。'),g)}
 if(!G.on){const c=el('input'),g=el('button','go',tr('Join','加入')),h=el('button','go',tr('Open a boat','开一条船'));c.id='bcode';c.maxLength=60;c.placeholder=tr('Boat code','船号');c.setAttribute('aria-label',c.placeholder);c.autocomplete='off';c.autocapitalize='characters';c.spellcheck=false;c.value=(NET.link||NET.want||'').toUpperCase();c.onkeydown=e=>{if(e.key==='Enter')g.click()};g.onclick=()=>{snd.on();c.blur();netJoin(c.value)};row('#',c,tr('Got a code from a friend? Type it here.','朋友给了船号？在这里输入。'),g);h.dataset.host=1;if(!M.bt)row('+',tr('Be the captain','当船长'),tr('Pick the place and the boat, then send your friends the code.','选地点和船，再把船号发给朋友。'),h)}
 w.append(L);const s=el('p','note',NET.msg);s.id='nst';s.setAttribute('role','status');s.hidden=!NET.msg;s.style.margin='0 0 20px';w.append(s);return w}
// someone tapped an invite
function fromInvite(){const c=codeIn(location.hash);history.replaceState(null,'',location.pathname+location.search);if(!netOk()||!codeOk(c))return;if(G.on)return say(tr('Head in first, then open the invite again.','先回港，再打开邀请。'));NET.link=c;NET.msg='';panel('friends')}
function netWatch(){addEventListener('hashchange',()=>/^#boat-/.test(location.hash)&&fromInvite());
 // a phone that loses its signal is told nothing: the line only goes quiet. Twenty-five seconds without an answer and we hang up ourselves, because a close on a dead line can take minutes to be reported
 const cut=()=>{const w=NET.ws;NET.ws=null;if(w){w.onclose=w.onmessage=null;try{w.close()}catch{}}netLost()};let beat=0;
 setInterval(()=>{if(!NET.up)return;if(Date.now()-NET.heard>25e3)return cut();try{NET.ws.send('ping')}catch{}/* the boat server counts who has gone quiet when somebody says something: two people sitting still would never notice */if(++beat%2&&!document.hidden&&NET.list.length>1)netPut({hb:1})},1e4);
 addEventListener('offline',()=>{if(NET.up)cut()});addEventListener('online',()=>{if(NET.code&&!NET.up){NET.n=0;netDial()}});
 document.addEventListener('visibilitychange',()=>{if(!NET.code)return;if(document.hidden)return netPut({zz:1});NET.since=0;NET.n=0;if(NET.ws?.readyState===1){NET.heard=Date.now();netPut({zz:0});try{NET.ws.send('ping')}catch{}setTimeout(()=>{if(NET.up&&Date.now()-NET.heard>3500){const w=NET.ws;NET.ws=null;w.onclose=w.onmessage=null;try{w.close()}catch{}NET.up=0;netDial()}},4000)}else netDial()})}
