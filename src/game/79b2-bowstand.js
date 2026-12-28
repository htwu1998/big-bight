// ───────── A step to stand on in the bow ───────── the skiff's bow deck lies 36 cm below her gunwale, so on the start screen one boot was hidden and the other cut off, as if a foot were missing (playtest of Dec 27, item 25). Now you stand on a casting platform, the way people do on a real one, and both boots show
const BST={y:.31,g:null};
function bstMake(){if(BST.g)return BST.g;const g=new THREE.Group(),P=[],w=.92,l=.80,h=BST.y,wh='#ece9e0',gr='#c6c5bd',al='#8f989d';
 P.push([new THREE.BoxGeometry(w,.036,l),wh,at4(0,h-.024,0)],[new THREE.BoxGeometry(w-.07,.008,l-.07),gr,at4(0,h-.004,0)]);
 for(const a of [-1,1]){for(const b of [-1,1])P.push([new THREE.CylinderGeometry(.016,.016,h-.04,10),al,at4(a*(w/2-.07),(h-.04)/2,b*(l/2-.07))],[new THREE.CylinderGeometry(.034,.038,.014,12),'#2a2f33',at4(a*(w/2-.07),.007,b*(l/2-.07))]);
  P.push([new THREE.CylinderGeometry(.012,.012,l-.14,8),al,at4(a*(w/2-.07),.09,0,Math.PI/2,0,0)])}
 const m=new THREE.Mesh(shape(P),vmat({roughness:.55,envMapIntensity:.7}));m.castShadow=m.receiveShadow=true;m.geometry.userData.keep=1;g.add(m);return BST.g=g}
{const t0=titleStand;titleStand=function(){t0();const k=TT.k,on=TT.me&&k!=='kayak'&&(k==='skiff'||!POV.d[k]);if(!on){BST.g?.removeFromParent();return}const g=bstMake(),p=TT.me.position;g.position.copy(p);g.position.y+=.02;p.y+=BST.y+.005;rig.add(g)};
 const c0=titleClear;titleClear=function(){c0();BST.g?.removeFromParent()}}
