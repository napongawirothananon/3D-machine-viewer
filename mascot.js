// Welcome mascot: pops up, smiles, puts palms together (wai), bows, then shrinks away.
// Original chibi white bear with a white safety helmet and a light-blue shirt.
// Not based on an existing character; no logo.
// Self-contained (SVG, CSS, th/en/ja text). Use: <script type="module" src="mascot.js"></script>
// Shows once per page load. Close: the X button or Esc.. Clicks pass through to the page beside the figure.

const TEXT = {
  th: { hi: 'สวัสดีจ้า', msg: 'ยินดีต้อนรับสู่แผนก PFY', close: 'ปิด' },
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
.pm-say { position: relative; margin: 0 -14px 16px; padding: 12px 44px 14px; text-align: center; background: #fff; color: var(--blue, #004098); border: 3px solid var(--blue, #004098); border-radius: 30px; pointer-events: auto;
  animation: pm-say .35s .8s cubic-bezier(.2,1.4,.4,1) both; transform-origin: 50% 100%; }
.pm-say::after { content: ''; position: absolute; left: 50%; bottom: -11px; width: 16px; height: 16px; margin-left: -8px; background: inherit; border: solid var(--blue, #004098); border-width: 0 3px 3px 0; border-radius: 0 0 5px 0; transform: rotate(45deg); }
.pm-say b { display: block; font-size: 25px; line-height: 1.35; }
.pm-say span { display: block; font-size: 17px; line-height: 1.45; }
.pm-say button { position: absolute; right: 0; top: 0; width: 44px; height: 44px; border: 0; background: none; cursor: pointer; color: inherit; padding: 0; border-radius: 22px; }
.pm-say button:hover { background: var(--blue-soft, #eaeef4); }
.pm-say button:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -5px; }
.pm-say button svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; fill: none; }
.pm-fore { transform-box: view-box; transform-origin: 118px 288px; animation: pm-wai .55s 1s cubic-bezier(.3,1.3,.5,1) both; }
.pm-head { transform-box: view-box; transform-origin: 160px 250px; animation: pm-bow 1.6s 1.75s ease-in-out both; }
.pm-body { transform-box: view-box; transform-origin: 160px 340px; animation: pm-lean 1.6s 1.75s ease-in-out both; }
.pm-open { transform-box: fill-box; transform-origin: 50% 50%; animation: pm-open 1.6s 1.75s linear both, pm-blink 2.6s 3.7s linear infinite; }
.pm-tail { transform-box: view-box; transform-origin: 208px 326px; animation: pm-tail .9s .9s ease-in-out infinite alternate; }
.pm-stars { transform-box: view-box; transform-origin: 160px 180px; animation: pm-stars .5s 1.45s cubic-bezier(.2,1.8,.4,1) both; }
.pm-shut { animation: pm-shut 1.6s 1.75s linear both; }
@keyframes pm-in { from { opacity: 0; transform: scale(.1); } 40% { opacity: 1; } to { transform: none; } }
@keyframes pm-out { 70% { opacity: 1; } to { opacity: 0; transform: scale(.05); } }
@keyframes pm-say { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: none; } }
@keyframes pm-wai { from { transform: rotate(118deg); } to { transform: none; } }
@keyframes pm-bow { 0%, 100% { transform: none; } 35%, 65% { transform: translateY(12px) scaleY(.95); } }
@keyframes pm-lean { 0%, 100% { transform: none; } 35%, 65% { transform: scaleY(.97); } }
@keyframes pm-open { 0%, 22%, 82%, 100% { opacity: 1; } 28%, 76% { opacity: 0; } }
@keyframes pm-shut { 0%, 22%, 82%, 100% { opacity: 0; } 28%, 76% { opacity: 1; } }
@keyframes pm-tail { from { transform: rotate(-4deg); } to { transform: rotate(6deg); } }
@keyframes pm-stars { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
@keyframes pm-blink { 0%, 92%, 100% { transform: none; } 96% { transform: scaleY(.1); } }
@keyframes pm-fade { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  #pfy-mascot { animation: pm-fade .3s both; } #pfy-mascot.out { display: none; }
  #pfy-mascot *, #pfy-mascot::before { animation: none !important; } .pm-shut { opacity: 0; }
}
@media print { #pfy-mascot { display: none; } }`;

const O = 'stroke="#6a4a3f" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round"';
const flip = g => `${g}<g transform="matrix(-1 0 0 1 320 0)">${g}</g>`;
// one side of the figure; the other side is this mirrored
const FORE = `<g class="pm-fore">
  <path d="M98 292C98 276 112 270 126 274L147 283C152 292 148 303 140 306L118 314C106 315 97 306 98 292Z" fill="url(#pm-sl)" ${O}/>
  <path d="M139 279L149 283C152 291 149 301 142 305L134 308C139 299 141 289 139 279Z" fill="#e6f5fe" ${O}/>
  <path d="M144 285C143 272 148 254 156 253Q160 253 160 258V304Q151 308 145 302C142 297 144 291 144 285Z" fill="url(#pm-fur)" ${O}/>
</g>`;
const EAR = `<circle cx="70" cy="98" r="27" fill="url(#pm-fur)" ${O}/><circle cx="72" cy="101" r="15.500" fill="#ffc2b8"/>`;
const EYE = `<ellipse cx="107" cy="172" rx="17.500" ry="21" fill="url(#pm-eye)"/><path d="M87 165Q91 149 108 149Q122 150 126 162" fill="none" stroke="#2b1a18" stroke-width="4.600" stroke-linecap="round"/>`;
const SHINE = x => `<ellipse cx="${x - 5}" cy="164" rx="6.500" ry="7.800" fill="#fff"/><circle cx="${x + 7}" cy="180" r="3.400" fill="#fff"/><circle cx="${x + 7}" cy="166" r="1.900" fill="#fff"/><path d="M${x - 9} 184Q${x} 192 ${x + 8} 186" fill="none" stroke="#d99a62" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
const FOOT = `<path d="M110 334V350C104 354 104 366 114 367H150C158 366 158 356 154 351V334Z" fill="url(#pm-fur)" ${O}/><path d="M121 366v-7M131 367v-7M141 366v-7" stroke="#6a4a3f" stroke-width="2.800" stroke-linecap="round"/>`;
const STAR = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z" fill="${c}"/>`;
const FIG = `<svg class="pm-fig" viewBox="4 4 312 370" aria-hidden="true">
 <defs><radialGradient id="pm-fur" cx=".5" cy=".38" r=".68"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#e3dfec"/></radialGradient>
 <linearGradient id="pm-eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241513"/><stop offset=".55" stop-color="#4a2a1f"/><stop offset="1" stop-color="#9a5e36"/></linearGradient>
 <linearGradient id="pm-hat" x1="0" y1="0" x2="1" y2="1"><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#cfdfef"/></linearGradient>
 <linearGradient id="pm-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4e0fa"/><stop offset="1" stop-color="#8ccaf1"/></linearGradient>
 <linearGradient id="pm-sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dbf9"/><stop offset="1" stop-color="#7dc0ec"/></linearGradient></defs>
 <g class="pm-tail"><circle cx="222" cy="322" r="15" fill="url(#pm-fur)" ${O}/></g>
 ${flip(FOOT)}
 <g class="pm-body">
  <path d="M106 346C94 316 98 280 120 254H200C222 280 226 316 214 346Q160 360 106 346Z" fill="url(#pm-sh)" ${O}/>
  <path d="M160 290V352" fill="none" stroke="#6a4a3f" stroke-width="2.400"/><circle cx="168" cy="317" r="3.200" fill="#fff" stroke="#6a4a3f" stroke-width="1.800"/><circle cx="168" cy="336" r="3.200" fill="#fff" stroke="#6a4a3f" stroke-width="1.800"/>
  <path d="M183 318H203V331Q193 339 183 331Z" fill="#a9dbf9" stroke="#6a4a3f" stroke-width="2.400" stroke-linejoin="round"/><path d="M183 323H203" stroke="#6a4a3f" stroke-width="2"/>
 </g>
 ${flip(`<path d="M134 250L112 262L120 284L146 270L152 252Z" fill="#dff2fd" ${O}/>`)}
 <g class="pm-head">
  ${flip(EAR)}
  <path d="M160 76C222 76 264 108 271 156C273 170 272 180 280 187Q274 194 270 194Q276 203 276 209Q268 212 262 210Q262 219 259 225Q250 226 243 222C224 246 196 256 160 256S96 246 77 222Q70 226 61 225Q58 219 58 210Q52 212 44 209Q44 203 50 194Q46 194 40 187C48 180 47 170 49 156C56 108 98 76 160 76Z" fill="url(#pm-fur)" ${O}/>
  <path d="M84 112Q160 88 238 108Q230 96 222 92Q160 80 96 96Z" fill="#d9d5e6"/>
  <path d="M120 100Q122 116 134 122Q134 112 140 106Q146 122 160 127Q158 114 164 106Q174 118 186 118Q182 108 186 100Z" fill="#fff" ${O}/>
  ${flip(`<ellipse cx="80" cy="206" rx="17" ry="10.500" fill="#ffa7a3" opacity=".7"/><path d="M95 137Q103 131 112 134" fill="none" stroke="#a98d80" stroke-width="4.500" stroke-linecap="round"/>`)}
  <g class="pm-open">${flip(EYE)}${SHINE(107)}${SHINE(213)}</g>
  <path class="pm-shut" d="M88 178Q107 156 126 178M194 178Q213 156 232 178" fill="none" stroke="#2b1a18" stroke-width="5.500" stroke-linecap="round"/>
  <ellipse cx="160" cy="207" rx="38" ry="27" fill="#fff"/><path d="M125 216Q134 233 160 234T195 216" fill="none" stroke="#d9d3e2" stroke-width="4" stroke-linecap="round"/>
  <path d="M141 206Q160 213 179 206Q180 232 160 232T141 206Z" fill="#a8323f" stroke="#6a4a3f" stroke-width="3" stroke-linejoin="round"/><path d="M147 223Q160 213 173 223Q168 230.500 160 230.500T147 223Z" fill="#ff9a98"/>
  <path d="M135 203Q143 211 152 209Q159 207 160 200Q161 207 168 209Q177 211 185 203" fill="none" ${O}/>
  <path d="M145 188Q160 181 175 188Q175 200 160 202.500Q145 200 145 188Z" fill="#2b1a18"/><ellipse cx="155" cy="189.500" rx="5.500" ry="2.500" fill="#fff" opacity=".75"/>
  <g transform="rotate(-4 160 90)">
   <path d="M82 92C80 44 112 14 160 14S240 44 238 92Z" fill="url(#pm-hat)" ${O}/>
   <path d="M146 16C141 40 140 66 141 90H179C180 66 179 40 174 16Q160 10 146 16Z" fill="#fff" ${O}/>
   <path d="M103 48Q95 60 94 76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M216 46Q226 61 227 78" fill="none" stroke="#bcd2e7" stroke-width="6" stroke-linecap="round"/>
   <path d="M64 98C62 86 75 83 87 83H233C245 83 258 86 256 98C255 108 243 109 233 106Q160 93 87 106C77 109 65 108 64 98Z" fill="#fff" ${O}/>
  </g>
 </g>
 ${flip(FORE)}
 <g class="pm-stars">${STAR(26, 78, 1.1, '#ffd45e')}${STAR(292, 66, 1.3, '#ff9db0')}${STAR(38, 284, .8, '#7cc6f2')}${STAR(274, 32, .6, '#ffd45e')}</g>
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
