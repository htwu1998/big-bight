// ───────── Rod, line and boat ───────── the line always goes into the water outside the hull, and the rod is a solid thing: it knocks when it lands on the rail and rubs when it slides along it
const RTC={on:0,t:-9,rub:0,n:0};
// is this place on the water under the boat? The outline is the one the foam round the hull uses (79f-boat)
function inHull(x,z,m=.16){const k=W3.bk,g=boatG;if(!g||!g.visible||k==='smpier'||k==='pyacht')return false;let P=HLW[k];if(!P){try{hullFoam(k,g)}catch{}P=HLW[k];if(!P)return false}const u=(z-P.z0)/P.L*(P.X.length-1);if(u<-.4||u>P.X.length-.6)return false;const i=clamp(Math.floor(u),0,P.X.length-2),f=clamp(u-i,0,1);return Math.abs(x)<lerp(P.X[i],P.X[i+1],f)+m}
// where the line meets the water: as asked, or as near to it as the hull allows. A fish under the boat has its line go down close beside her
function lineIn(rr,az){let E=seaAt(rr,az);for(let i=0;i<40&&inHull(E.x,E.z);i++)E=seaAt(rr+=.2,az);return E}
// called once a frame with what the boat pushed the rod aside by (77d-clear)
function rodTouch(dt,CL,F){const mag=Math.abs(CL.p)+Math.abs(CL.y)+Math.abs(CL.z)*1.5,on=mag>.014&&!W3.pic&&G.mode!=='card'?1:0,k=FL.k;
 if(on&&!RTC.on&&G.t-RTC.t>.4){const v=clamp(Math.abs(k.pitch?.v||0)*.45+Math.abs(BX.vy||0)*.35+(F?.3:0),.15,1);snd.thud(.07+.13*v,170+50*Math.random());snd.tone(1250,.035,'triangle',.018*v,620);buzz(Math.round(6+10*v));kick('nod',-.06*v);kick('bend',.25*v);RTC.t=G.t}
 RTC.on=on;const sl=on?Math.abs(BX.vy||0)+Math.abs(k.yaw?.v||0)*.7+(F?Math.abs(F.av||0)*.9:0):0;RTC.rub=lerp(RTC.rub,sl,1-Math.exp(-dt*9));
 // the blank on the rail: short dry strokes, quicker the faster it slides
 if(on&&RTC.rub>.10&&(RTC.n-=dt)<0){const q=clamp(RTC.rub,0,1.6);RTC.n=.10-.04*Math.min(1,q)+.05*Math.random();snd.hiss(.05+.03*Math.random(),1300+900*Math.random(),.028*q,.9,800);if(F&&q>.5&&Math.random()<.3)buzz(4)}}
// the rail holds the rod back as it slides, and lets go in little jumps
const rodDrag=()=>RTC.on?Math.sin(G.t*41)*.0035*clamp(RTC.rub,0,1):0;
