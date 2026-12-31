// ───────── The people round the game ───────── guests, waiters, sellers and porters (Rick, Dec 31: whoever is not part of the fishing itself gets the new hair, faces, clothes and ways to stand). The crew, the captain, your friends and you are not touched here
// Everything follows from who they were before: the same person always comes out the same, on every screen
const folkN=l=>{let h=(l.face+1)*131+(l.shirt||0)*17+(l.pants||0)*29+(l.hcol||0)*7+(l.hat||0)*41+(l.beard||0)*53+(l.print||0)*61+(l.eyes||0)*5;for(const c of l.gid||'')h=h*31+c.charCodeAt(0)|0;h=Math.imul(h^h>>>13,0x5bd1e995);return(h^h>>>15)>>>0};
// hair that suits a head: the bald one keeps his, a grey gentleman gets nothing curly
const FKH={m:{0:[4,5,6,8],1:[4,5,7,9],2:[4,5,6,6],3:[6,5,9,4],4:[8,8,4,5],5:[5,7,4,6],6:[0],11:[5,7,0],12:[8,7,4,6]},f:[4,5,6,7,8,9]};
function folkHead(l,no){const n=folkN(l),f=FACES11[l.face][0]==='f';if(l.fs===undefined)l.fs=1+n%9;if(l.mk===undefined)l.mk=f?1+(n>>>4)%8:[0,0,0,7,0,5][(n>>>4)%6];if(!no&&!(l.hair>3)&&!(l.hat===3&&l.hatc===9)/* a cook: the tall hat */&&!(l.top===1&&!f)){const H=f?FKH.f:FKH.m[l.face]||[0];const h=H[(n>>>7)%H.length];if(h&&!NHNO.includes(FACES11[l.face]))l.hair=h}return l}
// their own clothes, unless what they wear is a uniform
function folk(face,o={},duty){const l=PYL(face,o),n=folkN(l);if(duty)return l;if(o.top===undefined&&!o.swim&&n%8){l.top=DAYTOPS[(n>>>10)%DAYTOPS.length];if(l.top===51&&FACES11[face][0]==='m')l.top=48;if(o.bot===undefined)l.bot=1;if(o.boot===undefined)l.boot=[14,16,17,18,17][(n>>>14)%5];if(l.hat<4&&l.top===42)l.hat=4}return l}
// one of them, ready to be stood somewhere
const folkG=(face,o)=>person(folk(face,o),'stand',{small:1});
