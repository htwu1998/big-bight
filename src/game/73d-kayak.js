// ───────── The kayak itself ───────── a sit-on-top drawn in code: sand hull, open deck, mesh chair, gear tracks and a paddle in its clips. Bow at -z
const KY={b:-1.62,s:1.52,fl:.13};
const kyT=z=>clamp((z-(KY.b+KY.s)/2)/((KY.s-KY.b)/2),-1,1),kyW=z=>{const t=kyT(z);return .44*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),t<0?2.2:2.6)),.96)+.008},kyTop=z=>{const t=kyT(z);return .37+(t<0?.12:.075)*t*t*Math.abs(t)},kyIn=z=>Math.max(.02,kyW(z)-.065-.02*Math.abs(kyT(z)));
const KYG={};
function kyParts(hull,ped,wr=0){const K=new PYKit(),c=wrCol({hull,wr})||HULLC[5],dk='#1b1f22',sh='#'+new THREE.Color(c).multiplyScalar(.9).getHexString(),A=-1.24,Z=1.16;
 // outside: a fair curve from the gunwale down to the keel
 for(const s of [-1,1])K.grid(wr?`wrp${wr}_kayak`:'plast',56,12,(u,v)=>{const z=lerp(KY.b,KY.s,.5-.5*Math.cos(Math.PI*u)),w=kyW(z),t=kyT(z),y1=kyTop(z),kl=-.12+.20*Math.pow(Math.abs(t),6),a=v*Math.PI/2,q=Math.pow(Math.cos(a),.42);return[s*w*(v>=1?0:q)*(1-.05*Math.sin(a*2)),lerp(y1,kl,Math.pow(v,.9)),z]},c);
 // gunwale, the two ends decked over, the well between them
 for(const s of [-1,1]){K.grid('plast',50,5,(u,v)=>{const z=lerp(A,Z,u),w=kyW(z),i=kyIn(z);return[s*lerp(w,i,v),kyTop(z)+.016*Math.sin(Math.PI*Math.min(1,v*1.25)),z]},c);
  K.grid('plast',50,8,(u,v)=>{const z=lerp(A,Z,u),i=kyIn(z),f=kyFloor(z),y=lerp(kyTop(z)+.012,f,v);return[s*(i-.035*v-.02*Math.pow(v,6)),y,z]},sh)}
 const cap=(a,b)=>K.grid('plast',14,12,(u,v)=>{const z=lerp(a,b,u),w=kyW(z),x=lerp(-1,1,v);return[x*w,kyTop(z)+.022*(1-x*x)*Math.min(1,w*8),z]},c);cap(KY.b,A);cap(Z,KY.s);
 for(const [z,d] of [[A,1],[Z,-1]])K.grid('plast',10,4,(u,v)=>[lerp(-1,1,u)*(kyIn(z)-.035*v),lerp(kyTop(z)+.012,kyFloor(z),v),z+d*.03*v],sh);
 K.grid('plast',90,10,(u,v)=>{const z=lerp(A,Z,u);return[lerp(-1,1,v)*(kyIn(z)-.05),kyFloor(z),z]},sh);
 // ribs moulded into the two tank wells
 for(const x of [-.14,-.05,.05,.14]){K.cush('plast',.03,.022,.30,x*.8,kyFloor(-1.0)+.008,-1.02,c,0,0,.01);K.cush('plast',.036,.022,.34,x*1.3,kyFloor(.95)+.008,.93,c,0,0,.01)}
 K.cush('plast',.52,.10,.10,0,.235,-.82,c,0,0,.045);
 // the middle tray: cup, round hatch, tackle slots; foot mats each side
 K.cush('plast',.17,.12,.70,0,.185,-.40,c,0,0,.035);K.cyl('matte',.043,.043,.004,0,.247,-.12,'#6b5f49',24);K.put('plast',new THREE.TorusGeometry(.044,.006,8,24).rotateX(Math.PI/2),c,at4(0,.248,-.12));K.cyl('plast',.068,.072,.014,0,.250,-.26,dk,28);K.cush('plast',.05,.014,.018,0,.262,-.26,'#30363a',.6,0,.005);for(let i=0;i<8;i++)K.cyl('steel',.0035,.0035,.004,Math.cos(i*.785)*.059,.259,-.26+Math.sin(i*.785)*.059,'#c9ced0',6);
 for(const x of [-.04,.04])K.cush('matte',.045,.006,.26,x,.246,-.52,'#5d523f',0,0,.002);
 for(const s of [-1,1]){K.grid('matte',44,1,(u,v)=>{const z=lerp(-.72,-.02,u);return[s*lerp(.095,kyIn(z)-.075,v),.137+.0035*(Math.round(u*44)%2),z]},'#22272a');
  // gear tracks and foot pegs with their red levers
  const track=(a,b)=>{for(let i=0;i<8;i++){const p=lerp(a,b,i/8),q=lerp(a,b,(i+1)/8),m=z=>[s*(kyW(z)+kyIn(z))/2,kyTop(z)+.022,z];K.tube('matte',m(p),m(q),.011,dk)}};track(-.86,-.30);track(.34,.74);
  const px=z=>s*(kyIn(z)-.03);K.tube('matte',[px(-.75),.275,-.75],[px(-.28),.275,-.28],.013,dk);K.cush('matte',.075,.10,.045,px(-.58)-s*.04,.265,-.58,dk,0,0,.012);K.cush('gloss',.05,.018,.02,px(-.58)-s*.05,.275,-.545,'#d8231c',0,0,.005);
  K.tube('matte',[px(-.05),.33,-.16],[px(-.05)-s*.018,.315,-.05],.011,dk);K.tube('matte',[px(-.05)-s*.018,.315,-.05],[px(.05),.33,.06],.011,dk);
  // rod holders behind the seat
  K.cyl('plast',.040,.044,.012,s*(kyW(.84)-.055),kyTop(.83)+.012,.84,dk,22);K.cyl('matte',.026,.026,.004,s*(kyW(.84)-.055),kyTop(.83)+.02,.84,'#050607',18);
  for(const z of [-1.12,-.90,.78,1.06]){K.put('steel',new THREE.TorusGeometry(.014,.003,6,14),PYC.steel,at4(s*.15,kyFloor(z)+.02,z,0,.4))}}
 for(const [z,d] of [[-1.43,-1],[1.36,1]]){const q=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;q.push([-Math.cos(a)*.075,kyTop(z)+.012+Math.sin(a)*.042,z])}for(let i=0;i<8;i++)K.tube('matte',q[i],q[i+1],i>0&&i<7?.0125:.008,dk)}
 // chair: grey tube frame, two mesh pads, straps to the gunwales
 const fr='#565b5c',ch='#17191b',t=(a,b,r=.0115)=>K.tube('steel',a,b,r,fr);for(const s of [-1,1]){const x=s*.215;t([x,.335,.10],[x,.325,.56]);t([x,.325,.56],[x*.93,.90,.80]);t([x,.335,.10],[x*.92,.15,.16]);t([x*.92,.15,.16],[x*.92,.15,.52]);t([x*.92,.15,.52],[x,.325,.56]);K.ball('steel',.0125,x*.93,.90,.80,fr,10);K.tube('matte',[x*.97,.70,.715],[s*(kyIn(.12)+.02),kyTop(.12)+.01,.10],.007,ch);K.tube('matte',[x*.95,.80,.755],[s*(kyIn(.9)),kyTop(.9)+.01,.90],.006,ch)}t([-.2,.90,.80],[.2,.90,.80]);t([-.215,.335,.10],[.215,.335,.10]);t([-.2,.15,.16],[.2,.15,.16]);
 K.cush('mesh',.41,.055,.44,0,.352,.325,ch,0,0,.026);for(let i=0;i<4;i++)K.cush('mesh',.082,.022,.36,-.144+i*.096,.384,.325,'#24282a',0,0,.010);
 const bk=(w,h,d,x,y,z,col,r)=>K.cush('mesh',w,h,d,x,y,z,col,0,.395,r);bk(.38,.44,.045,0,.61,.672,ch,.02);for(let i=0;i<4;i++)bk(.075,.36,.022,-.129+i*.086,.61,.642,'#24282a',.010);bk(.40,.13,.055,0,.845,.770,'#0e1011',.024);
 // paddle along the port side, in its clips
 {const p=z=>[-(kyW(z)+.005),kyTop(z)+.055,z];const a=[-.375,.462,-.86],b=[-.375,.462,1.02];K.tube('matte',a,b,.0145,'#2a2f33');for(const [e,d] of [[a,-1],[b,1]]){const g=new THREE.SphereGeometry(1,16,10).scale(.085,.009,.21);K.put('plast',g,'#ff6a1c',at4(e[0],e[1],e[2]+d*.19,0,0,.25))}for(const z of [-.42,.66])K.cush('matte',.03,.075,.035,-.375,.428,z,dk,0,0,.008)}
 // the pedal unit drops through the tray
 if(ped){K.cush('plast',.10,.24,.15,0,.34,-.60,'#23282b',.0,.12,.03);K.cyl('steel',.012,.012,.30,0,.42,-.60,PYC.steel,10,0,Math.PI/2);for(const s of [-1,1]){K.tube('steel',[s*.14,.42,-.60],[s*.14,.42+s*.11,-.60-s*.04],.010,PYC.steel);K.cush('matte',.10,.022,.075,s*.19,.42+s*.11,-.60-s*.04,dk,0,0,.008)}}
 const g=new THREE.Group();K.build(g,(x,y,z)=>{const i=kyIn(z)-Math.abs(x);return i>.01&&y<kyTop(z)-.01&&y>.05?1-.30*clamp((kyTop(z)-y)/.24,0,1)*(z>.05&&z<.62&&y<.31?1.7:1):1});g.traverse(o=>{if(o.isMesh)o.geometry.userData.keep=1});return g.children}
const kyFloor=z=>KY.fl+.075*smooth3(-.80,-.86,z)+.085*smooth3(.60,.70,z);
// paint and geometry are kept between trips, so a new kayak costs nothing
function povKayak(g,b=boatLook('kayak')){const wr=wrOf(b)?b.wr|0:0,k=[b.hull|0,b.eng|0,wr].join();for(const m of KYG[k]=KYG[k]||kyParts(b.hull|0,b.eng|0,wr)){const q=m.clone();q.userData={keep:1};g.add(q)}const nm=tidy(b.name||'')||'Big Bight 10',mt=nameMat(nm,wrInk(b)?'#f3f0e6':'#22282c');for(const s of [-1,1]){const z0=-.95,m=new THREE.PlaneGeometry(.62,.12,10,1),p=m.attributes.position,uv=m.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));for(let i=0;i<p.count;i++){const z=z0-s*p.getX(i),y=.245+p.getY(i),v=Math.pow(clamp((kyTop(z)-y)/(kyTop(z)+.12),0,1),1/.9),a=v*Math.PI/2;p.setXYZ(i,s*(kyW(z)*Math.pow(Math.cos(a),.42)*(1-.05*Math.sin(a*2))+.004),y,z)}m.computeVertexNormals();const o=add(g,m,mt);o.userData.soft=1}W3.scan=null;W3.wet=[]}
POV.d.kayak={parts:{}};CODE.hu.push('kayak');
