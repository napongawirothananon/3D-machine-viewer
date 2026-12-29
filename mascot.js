// Welcome mascot: pops up, smiles, puts palms together (wai), bows, then shrinks away.
// Original generic cartoon character with a white safety helmet. Not based on a real person; no logo.
// Self-contained (SVG, CSS, th/en/ja text). Use: <script type="module" src="mascot.js"></script>
// Shows once per page load. Close: the X button or Esc. Hovering or focusing it keeps it on screen.

const TEXT = {
  th: { hi: 'สวัสดีครับ', msg: 'ยินดีต้อนรับสู่แผนก PFY', close: 'ปิด' },
  en: { hi: 'Sawasdee!', msg: 'Welcome to the PFY Department', close: 'Close' },
  ja: { hi: 'サワディー！', msg: 'PFY 部門へようこそ', close: '閉じる' },
};
const STAY = 6500; // ms on screen before leaving

const CSS = `
#pfy-mascot { position: fixed; right: max(20px, env(safe-area-inset-right)); bottom: 0; z-index: 60; width: 270px; pointer-events: none; font-family: inherit;
  transform-origin: 50% 100%; animation: pm-in .7s cubic-bezier(.2,1.5,.4,1) both; }
#pfy-mascot.out { animation: pm-out .5s cubic-bezier(.6,-.3,.8,.4) both; }
#pfy-mascot svg.pm-fig { display: block; width: 100%; height: auto; pointer-events: auto; }
.pm-say { position: relative; margin: 0 0 14px; padding: 12px 44px 13px 18px; background: #fff; color: var(--ink, #333); border: 2px solid var(--blue, #004098); pointer-events: auto;
  animation: pm-say .35s .75s cubic-bezier(.2,1.4,.4,1) both; transform-origin: 50% 100%; }
.pm-say::after { content: ''; position: absolute; left: 50%; bottom: -10px; width: 16px; height: 16px; margin-left: -8px; background: #fff; border: solid var(--blue, #004098); border-width: 0 2px 2px 0; transform: rotate(45deg); }
.pm-say b { display: block; font-size: 21px; line-height: 1.35; color: var(--blue, #004098); }
.pm-say span { display: block; font-size: 16px; line-height: 1.45; }
.pm-say button { position: absolute; right: 0; top: 0; width: 44px; height: 44px; border: 0; background: none; cursor: pointer; color: var(--steel, #5d5d5d); padding: 0; }
.pm-say button:hover { color: var(--ink, #333); }
.pm-say button:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -5px; }
.pm-say button svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; fill: none; }
.pm-fore { transform-box: view-box; animation: pm-wai .65s .95s cubic-bezier(.3,1.2,.5,1) both; }
.pm-l { transform-origin: 78px 322px; }
.pm-head { transform-box: view-box; transform-origin: 160px 232px; animation: pm-bow 1.5s 1.75s ease-in-out both; }
.pm-body { transform-box: view-box; transform-origin: 160px 380px; animation: pm-lean 1.5s 1.75s ease-in-out both; }
.pm-open { animation: pm-open 1.5s 1.75s linear both, pm-blink 2.6s 3.6s linear infinite; }
.pm-shut { animation: pm-shut 1.5s 1.75s linear both; }
@keyframes pm-in { from { transform: translateY(105%) scale(.6); } to { transform: none; } }
@keyframes pm-out { to { transform: translateY(105%) scale(.4); } }
@keyframes pm-say { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: none; } }
@keyframes pm-wai { from { transform: rotate(112deg); } to { transform: rotate(0); } }
@keyframes pm-bow { 0%, 100% { transform: none; } 35%, 65% { transform: translateY(17px) scaleY(.95); } }
@keyframes pm-lean { 0%, 100% { transform: none; } 35%, 65% { transform: translateY(5px) scaleY(.985); } }
@keyframes pm-open { 0%, 22%, 82%, 100% { opacity: 1; } 28%, 76% { opacity: 0; } }
@keyframes pm-shut { 0%, 22%, 82%, 100% { opacity: 0; } 28%, 76% { opacity: 1; } }
@keyframes pm-blink { 0%, 92%, 100% { transform: none; } 96% { transform: scaleY(.1); } }
.pm-open { transform-box: fill-box; transform-origin: 50% 50%; }
@media (max-width: 760px) { #pfy-mascot { width: 160px; right: 10px; } .pm-say { padding: 9px 40px 10px 13px; } .pm-say b { font-size: 18px; } }
@media (max-height: 560px) { #pfy-mascot { width: 170px; } }
@media (prefers-reduced-motion: reduce) {
  #pfy-mascot { animation: pm-fade .3s both; } #pfy-mascot.out { animation: pm-fade .3s reverse both; }
  #pfy-mascot * { animation: none !important; } .pm-shut { opacity: 0; }
  @keyframes pm-fade { from { opacity: 0; } to { opacity: 1; } }
}
@media print { #pfy-mascot { display: none; } }`;

const O = 'stroke="#22304a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"';
// forearm from the elbow (78,322) up to the palm at the centre line; the right one is this mirrored
const FORE = `<g class="pm-fore pm-l">
  <path d="M66 312L128 272L143 295L88 336Q72 342 64 330Q59 320 66 312Z" fill="#a9cdee" ${O}/>
  <path d="M124 269L137 261L153 285L139 296Z" fill="#8fb9e0" ${O}/>
  <path d="M137 266C142 256 144 238 148 222C150 214 159 214 159.500 222L160 288C152 292 144 289 141 283Z" fill="#f6cda6" ${O}/>
</g>`;
const FIG = `<svg class="pm-fig" viewBox="20 20 280 360" aria-hidden="true">
 <g class="pm-body">
  <path d="M136 214h48v34h-48z" fill="#eebd92" ${O}/>
  <path d="M62 384C58 340 62 290 78 268C92 252 116 246 136 240Q160 262 184 240C204 246 228 252 242 268C258 290 262 340 258 384Z" fill="#b9d8f3" ${O}/>
  <path d="M136 238L160 264L142 280L122 246Z" fill="#d8eafa" ${O}/><path d="M184 238L160 264L178 280L198 246Z" fill="#d8eafa" ${O}/>
  <path d="M160 266V384" ${O} fill="none"/>
 </g>
 <g class="pm-head">
  <ellipse cx="88" cy="160" rx="13" ry="18" fill="#eebd92" ${O}/><ellipse cx="232" cy="160" rx="13" ry="18" fill="#eebd92" ${O}/>
  <path d="M90 128C84 190 112 230 160 230S236 190 230 128Z" fill="#f6cda6" ${O}/>
  <path d="M89 150C88 132 90 122 94 114H226C230 122 232 132 231 150C224 142 220 134 218 126H102C100 134 96 142 89 150Z" fill="#33291f"/>
  <path d="M113 143Q124 135 135 142M185 142Q196 135 207 143" fill="none" stroke="#33291f" stroke-width="5" stroke-linecap="round"/>
  <g class="pm-open"><ellipse cx="125" cy="164" rx="8.500" ry="11" fill="#22304a"/><ellipse cx="195" cy="164" rx="8.500" ry="11" fill="#22304a"/><circle cx="128" cy="160" r="3" fill="#fff"/><circle cx="198" cy="160" r="3" fill="#fff"/></g>
  <path class="pm-shut" d="M113 167Q125 154 137 167M183 167Q195 154 207 167" fill="none" stroke="#22304a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="108" cy="187" rx="11" ry="7" fill="#f29c8a" opacity=".6"/><ellipse cx="212" cy="187" rx="11" ry="7" fill="#f29c8a" opacity=".6"/>
  <path d="M155 178Q160 183 165 178" fill="none" stroke="#c98d62" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M136 192Q160 199 184 192Q180 215 160 215T136 192Z" fill="#9c2f35" ${O}/><path d="M140 195Q160 201 180 195L178 201Q160 206 142 201Z" fill="#fff"/>
  <path d="M84 118C80 66 112 34 160 34S240 66 236 118Z" fill="#fff" ${O}/>
  <path d="M206 44C226 58 238 84 236 118H216C218 88 214 62 206 44Z" fill="#dce5ef"/>
  <path d="M146 35C142 58 141 88 142 116H178C179 88 178 58 174 35Q160 28 146 35Z" fill="#f3f6fa" ${O}/>
  <path d="M112 62Q100 78 99 100" fill="none" stroke="#dce5ef" stroke-width="6" stroke-linecap="round"/>
  <path d="M72 122C72 112 82 108 92 108H228C238 108 248 112 248 122C248 130 238 132 228 130Q160 118 92 130C82 132 72 130 72 122Z" fill="#fff" ${O}/>
 </g>
 ${FORE}<g transform="matrix(-1 0 0 1 320 0)">${FORE}</g>
</svg>`;

function show() {
  if (document.getElementById('pfy-mascot')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const box = document.createElement('div'); box.id = 'pfy-mascot';
  box.innerHTML = `<div class="pm-say"><div role="status"><b></b><span></span></div><button type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button></div>${FIG}`;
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
  for (const ev of ['mouseenter', 'focusin']) box.addEventListener(ev, () => clearTimeout(timer));
  for (const ev of ['mouseleave', 'focusout']) box.addEventListener(ev, () => arm(1500));
  document.body.append(box); setText(); arm(STAY);
}
setTimeout(show, 600);
