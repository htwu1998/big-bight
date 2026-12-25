// ───────── A clean chart ───────── no island is picked for you. The chart opens with names only, and an island's card, its color and "Plan trip" come when you tap it. A tap on open water puts it all away again
{const c=$('card'),none=()=>c.classList.contains('min');let hand='';
 const show=t=>{tab=t;$('tsea').setAttribute('aria-pressed',t==='sea');$('tlake').setAttribute('aria-pressed',t==='lake');moveChart()};
 // looking at the lakes is not choosing one: your last place stays what it was
 for(const [id,t] of [['tsea','sea'],['tlake','lake']])$(id).onclick=()=>{if(tab===t)return;snd.on();snd.click();hand=t;c.classList.add('min');show(t)};
 const c0=choose;choose=(k,quiet)=>{if(!quiet)hand='';c0(k,quiet);if(quiet&&none()&&hand&&hand!==tab)show(hand)};
 const om=openMapNow;openMapNow=(...a)=>{hand='';return om(...a)};
 // without 3D the card carries the message, so it stays
 if($('sail').disabled)c.classList.add('msg')}
document.head.append(Object.assign(document.createElement('style'),{textContent:`#card.min:not(.msg) #pname,#card.min:not(.msg) #sail{display:none}#card.min:not(.msg) #nav{grid-template-columns:1fr 1fr 1fr}#card.min:not(.msg) .in{padding:10px}#mapv:has(#card.min) .pin.on b{background:var(--deep);color:#fff}#mapv:has(#card.min) .pin.on.done b::after{color:#ffc36b}
@media(min-height:611px){#mapv #card .pic button{top:auto;bottom:8px;margin:0}}@media(min-width:700px) and (max-aspect-ratio:1/1){#card.min{grid-template-columns:1fr}}`}));
