// Fewer triangles for far away, for the build of the picture women (src/ladybody.py and src/pics.py call this). The work is done by the game's own src/game/75n-thin.js
// stdin: {"P":[x,y,z,...],"I":[a,b,c,...],"t":[how many triangles for each level]}   stdout: [[a,b,c,...],...]; each level is made from the one before
import fs from 'fs';
const lodThin=new Function(fs.readFileSync(new URL('./game/75n-thin.js',import.meta.url),'utf8')+';return lodThin')(),q=JSON.parse(fs.readFileSync(0,'utf8')),P=Float64Array.from(q.P),out=[];let I=Uint32Array.from(q.I);
for(const t of q.t){I=lodThin(P,I,t);out.push(Array.from(I))}
process.stdout.write(JSON.stringify(out));
