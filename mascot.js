// Welcome mascot: pops up, smiles, puts palms together (wai), bows, then shrinks away.
// Original chibi flying squirrel (drawn from the real animal: grey-brown fur, cream face, gliding skin) with a white safety helmet.
// Not based on an existing character; no logo.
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
  <path d="M148 290C150 280 149 270 152 260Q156 253 160 259V306Q152 310 149 303Z" fill="#fff1dc" ${O}/>
</g>`;
const EYE = `<ellipse cx="106" cy="198" rx="25" ry="28" fill="#2a1a14"/><ellipse cx="106" cy="211" rx="16" ry="11" fill="#6b4431"/>`;
const EAR = `<path d="M66 158C40 150 22 130 26 108C46 100 74 112 88 132Z" fill="#a08872" ${O}/><path d="M66 146C50 140 38 128 38 118C52 116 68 124 76 134Z" fill="#f2b8a6"/>`;
const SKIN = `<path d="M118 292C92 300 72 322 66 350C82 352 92 360 98 374C108 372 118 368 126 360Z" fill="#a08872" ${O}/><path d="M112 306C96 314 84 328 78 344C90 348 98 354 104 362Z" fill="#fff1dc"/>`;
const LEG = `<path d="M100 408C98 388 112 378 130 378H156V408Q128 416 100 408Z" fill="#fff1dc" ${O}/><path d="M114 409v-9M128 410v-9" stroke="#1d2a44" stroke-width="3.500" stroke-linecap="round"/>`;
const TAIL = `<path d="M206 372C250 386 284 360 290 318C294 286 280 262 262 262C246 262 240 280 246 298C250 318 236 340 204 344Z" fill="#a08872" ${O}/><path d="M222 362C252 366 272 344 276 314C277 296 272 282 264 276" fill="none" stroke="#c4ae98" stroke-width="9" stroke-linecap="round"/>`;
const flip = g => `${g}<g transform="matrix(-1 0 0 1 320 0)">${g}</g>`;
const FIG = `<svg class="pm-fig" viewBox="18 8 284 412" aria-hidden="true">
 <g transform="translate(16 27) scale(.9)">${TAIL}</g>
 <g transform="translate(16 41) scale(.9)">${flip(LEG)}</g>
 <g transform="translate(16 27) scale(.9)"><g class="pm-body">
  ${flip(SKIN)}
  <path d="M114 376C102 344 104 306 122 282Q134 266 160 266T198 282C216 306 218 344 206 376Q160 396 114 376Z" fill="#7cc6f2" ${O}/>
  <path d="M109 334Q160 346 211 334L212 348Q160 360 108 348Z" fill="#e9eff6"/>
  <path d="M160 270V386" fill="none" ${O}/>
  <path d="M132 270L160 296L188 270L178 258H142Z" fill="#fff" ${O}/>
 </g></g>
 <g class="pm-head">
  ${flip(EAR)}
  <path d="M60 134C34 168 32 216 62 240C88 260 124 264 160 264S232 260 258 240C288 216 286 168 260 134Z" fill="#a08872" ${O}/>
  <path d="M160 158C146 146 120 142 98 150C66 160 50 192 58 220C68 250 118 258 160 258S252 250 262 220C270 192 254 160 222 150C200 142 174 146 160 158Z" fill="#fff1dc"/>
  <path d="M160 140V160" stroke="#8a725d" stroke-width="9" stroke-linecap="round"/>
  <g class="pm-open">${flip(EYE)}<ellipse cx="99" cy="188" rx="7.500" ry="8.500" fill="#fff"/><ellipse cx="207" cy="188" rx="7.500" ry="8.500" fill="#fff"/><circle cx="114" cy="207" r="4" fill="#fff"/><circle cx="222" cy="207" r="4" fill="#fff"/></g>
  <path class="pm-shut" d="M84 206Q106 180 128 206M192 206Q214 180 236 206" fill="none" stroke="#2a1a14" stroke-width="7" stroke-linecap="round"/>
  ${flip(`<ellipse cx="80" cy="231" rx="17" ry="10" fill="#ff9d94" opacity=".65"/><path d="M60 214L40 210M62 224L42 227" stroke="#7a6452" stroke-width="3" stroke-linecap="round"/>`)}
  <path d="M151 212Q160 207 169 212Q168 221 160 223Q152 221 151 212Z" fill="#e5877c" stroke="#1d2a44" stroke-width="3" stroke-linejoin="round"/>
  <path d="M145 229Q160 236 175 229Q173 249 160 249T145 229Z" fill="#b23a47" stroke="#1d2a44" stroke-width="3.500" stroke-linejoin="round"/><path d="M155 232.500H165V238Q160 240 155 238Z" fill="#fff"/><path d="M152 244Q160 238 168 244Q160 249 152 244Z" fill="#ff9d9a"/>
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
