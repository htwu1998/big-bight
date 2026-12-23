// ───────── Sound you fish by: drag, winding, creaking line, splashes, and a proper finish ─────────
Object.assign(snd,{v:{},
 // a held sound that follows a number: a ratchet for drag and spool, with its pitch as the click rate
 voice(k,hz,g,cut=1900,q=.7){const c=this.ctx;if(!c||!S.snd||c.state!=='running')return;let o=this.v[k];if(!o){if(g<=0)return;const a=c.createOscillator(),f=c.createBiquadFilter(),m=c.createGain(),f2=c.createBiquadFilter();a.type='sawtooth';a.frequency.value=hz;f.type='highpass';f.frequency.value=cut;f.Q.value=q;f2.type='lowpass';f2.frequency.value=7600;m.gain.value=0;a.connect(f);f.connect(f2);f2.connect(m);m.connect(this.out);a.start();o=this.v[k]={a,m}}const t=c.currentTime;o.a.frequency.setTargetAtTime(hz,t,.03);o.m.gain.setTargetAtTime(g,t,g>0?.018:.05)},
 thud(v=.4,f=74){this.tone(f,.24,'sine',v,f*.46);this.hiss(.09,260,v*.7,.7,120)},
 click(){this.hiss(.016,3300,.5,1.6);this.tone(1650,.012,'square',.03)},
 crank(sp){this.hiss(.014,sp?4200:2700,.42,2.2);this.tone(sp?2100:1250,.014,'triangle',.05)},
 zing(){},
 plip(v=.5){this.tone(560,.09,'sine',.16*v,1150);this.hiss(.12,1700,.35*v,.9,700)},
 splash(b=1){this.hiss(.35*b+.12,1300,.95*b,.6,380);this.hiss(.7*b+.1,3400,.22*b,.5,1500);if(b>.8)this.tone(88,.3,'sine',.22*Math.min(1.4,b),40)},
 nib(){this.tone(300,.07,'triangle',.26,220);this.hiss(.03,2100,.3,3)},
 bite(){this.thud(.5,120);this.tone(620,.1,'square',.09,900,.03);this.tone(930,.16,'square',.09,1240,.12)},
 creak(u){const f=150+u*130+Math.random()*50;this.tone(f,.07+.07*u,'sawtooth',.035+.075*u,f*.82);this.hiss(.05,620+u*500,.24*u,9,520)},
 snap(){this.tone(1500,.05,'square',.24,180);this.hiss(.16,3600,.8,.8,900);this.thud(.3,150)},
 level(){[784,988,1175,1568].forEach((f,i)=>this.tone(f,.22,'triangle',.15,f,i*.075))},
 win(n=0){const a=n?[523,659,784,1047,1319,1568]:[523,659,784,1047];a.forEach((f,i)=>{this.tone(f,.34,'triangle',.17,f,i*.095);this.tone(f*2,.2,'sine',.05,f*2,i*.095)});const e=a.length*.095;for(const f of n?[523,784,1047,1319]:[523,784])this.tone(f,.9,'triangle',.10,f,e)},
 // phones only start or restart sound from a finished touch, and calls or the lock screen can stop it again
 wake(){if(!S.snd||document.hidden)return;this.on();const c=this.ctx;if(c&&c.state!=='running')c.resume?.().catch?.(()=>{})},
 // one call a frame: what the reel and the line are doing right now
 frame(dt){const F=G.on&&!G.pause&&G.mode==='fight'?G.F:null,sk=G.on&&!G.pause&&G.mode==='sink',run=F&&F.v>1?F.v:0;this.voice('drag',24+run*5.2,run?.05+Math.min(.11,run*.006):0);this.voice('spool',18+(G.fallV||0)*2.6,sk&&G.free&&!G.bot?.028:0,2600);if(F){const u=F.ten/F.q.B;if(u>.62&&(G.crk=(G.crk||0)-dt)<=0){this.creak(clamp((u-.62)/.38,0,1));G.crk=rnd(.10,.34)*lerp(1.6,.55,clamp((u-.62)/.38,0,1))}}}});
for(const n of ['touchend','pointerup','click','keydown'])document.addEventListener(n,()=>{if(S.snd&&(!snd.ctx||snd.ctx.state!=='running'))snd.wake()},{passive:true,capture:true});
// silent while the game is out of sight
document.addEventListener('visibilitychange',()=>{if(!snd.ctx)return;if(document.hidden)snd.ctx.suspend?.().catch?.(()=>{});else if(S.snd)snd.wake()});
