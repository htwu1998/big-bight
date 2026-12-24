// ───────── Boats over the internet ───────── for every copy of the game outside Claude. One line to a small server per boat (see server/)
// The game's own address runs the server too. LIVE turns to 1 once that address works: the old address then gets friends mode and offers to move saves over
const NEW_HOME='https://bigbight.app',LIVE=0;
const NET={at:window.claude?'':/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?`ws://${location.hostname}:8787`:/(^|\.)(bigbight\.app|workers\.dev)$/.test(location.hostname)?'wss://'+location.host:LIVE?NEW_HOME.replace('http','ws'):'',ws:null,up:0,code:'',host:0,max:4,id:0,me:{},sent:{},crew:new Map(),list:[],board:0,want:'',msg:'',n:0,since:0,tm:0,heard:0,hear:null};
const netOk=()=>!!NET.at,ABC='abcdefghjkmnpqrstuvwxyz23456789',newCode=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(b=>ABC[b%31]).join('');
const codeIn=s=>String(s||'').toLowerCase().replace(/^.*#boat-/,'').replace(/[^a-z0-9]/g,'').slice(0,5),codeOk=c=>/^[a-hj-km-np-z2-9]{5}$/.test(c),codeUp=()=>NET.code.toUpperCase();
const netKey=(()=>{let k='';return()=>{if(k)return k;const K='big-bight-key';try{k=sessionStorage.getItem(K)||''}catch{}if(k.length<16){k=newCode()+newCode()+newCode()+newCode();try{sessionStorage.setItem(K,k)}catch{}}return k}})();
const inviteUrl=()=>(LIVE&&/github\.io$/.test(location.hostname)?NEW_HOME+'/':location.href.split(/[?#]/)[0])+'#boat-'+NET.code;
// the same shape the Claude version hands out, so the rest of the game cannot tell them apart
const netRoom={peers:()=>NET.list,presence(o){NET.me=o;if(o.bt)NET.board=1,netSend();else if(NET.board)netQuit();return Promise.resolve()}};
function netNews(){NET.list=[...NET.crew].map(([id,p])=>({peer:'p'+id,by:null,kind:'viewer',sameTab:id===NET.id,presence:id===NET.id&&NET.me.bt===NET.code?{...NET.me,j:p.j,aw:0}:p}));NET.hear?.();
 if(NET.want){const b=boatsOut().find(x=>x.bt===NET.want);if(b){NET.want='';netSay('');joinBoat(b.bt);if(!M.bt)netQuit()}else if(NET.up)netSay(tr('Found the boat. It is still leaving the dock…','找到船了，还在出港，稍等…'))}
 inviteChip()}
// only what changed goes out, and nothing about how you stand while there is nobody to see it
const STAND=['y','a','r','md'];
function netSend(){const o=NET.me;if(!NET.up||o.bt!==NET.code)return;const alone=NET.list.every(p=>p.sameTab||p.presence.aw),d={};let n=0;for(const k in o){if(k==='j'||alone&&STAND.includes(k))continue;const s=JSON.stringify(o[k]);if(NET.sent[k]!==s){NET.sent[k]=s;d[k]=o[k];n++}}if(n)netPut(d)}
const netPut=d=>{try{NET.ws?.readyState===1&&NET.ws.send(JSON.stringify(d))}catch{}};
function netOpen(code,host,max=4){netDrop();Object.assign(NET,{code,host,max,crew:new Map(),list:[],board:0,n:0,since:0,want:host?'':code});netDial()}
function netDrop(){clearTimeout(NET.tm);const w=NET.ws;NET.ws=null;NET.up=0;NET.sent={};if(w){w.onclose=w.onmessage=null;try{w.close(1000)}catch{}}}
function netQuit(){netPut({bye:1});netDrop();Object.assign(NET,{code:'',board:0,want:'',crew:new Map(),list:[]});NET.hear?.();inviteChip()}
function netDial(){clearTimeout(NET.tm);if(!NET.code)return;const old=NET.ws;NET.ws=null;if(old){old.onclose=old.onmessage=null;try{old.close()}catch{}}
 let w;try{w=new WebSocket(`${NET.at}/boat/${NET.code}?key=${netKey()}&make=${NET.host}&max=${NET.max}`)}catch{return netLost()}
 NET.ws=w;w.onclose=()=>{if(NET.ws===w){NET.ws=null;netLost()}};setTimeout(()=>{if(NET.ws===w&&w.readyState===0)w.close()},9000);
 w.onmessage=e=>{NET.heard=Date.now();if(e.data==='pong')return;let d;try{d=JSON.parse(e.data)}catch{return}if(d.no)return netNo(d.no);
  if(d.hi){const again=NET.since&&NET.board;Object.assign(NET,{up:1,id:d.hi,n:0,since:0,sent:{},crew:new Map(Object.entries(d.crew||{}).map(([i,p])=>[+i,p]))});if(again)feed(tr('Back in touch with your boat','已重新连上你的船'));netNews();netSend();return}
  if(d.u)for(const i in d.u)NET.crew.set(+i,{...NET.crew.get(+i),...d.u[i]});if(d.x)NET.crew.delete(d.x);netNews();netSend()}}
function netLost(){const now=Date.now();NET.up=0;NET.sent={};NET.since||=now;NET.n++;
 if(!NET.board&&!NET.host&&NET.n>3){netQuit();return netSay(tr('Can’t reach the boat right now. Check your signal and try again. You can still fish solo.','暂时连不上船。检查一下网络再试，也可以先自己钓。'),1)}
 if(NET.board&&NET.n===3)feed(tr('Lost touch with your boat. Trying again…','和船失去联系，正在重连…'));
 if(now-NET.since>18e4&&!document.hidden){say(tr('No signal to your friends. You are fishing solo now.','连不上朋友了，现在是你自己在钓。'),1);return M.bt?leaveBoat():netQuit()}
 NET.tm=setTimeout(netDial,Math.min(15e3,400*2**Math.min(6,NET.n-1)));inviteChip()}
function netNo(n){const was=NET.board;if(n===4409&&NET.host&&!was){M.bt=newCode();return netOpen(M.bt,1,NET.max)}
 const t=n===4429?tr('That boat is full.','那条船满员了。'):n===4410?tr('You opened this boat somewhere else.','你在别处打开了这条船。'):n===4404?was?tr('That boat already went home. You are fishing solo now.','那条船已经回港了，现在是你自己在钓。'):tr('No boat with that code. Check it with your friend. A boat goes home when everyone leaves.','没有找到这个船号。跟朋友核对一下，大家都下船后船就回港了。'):tr('The boat server hung up. Try again in a moment.','服务器断开了，稍后再试。');
 netDrop();if(M.bt)leaveBoat();else netQuit();NET.code='';was?say(t,1):netSay(t,1)}
function netSay(t,bad){NET.msg=t;NET.bad=bad;const e=$('nst');if(e){e.textContent=t;e.hidden=!t}else if(t)say(t,bad)}
function netJoin(c){c=codeIn(c);if(!codeOk(c))return netSay(tr('A boat code has five letters and numbers.','船号是五位字母和数字。'),1);if(M.bt||G.on)return;netSay(tr('Calling the boat…','正在呼叫…'));netOpen(c,0)}
async function invite(){const P=PLACES[G.on?G.P.id:S.place],me=tidy(S.nick),t=tr(`${me?me+'’s':'My'} boat is at ${P.n}. Hop on with code ${codeUp()}`,`${me||'我'}的船在${P.s||P.n}，船号 ${codeUp()}，快上船`);
 try{if(navigator.share)return await navigator.share({title:document.title,text:t,url:inviteUrl()})}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t+' '+inviteUrl());say(tr('Invite copied. Paste it to a friend.','邀请已复制，发给朋友吧。'))}catch{say(tr(`Your boat code is ${codeUp()}`,`你的船号是 ${codeUp()}`))}}
// a small button while you wait for the first friend
function inviteChip(){const b=$('inv');if(!b)return;const on=netOk()&&!!M.bt&&NET.host&&NET.up&&G.on&&aboard().length<2;b.hidden=!on;if(on)b.textContent=tr(`Invite friends: ${codeUp()}`,`邀请朋友：${codeUp()}`)}
// the friends part of the crew page
function netPanel(){const w=el('div'),L=el('div','rows'),i=el('input');w.append(el('h3','',tr('Fish together','一起钓鱼')));L.style.margin='9px 0 8px';
 i.id='nick';i.maxLength=16;i.placeholder=tr('Your name on the boat','你在船上的名字');i.setAttribute('aria-label',i.placeholder);i.value=tidy(S.nick);i.autocomplete='off';i.oninput=()=>{S.nick=tidy(i.value);save();pub()};w.append(i);
 const row=(big,a,b,g)=>{const r=el('div','row'),m=el('div');m.append(typeof a==='string'?el('b','',a):a);if(b)m.append(el('small','',b));r.append(el('span','big',big),m,g);L.append(r)};
 if(M.bt){const g=el('button','go',tr('Invite','邀请'));g.onclick=invite;row(String(aboard().length||1),tr(`Boat code ${codeUp()}`,`船号 ${codeUp()}`),aboard().map(p=>p.sameTab?tr('You','你'):nameOf(p)).join(tr(', ','、')),g)}
 else if(!G.on){const c=el('input'),g=el('button','go',tr('Join','加入')),h=el('button','go',tr('Open a boat','开一条船'));c.id='bcode';c.maxLength=60;c.placeholder=tr('Boat code','船号');c.setAttribute('aria-label',c.placeholder);c.autocomplete='off';c.autocapitalize='characters';c.spellcheck=false;c.value=(NET.link||NET.want||'').toUpperCase();c.onkeydown=e=>{if(e.key==='Enter')g.click()};g.onclick=()=>{snd.on();c.blur();netJoin(c.value)};row('#',c,tr('Got a code from a friend? Type it here.','朋友给了船号？在这里输入。'),g);h.dataset.host=1;row('+',tr('Be the captain','当船长'),tr('Pick the place and the boat, then send your friends the code.','选地点和船，再把船号发给朋友。'),h)}
 w.append(L);const s=el('p','note',NET.msg);s.id='nst';s.setAttribute('role','status');s.hidden=!NET.msg;s.style.margin='0 0 20px';w.append(s);return w}
// someone tapped an invite
function fromInvite(){const c=codeIn(location.hash);history.replaceState(null,'',location.pathname+location.search);if(!netOk()||!codeOk(c)||M.bt)return;if(G.on)return say(tr('Head in first, then open the invite again.','先回港，再打开邀请。'));NET.link=c;NET.msg='';panel('crew')}
function netWatch(){addEventListener('hashchange',()=>/^#boat-/.test(location.hash)&&fromInvite());
 setInterval(()=>{if(!NET.up)return;if(Date.now()-NET.heard>45e3)return NET.ws?.close();try{NET.ws.send('ping')}catch{}},2e4);
 document.addEventListener('visibilitychange',()=>{if(!NET.code)return;if(document.hidden)return netPut({zz:1});NET.since=0;NET.n=0;if(NET.ws?.readyState===1){NET.heard=Date.now();netPut({zz:0});try{NET.ws.send('ping')}catch{}setTimeout(()=>{if(NET.up&&Date.now()-NET.heard>3500){const w=NET.ws;NET.ws=null;w.onclose=w.onmessage=null;try{w.close()}catch{}NET.up=0;netDial()}},4000)}else netDial()})}
