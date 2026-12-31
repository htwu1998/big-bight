// ───────── How the people round the game stand, and who gets the new heads ───────── goes with 75v: the ways to stand of 75s2, given to guests, waiters and doormen
// ── what they do with their hands ── the new ways to stand join the old ones: everybody has two of their own, and goes over from one to the next
const folkP=(P,f)=>(r,k,x,t,s,m)=>{const a=k===m?P.R:P.L;if(!a)return aRest(r,k,x,t,s);const q=r.x==='f',[w,e,d,n,c,th]=a;return[[x*.8+k*(w[0]*(q?.90:1)+(Math.abs(w[0])>.18&&w[1]<1.1?r.wd:0)),w[1]*(q?.962:1)+.003*Math.sin(t*1.4+s),w[2]*(q?.93:1)],[k*e[0],e[1],e[2]],[k*d[0],d[1],d[2]],[k*n[0],n[1],n[2]],Array.isArray(c)?c:[c,c,c,c],th]};
const FKP=['cross','hips','pocket','think','hair','thumb','peace','pocket','cross'];
{for(const k of PONM)AHS['po_'+k]??=folkP(POSES[k]);const s0=PYPOSE.stand;PYPOSE.stand=(r,t,N)=>s0(r,t,N||(r.po??=folkSet(r)))}
function folkSet(r){const c=r.who,o=c?.d[7]||r.fkl;if(!o||o.o)return 0;const n=folkN({face:0,...o,...(c?{face:c.d[6]}:{})}),a=o?.po&&POSES[o.po]?o.po:FKP[n%FKP.length],b=FKP[(n>>>5)%FKP.length];if(o?.po==='cup'||o?.po==='phone'){poseProp(c?.g||r.root.parent,o.po);return['po_'+o.po,'po_'+o.po]}return['rest','po_'+a,'clasp','po_'+a,'hip','po_'+b,'talk']}
// while one of them is being made, person() gives them their new hair, face and make-up. 1: all of it, 2: no other hair (it is put up, or under something)
const FKW={on:0};
{const p0=person;person=(l,ps,o)=>{if(!FKW.on||!PPL.ok)return p0(l,ps,o);const n=FKW.on,q=folkHead({...l},n===2);FKW.l=q;FKW.on=0;try{const g=p0(q,ps,o);return g}finally{FKW.on=n}};
 const pm=pyMan;pyMan=(c,par)=>{const o=c.d[7];FKW.on=o.lady||o.o||o.santa||o.belly?0:o.up||o.knot?2:1;try{return pm(c,par)}finally{FKW.on=0}}}
const folkDo=f=>()=>{FKW.on=1;FKW.l=null;try{const g=f(),r=g?.userData.rig;if(r){r.fkl=FKW.l;r.sd??=(folkN(r.fkl||{face:0})%170)/10}return g}finally{FKW.on=0}};
