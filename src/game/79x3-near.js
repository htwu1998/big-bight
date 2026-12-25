// ───────── What is near ───────── the row at the bottom only names what you have walked up to. Out over the water it holds the two views and the way back aboard
const NR={r:2.7,k:null};
function nrList(){if(!PY.ws)return PYSTOPS.flatMap((s,i)=>s.out||s.k==='beach'?[i]:[]);const e=PY.ws.p[1],busy=(AC.near||'').split(','),rail=YWK.z>21||YWK.z<-13||(YWK.y>PYD.d2-.4&&acRail());
 // things you can already do here have their own button, so they are not named twice
 const skip=s=>busy.includes(s.k)||busy.includes('mir')&&s.k==='mirror'||busy.includes('bed')&&(s.k==='cabin'||s.k==='suite')||s.k==='ski'&&skiNear()||s.k==='dine'&&$('dnb');
 const L=PYSTOPS.map((s,i)=>[i,s.out||s.k==='beach'||s.k==='look'||Math.abs(s.p[1]-e)>1?9:Math.min(Math.hypot(s.t[0]-YWK.x,s.t[2]-YWK.z),Math.hypot(s.p[0]-YWK.x,s.p[2]-YWK.z)+1.2)]).filter(([i,d])=>d<NR.r&&!skip(PYSTOPS[i])).sort((a,b)=>a[1]-b[1]).slice(0,2).map(q=>q[0]);if(rail)L.push(0);return L}
// what somebody says to you is written above the buttons, not under them
function nrTalk(){const p=$('pys');if(!p)return;const f=$('miniv').getBoundingClientRect(),y=Math.min(...['acb','dnb','jsb'].map(k=>{const b=$(k)?.getBoundingClientRect();return b?.height&&b.top>f.top+f.height*.4?b.top:1e5})),b=y<1e5?Math.round(f.bottom-y+10)+'px':'';if(p.style.bottom!==b)p.style.bottom=b}
// two rows of buttons can be due at the same place, so the jet skis sit on top of whatever else is there
function nrStack(){const j=$('jsb');if(!j)return;const o=[$('acb'),$('dnb')].find(e=>e&&!e.classList.contains('sit')),b=o?Math.round($('miniv').getBoundingClientRect().bottom-o.getBoundingClientRect().top+16)+'px':'';if(j.style.bottom!==b)j.style.bottom=b}
function nrTick(){const b=$('pyb');if(!b||PY.gate||JS.on)return;const L=nrList(),k=(PY.ws?'':'o')+L.join();if(k===NR.k&&b.dataset.nr)return;NR.k=k;b.dataset.nr=1;for(const q of b.children)if(q.dataset.i){const i=+q.dataset.i;q.hidden=!L.includes(i);if(PYSTOPS[i].k==='beach')q.textContent=PY.ws?tr(...PYSTOPS[i].n):tr('Go aboard','回到船上')}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#pyb button[hidden]{display:none}#pyb:not([data-nr]) button[data-i]{display:none}'}));
{const P=PLAY.partyyacht,st=P.start,tk=P.tick;P.start=function(){NR.k=null;st.call(this)};P.tick=function(dt){tk.call(this,dt);if(PY.on){nrTick();nrStack();nrTalk()}}}
