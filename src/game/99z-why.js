// ───────── A button that is off says why ───────── and a row that runs on past the edge shows that it does. Both watch the page, so new shops, boats and tables need nothing
// The price is read from the button. Anything else that can switch one off is listed in whyOff, or put on the button itself as b._why (a text or a function)
const WHC=t=>{const L=[...t.matchAll(/\$([\d,]+(?:\.\d+)?)(k)?/g)],m=L[L.length-1];return m?+m[1].replace(/,/g,'')*(m[2]?1000:1):0};
const whyNeed=c=>c>S.cash?tr(`Need ${money(c-S.cash)} more`,`还差 ${money(c-S.cash)}`):'';
function whyOff(b){const d=b.dataset;if(b._why)return typeof b._why==='function'?b._why():b._why;
 if(d.by&&BLIM[d.by]){if(atSea())return tr('Not sold at sea','海上买不到');if(baitLeft(d.by)<+d.n)return baitLeft(d.by)?tr(`Room for ${baitLeft(d.by)} more`,`还能带 ${baitLeft(d.by)}`):tr(`Full, ${BLIM[d.by]} a trip`,`带满了，最多 ${BLIM[d.by]}`)}
 if(S.trip&&(d.bx||/^rods:/.test(d.buy||'')))return tr('Only at the dock','回码头才能买');
 if(d.bo==='svc'&&wearOfBoat(BSH.k)<8)return tr('Not due yet','还不用保养');
 if(d.rq!==undefined){const c=S.trip?.cap,L=tripLeft();return !c?'':c.ask?tr('One request a trip','每趟只能提一次'):CP.mv||c.mvd?tr('Already moving','船正要走'):L!==null&&L<1.1?tr('Too late in the trip','时间不够了'):''}
 if(d.spot!==undefined&&!isCap())return tr('The captain picks','由船长决定');
 if(d.ar==='2'&&opMe())return tr('Not on an open boat','拼船时不行');
 if(b.closest('.frj'))return tr('Five characters','要填满五位');
 return whyNeed(+d.cost||+d.p||+d.c||WHC([...b.childNodes].filter(n=>!n.classList?.contains('why')).map(n=>n.textContent).join(' ')))}
function whyAll(){for(const e of document.querySelectorAll('button>.why'))if(!e.parentNode.disabled)e.remove();
 for(const b of document.querySelectorAll('button:disabled')){let t='';try{t=whyOff(b)}catch(e){console.warn('why',e)}let w=b.querySelector(':scope>.why');if(!t){w?.remove();continue}if(!w){w=el('small','why');b.append(w)}if(w.textContent!==t)w.textContent=t}}
// ── rows that go on sideways ── the edge fades where there is more. A mouse wheel moves them too, and so do the arrow keys once you are in one
const SXQ='.tg,.plc,.hls:not(.all),.byf,.tabs2,#who,#pyb,#dnm .tb,#lvt .q,#gpp .fi';
function sxSee(e){const m=e.scrollWidth-e.clientWidth,l=m>3&&e.scrollLeft>3,r=m>3&&e.scrollLeft<m-3;if(e._l===l&&e._r===r)return;e._l=l;e._r=r;e.classList.add('sx');e.style.setProperty('--sl',l?'30px':'0px');e.style.setProperty('--sr2',r?'30px':'0px')}
const SXO=typeof ResizeObserver==='function'?new ResizeObserver(L=>L.forEach(q=>sxSee(q.target))):null;
function sxAll(){for(const e of document.querySelectorAll(SXQ)){if(!e._sx){e._sx=1;e.addEventListener('scroll',()=>sxSee(e),{passive:true});e.addEventListener('wheel',v=>{const m=e.scrollWidth-e.clientWidth;if(m<4||Math.abs(v.deltaX)>=Math.abs(v.deltaY)||v.ctrlKey)return;const to=clamp(e.scrollLeft+v.deltaY*(v.deltaMode===1?16:1),0,m);if(Math.abs(to-e.scrollLeft)<1)return;e.scrollLeft=to;v.preventDefault()},{passive:false});SXO?.observe(e)}sxSee(e)}}
// one look per picture, and only when something with a button or a row in it was added or a button changed
{let on=0;const run=()=>{on=0;whyAll();sxAll()},go=()=>{if(!on){on=1;requestAnimationFrame(run);setTimeout(()=>on&&run(),120)}},has=n=>n.nodeType===1&&(n.localName==='button'||n.localName==='canvas'||!!n.querySelector('button'));
 new MutationObserver(R=>{for(const r of R)if(r.type==='attributes'||[...r.addedNodes].some(has))return go()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});go();
 const rp=renderPanel;renderPanel=(...a)=>{const r=rp(...a);tipRow();const t=$('pbody').querySelector('.tabs2 [aria-pressed=true]'),p=t?.parentNode;/* the tab you are on is in sight, also when you came from another page */if(t&&(t.offsetLeft<p.scrollLeft||t.offsetLeft+t.offsetWidth>p.scrollLeft+p.clientWidth))p.scrollLeft=t.offsetLeft-(p.clientWidth-t.offsetWidth)/2;return r};
 const sl=setLang;setLang=l=>{const r=sl(l);go();return r};
 // cash changes without the page being drawn again (a sale on another screen, a save coming in)
 const ch=chrome;chrome=(...a)=>{const r=ch(...a);go();return r}}
// on a sideways phone the lines under the depth ruler would push the button "All N kinds" onto the arrow; that page says the same and more
document.head.append(Object.assign(document.createElement('style'),{textContent:`button>.why{display:block;font:600 13px/1.15 Barlow,"PingFang SC",sans-serif;color:#5a3f63;margin-top:3px;white-space:normal;text-transform:none;letter-spacing:0}.row button>.why{white-space:nowrap}.row .go:disabled:has(>.why){padding-inline:10px}#nav #sail>.why,#amc button>.why,#amk button>.why,#miniv button>.why,#shopv button>.why{color:inherit}li button>.why{flex:none;margin:0 0 0 8px;color:inherit}#pbody .go:disabled{padding-block:7px}
.sx{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 var(--sl,0px),#000 calc(100% - var(--sr2,0px)),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 var(--sl,0px),#000 calc(100% - var(--sr2,0px)),transparent 100%)}
.ptip{position:relative;background:#33184f;color:#fff1dc;border-radius:14px;padding:12px 14px;margin:0 0 14px}#pbody .ptip h2{font:700 22px/1.1 var(--cond),"PingFang SC",sans-serif;margin:0 0 5px;color:#ffd9b0}.ptip p{margin:5px 0;font-size:15.5px;line-height:1.35}.ptip .go{margin-top:6px;min-height:44px}#pbody .ptip .cmp{color:var(--ink);margin:8px 0}
#may:not(.min){z-index:4}.low #may:not(.min){background:rgba(32,14,52,.95)}.low #dep{padding-bottom:5px}.low #dep .dpq{display:none}
.hks .seg{margin-top:7px}.hks .seg button:disabled{opacity:1;color:#7b6680}.hks .seg small{font-weight:600;color:inherit}#lbs small,#outf small,#dval small{font:600 13px/1 Barlow,"PingFang SC",sans-serif;opacity:.9}`}));
