// Welcome mascot: pops up, smiles, puts palms together (wai), bows, then shrinks away.
// Original chibi flying squirrel (milk-tea fur, cream face, soft brown outlines) with a white safety helmet.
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
.pm-say { position: relative; margin: 0 -14px 16px; padding: 12px 44px 14px; text-align: center; background: #fff; color: var(--blue, #004098); border: 3px solid var(--blue, #004098); border-radius: 30px; pointer-events: auto;
  animation: pm-say .35s .8s cubic-bezier(.2,1.4,.4,1) both; transform-origin: 50% 100%; }
.pm-say::after { content: ''; position: absolute; left: 50%; bottom: -11px; width: 16px; height: 16px; margin-left: -8px; background: inherit; border: solid var(--blue, #004098); border-width: 0 3px 3px 0; border-radius: 0 0 5px 0; transform: rotate(45deg); }
.pm-say b { display: block; font-size: 25px; line-height: 1.35; }
.pm-say span { display: block; font-size: 17px; line-height: 1.45; }
.pm-say button { position: absolute; right: 0; top: 0; width: 44px; height: 44px; border: 0; background: none; cursor: pointer; color: inherit; padding: 0; border-radius: 22px; }
.pm-say button:hover { background: var(--blue-soft, #eaeef4); }
.pm-say button:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -5px; }
.pm-say button svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; fill: none; }
.pm-fore { transform-box: view-box; transform-origin: 120px 280px; animation: pm-wai .55s 1s cubic-bezier(.3,1.3,.5,1) both; }
.pm-head { transform-box: view-box; transform-origin: 160px 250px; animation: pm-bow 1.6s 1.75s ease-in-out both; }
.pm-body { transform-box: view-box; transform-origin: 160px 340px; animation: pm-lean 1.6s 1.75s ease-in-out both; }
.pm-open { transform-box: fill-box; transform-origin: 50% 50%; animation: pm-open 1.6s 1.75s linear both, pm-blink 2.6s 3.7s linear infinite; }
.pm-tail { transform-box: view-box; transform-origin: 205px 325px; animation: pm-tail .9s .9s ease-in-out infinite alternate; }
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

const O = 'stroke="#75503f" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"';
const FUR = '#cdb39d', CREAM = '#fffaf1';
const flip = g => `${g}<g transform="matrix(-1 0 0 1 320 0)">${g}</g>`;
// one side of the figure; the other side is this mirrored
const FORE = `<g class="pm-fore">
  <path d="M112 280C114 268 126 264 136 267L150 272C154 280 150 290 143 292L124 296C114 296 110 290 112 280Z" fill="#8fd0f5" ${O}/>
  <path d="M143 270C142 260 148 247 156 246Q160 246 160 250V290Q150 293 144 287C141 283 143 276 143 270Z" fill="${CREAM}" ${O}/>
</g>`;
const EAR = `<g transform="rotate(-24 70 98)"><ellipse cx="70" cy="92" rx="25" ry="31" fill="${FUR}" ${O}/><ellipse cx="70" cy="94" rx="14" ry="20" fill="#ffc9bf"/></g>`;
const EYE = `<ellipse cx="101" cy="184" rx="22" ry="27" fill="url(#pm-eye)"/><path d="M78 176Q82 156 102 155Q120 156 125 172" fill="none" stroke="#3a211b" stroke-width="5.500" stroke-linecap="round"/><path d="M80 170L71 165" stroke="#3a211b" stroke-width="4.500" stroke-linecap="round"/>`;
const SHINE = x => `<ellipse cx="${x - 7}" cy="173" rx="8.500" ry="10" fill="#fff"/><circle cx="${x + 9}" cy="194" r="4.500" fill="#fff"/><circle cx="${x + 9}" cy="177" r="2.200" fill="#fff"/><ellipse cx="${x - 3}" cy="203" rx="9" ry="4" fill="#ffd9b0" opacity=".75"/>`;
const SKIN = `<path d="M116 280C98 288 84 304 82 322C92 320 98 324 102 332C108 328 114 328 120 332Z" fill="${FUR}" ${O}/>`;
const FOOT = `<ellipse cx="135" cy="345" rx="19" ry="12" fill="${CREAM}" ${O}/><path d="M129 351v-5M138 352v-5" stroke="#75503f" stroke-width="2.600" stroke-linecap="round"/>`;
const TAIL = `<g class="pm-tail"><path d="M196 336C226 352 262 346 280 322C300 296 302 262 284 246C268 232 246 240 244 258C243 270 250 276 246 288C240 304 218 306 200 302Z" fill="${FUR}" ${O}/><path d="M226 330C250 332 268 316 276 296C282 280 282 266 274 258" fill="none" stroke="#e8d6c5" stroke-width="12" stroke-linecap="round"/></g>`;
const STAR = (x, y, k, c) => `<path class="pm-star" transform="translate(${x} ${y}) scale(${k})" d="M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z" fill="${c}"/>`;
const FIG = `<svg class="pm-fig" viewBox="8 6 304 356" aria-hidden="true">
 <defs><linearGradient id="pm-eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a211b"/><stop offset=".5" stop-color="#5d3527"/><stop offset="1" stop-color="#c0794b"/></linearGradient>
 <linearGradient id="pm-hat" x1="0" y1="0" x2="1" y2="1"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#d5e4f3"/></linearGradient></defs>
 ${TAIL}${flip(FOOT)}
 <g class="pm-body">${flip(SKIN)}
  <path d="M116 336C106 312 110 284 124 262Q160 246 196 262C210 284 214 312 204 336Q160 350 116 336Z" fill="#a9dcf8" ${O}/>
  <path d="M109.500 309Q160 322 210.500 309L209 321Q160 334 111 321Z" fill="#fff" opacity=".9"/><path d="M160 290V342" fill="none" stroke="#75503f" stroke-width="2.600"/>
 </g>
 <g class="pm-head">
  ${flip(EAR)}
  <path d="M160 74C232 74 278 116 288 172C298 230 240 256 160 256S22 230 32 172C42 116 88 74 160 74Z" fill="${FUR}" ${O}/>
  <path d="M160 142C146 112 64 112 48 174C38 226 94 249 160 249S282 226 272 174C256 112 174 112 160 142Z" fill="${CREAM}"/>
  ${flip(`<ellipse cx="66" cy="213" rx="21" ry="12.500" fill="#ffaaa6" opacity=".75"/><path d="M58 217l4-7M67 218l4-7" stroke="#f0817f" stroke-width="2.400" stroke-linecap="round"/><path d="M96 139Q103 134 111 137" fill="none" stroke="#b08f78" stroke-width="4.500" stroke-linecap="round"/>`)}
  <g class="pm-open">${flip(EYE)}${SHINE(101)}${SHINE(219)}</g>
  <path class="pm-shut" d="M80 190Q101 166 122 190M198 190Q219 166 240 190" fill="none" stroke="#3a211b" stroke-width="6" stroke-linecap="round"/>
  <path d="M149 209Q160 214 171 209Q171 229 160 229T149 209Z" fill="#e8696d" stroke="#75503f" stroke-width="3" stroke-linejoin="round"/><path d="M153 222Q160 217 167 222Q164 228 160 228T153 222Z" fill="#ffb1ad"/>
  <path d="M142 205Q151 215 160 206Q169 215 178 205" fill="none" ${O}/>
  <path d="M154 197Q160 194.500 166 197Q165.500 203 160 204.500Q154.500 203 154 197Z" fill="#a5604c"/>
  <g transform="rotate(-5 160 90)">
   <path d="M88 92C86 46 116 18 160 18S234 46 232 92Z" fill="url(#pm-hat)" ${O}/>
   <path d="M147 20C142 42 141 66 142 90H178C179 66 178 42 173 20Q160 14 147 20Z" fill="#fff" ${O}/>
   <path d="M108 50Q100 62 99 76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M212 48Q221 62 222 78" fill="none" stroke="#c3d7ea" stroke-width="6" stroke-linecap="round"/>
   <path d="M72 98C70 87 82 84 94 84H226C238 84 250 87 248 98C247 108 236 109 226 106Q160 94 94 106C84 109 73 108 72 98Z" fill="#fff" ${O}/>
  </g>
 </g>
 ${flip(FORE)}
 <g class="pm-stars">${STAR(30, 74, 1.1, '#ffd45e')}${STAR(290, 60, 1.3, '#ff9db0')}${STAR(40, 280, .8, '#7cc6f2')}${STAR(272, 28, .6, '#ffd45e')}</g>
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
