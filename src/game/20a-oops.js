// ───────── What went wrong ───────── a short note of every error, kept on this device and shown under "How fast it runs" (82i2). Nothing is sent anywhere (Nick, Dec 28: a crash on a phone left no trace)
// It is the first script of the page, so it also hears what goes wrong while the others load. OOPL: newest first, m what, s where in the game's files, n how often, t when, b which build, w what you were doing
const OOPK='big-bight-oops',OOPA='big-bight-awake',OOPX=/ResizeObserver loop|^Script error|NotAllowedError|AbortError|user (gesture|agent|didn't)/i;
let OOPL=[];try{const l=JSON.parse(localStorage.getItem(OOPK));if(Array.isArray(l))OOPL=l.filter(e=>e&&typeof e.m==='string').slice(0,12)}catch{}
// what you were doing, asked at any moment, also before the game is there
function oopAt(){try{if(typeof G==='undefined'||typeof TT==='undefined')return'loading';const a=typeof RIDE!=='undefined'&&RIDE.on?['ride out']:typeof PY!=='undefined'&&PY.on?['ship']:typeof MG!=='undefined'&&MG.on?['special trip']:typeof IC!=='undefined'&&IC.on?['ice']:G.on?['fishing',G.mode]:TT.on?['start screen']:['map'];if(G.on)a.push(G.boat,G.P?.id);if(typeof M!=='undefined'&&M.bt)a.push('with friends');if(typeof open==='string'&&open)a.push('page '+open);return a.filter(Boolean).join(', ')}catch{return'loading'}}
const oopKeep=()=>{try{localStorage.setItem(OOPK,JSON.stringify(OOPL))}catch{}};
// one error in the loop comes sixty times a second: the same one is counted, and written down once every few seconds at most
let oopW=0;function oopNote(m,s='',at){m=String(m||'?').slice(0,160);if(OOPX.test(m))return;const b=typeof BUILD!=='undefined'?BUILD:'',i=OOPL.findIndex(e=>e.m===m&&e.s===s&&e.b===b);
 if(i>=0){const e=OOPL[i];e.n++;e.t=Date.now();if(!oopW)oopW=setTimeout(()=>{oopW=0;oopKeep()},4000);return}
 OOPL.unshift({m,s,n:1,t:Date.now(),b,w:at||oopAt()});OOPL.length=Math.min(OOPL.length,12);oopKeep()}
// only the line in the page and the name of the function: no address, so no boat code either
const oopS=t=>String(t||'').split('\n').filter(l=>/:\d+:\d+/.test(l)).slice(0,3).map(l=>{const n=l.match(/([\w$.]+)(?=\s*[@(])/)?.[1]||'',p=l.match(/([^/?#\s(@]*)(?:[?#][^:\s]*)?:(\d+):(\d+)/);return`${n} ${p?(p[1]||'page')+':'+p[2]+':'+p[3]:''}`.trim()}).join(' < ');
addEventListener('error',e=>{if(e.message)oopNote(e.message,oopS(e.error?.stack)||(e.lineno?`page:${e.lineno}:${e.colno}`:''))});
addEventListener('unhandledrejection',e=>{const r=e.reason;oopNote('promise: '+(r?.name&&r.name!=='Error'?r.name+' ':'')+(r?.message??r),oopS(r?.stack))});
// A phone that runs out of memory closes the page without a word. While the game is in front it leaves a mark, and takes it away when you leave: a mark still there at the next start means it was cut off
// A phone that ran out of memory opens the page again at once, in the same window: that one is known by its number (OOPT). A mark of another window counts only once it is old, since a second game writes its own every 5 seconds
{let OOPT='';try{OOPT=sessionStorage.getItem(OOPA)||Math.random().toString(36).slice(2,9);sessionStorage.setItem(OOPA,OOPT)}catch{}
 const mark=()=>{try{if(document.hidden)localStorage.removeItem(OOPA);else localStorage.setItem(OOPA,JSON.stringify([Date.now(),oopAt(),OOPT]))}catch{}},gone=()=>{try{localStorage.removeItem(OOPA)}catch{}};
 try{const a=JSON.parse(localStorage.getItem(OOPA)||'null');if(Array.isArray(a)&&(OOPT&&a[2]===OOPT||Date.now()-a[0]>9000))oopNote('closed suddenly','',String(a[1]).slice(0,90))}catch{}
 mark();setInterval(mark,5000);addEventListener('pagehide',gone);addEventListener('pageshow',mark);document.addEventListener('visibilitychange',mark)}
