// ───────── The corner at the top right ───────── money, settings and the three dots stand there in every place, as on the fishing screen: at home, on the pier, aboard the two ships, while you wait on your boat, on the chart, in the shops (Rick, Dec 31).
// While you play (a machine, a table, a board game, a ride, one of the small games) they make room. One row, GTR.e: it moves to the view you are in
const GTR={e:null,m:null,on:0,t:0};
const GTRF='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.500 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 19.500c0-3.700 3.400-6 7.500-6s7.500 2.300 7.500 6v1H2zM18 5h2.200v2.800H23V10h-2.800v2.800H18V10h-2.800V7.800H18z"/></svg>';
const gtrCash=()=>S.cash>=1e4?'$'+Math.floor(S.cash/1000).toLocaleString('en-US')+'k':money(S.cash);
// what counts as playing
function gtrPlay(){if(!WDK.on&&!['mdr','pier','partyyacht','star'].includes(MG.k))return 1;const M=$('miniv').classList,a=typeof MS!=='undefined'&&MS.on?MS.act?.k:'';
 return AC.on&&!M.contains('atbar')||JS.on||PHC.on||$('gbv')||typeof OC!=='undefined'&&OC.on||typeof MS!=='undefined'&&MS.on&&(MS.ride||MS.show)||/^(claw|hoops|slide|show|hoist)$/.test(a||'')||/^(deco|dress)$/.test(MR.on&&MR.act?.k||'')||M.contains('ys')?1:0}
// the list behind the dots
function gtrMenu(host,at){const was=GTR.m;gtrShut();if(was)return;const m=el('div'),add=(ic,t,f)=>{const b=el('button','gl');b.setAttribute('role','menuitem');b.innerHTML=ic+'<span></span>';b.lastChild.textContent=t;b.onclick=e=>{e.stopPropagation();snd.click();gtrShut();f()};m.append(b)};m.id='gtm';m.setAttribute('role','menu');for(const n of ['pointerdown','pointermove','pointerup','wheel','click'])m.addEventListener(n,e=>e.stopPropagation());
 /* on a narrow screen the button that calls a friend is in here */const fr=$('mrq')||$('csinv');if(host.id==='miniv'&&fr&&!fr.getClientRects().length)add(GTRF,tr('Call a friend over','邀请朋友'),()=>fr.click());add(hic('pals'),tr('Friends','朋友'),()=>panel('friends'));add(S.snd?ICON.on:ICON.off,S.snd?tr('Sound off','关掉声音'):tr('Sound on','打开声音'),()=>$('mute2').click());if(!$('fs2').hidden)add($('fs2').innerHTML,tr('Full screen','全屏'),fullScreen);
 host.append(m);GTR.m=m;at.setAttribute('aria-expanded','true');const q=at.getBoundingClientRect(),h=host.getBoundingClientRect();m.style.right=Math.round(h.right-q.right)+'px';m.style.top=Math.round(q.bottom-h.top+8)+'px';m.firstChild.focus({preventScroll:true})}
function gtrShut(){GTR.m?.remove();GTR.m=null;for(const b of document.querySelectorAll('.gtmb'))b.setAttribute('aria-expanded','false')}
const gtrPill=(id,ic,en,zh,f)=>{const b=el('button','pill');b.id=id;b.innerHTML=ic;b.dataset.zl=zh;b.title=tr(en,zh);b.setAttribute('aria-label',tr(en,zh));b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();f(b)};return b},
 gtrGear=()=>$('set2').innerHTML,gtrMore=(id,host)=>{const b=gtrPill(id,hic('more'),'More','更多',b=>{snd.click();gtrMenu($(host),b)});b.classList.add('gtmb');b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');return b};
function gtrTick(){const on=MG.on&&!$('miniv').hidden&&!gtrPlay()?1:0;if(on!==GTR.on){GTR.on=on;$('miniv').classList.toggle('gtr',!!on);if(!on)gtrShut()}
 if(!on)return;let e=GTR.e;if(!e){e=GTR.e=el('div');e.id='gtr';e.append(gtrPill('gtc','','Tackle shop','渔具店',()=>{snd.click();panel('tackle')}),gtrPill('gts',gtrGear(),'Settings and language','设置和语言',()=>{snd.click();panel('set')}),gtrMore('gtmo','miniv'));$('mtp').append(e)}
 const t=gtrCash(),c=e.firstChild;if(c.textContent!==t)c.textContent=t;/* calling a friend stands in the same row */const q=$('mrq');if(q&&q.parentNode!==$('mtp'))e.before(q)}
setInterval(gtrTick,160);
addEventListener('pointerdown',e=>{if(GTR.m&&!GTR.m.contains(e.target)&&!e.target.closest?.('.gtmb'))gtrShut()},true);
addEventListener('keydown',e=>{if(e.code==='Escape'&&GTR.m){e.preventDefault();e.stopImmediatePropagation();gtrShut()}},true);
{const c=miniClear;miniClear=function(...a){gtrShut();return c.apply(this,a)};
 // on a phone held sideways the gear has its own place in the row, so it leaves the list
 const i=LOWL.findIndex(x=>x[0]==='set2');if(i>=0)LOWL.splice(i,1);
 // the chart: sound and full screen go behind the dots
 $('cash1').after(gtrPill('set1',gtrGear(),'Settings and language','设置和语言',()=>{snd.click();panel('set')}),gtrMore('gtm1','mapv'));
 // the shops have your money there already
 $('sht').append(gtrPill('set4',gtrGear(),'Settings and language','设置和语言',()=>{snd.click();panel('set')}),gtrMore('gtm2','shopv'))}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#gtr{display:flex;gap:8px;flex:none}body:has(#gtm) #phb{visibility:hidden}#gtr .pill,#mtop :is(#set1,#gtm1),#sht :is(#set4,#gtm2){min-width:46px;min-height:46px;display:grid;place-items:center;padding:0 11px}#gtc{font:700 19px/1 var(--cond)}#gtr svg.i,#mtop :is(#set1,#gtm1) svg,#sht :is(#set4,#gtm2) svg{width:22px;height:22px}
#miniv.gtr #cstop .c:not(#shsn){display:none}#mtp #mrq{position:static;width:auto;min-width:46px;height:46px;border-radius:12px;background:rgba(25,10,46,.74);box-shadow:none}#mtp #mrq svg{width:23px;height:23px}#miniv:not(.gtr) #mtp #mrq{display:none}
#miniv:not(.gtr) #gtr{display:none}#gtm{position:absolute;z-index:99;display:grid;gap:6px;min-width:180px;animation:up .16s ease-out}#gtm button{display:flex;align-items:center;gap:11px;min-height:48px;padding:0 16px 0 13px;border-radius:13px;background:rgba(32,14,52,.92);color:#fff;font:700 18px/1 var(--cond),"PingFang SC",sans-serif;text-align:left;pointer-events:auto}#gtm svg{width:23px;height:23px;flex:none}
#mapv #mute1,#mapv #fs1{display:none}body.low:not(.ulk0) #set2{display:grid!important}
@media(max-width:620px){#miniv.gtr :is(#ms,#mrq,#csinv){display:none}#gtr{gap:6px}#mtp:has(#gtr){gap:6px}}@media(max-width:400px){#gtr{gap:5px}#gtr .pill{min-width:42px;padding:0 8px}#miniv.gtr #cstop .c{padding-left:9px;padding-right:9px}#mtop{gap:6px}#mtop .pill{padding:0 9px}}`}));
