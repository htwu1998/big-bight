// ───────── One + on a small screen ───────── (Rick, Dec 29: "the buttons squeeze each other everywhere; when a small screen has many choices show a + and all of them only when it is opened")
// A phone, or a tablet with the browser's bars, keeps one button on its thing, the first of what is within reach. From three on, the others go into the + that holds the icons. Aboard the big ships the + is the list of 87g-actfold
const PLU={k:'',keep:''};
const pluSmall=()=>Math.min(innerWidth,innerHeight)<=700;
const pluRows=()=>['cbb','bwb'].flatMap(id=>{const r=$(id);return r&&!r.hidden?[...r.querySelectorAll('button')].filter(e=>!e.hidden):[]});
function pluTick(){const B=$('frb');if(!B)return;const on=FRE.on&&G.on&&!FRE.self&&pluSmall(),L=on?pluRows():[],many=L.length>2,T=L.map(e=>e.textContent),i=many?Math.max(0,T.indexOf(PLU.keep)>=0&&L[T.indexOf(PLU.keep)].classList.contains('on')?T.indexOf(PLU.keep):L.findIndex(e=>e.classList.contains('on'))):-1;
 L.forEach((e,n)=>e.classList.toggle('inpl',many&&n!==i));PLU.keep=many?T[i]:'';$('frv').classList.toggle('plu',on);
 const hn=$('fr-h')?.textContent,R=many?L.filter((e,n)=>n!==i&&e.textContent!==hn):[],k=R.map(e=>e.textContent+(e.disabled?'-':'')).join('|');if(k===PLU.k&&B.querySelectorAll('[data-pl]').length===R.length)return;PLU.k=k;
 for(const b of B.querySelectorAll('[data-pl]'))b.remove();for(const e of R){const b=el('button','gl'),t=e.textContent;b.dataset.pl=t;b.append(el('span','',t));b.disabled=e.disabled;/* the row may have been laid anew since */b.onclick=()=>pluRows().find(q=>q.textContent===t)?.click();B.append(b)}
 if(FRE.on){fafPut();fafWay()}}
{const now=f=>(...a)=>{const r=f(...a);pluTick();return r};cbBar=now(cbBar);freUi=now(freUi);const b0=bwBar;bwBar=()=>{const k=$('bwb')?.dataset.k,h=$('bwb')?.hidden;b0();const b=$('bwb');if(b&&(b.dataset.k!==k||b.hidden!==h))pluTick()};
 // what lies in the + does not float as well. On the ships only the first thing floats, the list has the others
 const l0=thgList;thgList=()=>{const L=l0().filter(q=>!q.e.classList.contains('inpl'));return MG.on&&pluSmall()&&L.length>2?L.slice(0,1):L};
 // the round button and the + are one corner to keep clear of
 const kp=thgKeep;thgKeep=()=>{kp();if(MG.on||!FRE.on)return;const a=$('frr')?.getBoundingClientRect(),b=$('fra')?.getBoundingClientRect();if(a?.width&&b?.width)THG.R.unshift([Math.min(a.left,b.left)-8,Math.min(a.top,b.top)-8,Math.max(a.right,b.right)+20,innerHeight+60])};
 const t0=acfTick;acfTick=()=>{t0();const b=ACF.b,p=pluSmall();if(!b||b.classList.contains('pl')===p&&(!p||b._pl===ACF.k))return;b._pl=ACF.k;b.classList.toggle('pl',p);b.setAttribute('aria-label',b.firstChild.textContent)}}
addEventListener('resize',()=>{PLU.k='-';pluTick();fafPut()});
document.head.append(Object.assign(document.createElement('style'),{textContent:`button.inpl{display:none!important}#frv.cbi #frb button:is([data-pl],#fr-h){display:flex!important}
#frv:has(>#fra.gone) :is(#bwb,#cbb),#frv:has(>#fra.gone)>#thg{opacity:0;visibility:hidden}
#frv.plu #frb{z-index:4;gap:8px;justify-items:stretch}#frv.plu #frb button{padding:0 13px 0 10px;min-height:46px;justify-content:flex-start}#frv.plu #frb button span{position:static;width:auto;height:auto;clip-path:none;overflow:visible;white-space:nowrap}#frv.plu #frb [data-pl]{padding:0 16px}
@media(max-width:520px){#frv.plu #frb{left:14px;right:14px;grid-auto-flow:row;grid-template-rows:none;grid-template-columns:1fr 1fr;justify-items:stretch}#frv.plu:has(>#fra.gone) #frk{visibility:hidden}body:has(#frv.plu>#fra.gone) #shm{visibility:hidden}}
@media(max-height:520px){#frv.plu #frb{grid-template-rows:repeat(5,auto)}#frv.plu #frb button{min-height:42px}}
#acts.pl{width:54px;min-height:54px;padding:0;justify-content:center}#acts.pl>*{display:none}#acts.pl::before{content:"";width:24px;height:24px;background:linear-gradient(currentColor,currentColor) center/24px 3.4px no-repeat,linear-gradient(currentColor,currentColor) center/3.4px 24px no-repeat;transition:transform .2s}#acts.pl[aria-expanded=true]::before{transform:rotate(45deg)}`}));
