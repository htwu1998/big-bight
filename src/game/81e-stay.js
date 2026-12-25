// ───────── Staying aboard ───────── the button at the top left steps back one thing at a time: up from the table first, and off the yacht only after you say so
const pySeat=()=>DN.on?2:AC.on||AC.lock?AC.o?1:3:0;
function pyBack(){if(open||PYV.q)return;if(JS.on)return skiEnd();const s=pySeat();if(s===2)return dnUp();if($('acm')){AC.shut?.();return}if(s===1)return HE.on&&HE.st?pyFold():acUp();if(s===3)return;pyLeave()}
// getting up in the middle of a hand gives up what is on the table
function pyFold(){acMenu(tr('Give up this hand?','这一手不打了？'),tr('Keep playing','继续打'),sc=>{sc.append(el('p','',tr('What you have already bet stays on the table.','已经下的注拿不回来。')));const e=el('button','go',tr('Fold and get up','弃牌起身'));e.onclick=()=>{snd.click();AC.shut=null;$('acm')?.remove();acUp()};sc.append(e)})}
function pyLeave(){const b=!!PY.back,own=PY.back?.trip?.boat!=='pyacht';acBar();AC.near=null;acMenu(b?own?tr('Back to your own boat?','要回自己的船吗？'):tr('Back down to fish?','下去继续钓鱼？'):tr('Leave the Avalon?','要离开阿瓦隆号吗？'),tr('Stay','留在船上'),sc=>{sc.append(el('p','',b?tr('Your fare is good for the whole trip, so you can come back for free.','这趟的门票一直有效，等会儿再上来不用付钱。'):tr('Next time you come aboard you pay the fare again.','下次上船要重新付门票。')));const e=el('button','go',b?tr('Go fishing','回去钓鱼'):tr('Leave','离开'));e.id='pygo';e.onclick=()=>{snd.click();AC.shut=null;$('acm')?.remove();PLAY.partyyacht.quit()};sc.append(e)},()=>{AC.near=null})}
const pyQt=()=>JS.on?tr('Back to the Avalon','回阿瓦隆号'):[PY.back?tr('Back to fishing','回去钓鱼'):tr('Leave the Avalon','离开阿瓦隆号'),AC.o?.stand?tr('Step away','离开'):tr('Get up','起身'),tr('Leave table','离开餐桌'),tr('One moment','稍等')][pySeat()];
{const q=mqSay;mqSay=t=>q(PY.on&&MG.k==='partyyacht'?pyQt():t);const P=PLAY.partyyacht,tk=P.tick;P.tick=function(dt){tk.call(this,dt);if(PY.on)mqSay()};
 const m=$('mq'),o=m.onclick;m.onclick=e=>{if(PY.on&&MG.k==='partyyacht'){snd.click();return pyBack()}o.call(m,e)};
 // Escape goes the same way, from the jet ski as well
 addEventListener('keydown',e=>{if(e.code!=='Escape'||!PY.on||open||CO.now||!$('photo').hidden)return;e.preventDefault();e.stopImmediatePropagation();if($('acm'))AC.shut?.();else pyBack()},true)}
