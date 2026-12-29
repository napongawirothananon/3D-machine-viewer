// Welcome mascot: pops up, smiles, puts palms together (wai), bows, then shrinks away.
// Original chibi girl engineer (big head, small body) with a white safety helmet. Not based on a real person or an existing character; no logo.
// Self-contained (SVG, CSS, th/en/ja text). Use: <script type="module" src="mascot.js"></script>
// Shows once per page load. Close: the X button or Esc.. Clicks pass through to the page beside the figure.

const TEXT = {
  th: { hi: 'สวัสดีค่ะ', msg: 'ยินดีต้อนรับสู่แผนก PFY', close: 'ปิด' },
  en: { hi: 'Sawasdee!', msg: 'Welcome to the PFY Department', close: 'Close' },
  ja: { hi: 'サワディー！', msg: 'PFY 部門へようこそ', close: '閉じる' },
};
const STAY = 4350; // the wai and bow end at 3350 ms, then 1 second more

const CSS = `
#pfy-mascot { position: fixed; inset: 0; z-index: 60; display: grid; place-content: center; justify-items: center; pointer-events: none; font-family: inherit; }
#pfy-mascot::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 55%, rgba(255,255,255,.94) 0, rgba(255,255,255,.72) 300px, rgba(255,255,255,.35) 100%); animation: pm-fade .35s both; }
.pm-pop { position: relative; width: min(330px, 74vw, 46vh); transform-origin: 50% 62%; animation: pm-in .75s .1s cubic-bezier(.2,1.6,.4,1) both; }
#pfy-mascot.out .pm-pop { animation: pm-out .5s cubic-bezier(.6,-.4,.8,.4) both; }
#pfy-mascot.out::before { animation: pm-fade .45s reverse both; }
#pfy-mascot svg.pm-fig { display: block; width: 100%; height: auto; pointer-events: auto; }
.pm-say { position: relative; margin: 0 -14px 16px; padding: 12px 44px 14px; text-align: center; background: var(--blue, #004098); color: #fff; pointer-events: auto;
  animation: pm-say .35s .8s cubic-bezier(.2,1.4,.4,1) both; transform-origin: 50% 100%; }
.pm-say::after { content: ''; position: absolute; left: 50%; bottom: -8px; width: 16px; height: 16px; margin-left: -8px; background: inherit; transform: rotate(45deg); }
.pm-say b { display: block; font-size: 25px; line-height: 1.35; }
.pm-say span { display: block; font-size: 17px; line-height: 1.45; }
.pm-say button { position: absolute; right: 0; top: 0; width: 44px; height: 44px; border: 0; background: none; cursor: pointer; color: #fff; padding: 0; }
.pm-say button:hover { background: rgba(255,255,255,.18); }
.pm-say button:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -5px; }
.pm-say button svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; fill: none; }
.pm-fore { transform-box: view-box; transform-origin: 112px 322px; animation: pm-wai .55s 1s cubic-bezier(.3,1.3,.5,1) both; }
.pm-head { transform-box: view-box; transform-origin: 160px 262px; animation: pm-bow 1.6s 1.75s ease-in-out both; }
.pm-body { transform-box: view-box; transform-origin: 160px 410px; animation: pm-lean 1.6s 1.75s ease-in-out both; }
.pm-open { transform-box: fill-box; transform-origin: 50% 50%; animation: pm-open 1.6s 1.75s linear both, pm-blink 2.6s 3.7s linear infinite; }
.pm-shut { animation: pm-shut 1.6s 1.75s linear both; }
@keyframes pm-in { from { opacity: 0; transform: scale(.1); } 40% { opacity: 1; } to { transform: none; } }
@keyframes pm-out { 70% { opacity: 1; } to { opacity: 0; transform: scale(.05); } }
@keyframes pm-say { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: none; } }
@keyframes pm-wai { from { transform: rotate(118deg); } to { transform: none; } }
@keyframes pm-bow { 0%, 100% { transform: none; } 35%, 65% { transform: translateY(12px) scaleY(.95); } }
@keyframes pm-lean { 0%, 100% { transform: none; } 35%, 65% { transform: scaleY(.97); } }
@keyframes pm-open { 0%, 22%, 82%, 100% { opacity: 1; } 28%, 76% { opacity: 0; } }
@keyframes pm-shut { 0%, 22%, 82%, 100% { opacity: 0; } 28%, 76% { opacity: 1; } }
@keyframes pm-blink { 0%, 92%, 100% { transform: none; } 96% { transform: scaleY(.1); } }
@keyframes pm-fade { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  #pfy-mascot { animation: pm-fade .3s both; } #pfy-mascot.out { display: none; }
  #pfy-mascot *, #pfy-mascot::before { animation: none !important; } .pm-shut { opacity: 0; }
}
@media print { #pfy-mascot { display: none; } }`;

const O = 'stroke="#1d2a44" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
// one side of the figure; the other side is this mirrored
const FORE = `<g class="pm-fore">
  <path d="M100 312Q104 300 118 300L143 290L150 312L122 330Q106 336 100 326Z" fill="#5fb2e6" ${O}/>
  <path d="M141 288L149 285L157 308L149 314Z" fill="#fff" ${O}/>
  <path d="M148 290C150 280 149 270 152 260Q156 253 160 259V306Q152 310 149 303Z" fill="#fbd9b8" ${O}/>
</g>`;
const EYE = `<ellipse cx="110" cy="192" rx="24" ry="30" fill="#fff"/>
  <ellipse cx="112" cy="194" rx="20.500" ry="27.500" fill="#143f6e"/><ellipse cx="112" cy="203" rx="16" ry="17" fill="#3f9fe0"/><ellipse cx="112" cy="211" rx="10.500" ry="8.500" fill="#a5dcff"/><ellipse cx="112" cy="194" rx="8" ry="11" fill="#0a1d33"/>
  <path d="M85 184Q90 160 112 160Q131 161 136 178" fill="none" stroke="#1d1410" stroke-width="7" stroke-linecap="round"/><path d="M86 184L76 180M89 174L80 167" stroke="#1d1410" stroke-width="4.500" stroke-linecap="round"/>`;
const HAIR = `<path d="M160 96H58C44 140 34 190 34 226C34 252 50 270 76 268C92 267 100 258 98 248L160 252Z" fill="#a8622f" ${O}/>`;
const LOCK = `<path d="M60 122C52 160 46 196 50 226C53 244 68 250 80 240C74 226 76 200 84 178C88 164 92 150 92 128Z" fill="#c67c3f" ${O}/><path d="M66 146C61 172 58 196 60 218" fill="none" stroke="#e6a869" stroke-width="5" stroke-linecap="round"/>`;
const LEG = `<path d="M118 366H158V398H120Z" fill="#26364f" ${O}/><path d="M106 412Q104 394 124 393H158V412Z" fill="#3a3f47" ${O}/><path d="M106 412H158" stroke="#f0b429" stroke-width="5" stroke-linecap="round"/>`;
const flip = g => `${g}<g transform="matrix(-1 0 0 1 320 0)">${g}</g>`;
const FIG = `<svg class="pm-fig" viewBox="24 8 272 412" aria-hidden="true">
 <g transform="translate(16 41) scale(.9)">${flip(LEG)}</g>
 <g transform="translate(16 27) scale(.9)"><g class="pm-body">
  <path d="M112 372C108 340 106 306 122 282Q134 266 160 266T198 282C214 306 212 340 208 372Q160 382 112 372Z" fill="#7cc6f2" ${O}/>
  <path d="M116 330Q160 340 204 330L205 344Q160 354 115 344Z" fill="#e9eff6"/>
  <path d="M160 270V376" fill="none" ${O}/><path d="M111 356Q160 366 209 356L208 373Q160 383 112 373Z" fill="#8a5a2f" ${O}/><path d="M151 359h18v18h-18z" fill="#f3cf5b" ${O}/>
  <path d="M132 270L160 296L188 270L178 258H142Z" fill="#fff" ${O}/>
 </g></g>
 <g class="pm-head">
  ${flip(HAIR)}
  <path d="M66 140C54 216 94 260 160 261C226 260 266 216 254 140Z" fill="#fbd9b8" ${O}/>
  ${flip(`<path d="M92 158Q104 146 124 150" fill="none" stroke="#8a4d22" stroke-width="5" stroke-linecap="round"/>`)}
  <g class="pm-open">${EYE}<g transform="matrix(-1 0 0 1 320 0)">${EYE}</g><ellipse cx="104" cy="182" rx="7.500" ry="9.500" fill="#fff"/><ellipse cx="202" cy="182" rx="7.500" ry="9.500" fill="#fff"/><circle cx="121" cy="208" r="4.500" fill="#fff"/><circle cx="219" cy="208" r="4.500" fill="#fff"/><circle cx="122" cy="180" r="2.500" fill="#fff"/><circle cx="220" cy="180" r="2.500" fill="#fff"/></g>
  <path class="pm-shut" d="M88 200Q110 176 132 200M188 200Q210 176 232 200" fill="none" stroke="#1d1410" stroke-width="7" stroke-linecap="round"/>
  ${flip(`<ellipse cx="92" cy="230" rx="16" ry="9.500" fill="#ff9d94" opacity=".7"/><path d="M85 233l4-7M94 234l4-7" stroke="#ea7a70" stroke-width="2.500" stroke-linecap="round"/>`)}
  <path d="M157.500 217Q160 219 162.500 217" fill="none" stroke="#c98d62" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M146 227Q160 233 174 227Q172 247 160 247T146 227Z" fill="#b23a47" stroke="#1d2a44" stroke-width="3.500" stroke-linejoin="round"/><path d="M152 242Q160 236 168 242Q160 247.500 152 242Z" fill="#ff9d9a"/>
  ${flip(LOCK)}
  <path d="M78 122C78 144 84 158 96 164C102 158 105 152 107 146C112 158 122 164 134 164C141 158 145 150 147 142C152 156 162 163 176 162C182 156 185 150 186 143C192 156 202 163 220 164C234 156 242 142 242 122Z" fill="#c67c3f" ${O}/>
  <path d="M98 138Q100 146 98 152M136 136Q139 146 136 153M178 136Q181 146 178 152M218 138Q221 146 218 153" fill="none" stroke="#e6a869" stroke-width="4.500" stroke-linecap="round"/>
  <path d="M52 122C46 56 92 16 160 16S274 56 268 122Z" fill="#fff" ${O}/>
  <path d="M218 30C246 48 262 78 262 118H236C240 84 234 54 218 30Z" fill="#d9e3ef"/>
  <path d="M142 18C136 48 135 84 136 120H184C185 84 184 48 178 18Q160 12 142 18Z" fill="#f4f7fb" ${O}/>
  <path d="M88 52Q72 72 70 98" fill="none" stroke="#e3ebf4" stroke-width="8" stroke-linecap="round"/>
  <g transform="translate(88 76) rotate(-6)"><path d="M0 0H33V22H0Z" fill="#fff"/><path d="M0 0H33V3.700H0ZM0 18.300H33V22H0Z" fill="#d22f3c"/><path d="M0 7.300H33V14.700H0Z" fill="#26346f"/><path d="M0 0H33V22H0Z" fill="none" stroke="#b9c6d6" stroke-width="1.500"/></g>
  <g transform="translate(199 72) rotate(6)"><path d="M0 0H33V22H0Z" fill="#fff" stroke="#b9c6d6" stroke-width="1.500"/><circle cx="16.500" cy="11" r="6.500" fill="#d22f3c"/></g>
  <path d="M36 128C34 114 46 109 60 110H260C274 109 286 114 284 128C283 139 270 141 256 138Q160 122 64 138C50 141 37 139 36 128Z" fill="#fff" ${O}/>
 </g>
 <g transform="translate(16 27) scale(.9)">${flip(FORE)}</g>
</svg>`;

function show() {
  if (document.getElementById('pfy-mascot')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const box = document.createElement('div'); box.id = 'pfy-mascot';
  box.innerHTML = `<div class="pm-pop"><div class="pm-say"><div role="status"><b></b><span></span></div><button type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button></div>${FIG}</div>`;
  const btn = box.querySelector('button');
  const setText = () => {
    const s = TEXT[document.documentElement.lang] || TEXT.th;
    box.querySelector('b').textContent = s.hi; box.querySelector('.pm-say span').textContent = s.msg;
    btn.setAttribute('aria-label', s.close);
  };
  let timer = 0, gone = false;
  const leave = () => {
    if (gone) return;
    gone = true; clearTimeout(timer); box.classList.add('out');
    document.removeEventListener('keydown', onKey); document.removeEventListener('langchange', setText);
    setTimeout(() => { box.remove(); st.remove(); }, 550);
  };
  const onKey = e => { if (e.key === 'Escape') leave(); };
  const arm = ms => { clearTimeout(timer); timer = setTimeout(leave, ms); };
  btn.addEventListener('click', leave);
  document.addEventListener('keydown', onKey); document.addEventListener('langchange', setText);
  document.body.append(box); setText(); arm(STAY);
}
setTimeout(show, 600);
