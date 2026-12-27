// ───────── The tune of the title page ───────── written for this game and played by the browser, like the songs of the dance floor: a slow tune in D for the angler in his boat at dusk. Soft strings, a plucked chord, a bass, a flute that comes in the second time round, and the sea
// It starts with your first tap (a browser plays nothing before that), follows the sound setting, and fades when you leave the page
const TTU={on:0,ok:0,B:null,i:0,t:0,at:0,bpm:72,vol:.85,
 // bass root and chord (midi) for eight bars
 ch:[[38,[62,66,69,73]],[35,[59,62,66,69]],[43,[55,59,62,66]],[45,[57,62,64,67]],[42,[57,61,64,66]],[35,[59,62,66,69]],[40,[55,59,62,66]],[45,[57,61,64,67]]],
 // the tune, twice eight bars: [bar, beat, note, beats long]
 a:[[0,0,78,1.5],[0,1.5,76,.5],[0,2,74,2],[1,0,74,1],[1,1,73,1],[1,2,71,2],[2,0,71,1.5],[2,1.5,74,.5],[2,2,78,1.5],[2,3.5,76,.5],[3,0,76,3],[4,0,73,1.5],[4,1.5,76,.5],[4,2,81,2],[5,0,78,1],[5,1,76,1],[5,2,74,2],[6,0,71,1],[6,1,74,1],[6,2,79,1.5],[6,3.5,78,.5],[7,0,76,2],[7,2,73,1.5]],
 b:[[0,1,81,1],[0,2,83,.5],[0,2.5,81,1.5],[1,0,78,2],[1,2.5,74,.5],[1,3,76,1],[2,0,79,1.5],[2,1.5,78,.5],[2,2,74,2],[3,0,76,1],[3,1,74,1],[3,2,71,2],[4,0,73,2],[4,2,76,1],[4,3,78,1],[5,0,81,1.5],[5,1.5,78,.5],[5,2,74,2],[6,0,76,1],[6,1,78,1],[6,2,79,2],[7,0,78,1],[7,1,76,1],[7,2,74,2]]};
function ttBar(B,i,t){const bt=60/TTU.bpm,b=i%8,cy=i>>3,[r,C]=TTU.ch[b],R=B.R;
 for(const n of C)dsStr(B,t,n,bt*4.05,.015,(n-64)*.03,1500,1);
 lgBass(B,t,r,bt*1.9,.7);lgBass(B,t+bt*2.5,r+(b%2?7:12),bt*1.3,.45);
 if(i>0)[0,1,2,3,2,1,2,3].forEach((k,j)=>{if(cy===0&&b<4&&j%2)return;lgKey(B,t+j*bt/2+Math.abs(R()-.5)*.016,C[k]+12,bt*1.6,.40+(j?0:.12))});
 for(let k=0;k<4;k++)lgBrush(B,t+(k+.5)*bt,.09,7400,1.2,.013,.3);if(b%2===0)lgBrush(B,t,bt*4,420,.5,.020,-.2);
 if(cy>0)for(const [bb,q,n,l] of cy%2?TTU.a:TTU.b)if(bb===b)dsFlu(B,t+q*bt+.02,n,l*bt*.96,.5)}
function ttStop(T=.35){if(!TTU.on)return;TTU.on=0;const B=TTU.B,x=B?.c;TTU.B=null;if(!B||x.state==='closed')return;B.m.gain.cancelScheduledValues(x.currentTime);B.m.gain.setTargetAtTime(0,x.currentTime,T);setTimeout(()=>{try{B.m.disconnect()}catch{}},T*5e3+400)}
// the same tune plays while you stand for a picture with the catch, a little quicker (Rick, Dec 27: music for the photo)
// since then there is a song for that (86p); the tune only steps in when the song cannot be had
const ttPhoto=()=>typeof GP!=='undefined'&&!!GP.on&&!TT.on&&(BGS.bad.photo||0)>2;
function ttTune(){const ph=ttPhoto();if(!((TT.on&&!MG.on||ph)&&S.snd&&TTU.ok&&!LGE.on&&!document.hidden))return ttStop();TTU.bpm=ph?92:72;TTU.at=performance.now();snd.on();const x=snd.ctx;if(!x||x.state!=='running')return;if(TTU.on&&TTU.B.c!==x)TTU.on=0;
 if(!TTU.on){TTU.on=1;TTU.B=lgBand(x,snd.out);TTU.i=0;TTU.t=x.currentTime+.35;TTU.B.m.gain.setTargetAtTime(TTU.vol,x.currentTime,1.2)}if(TTU.t<x.currentTime+1.1){TTU.t=Math.max(TTU.t,x.currentTime+.06);ttBar(TTU.B,TTU.i++,TTU.t);TTU.t+=240/TTU.bpm}}
{const t0=titleTick;titleTick=(dt,f)=>{t0(dt,f);ttTune()};const o0=titleOut;titleOut=m=>{ttStop();return o0(m)};
 for(const n of ['pointerdown','keydown','touchend'])addEventListener(n,()=>{TTU.ok=1},{capture:true,passive:true});
 // the page can stop asking (another view, a hidden tab): then the tune ends too
 setInterval(()=>{if(ttPhoto())ttTune();if(TTU.on&&performance.now()-TTU.at>900)ttStop(.5)},450)}
