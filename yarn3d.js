// "Application" section: yarn packages in 3D, grouped by material, with their end uses.
// Text (th/en/ja), CSS and the packages live here; the product models are in uses3d.js.
// Use: <div data-yarn-apps></div> + <script type="module" src="yarn3d.js"></script>
// Needs the "three" import map (0.160) in the page. Follows <html lang> and the 'langchange' event.
//
// One WebGL renderer draws every package and copies the picture to a 2D canvas, so ten packages
// cost one WebGL context. All packages share the same geometry; only the yarn colour changes.
// Sizes (1 unit = 100 mm): paper tube Ø89 x 334 follows the Winder model; the yarn build
// (width 295, Ø280) is ASSUMED for illustration.

const COLORS = {
  white:  { hex: 0xf1f0ea, name: { th: 'สีขาว', en: 'White', ja: '白' } },
  black:  { hex: 0x17191d, name: { th: 'สีดำ', en: 'Black', ja: '黒' } },
  yellow: { hex: 0xf5b90a, name: { th: 'สีเหลือง', en: 'Yellow', ja: '黄' } },
  orange: { hex: 0xee5a0c, name: { th: 'สีส้ม', en: 'Orange', ja: 'オレンジ' } },
  blue:   { hex: 0x0d4fb0, name: { th: 'สีน้ำเงิน', en: 'Blue', ja: '青' } },
  green:  { hex: 0x15803c, name: { th: 'สีเขียว', en: 'Green', ja: '緑' } },
};

// Product list: same as the approved list already on pfy.html. No item codes, no staple fibre.
const GROUPS = [
  { name: 'PET White', size: 'wide', colors: ['white'], uses: ['seatbelt', 'sling', 'accessory', 'rope', 'resinhose', 'rubberhose'] },
  { name: 'PET Dope dye', size: 'full', colors: ['black', 'yellow', 'orange', 'blue', 'green'], uses: ['fishingnet', 'shorenet', 'safetyrope', 'sling', 'roundsling'] },
  { name: 'PET Recycled', colors: ['white'], uses: ['sewing'] },
  { name: 'Nylon6 Dope dye', colors: ['black'], uses: ['fishingnet'] },
  { name: 'Nylon6 White', colors: ['white'], uses: ['fishingnet', 'heavyrope', 'starterrope'] },
  { name: 'Nylon66', colors: ['white'], uses: ['airbag', 'bicycle'] },
];

const USES = {
  seatbelt:   ['Seat belt', 'เข็มขัดนิรภัยในรถ', 'Safety belts in cars', '自動車のシートベルト'],
  sling:      ['Sling belt', 'สายพานผ้าใบสำหรับยกของหนัก', 'Webbing slings for lifting heavy loads', '重い物を吊るベルトスリング'],
  accessory:  ['Accessory belt', 'สายรัดและสายกระเป๋า', 'Straps and bag belts', 'ストラップやかばんのベルト'],
  rope:       ['Rope', 'เชือก', 'Ropes', 'ロープ'],
  resinhose:  ['Resin hose', 'เส้นใยเสริมแรงในสายยางพลาสติก', 'Reinforcement in plastic hoses', '樹脂ホースの補強糸'],
  rubberhose: ['Rubber hose', 'เส้นใยเสริมแรงในท่อยาง', 'Reinforcement in rubber hoses', 'ゴムホースの補強糸'],
  fishingnet: ['Fishing net', 'อวนและตาข่ายจับปลา', 'Nets for fishing', '漁網'],
  shorenet:   ['Shore protection net', 'ตาข่ายป้องกันชายฝั่ง', 'Nets that protect the coast', '海岸保護用ネット'],
  safetyrope: ['Safety rope', 'เชือกนิรภัย', 'Ropes for safety use', '安全ロープ'],
  roundsling: ['Round sling', 'สลิงผ้าใบแบบวงกลม', 'Endless loop slings', '輪状のラウンドスリング'],
  sewing:     ['Sewing thread', 'ด้ายเย็บ', 'Thread for sewing', '縫い糸'],
  heavyrope:  ['Heavy rope', 'เชือกรับแรงสูง', 'Ropes for high loads', '高荷重用ロープ'],
  starterrope:['Starter rope', 'เชือกดึงสตาร์ทเครื่องยนต์', 'Pull cords that start engines', 'エンジン始動用ロープ'],
  airbag:     ['Airbag cushion', 'ถุงลมนิรภัย', 'Car airbags', 'エアバッグ'],
  bicycle:    ['Bicycle tire', 'ผ้าใบเสริมแรงในยางจักรยาน', 'Fabric reinforcement in bicycle tyres', '自転車タイヤの補強布'],
};

// yarn colour of the products in the PET Dope dye group
const DYED = { fishingnet: 0x15803c, shorenet: 0x17191d, safetyrope: 0xee5a0c, sling: 0xf5b90a, roundsling: 0x0d4fb0 };
// 48 x 48 line icons, used when 3D is not available
const ICONS = {
  seatbelt: '<circle cx="24" cy="10" r="6"/><path d="M8 43V31a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v12"/><path class="k" d="M15 22l17 20"/><path d="M29 36h7v7h-7z"/>',
  sling: '<path d="M24 3v5a4 4 0 1 1-4 4"/><path class="k" d="M24 17L11 31M24 17l13 14"/><path d="M7 31h34v13H7zM18 31v13M30 31v13"/>',
  accessory: '<path class="k" d="M3 24h9M36 24h9"/><rect x="12" y="15" width="24" height="18" rx="4"/><path d="M19 15v18M29 15v18M19 24h10"/>',
  rope: '<path d="M5 34L34 5M14 43L43 14"/><path d="M5 34c6-1 10 3 9 9M12 27c6-1 10 3 9 9M19 20c6-1 10 3 9 9M26 13c6-1 10 3 9 9M34 5c6-1 10 3 9 9"/>',
  resinhose: '<circle cx="21" cy="26" r="16"/><circle cx="21" cy="26" r="10"/><circle cx="21" cy="26" r="4"/><path class="k" d="M21 10h15"/><path d="M36 6l8-2v12l-8-2z"/>',
  rubberhose: '<path d="M4 15h26M4 33h26"/><ellipse cx="4.5" cy="24" rx="2.5" ry="9"/><path d="M9 15l9 18M18 15l9 18M18 15L9 33M27 15l-9 18"/><path d="M30 12h6v24h-6zM36 17h8M36 31h8"/><ellipse cx="44" cy="24" rx="2" ry="7"/>',
  fishingnet: '<path d="M4 6h40"/><path d="M6 6c1 18 7 30 18 36C35 36 41 24 42 6"/><path d="M15 6l22 21M26 6l14 13M7 15l24 22M35 6L11 28M24 6L7 19M41 14L17 37"/>',
  shorenet: '<path d="M4 14L16 5l28 0L32 14zM4 14v13M32 14v13M44 5v13L32 27"/><path d="M4 27h28M11 14v13M18 14v13M25 14v13M4 20.500h28"/><path class="k" d="M3 35c4-4 7-4 11 0s7 4 11 0 7-4 11 0 6 3 9 1"/><path d="M3 43c4-4 7-4 11 0s7 4 11 0 7-4 11 0 6 3 9 1"/>',
  safetyrope: '<path class="k" d="M24 3v12"/><path d="M20 15h8a7 7 0 0 1 7 7v14a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8V22a7 7 0 0 1 7-7z"/><path d="M19 22v14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V24a3 3 0 0 0-3-3h-6a1 1 0 0 0-1 1z"/><path d="M29 25h6M29 34h6"/>',
  roundsling: '<path d="M24 2v4a4 4 0 1 1-4 4"/><path class="k" d="M24 15c8 0 13 7 13 15s-5 15-13 15-13-7-13-15 5-15 13-15z"/><path d="M24 21c4 0 7 4 7 9s-3 9-7 9-7-4-7-9 3-9 7-9z"/>',
  sewing: '<path d="M8 5h22v6H8zM8 37h22v6H8zM11 11v26M27 11v26"/><path d="M11 17l16-3M11 23l16-3M11 29l16-3M11 35l16-3"/><path d="M27 32c8 2 5-14 13-17"/><path class="k" d="M40 11v31"/>',
  heavyrope: '<path d="M14 6h20v6H14zM17 12v24M31 12v24M9 36h30v7H9z"/><path class="k" d="M3 27c8 3 22 4 42-3M3 20c10 3 24 3 34-1"/>',
  starterrope: '<path class="k" d="M24 22v23"/><path d="M9 7h30a5 5 0 0 1 0 11h-9l-3 5h-6l-3-5H9A5 5 0 0 1 9 7z"/><path d="M15 12.500h18"/>',
  airbag: '<path d="M17 41a19 19 0 1 1 14 0"/><circle class="k" cx="24" cy="25" r="11"/><path d="M5 26h8M35 26h8M24 36v7M19 21c2-3 8-3 10 0"/>',
  bicycle: '<circle class="k" cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="3"/><path d="M24 10v11M24 27v11M10 24h11M27 24h11M14 14l8 8M26 26l8 8M34 14l-8 8M22 26l-8 8"/>',
};

const UI = {
  th: { hint: 'ลากที่ลูกด้ายหรือสินค้าเพื่อหมุนดู ดับเบิลคลิกเพื่อกลับมุมเดิม', pkg: 'ลูกด้าย', keys: 'ใช้ปุ่มลูกศรเพื่อหมุน', note: 'หลอดกระดาษตามขนาดในโมเดล Winder ส่วนขนาดของด้ายที่พันเป็นค่าประมาณเพื่อให้เห็นภาพ โมเดลสินค้าเป็นแบบอย่างง่าย ไม่ใช่แบบจริงของสินค้า' },
  en: { hint: 'Drag a package or a product to turn it. Double-click to reset the view.', pkg: 'yarn package', keys: 'use the arrow keys to turn it', note: 'The paper tube follows the Winder model. The size of the wound yarn is an estimate for illustration. The product models are simplified, not real product designs.' },
  ja: { hint: 'パッケージや製品をドラッグすると回転します。ダブルクリックで元の向きに戻ります。', pkg: '糸のパッケージ', keys: '矢印キーで回転', note: '紙管は Winder モデルの寸法です。巻かれた糸の大きさは説明用の推定値です。製品モデルは簡略化したもので、実際の製品設計ではありません。' },
};
const LANG_COL = { th: 1, en: 2, ja: 3 };
const lang = () => { const l = document.documentElement.lang; return UI[l] ? l : 'th'; };

const CSS = `
.ya-hint { margin: 0 0 18px; font-size: 16px; line-height: 1.6; color: var(--steel, #5d5d5d); }
.ya-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.ya-group { display: flex; flex-direction: column; min-width: 0; background: var(--white, #fff); border: 1px solid var(--rule, #d6e1f0); }
.ya-group.full, .ya-group.wide { grid-column: 1 / -1; }
.ya-stage { position: relative; display: flex; justify-content: center; background: radial-gradient(ellipse 60% 70% at 50% 45%, var(--white, #fff), var(--blue-soft, #eaeef4)); }
.ya-pkg { position: relative; flex: 0 1 300px; min-width: 0; margin: 0; }
.ya-pkg::before { content: ''; position: absolute; left: 20%; right: 20%; bottom: 37px; height: 20px; border-radius: 50%; background: radial-gradient(closest-side, rgba(15,30,55,.34), transparent); }
.ya-pkg canvas { position: relative; display: block; width: 100%; aspect-ratio: 1; cursor: grab; touch-action: pan-y; }
.ya-pkg canvas:active { cursor: grabbing; }
.ya-pkg canvas:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -4px; }
.ya-pkg figcaption { position: relative; text-align: center; font-size: 16px; line-height: 1.4; padding: 0 4px 14px; color: var(--ink, #333); }
.ya-body { padding: 20px 22px 24px; }
.ya-body h3 { margin: 0 0 14px; font-size: 22px; line-height: 1.3; color: var(--blue, #004098); }
.ya-uses { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px 24px; }
.ya-uses li { display: grid; grid-template-columns: 124px minmax(0, 1fr); gap: 16px; align-items: center; }
.ya-uses canvas { display: block; width: 100%; aspect-ratio: 1; cursor: grab; touch-action: pan-y; background: radial-gradient(closest-side, var(--blue-soft, #eaeef4), transparent); }
.ya-uses canvas:active { cursor: grabbing; } .ya-uses canvas:focus-visible { outline: 3px solid var(--select, #ffd54a); outline-offset: -2px; }
.ya-uses svg { width: 60px; height: 60px; justify-self: center; fill: none; stroke: var(--blue, #004098); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.ya-uses svg .k { stroke: var(--flow, #ed6942); stroke-width: 3; }
.ya-uses b { display: block; font-size: 18px; line-height: 1.35; }
.ya-uses span { display: block; font-size: 16px; line-height: 1.55; color: var(--steel, #5d5d5d); }
.ya-group.wide { flex-direction: row; }
.ya-group.wide .ya-stage { flex: 0 0 36%; align-items: center; }
.ya-group.wide .ya-pkg { flex-basis: 380px; }
.ya-group.wide .ya-body { flex: 1; padding: 30px 36px; align-self: center; }
.ya-group.wide .ya-uses { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 32px; }
.ya-group.full .ya-stage { padding: 10px 20px 0; }
.ya-group.full .ya-body { padding: 26px 36px 30px; }
.ya-group.full .ya-uses { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.ya-group.full .ya-uses li { grid-template-columns: minmax(0, 1fr); gap: 8px; text-align: center; align-items: start; }
.ya-group.full .ya-uses canvas { width: min(100%, 210px); margin: 0 auto; }
.ya-note { margin: 14px 0 0; font-size: 15px; line-height: 1.6; color: var(--steel, #5d5d5d); }
.ya-flat .ya-pkg canvas { cursor: default; }
@media (max-width: 1280px) { .ya-group.full .ya-uses { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 1100px) { .ya-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) {
  .ya-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .ya-group.wide { flex-direction: column; } .ya-group.wide .ya-stage { flex: none; }
  .ya-group.wide .ya-body, .ya-group.full .ya-body, .ya-body { padding: 18px 16px 20px; align-self: stretch; }
  .ya-group.wide .ya-uses, .ya-group.full .ya-uses { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .ya-group.full .ya-uses li { grid-template-columns: 124px minmax(0, 1fr); gap: 16px; text-align: left; align-items: center; }
  .ya-pkg, .ya-group.wide .ya-pkg { flex: 0 1 250px; }
  .ya-group.full .ya-stage { flex-wrap: wrap; padding: 6px 4px 0; } .ya-group.full .ya-pkg { flex: 0 0 33.33%; }
}`;

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html; // only fixed strings from this file
  return e;
}

function build(root) {
  if (!document.getElementById('ya-css')) {
    const st = el('style'); st.id = 'ya-css'; st.textContent = CSS; document.head.append(st);
  }
  const items = [], texts = [];
  const hint = el('p', 'ya-hint'), grid = el('div', 'ya-grid'), note = el('p', 'ya-note');
  texts.push(L => { hint.textContent = UI[L].hint; note.textContent = UI[L].note; });
  for (const g of GROUPS) {
    const box = el('article', 'ya-group ' + (g.size || '')), stage = el('div', 'ya-stage'), body = el('div', 'ya-body');
    for (const c of g.colors) {
      const fig = el('figure', 'ya-pkg'), cv = el('canvas'), cap = el('figcaption');
      cv.tabIndex = 0; cv.setAttribute('role', 'img');
      fig.append(cv, cap); stage.append(fig);
      items.push({ cv, hex: COLORS[c].hex });
      texts.push(L => {
        cap.textContent = COLORS[c].name[L];
        cv.setAttribute('aria-label', `${UI[L].pkg} ${g.name} ${COLORS[c].name[L]}, ${UI[L].keys}`);
      });
    }
    body.append(Object.assign(el('h3'), { textContent: g.name }));
    const ul = el('ul', 'ya-uses');
    for (const u of g.uses) {
      const li = el('li', '', `<canvas tabindex="0" role="img"></canvas><div><b lang="en">${USES[u][0]}</b><span></span></div>`);
      const d = li.querySelector('span'), cv = li.querySelector('canvas');
      items.push({ cv, use: u, hex: g.colors[0] === 'white' ? 0xf1f0ea : g.name.startsWith('Nylon6 ') ? 0x17191d : DYED[u] });
      texts.push(L => { d.textContent = USES[u][LANG_COL[L]]; cv.setAttribute('aria-label', `${USES[u][0]}, ${UI[L].keys}`); });
      ul.append(li);
    }
    body.append(ul); box.append(stage, body); grid.append(box);
  }
  root.replaceChildren(hint, grid, note);
  const setLang = () => { const L = lang(); texts.forEach(f => f(L)); };
  setLang();
  document.addEventListener('langchange', setLang);
  return items;
}

// ---- textures (drawn once, shared) ----
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

// Cross-wound yarn. Each strand rises half the package width per turn (helix about 9 degrees),
// so the picture joins up where the cylinder closes.
function windingCanvas(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), rand = rng(7), n = 64, half = H / 2, sp = half / n, list = [];
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n; i++) for (const dir of [1, -1])
    list.push({ y: (i + layer / 3 + (rand() - .5) * .3) * sp, dir, key: layer + rand(), tone: 226 + rand() * 29 });
  list.sort((a, b) => a.key - b.key);
  x.fillStyle = '#777'; x.fillRect(0, 0, W, H);
  const w = sp * 1.15;
  for (const s of list) for (let k = -2; k < 4; k++) {
    const y0 = s.y + k * half, y1 = y0 + s.dir * half;
    // dark edges, body, bright centre: reads as a round multi-filament strand
    for (const [lw, t] of [[w, s.tone * .7], [w * .78, s.tone * .93], [w * .4, s.tone]]) {
      x.strokeStyle = `rgb(${t},${t},${t})`; x.lineWidth = lw;
      x.beginPath(); x.moveTo(-4, y0 - s.dir * half * 4 / W); x.lineTo(W + 4, y1 + s.dir * half * 4 / W); x.stroke();
    }
  }
  return c;
}
// End face: the layers of yarn show as fine rings.
function ringCanvas(S) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), rand = rng(11);
  x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, S, S);
  for (let r = S * .12; r < S / 2; r += 2.6) {
    const t = 185 + rand() * 60;
    x.strokeStyle = `rgb(${t},${t},${t})`; x.lineWidth = 1.7;
    x.beginPath(); x.ellipse(S / 2 + rand() - .5, S / 2 + rand() - .5, r, r, 0, 0, 7); x.stroke();
  }
  return c;
}
// Paper tube: spiral seam and light fibre speckle.
function tubeCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'), rand = rng(3);
  x.fillStyle = '#c69a63'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { x.fillStyle = rand() > .5 ? 'rgba(255,235,200,.13)' : 'rgba(80,45,15,.11)'; x.fillRect(rand() * 512, rand() * 512, 5, 1.2); }
  x.strokeStyle = 'rgba(80,45,15,.5)'; x.lineWidth = 3;
  for (let k = -1; k < 3; k++) { x.beginPath(); x.moveTo(0, k * 256); x.lineTo(512, k * 256 + 256); x.stroke(); }
  return c;
}

async function start3d(root, items) {
  const [THREE, { makeUses }] = await Promise.all([import('three'), import('./uses3d.js?v=20261229zb')]);
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.LinearToneMapping; // keeps the dyed colours true
  renderer.toneMappingExposure = .8;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture;
  pm.dispose();
  const key = new THREE.DirectionalLight(0xfff8ee, 2.5); key.position.set(-3, 2.6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe2ff, 1.6); rim.position.set(6, 2, -4); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, 1.5, 10.2); cam.lookAt(0, 0, 0);

  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const wind = windingCanvas(2048, 1024), ring = ringCanvas(1024);
  const windMap = tex(wind, true), windBump = tex(wind), ringMap = tex(ring, true), ringBump = tex(ring), tubeMap = tex(tubeCanvas(), true);

  const L = 1.475, R = 1.4, TR = .445, TL = 1.67, B = .07; // half width, radius, tube radius, tube half length, shoulder
  const V = (r, y) => new THREE.Vector2(r, y);
  const arc = (y, s) => [0, 1, 2, 3, 4].map(i => { const a = i / 4 * Math.PI / 2; return s < 0 ? V(R - B + B * Math.sin(a), y + B - B * Math.cos(a)) : V(R - B + B * Math.cos(a), y - B + B * Math.sin(a)); });
  const barrel = new THREE.LatheGeometry([...arc(-L, -1), ...arc(L, 1)], 96);
  { const p = barrel.attributes.position, uv = barrel.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + L) / (2 * L)); }
  const face = new THREE.RingGeometry(TR, R - B + .002, 96, 1);
  { const p = face.attributes.position, uv = face.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * R), .5 + p.getY(i) / (2 * R)); }
  const TI = TR - .05;
  const tube = new THREE.LatheGeometry([V(TI, -TL), V(TR - .01, -TL), V(TR, -TL + .01), V(TR, TL - .01), V(TR - .01, TL), V(TI, TL), V(TI, -TL)], 64);

  // a few loose outer strands, the last wraps of the package, as real geometry
  class Helix extends THREE.Curve {
    constructor(y0, y1, turns, a0) { super(); Object.assign(this, { y0, y1, turns, a0 }); }
    getPoint(t, o = new THREE.Vector3()) { const a = this.a0 + t * this.turns * Math.PI * 2; return o.set(Math.cos(a) * (R + .008), this.y0 + (this.y1 - this.y0) * t, Math.sin(a) * (R + .008)); }
  }
  const strands = [[-1.38, 1.38, 2, 0], [1.38, -1.38, 2, .6], [-1.38, 1.38, 2, 2.4], [1.38, -1.38, 2, 3.9]].map(a => new THREE.TubeGeometry(new Helix(...a), 220, .009, 6));

  const pkg = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
  const yarnMat = new THREE.MeshPhysicalMaterial({ map: windMap, bumpMap: windBump, bumpScale: 1.6, roughness: .45, sheen: .25, sheenRoughness: .4 });
  const faceMat = new THREE.MeshPhysicalMaterial({ map: ringMap, bumpMap: ringBump, bumpScale: 1.2, roughness: .75, envMapIntensity: .6 });
  const strandMat = new THREE.MeshStandardMaterial({ roughness: .6, envMapIntensity: .7 });
  const tubeMat = new THREE.MeshStandardMaterial({ map: tubeMap, roughness: .85, side: THREE.DoubleSide });
  pkg.add(new THREE.Mesh(barrel, yarnMat), new THREE.Mesh(tube, tubeMat));
  for (const s of [1, -1]) { const f = new THREE.Mesh(face, faceMat); f.position.y = s * L; f.rotation.x = -s * Math.PI / 2; pkg.add(f); }
  strands.forEach(g => pkg.add(new THREE.Mesh(g, strandMat)));
  tilt.add(pkg); spin.add(tilt); scene.add(spin);
  const getUse = makeUses(THREE); let shownUse = null;

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const HOME = { pitch: .38, lean: .3 };
  const col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  let W = 0;

  function draw(it) {
    const w = Math.round(it.cv.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!w) return;
    if (it.cv.width !== w || it.cv.height !== w) it.cv.width = it.cv.height = w;
    if (w !== W) { renderer.setPixelRatio(1); renderer.setSize(w, w, false); W = w; }
    const g = it.cv.getContext('2d'), model = it.use ? getUse(it.use, it.hex) : null;
    if (shownUse) shownUse.visible = false;
    shownUse = model; spin.visible = !model;
    if (model) {
      if (!model.parent) scene.add(model);
      model.visible = true; model.rotation.set(it.pitch, it.yaw, 0, 'XYZ');
      renderer.render(scene, cam); g.clearRect(0, 0, w, w); g.drawImage(renderer.domElement, 0, 0); it.dirty = false; return;
    }
    col.setHex(it.hex);
    yarnMat.color.copy(col); faceMat.color.copy(col); strandMat.color.copy(col).multiplyScalar(.92);
    yarnMat.sheenColor.copy(col).lerp(white, .15);
    spin.rotation.set(it.pitch, it.yaw, 0, 'XYZ'); tilt.rotation.z = HOME.lean;
    pkg.rotation.y = it.roll;
    renderer.render(scene, cam);
    g.clearRect(0, 0, w, w); g.drawImage(renderer.domElement, 0, 0);
    it.dirty = false;
  }

  const seen = new IntersectionObserver(es => es.forEach(e => { const it = items.find(i => i.cv === e.target); it.visible = e.isIntersecting; it.dirty = true; wake(); }), { rootMargin: '80px' });
  const resized = new ResizeObserver(es => { es.forEach(e => { items.find(i => i.cv === e.target).dirty = true; }); wake(); });

  items.forEach((it, i) => {
    const home = -.55 + (i % 5) * .22;
    const pitch = it.use ? .3 : HOME.pitch;
    Object.assign(it, { yaw: home, pitch, roll: i, vy: 0, drag: false, held: 0, visible: false, dirty: true });
    const cv = it.cv;
    cv.addEventListener('pointerdown', e => { if (e.button) return; it.drag = true; it.px = e.clientX; it.py = e.clientY; it.vy = 0; cv.setPointerCapture(e.pointerId); wake(); });
    cv.addEventListener('pointermove', e => {
      if (!it.drag) return;
      const k = 7 / cv.clientWidth; it.vy = (e.clientX - it.px) * k;
      it.yaw += it.vy; it.pitch = Math.max(-1.4, Math.min(1.4, it.pitch + (e.clientY - it.py) * k));
      it.px = e.clientX; it.py = e.clientY; it.dirty = true; wake();
    });
    const end = () => { if (it.drag) { it.drag = false; it.held = performance.now() + 2500; wake(); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('dblclick', () => { it.yaw = home; it.pitch = pitch; it.vy = 0; it.dirty = true; wake(); });
    cv.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key];
      if (!d) return;
      e.preventDefault(); it.yaw += d[0]; it.pitch = Math.max(-1.4, Math.min(1.4, it.pitch + d[1]));
      it.held = performance.now() + 2500; it.dirty = true; wake();
    });
    seen.observe(cv); resized.observe(cv);
  });

  let raf = 0, last = 0, frame = 0;
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    let busy = false; frame++;
    for (const [i, it] of items.entries()) {
      if (!it.visible) continue;
      if (!it.drag) {
        if (Math.abs(it.vy) > .0005) { it.yaw += it.vy; it.vy *= .93; it.dirty = true; busy = true; }
        else if (!still.matches) { if (now > it.held) { it.sway = (it.sway || 0) + dt * .5; it.yaw += dt * .35 * (it.use ? Math.cos(it.sway) : 1); it.dirty = true; } busy = true; } // products sway, so flat ones never stand edge-on
      }
      if (it.dirty && (!it.use || it.drag || (frame + i) % 2)) draw(it); // products turn at half the frame rate, to stay light
      else if (it.dirty) busy = true;
    }
    if (busy) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  renderer.domElement.addEventListener('webglcontextrestored', () => { items.forEach(i => { i.dirty = true; }); wake(); });
}

// No WebGL or no network for three.js: draw a plain package so the section still makes sense.
function flat(root, items) {
  root.classList.add('ya-flat');
  for (const { cv, hex, use } of items) {
    if (use) { cv.outerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[use]}</svg>`; continue; }
    cv.width = cv.height = 300;
    const g = cv.getContext('2d');
    g.fillStyle = '#c69a63'; g.fillRect(122, 34, 56, 232);
    g.fillStyle = '#' + hex.toString(16).padStart(6, '0'); g.beginPath(); g.roundRect(62, 52, 176, 196, 10); g.fill();
    g.strokeStyle = 'rgba(128,128,128,.4)';
    for (let y = 66; y < 244; y += 9) { g.beginPath(); g.moveTo(62, y); g.lineTo(238, y - 12); g.stroke(); }
  }
}

for (const root of document.querySelectorAll('[data-yarn-apps]')) {
  const items = build(root);
  // load three.js only when the section is close to the screen
  const near = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    near.disconnect();
    start3d(root, items).catch(err => { console.warn('yarn3d: 3D not available', err); flat(root, items); });
  }, { rootMargin: '600px' });
  near.observe(root);
}
