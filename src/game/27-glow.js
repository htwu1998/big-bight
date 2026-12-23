// ───────── Golden hour ───────── the sky warms up at dawn and dusk, and bright things bloom
const LOOKS=0,SEAX='',SKYC='',SKYX=`uniform float uNeon;float cum(vec2 q){return texture2D(tN,q).r*.58+texture2D(tN,q*2.1+.3).g*.27+texture2D(tN,q*4.7+.1).b*.15;}
vec3 skyV(vec3 d){float h=max(d.y,0.);vec3 a=vec3(1.12,.47,.14),b=vec3(1.0,.32,.30),e=vec3(.42,.22,.46),f=vec3(.06,.14,.38);vec2 sd=normalize(uSun.xz+1e-4),dd=normalize(d.xz+1e-4);float tw=.5+.5*dot(sd,dd);a=mix(vec3(.62,.34,.46),a,tw);b=mix(vec3(.46,.28,.52),b,tw);
 vec3 c=mix(a,b,smoothstep(0.,.13,h));c=mix(c,e,smoothstep(.10,.38,h));c=mix(c,f,smoothstep(.3,.85,h));float s=max(dot(d,uSun),0.);c+=vec3(1.,.50,.16)*(pow(s,6.)*.16+pow(s,50.)*.62);
 vec2 p=d.xz/(h+.12)*.13+uWind*uT;p.x*=.55;float n=cum(p),n2=cum(p+uSun.xz*.03),th=mix(.64,.40,uCover);float cv=smoothstep(th,th+.22,n)*smoothstep(0.,.07,h);float lit=clamp(.5+(n2-n)*5.,0.,1.);vec3 cc=mix(vec3(.32,.17,.32),vec3(1.40,.50,.26),lit*(1.-smoothstep(.1,.6,h))*(.35+.65*tw)+.12);return mix(c,cc,cv*.85);}
`,SKYE=`if(uNeon>.01)c=mix(c,skyV(d),uNeon*(1.-uGrey));`;
const neonAt=h=>{h=(h%24+24)%24;const e=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};return Math.max(e(17.0,18.3,h)*(1-e(19.4,20.5,h)),.8*e(5.1,5.9,h)*(1-e(6.6,7.8,h)))};
