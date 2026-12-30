// The small bear in the header: looks at the pointer, reacts to touch, answers a click. Same original bear as mascot.js.
const SAY = {
  th: { name: 'น้องหมี กดเพื่อทักทาย', touch: ['ใช้นิ้วลากเพื่อหมุนโมเดลได้นะ', 'กางสองนิ้วเพื่อซูมเข้าไปดูใกล้ๆ ได้จ้า'], page: { 'index.html': 'เลือกเครื่องที่อยากดูได้เลยจ้า', 'pfy.html': 'หน้านี้พาไปรู้จักแผนก PFY จ้า', 'overview.html': 'กดดูการไหล แล้วตามเส้นด้ายไปด้วยกันนะ', '*': 'ลากเมาส์ซ้ายเพื่อหมุนโมเดลได้นะ' },
    more: ['สวัสดีจ้า', 'หมุนล้อเมาส์เพื่อซูมเข้าไปดูใกล้ๆ ได้นะ', 'คลิกขวาที่ชิ้นส่วน เพื่อซ่อนหรือเลือกดูได้จ้า', 'ฮ่าๆ จั๊กจี้จัง', 'เข้าหน้างานอย่าลืมใส่หมวกนิรภัยนะ', 'รู้ไหม ลูกด้ายหนึ่งลูกเริ่มจากเม็ด Chip เม็ดเล็กๆ'], tired: 'หมุนติ้วเลย ขอพักแป๊บนะ' },
  en: { name: 'Bear, press to say hello', touch: ['Drag with a finger to turn the model.', 'Spread two fingers to zoom in.'], page: { 'index.html': 'Pick a machine to look at!', 'pfy.html': 'This page introduces the PFY department.', 'overview.html': 'Start the flow and follow the yarn with me!', '*': 'Drag with the left button to turn the model.' },
    more: ['Hello!', 'Turn the mouse wheel to zoom in.', 'Right-click a part to hide or select it.', 'Haha, that tickles!', 'Remember your safety helmet on site.', 'Every yarn package starts as tiny chips.'], tired: 'So dizzy! Let me rest a moment.' },
  ja: { name: 'くま（押すとあいさつします）', touch: ['指でドラッグすると、モデルを回せるよ', '2 本の指を広げると拡大できるよ'], page: { 'index.html': '見たい機械を選んでね', 'pfy.html': 'PFY 部門を紹介するページだよ', 'overview.html': '流れを再生して、糸を追いかけよう', '*': '左ドラッグでモデルを回せるよ' },
    more: ['こんにちは！', 'ホイールで拡大できるよ', '部品を右クリックすると、非表示や選択ができるよ', 'あはは、くすぐったい！', '現場では保護帽を忘れずにね', 'パッケージは小さな Chip から始まるんだよ'], tired: '目が回った！ちょっと休憩' },
};
const CSS = `
.bear { position: relative; flex: none; width: 48px; height: 48px; margin: 0 4px 0 -4px; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 24px; -webkit-tap-highlight-color: transparent; }
.bear:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: 1px; }
.bear svg { display: block; width: 48px; height: 48px; overflow: visible; transition: transform .25s cubic-bezier(.3,1.8,.5,1); transform-origin: 50% 90%; }
.bear:hover svg { transform: scale(1.16) rotate(-5deg); } .bear:active svg { transform: scale(1.05, .86); }
.bear .look { transition: transform .12s ease-out; }
.bear .ear { transform-box: fill-box; transform-origin: 60% 90%; } .bear:hover .ear { animation: bear-ear .5s ease-in-out 2 alternate; }
.bear .eyes { transform-box: fill-box; transform-origin: 50% 50%; animation: bear-blink 4.2s linear infinite; }
.bear .happy, .bear .zzz, .bear .love { opacity: 0; }
.bear:hover .cheek { opacity: 1; }
.bear.glad .happy, .bear.sleep .shut { opacity: 1; } .bear.glad .eyes, .bear.sleep .eyes { opacity: 0; animation: none; } .bear .shut { opacity: 0; }
.bear.hop svg { animation: bear-hop .6s cubic-bezier(.3,.7,.4,1); } .bear.nod svg { animation: bear-nod .7s ease-in-out; } .bear.spin svg { animation: bear-spin .8s cubic-bezier(.4,0,.3,1); }
.bear.glad .love { animation: bear-love 1s ease-out; } .bear.sleep .zzz { animation: bear-love 2.4s ease-out infinite; }
.bear-say { position: absolute; z-index: 40; max-width: min(300px, calc(100vw - 32px)); width: max-content; padding: 9px 16px 10px; background: #fff; color: var(--blue, #004098); border: 2px solid var(--blue, #004098); border-radius: 18px; font-size: 16px; line-height: 1.5; font-weight: 600; box-shadow: 0 8px 22px rgba(0,40,100,.18); animation: bear-pop .28s cubic-bezier(.2,1.6,.4,1); pointer-events: none; }
.bear-say::before { content: ''; position: absolute; left: var(--tip, 24px); top: -8px; width: 12px; height: 12px; margin-left: -6px; background: inherit; border: solid var(--blue, #004098); border-width: 2px 0 0 2px; transform: rotate(45deg); }
@keyframes bear-ear { to { transform: rotate(-14deg); } }
@keyframes bear-blink { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(.08); } }
@keyframes bear-hop { 0%, 100% { transform: none; } 20% { transform: scale(1.12, .84); } 50% { transform: translateY(-13px) scale(.95, 1.08); } 82% { transform: scale(1.1, .9); } }
@keyframes bear-nod { 0%, 100% { transform: none; } 25%, 75% { transform: rotate(-15deg); } 50% { transform: rotate(15deg); } }
@keyframes bear-spin { to { transform: rotate(360deg); } }
@keyframes bear-love { 0% { opacity: 0; transform: translate(0, 26px) scale(.5); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(12px, -30px); } }
@keyframes bear-pop { from { opacity: 0; transform: translateY(-8px) scale(.8); } }
@media (max-width: 760px) { .bear, .bear svg { width: 44px; height: 44px; } .bear { margin-left: 2px; } }
@media (prefers-reduced-motion: reduce) { .bear *, .bear svg, .bear-say { animation: none !important; transition: none !important; } }
@media print { .bear, .bear-say { display: none; } }`;
const O = 'stroke="#6a4a3f" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
const two = g => g + `<g transform="matrix(-1 0 0 1 320 0)">${g}</g>`;
const HEAD = `<svg viewBox="26 2 268 268" aria-hidden="true">
 ${two(`<g class="ear"><circle cx="66" cy="96" r="29" fill="#fff" ${O}/><circle cx="68" cy="99" r="15" fill="#ffc2b8"/></g>`)}
 <path d="M160 70C226 70 268 106 273 160C276 222 224 260 160 260S44 222 47 160C52 106 94 70 160 70Z" fill="#fff" ${O}/>
 <g class="look">
  ${two('<ellipse class="cheek" cx="80" cy="207" rx="20" ry="13" fill="#ff9f9a" opacity=".7"/>')}
  <g class="eyes"><ellipse cx="107" cy="170" rx="18" ry="23" fill="#2b1a18"/><ellipse cx="213" cy="170" rx="18" ry="23" fill="#2b1a18"/><circle cx="101" cy="161" r="8" fill="#fff"/><circle cx="207" cy="161" r="8" fill="#fff"/><circle cx="114" cy="180" r="4" fill="#fff"/><circle cx="220" cy="180" r="4" fill="#fff"/></g>
  <path class="happy" d="M88 178Q107 150 126 178M194 178Q213 150 232 178" fill="none" stroke="#2b1a18" stroke-width="9" stroke-linecap="round"/>
  <path class="shut" d="M88 172Q107 188 126 172M194 172Q213 188 232 172" fill="none" stroke="#2b1a18" stroke-width="8" stroke-linecap="round"/>
  <path d="M136 210Q160 238 184 210Z" fill="#c4414f" ${O}/><path d="M144 190Q160 182 176 190Q176 203 160 206Q144 203 144 190Z" fill="#2b1a18"/>
 </g>
 <path d="M80 94C78 44 112 12 160 12S242 44 240 94Z" fill="#fff" ${O}/><path d="M143 14C138 40 137 68 138 92H182C183 68 182 40 177 14Q160 8 143 14Z" fill="#e4eefa" ${O}/>
 <path d="M58 102C56 88 70 84 84 84H236C250 84 264 88 262 102C260 114 246 114 236 111Q160 97 84 111C74 114 60 114 58 102Z" fill="#fff" ${O}/>
 <path class="love" d="M268 66C250 48 256 32 268 40C280 32 286 48 268 66Z" fill="#ff6f86"/><text class="zzz" x="246" y="70" font-size="60" font-weight="700" fill="#004098">z</text>
</svg>`;

export function mountBear() {
  const brand = document.querySelector('.topbar .brand'); if (!brand || document.querySelector('.bear')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bear'; b.innerHTML = HEAD; brand.after(b);
  const live = document.createElement('div'); live.setAttribute('role', 'status'); live.style.display = 'contents'; document.body.append(live);
  const words = () => SAY[document.documentElement.lang] || SAY.th, look = b.querySelector('.look'), here = location.pathname.split('/').pop() || 'index.html';
  const name = () => { b.setAttribute('aria-label', words().name); live.textContent = ''; }; name(); document.addEventListener('langchange', name);
  let n = 0, bubble = 0, mood = 0, idle = 0, fast = 0, last = 0;
  const wake = () => { b.classList.remove('sleep'); clearTimeout(idle); idle = setTimeout(() => { b.classList.add('sleep'); look.style.transform = ''; }, 45000); };
  addEventListener('pointermove', e => { // the face turns to the pointer
    wake(); const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
    look.style.transform = `translate(${(x / d * 15 * k).toFixed(1)}px, ${(y / d * 11 * k).toFixed(1)}px)`;
  }, { passive: true });
  const act = (move, text) => {
    clearTimeout(mood); clearTimeout(bubble); b.classList.remove('hop', 'nod', 'spin', 'glad'); void b.offsetWidth; b.classList.add(move, 'glad'); mood = setTimeout(() => b.classList.remove(move, 'glad'), 1300);
    const s = document.createElement('div'); s.className = 'bear-say'; s.textContent = text; live.replaceChildren(s);
    const r = b.getBoundingClientRect(), left = Math.max(12, Math.min(r.left + r.width / 2 - 34, innerWidth - s.offsetWidth - 12)); s.style.left = left + scrollX + 'px'; s.style.top = r.bottom + scrollY + 8 + 'px'; s.style.setProperty('--tip', r.left + r.width / 2 - left + 'px');
    bubble = setTimeout(() => live.replaceChildren(), 3600);
  };
  b.addEventListener('click', () => {
    wake(); const w = words(), now = performance.now(); fast = now - last < 500 ? fast + 1 : 0; last = now;
    if (fast >= 5) { fast = 0; return act('spin', w.tired); }
    const finger = matchMedia('(hover: none)').matches; // no mouse: other hints
    const list = finger ? [w.page[here] || w.touch[0], w.more[0], w.touch[1], ...w.more.slice(3)] : [w.page[here] || w.page['*'], ...w.more], i = n++ % list.length; act(['hop', 'nod'][i % 2], list[i]);
  });
  wake();
}
