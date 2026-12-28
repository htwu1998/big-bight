// ───────── K-pop for the radio ───────── three songs written for this game, played by the instruments of 84e-disco. Not part of the page: a browser would work three times as hard as for a disco tune, so they are played once here and packed like the other songs.
// To make them again: open the game, put this file into its console, save `await kpWav('kp1')`, then python3 src/ads.py k1 kp1.wav
// A song has parts: i intro, v verse, p pre-chorus, h chorus, b break. They are on the radio's second channel (86i-radio)
// ch one chord a bar, m the tune, bars split by |, every note is [midi number].[how many sixteenths], 0 is a rest. f the order of the parts, ld who sings the tune, tr how far everything is moved up
const KPQ=[
{k:'kp1',n:['Neon Tide','霓虹潮'],bpm:124,c:1,kp:{tr:1,ld:'vox',f:'ivphvphbhh',P:{
 v:{ch:'Am Am F G Am Am F G',d:'v',m:'0.2 69.1 69.1 72.2 69.2 67.2 69.4 0.2|0.2 69.1 69.1 72.2 74.2 72.2 69.4 0.2|0.2 72.1 72.1 76.2 72.2 71.2 72.4 0.2|74.3 72.3 71.2 67.6 0.2|0.2 69.1 69.1 72.2 69.2 67.2 69.4 0.2|0.2 69.1 69.1 72.2 74.2 72.2 69.4 0.2|0.2 72.1 72.1 76.2 77.2 76.2 72.4 0.2|74.3 76.3 79.2 74.6 0.2'},
 p:{ch:'Dm Em F G',d:'p',m:'74.4 77.4 76.4 74.4|76.4 79.4 77.4 76.4|77.3 81.3 79.2 77.3 81.3 0.2|79.3 83.3 86.2 83.4 0.4'},
 h:{ch:'F G Em Am F G Em Am',d:'h',m:'81.2 81.2 84.2 81.2 79.3 76.3 0.2|79.2 79.2 83.2 79.2 76.3 74.3 0.2|76.3 79.3 83.4 81.2 79.2 76.2|81.6 0.2 76.2 79.2 81.2 84.2|81.2 81.2 84.2 81.2 79.3 76.3 0.2|79.2 83.2 86.4 83.3 79.3 0.2|83.3 81.3 79.2 76.3 79.3 76.2|81.8 0.4 76.2 79.2'},
 b:{ch:'Am F C G Am F C G',d:'t',m:'76.8 72.4 74.4|72.12 0.4|79.8 76.4 72.4|74.12 0.4|76.8 72.4 74.4|72.8 77.8|79.8 84.8|74.4 76.4 79.4 83.4'}}}},
{k:'kp2',n:['Sugar Reel','糖果线轮'],bpm:114,c:1,kp:{tr:2,ld:'plk',f:'ivphvphbhh',P:{
 v:{ch:'C Am F G C Am F G',d:'v',m:'0.4 64.2 67.2 69.2 67.2 64.4|0.4 64.2 67.2 72.2 71.2 69.4|0.4 69.2 72.2 74.2 72.2 69.4|71.2 71.2 74.4 72.2 71.2 67.4|0.4 64.2 67.2 69.2 67.2 64.4|0.4 64.2 67.2 72.2 71.2 69.4|0.4 69.2 72.2 74.2 72.2 69.4|71.2 74.2 79.4 77.2 76.2 74.4'},
 p:{ch:'Am Em F G',d:'p',m:'72.4 76.4 72.4 76.4|71.4 76.4 71.4 79.4|72.2 74.2 76.2 77.2 79.4 81.4|83.8 0.8'},
 h:{ch:'F Em Dm C F Em Dm C',d:'h',m:'76.2 77.1 76.1 74.2 72.2 0.2 72.2 74.2 76.2|79.3 76.3 74.4 0.2 71.2 74.2|77.2 77.1 76.1 74.2 77.2 0.2 76.2 74.2 72.2|74.3 72.3 67.4 0.2 72.2 74.2|76.2 77.1 76.1 74.2 72.2 0.2 72.2 74.2 76.2|79.3 83.3 84.4 0.2 83.2 79.2|81.2 81.1 79.1 77.2 76.2 0.2 74.2 76.2 77.2|76.3 74.3 72.6 0.4'},
 b:{ch:'F Fm C C F Fm C G',d:'t',m:'81.8 77.8|80.8 77.8|79.12 0.4|0.8 72.4 74.4|81.8 77.8|80.8 84.8|79.12 0.4|76.4 77.4 79.4 83.4'}}}},
{k:'kp3',n:['Midnight Ferry','午夜渡轮'],bpm:100,c:1,kp:{tr:0,ld:'vox',f:'ivphvphbh',P:{
 v:{ch:'Em Em C B Em Em C B',d:'t',m:'64.2 0.1 64.1 67.2 64.2 0.2 62.2 64.4|64.2 0.1 64.1 67.2 69.2 0.2 67.2 64.4|60.2 0.1 64.1 67.2 64.2 0.2 71.2 67.4|66.2 66.2 69.2 71.2 63.4 0.4|64.2 0.1 64.1 67.2 64.2 0.2 62.2 64.4|64.2 0.1 64.1 67.2 69.2 0.2 67.2 64.4|72.2 0.1 72.1 76.2 72.2 0.2 71.2 67.4|66.2 69.2 71.2 75.2 71.4 0.4'},
 p:{ch:'Am Bm C D',d:'p',m:'72.6 76.6 81.4|74.6 78.6 83.4|76.4 79.4 84.4 83.4|81.3 78.3 74.6 0.4'},
 h:{ch:'Em C Am B Em C Am B',d:'h',m:'76.2 76.1 76.1 79.2 76.2 83.3 79.3 0.2|76.2 76.1 76.1 79.2 76.2 84.3 83.3 0.2|81.2 81.1 81.1 84.2 81.2 83.3 79.3 0.2|78.2 75.2 78.2 81.2 83.6 0.2|76.2 76.1 76.1 79.2 76.2 83.3 79.3 0.2|76.2 76.1 76.1 79.2 76.2 84.3 83.3 0.2|81.2 81.1 81.1 84.2 81.2 88.3 86.3 0.2|83.3 81.3 78.2 75.2 76.6'},
 b:{ch:'Em C G D Em C G D',d:'b',m:'83.12 79.4|84.12 79.4|83.8 86.8|81.12 0.4|83.12 79.4|84.12 88.4|86.8 83.8|81.4 78.4 81.4 86.4'}}}}];
// the bars of a song from beginning to end: [part, which bar of it, is it the part's last, what comes next, which chorus]
const kpPlan=q=>q.kp.L??=(()=>{const f=q.kp.f,L=[];let h=0;[...f].forEach((k,j)=>{if(k==='h')h++;const n=k==='i'?4:q.kp.P[k].ch.split(' ').length;for(let b=0;b<n;b++)L.push([k,b,b===n-1,f[j+1]||'',h])});L.push(['e',0,true,'',h]);return L})();
const kpLen=q=>kpPlan(q).length*240/q.bpm;
const kpChord=(s,tr)=>{const n={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[s[0]]+tr,m=s[1]==='m'?3:4,lo=x=>{while(x>=66)x-=12;while(x<54)x+=12;return x};let r=24+n%12;if(r<28)r+=12;return{r,c:[lo(n+48),lo(n+48+m),lo(n+48+7)].sort((a,b)=>a-b)}};
const kpBarM=(q,k,b)=>{const P=q.kp.P[k];P.M??=P.m.split('|').map(s=>{let x=0;return s.trim().split(/\s+/).map(t=>{const[n,l]=t.split('.').map(Number),o=[x,n,l];x+=l;return o}).filter(o=>o[1])});return P.M[b]};
// a voice without words: a buzz through the shape of a mouth, sliding into the note
function kpVox(B,t,n,len,v,vow=0,pan=0){const c=B.c,f=lgHz(n),g=c.createGain(),e=t+len,vb=c.createOscillator(),vg=c.createGain(),F=[[760,1250,2700],[520,980,2500],[360,2100,2900]][vow];g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.022);g.gain.setValueAtTime(v*.86,Math.max(t+.03,e-.05));g.gain.linearRampToValueAtTime(0,e+.05);vb.frequency.value=5.4;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(len>.35?f*.009:0,t+Math.min(.4,len));vb.connect(vg);const mix=c.createGain();for(const d of [.995,1.005]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*d*.945,t);o.frequency.exponentialRampToValueAtTime(f*d,t+.05);vg.connect(o.frequency);o.connect(mix);o.start(t);o.stop(e+.08)}
 F.forEach((hz,i)=>{const b=c.createBiquadFilter(),q=c.createGain();b.type='bandpass';b.frequency.value=hz;b.Q.value=[4,6,8][i];q.gain.value=[1.5,1.0,.5][i];mix.connect(b);b.connect(q);q.connect(g)});const l=c.createBiquadFilter(),lg=c.createGain();l.type='lowpass';l.frequency.value=f*1.6;lg.gain.value=.30;mix.connect(l);l.connect(lg);lg.connect(g);vb.start(t);vb.stop(e+.08);lgOut(B,g,pan,.36)}
// a short bright string of a synthesizer
function kpPlk(B,t,n,len,v,pan=0){const c=B.c,f=lgHz(n),lp=c.createBiquadFilter(),g=c.createGain(),d=Math.min(.5,len+.12);lp.type='lowpass';lp.Q.value=2.4;lp.frequency.setValueAtTime(6800,t);lp.frequency.exponentialRampToValueAtTime(1200,t+.16);dsEnv(g,t,v,.003,d);for(const [ty,k,a] of [['sawtooth',1.003,.6],['square',.998,.35],['triangle',2,.25]]){const o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.value=f*k;q.gain.value=a;o.connect(q);q.connect(lp);o.start(t);o.stop(t+d+.04)}lp.connect(g);lgOut(B,g,pan,.30)}
// the long low drum that slides
function kpSub(B,t,n,len,to){const c=B.c,o=c.createOscillator(),g=c.createGain(),w=c.createWaveShaper(),f=lgHz(n<33?n+12:n),K=new Float32Array(65);for(let i=0;i<65;i++)K[i]=Math.tanh((i-32)/32*2.2);w.curve=K;o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);if(to)o.frequency.exponentialRampToValueAtTime(f*to,t+len);dsEnv(g,t,.150,.004,len);o.connect(w);w.connect(g);g.connect(B.m);o.start(t);o.stop(t+len+.03)}
function kpRise(B,t,len){const c=B.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=B.nb;s.loop=true;f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(7500,t+len);g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+len*.97);g.gain.linearRampToValueAtTime(0,t+len);s.connect(f);f.connect(g);lgOut(B,g,0,.2);s.start(t);s.stop(t+len+.02)}
const kpSnap=(B,t,v)=>{dsNoise(B,t,.035,'bandpass',2300,2.2,.34*v,.1);dsNoise(B,t+.012,.06,'bandpass',1700,1.6,.20*v,-.1)};
function kpBar(q,B,i,t){const K=q.kp,L=kpPlan(q),[k,b,last,nx,hn]=L[i%L.length],s=15/q.bpm,at=x=>t+x*s,T=K.tr,P=K.P[k==='i'?'h':k==='e'?'v':k],C=kpChord(P.ch.split(' ')[k==='e'?0:b],T),d=k==='i'?'i':k==='e'?'e':P.d,R=B.R,big=hn>2;
 if(b===0&&k!=='i'&&k!=='v')dsNoise(B,t,1.4,'highpass',5000,.4,.09,-.15);
 // the last bar of the song: one chord that rings out
 if(d==='e'){dsKick(B,t);kpSub(B,t,C.r,s*14);C.c.forEach((n,j)=>dsStr(B,t,n+12,s*12,.05,(j-1)*.5,3000));return}
 const kick={v:[0,6,8],p:b<2?[0,4,8,12]:b<3?[0,2,4,6,8,10,12,14]:[0,4,8],h:[0,4,8,12],t:b%2?[0,3,10]:[0,7,10],i:[],b:[]}[d]||[];for(const x of kick)dsKick(B,at(x),d==='p'?.6+.03*x:1);
 if(d==='v')for(const x of [4,12])kpSnap(B,at(x),1);
 if(d==='h')for(const x of [4,12])dsClap(B,at(x));
 if(d==='t'){dsClap(B,at(8),1.1);if(last)for(const x of [12,13,14,15])dsTom(B,at(x),210-x*6,.8)}
 if(d==='p'){for(const x of [4,12])if(!last)dsClap(B,at(x),.7);if(b>=2)for(let x=0;x<(last?8:16);x+=last?1:2)dsNoise(B,at(x),.06,'bandpass',1900,.8,.07+.012*x+(last?.06:0),0)}
 // hats
 if(d==='v'||d==='h')for(let x=0;x<16;x++)d==='h'&&x%4===2?dsHat(B,at(x),.16,1):dsHat(B,at(x),x%4===0?.05:x%2?.03:.07+R()*.02);
 if(d==='t')for(let x=0;x<16;x++){if(x===6||x===14||(b%4===3&&x===11))for(let j=0;j<3;j++)dsHat(B,at(x+j/3),.05+.015*j);else if(x%2===0||x===7)dsHat(B,at(x),x%4?.045:.07)}
 // bass
 if(d==='v')for(const [x,l,o] of [[0,3,0],[3,2,0],[6,2,12],[8,3,0],[11,2,7],[14,2,12]])dsBass(B,at(x),C.r+o,l*s*.9,.62);
 if(d==='h')for(let x=0;x<16;x+=2)dsBass(B,at(x),C.r+(x%4?12:0),s*1.7,x%4?1.05:.7);
 if(d==='t'){kpSub(B,at(0),C.r,s*(b%2?3:6.5));kpSub(B,at(b%2?3:7),C.r,s*3);kpSub(B,at(10),C.r,s*5.5,b%4===3?.75:0)}
 if(d==='p')dsBass(B,t,C.r,s*14,.5);
 if(d==='i'){dsBass(B,t,C.r,s*14,.55);for(const x of [4,12])kpSnap(B,at(x),.8)}
 // chords
 if(d==='h')for(const [x,l] of [[0,3],[3,3],[6,2],[10,2],[12,3]])for(const [j,n] of [...C.c,C.c[0]+12].entries())dsStr(B,at(x),n+12,l*s*.8,.046,(j-1.5)*.45,5200);
 if(d==='v')for(const x of [0,6,11])dsPno(B,at(x),C.c,s*3,.8);
 if(d==='p'||d==='b'||d==='t'||d==='i')C.c.forEach((n,j)=>dsStr(B,t,n+12,s*15.4,d==='p'?.030+.006*b:d==='i'?.085:.036,(j-1)*.5,d==='p'?1600+700*b:2200));
 if(d==='i'||d==='h'||d==='b'){const A=[...C.c,C.c[0]+12,C.c[1]+12];for(let x=0;x<16;x++)if(d!=='h'||x%2)dsArp(B,at(x),A[[0,2,4,3,1,3,4,2][(x+b)%8]]+12,d==='h'?.5:d==='i'?1.9+.2*b:.55+.03*b)}
 // the tune. The chorus is doubled lower, and from the third on a second voice joins above
 if(k!=='i')for(const [x,n,l] of kpBarM(q,k,b)){const y=at(x),w=l*s*.93,N=n+T;K.ld==='vox'?kpVox(B,y,N,w,k==='h'?.29:k==='p'?.21:.19,k==='v'?1:x%8===0?0:l<3?1:0,k==='v'?0:.05):kpPlk(B,y,N,w,k==='h'?.19:.12);if(k==='h'){K.ld==='vox'?kpPlk(B,y,N,w,.055,-.3):kpVox(B,y,N,w,.10,2,.25);dsStr(B,y,N-12,w,.028,0,2600,1);if(big){const u=C.c.map(e=>e+24).filter(e=>e>N).sort((a,z)=>a-z)[0];if(u&&u-N<10)kpVox(B,y,u,w,.075,0,-.35)}}}
 // short calls between the lines
 if(k==='h'&&b%2===1)for(const x of [14,15.0])for(const n of [C.c[0]+12,C.c[2]+12])kpVox(B,at(x),n,s*.55,.06,x>14?0:2,.4);
 if(last&&(nx==='h'||nx==='b'))kpRise(B,at(k==='p'?0:8),s*(k==='p'?15.6:7.6))}
// one song from beginning to end as a sound file. A bar is written just before it is heard, as in the game
async function kpWav(k){const q=KPQ.find(q=>q.k===k),n=kpPlan(q).length,b=240/q.bpm,sr=44100,c=new OfflineAudioContext(2,Math.ceil(sr*(n*b+1.6)),sr),B=lgBand(c,c.destination);B.m.gain.value=.9;kpBar(q,B,0,.05);for(let i=1;i<n;i++)c.suspend(i*b-.4).then(()=>{kpBar(q,B,i,.05+i*b);c.resume()});const x=await c.startRendering(),L=x.getChannelData(0),R=x.getChannelData(1),N=L.length,v=new DataView(new ArrayBuffer(44+N*4)),w=(o,s)=>[...s].forEach((h,i)=>v.setUint8(o+i,h.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+N*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*4,true);for(let i=0;i<N;i++){v.setInt16(44+i*4,clamp(L[i],-1,1)*32767,true);v.setInt16(46+i*4,clamp(R[i],-1,1)*32767,true)}return v.buffer}
