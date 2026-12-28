// ───────── The button for what a sentence asks ───────── a sentence that tells you to do something has the button for it (Nick's playtest, Dec 27, point 48)
// the records tell you to make an account, and now they take you there
{const c0=renderCrew;renderCrew=async B=>{await c0(B);if(open!=='crew'||cloud||window.claude?.use||!netOk()||$('whacc'))return;const n=[...B.querySelectorAll('p.note')].pop();if(!n)return;const d=el('div','btns'),b=el('button','go',tr('Make an account','注册账号'));d.id='whacc';b.onclick=e=>{e.stopPropagation();snd.click();panel('save','crew')};d.append(b);n.after(d)}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'/* a sliver of a shadow made the look page slide sideways by four points */#pbody{overflow-x:hidden}'}));
