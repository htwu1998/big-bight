// ───────── Units ───────── the game keeps its numbers in pounds, feet and °F. What you read can be that, kilos and metres, or 斤 and centimetres. Every phrase goes through tr(), so the ones with a measure in them are turned over there; the few numbers drawn apart from their unit use uv() and uq()
const UNN=()=>[tr('Pounds, feet','磅、英尺'),tr('Kilos, metres','公斤、米'),tr('Jin, centimetres','斤、厘米')];
const uN=v=>{const a=Math.abs(v);return a>=20?Math.round(v).toLocaleString('en-US'):String(+v.toFixed(a>=2?1:2))},uKg=(lb,f=uN)=>UNI===2?f(lb*.9071847):f(lb*.45359237),uZ=(e,z)=>LANG==='zh'?z:e;
const uTen=v=>Math.abs(v)>=100?Math.round(v/10)*10:v;
// a fish on the scale. 斤 come with 两, ten to the 斤
function uWt(lb){const g=lb*453.59237;if(UNI===2&&LANG==='zh'){const t=Math.round(g/50),j=Math.floor(t/10),l=t%10;if(t<1)return`${Math.max(1,Math.round(g))} 克`;return j>=100?`${j.toLocaleString('en-US')} 斤`:j?`${j} 斤${l?` ${l} 两`:''}`:`${l} 两`}if(UNI===2&&g>=500)return`${uN(g/500)} jin`;if(g<1000)return`${Math.max(1,Math.round(g))} ${uZ('g','克')}`;const k=g/1000;return`${k>=100?Math.round(k).toLocaleString('en-US'):k.toFixed(k<10?2:1)} ${uZ('kg','公斤')}`}
// one number and its unit. k: w pounds, o ounces, f feet, i inches, y yards. v is the number as the pound-and-feet screen shows it, n the same as a plain number
const UNL={w:['lb','磅'],o:['oz','盎司'],f:['ft','英尺'],i:['in','英寸'],y:['yd','码']};
const un=k=>UNI?({w:UNI===2?uZ('jin','斤'):uZ('kg','公斤'),o:uZ('g','克'),f:uZ('m','米'),i:uZ('cm','厘米'),y:uZ('m','米')})[k]:uZ(...UNL[k]);
const uq=(k,v,n=+v)=>UNI?k==='w'?uKg(n):k==='t'?String(Math.round((n-32)/1.8)):uN(n*({o:28.35,f:.3048,i:2.54,y:.9144})[k]):v;
const uv=(k,v,sep=' ',n=+v)=>uq(k,v,n)+sep+un(k);
// a lure's size as it is printed on the box: '4¼ oz', '5 in', '120 g'
const uSz=s=>UNI?s.replace(/^([\d.]*[¼½¾⅛]?) (oz|in|g)$/,(_,v,u)=>{const n=uP(v);return u==='g'?v+' '+un('o'):u==='oz'?(n*28.35>=100?Math.round(n*2.835)*10:Math.round(n*28.35))+' '+un('o'):uN(n*2.54)+' '+un('i')}):s;
const uW0=()=>UNI?un('w'):'lb';
// ── phrases ──
const UDG={一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,ten:10,fifteen:15,twenty:20,'a hundred':100,'half a':.5,半:.5,一百:100},UFR={'¼':.25,'½':.5,'¾':.75,'⅛':.125};
const uP=s=>{const q=s.toLowerCase();if(UDG[q]!==undefined)return UDG[q];const f=UFR[s.slice(-1)];return f?(+s.slice(0,-1)||0)+f:+s.replace(/,/g,'')};
const UN0='(?:\\d[\\d,]*(?:\\.\\d+)?[¼½¾⅛]?|[¼½¾⅛])',UNW='a hundred|half a|an?|one|two|three|four|five|six|seven|eight|ten|fifteen|twenty',UNZ='一百|[一二两三四五六七八九十半]',URG='( ?[–-] ?| to | 到 )';
const UZR=new RegExp(`(?:(${UN0})${URG})?(${UN0}|${UNZ})( 多|多)? ?(平方英里|英尺|英寸|英里|盎司|磅|夸脱|°F)`,'g'),UZY=new RegExp(`(${UN0})( 多| ?多| )码`,'g'),UER=new RegExp(`(?:(${UN0})${URG})?(${UN0}|\\b(?:${UNW}))(?:( )|-| ?(?=°F|″))(square miles?|feet|foot|ft|inch(?:es)?|miles?|mph|ounces?|oz|pounds?|lbs?|yards?|yd|quarts?|°F)(?![A-Za-z])`,'gi');
function uOne(u,v,off,end,sp,rng){const Z=LANG==='zh',g=Z?' ':sp?' ':'-',m=(k,e,z,w)=>[a=>{const x=a*k;return uN(w?x:x>=10?uTen(Math.round(x)):x)},g+(Z?z:e)];
 if(/^(英尺|f(ee|oo)?t)$/i.test(u))return v*.3048<1?m(30.48,'cm','厘米'):m(.3048,'m','米');if(/^(英寸|inch)/i.test(u))return m(2.54,'cm','厘米');if(/^(平方英里|square)/i.test(u))return m(2.59,'square km','平方公里');if(/^mph$/i.test(u))return m(1.609,'km/h','公里');if(/^(英里|mile)/i.test(u))return m(1.609,'km','公里');if(/^(盎司|ounce|oz)/i.test(u))return m(28.35,'g','克');if(/^(磅|pound|lb)/i.test(u))return UNI===2?m(.9072,'jin','斤',1):m(.4536,'kg','公斤',1);if(/^(夸脱|quart)/i.test(u))return m(.946,'litre','升');if(/^(yard|yd|码)/i.test(u))return m(.9144,'m','米');
 return[a=>String(off?+(a/1.8).toFixed(1):Math.round((a-32)/1.8)),'°C']}
const UTC=new Map(),UTQ=/磅|盎司|英尺|英寸|英里|夸脱|°F| 码|\b(?:lbs?|pounds?|ft|feet|foot|inch(?:es)?|miles?|mph|oz|ounces?|yards?|yd|quarts?)\b/i,UTX=/2D|CHIRP|Live forward|实时前视|360|nm\b/;
function uT(s){if(typeof s!=='string'||!UTQ.test(s)||UTX.test(s))return s;const key=LANG+UNI+s;let r=UTC.get(key);if(r!==undefined)return r;
 r=s.replace(/°F（-?\d+°C）/g,'°F').replace(/(\d[\d,]*) (?:磅|lb) (\d+) (?:盎司|oz)(?![a-z])/g,(_,a,b)=>uWt(+a.replace(/,/g,'')+b/16)).replace(/磅数/g,'拉力').replace(/几英尺/g,'一两米').replace(/几英里/g,'几公里').replace(/磅拉力/g,()=>un('w')+'拉力').replace(/^lb of pull$/,()=>un('w')+' of pull').replace(/miles from the dock/g,'far from the dock');
 const on=(all,A,rg,B,sp,u,i,str)=>{const a=A===undefined?null:uP(A),b=uP(B),off=/°F/.test(u)&&(/(高约|低约|warmer|colder|cooler) ?$/.test(str.slice(0,i))||/^ ?(warmer|colder|cooler|高|低)/.test(str.slice(i+all.length))),[f,l]=uOne(u,b,off,'',sp,rg);return(a===null?'':f(a)+rg)+f(b)+l};
 if(LANG==='zh')r=r.replace(UZR,(all,A,rg,B,mo,u,i,str)=>(i&&/[\u4e00-\u9fff]/.test(str[i-1])?' ':'')+on(all,A,rg,B,1,u,i,str)+(mo?'多':'')).replace(UZY,(all,B,mo)=>uN(uTen(uP(B)*.9144))+(/多/.test(mo)?' 多':' ')+'米');
 else r=r.replace(UER,(all,A,rg,B,sp,u,i,str)=>/^a$/i.test(B)&&/^mile/i.test(u)?all:on(all,A,rg,B,sp||/°F/.test(u)?1:0,u,i,str)).replace(/\bAn (?=\d)/g,'A ');
 if(UTC.size>4000)UTC.clear();UTC.set(key,r);return r}
