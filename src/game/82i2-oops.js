// ───────── The notes of what went wrong, to read and to copy ───────── under the numbers of "How fast it runs" (82i), and in what its button copies. Kept by 20a-oops
const oopText=()=>OOPL.map(e=>`${new Date(e.t).toISOString().slice(0,16).replace('T',' ')} UTC, build ${e.b||'?'}, ${e.w}${e.n>1?`, ${e.n} times`:''}: ${e.m}${e.s?` [${e.s}]`:''}`).join('\n');
{const t0=spText;spText=()=>t0()+(OOPL.length?`\nnotes of errors:\n${oopText()}`:'');
 const p0=speedPage;speedPage=B=>{p0(B);const n=OOPL.length;B.append(el('h3','',tr('Notes of errors','出错记录')),el('p','note',n?tr('What went wrong on this device, newest first. It stays here: nothing is sent. Copy it if you want help.','这台设备上出过的错，最新的在前。只留在本机，不会发送。需要帮忙时可以复制。'):tr('Nothing has gone wrong on this device.','这台设备上还没有出过错。')));if(!n)return;
  B.append(el('pre','spt',oopText()));const r=el('div','btns'),bt=(t,f)=>{const x=el('button','go alt',t);x.onclick=f;r.append(x);return x};
  bt(tr('Copy the notes','复制记录'),async e=>{const x=e.currentTarget;try{await navigator.clipboard.writeText(`Big Bight, ${spDev()}\n${oopText()}`);x.textContent=tr('Copied','已复制')}catch{say(tr('Take a picture of this page instead.','直接截图也可以。'))}}).id='oopc';
  bt(tr('Clear the notes','清空记录'),()=>{snd.click();OOPL=[];oopKeep();renderPanel()}).id='oopx';B.append(r)}}
// the graphics card gave up: no error says so
cv.addEventListener('webglcontextlost',()=>oopNote('the graphics chip dropped the picture'));
