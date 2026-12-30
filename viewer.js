// Shared 3D viewer. Used by winder.html, takeup.html and overview.html.
// One machine page:  <body data-machine="winder" data-model="models/winder.glb" data-label="Winder HW-19C">
// Overview page:     <body data-models='[{"key":"winder","url":"...","label":"...","offset":[x,y,z]}, ...]'>
// offset = placement in glTF metres (Y up).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toneModel } from './tone.js?v=20261230h';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { t, applyLang, mountLangPicker } from './i18n.js?v=20261230h';
import { initFlow } from './flow.js?v=20261230h';

const body = document.body;
const MACHINES = body.dataset.models
  ? JSON.parse(body.dataset.models)
  : [{ key: body.dataset.machine, label: body.dataset.label, url: body.dataset.model, offset: [0, 0, 0] }];
const LABEL = Object.fromEntries(MACHINES.map(m => [m.key, m.label]));
// optional per-page framing: <body data-fit="3"> pulls the default camera back (default 1 = unchanged)
const FIT = parseFloat(body.dataset.fit) || 1;

const view = document.getElementById('view');
const statusEl = document.getElementById('status');
const menuEl = document.getElementById('menu');
const treeEl = document.getElementById('tree');
const infoEl = document.getElementById('info');

// ---- renderer / scene / camera -------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
view.insertBefore(renderer.domElement, view.firstChild);

const scene = new THREE.Scene();
// Room reflection for metal parts: without it, metallic surfaces (metalness near 1) render almost black.
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.background = new THREE.Color(0xe6eef8);
const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 500);
camera.position.set(4, 3, 6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.screenSpacePanning = true;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: undefined };
renderer.domElement.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
renderer.domElement.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });

scene.add(new THREE.AmbientLight(0xffffff, 0.5));
scene.add(new THREE.HemisphereLight(0xffffff, 0x556677, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(5, 10, 7);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xffffff, 0.9);
fill.position.set(-6, 4, -5);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 0.6);
rim.position.set(0, 4, -8);
scene.add(rim);

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---- side panel: click the tab to slide it away, drag the tab to change the width ----
const CHEVRON = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M4.5 1.5L10 7l-5.5 5.5"/></svg>';
{
  const page = document.querySelector('.machine-page'), side = document.getElementById('side'), tab = document.createElement('button');
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };
  const load = k => { try { return localStorage.getItem(k); } catch { return null; } };
  tab.id = 'sideTab'; tab.type = 'button'; tab.innerHTML = CHEVRON; tab.setAttribute('aria-controls', 'side');
  page.insertBefore(tab, side);
  const set = (open, keep = true) => { page.classList.toggle('side-off', !open); tab.setAttribute('aria-expanded', open); if (keep) save('sideOpen', open ? '1' : '0'); resize(); };
  const width = w => page.style.setProperty('--side', Math.round(w) + 'px');
  if (+load('sideWidth')) width(Math.min(+load('sideWidth'), innerWidth * 0.6));
  set(load('sideOpen') !== '0', false);
  let from = null, moved = false, w = 0;
  tab.addEventListener('pointerdown', e => { from = e.clientX; moved = false; tab.setPointerCapture(e.pointerId); });
  tab.addEventListener('pointermove', e => {
    if (from === null || innerWidth <= 760 || (!moved && Math.abs(e.clientX - from) < 5)) return;
    moved = true; page.classList.add('side-drag');
    w = page.getBoundingClientRect().right - e.clientX;
    const open = w > 170;
    if (open) width(Math.max(240, Math.min(w, innerWidth * 0.6)));
    set(open);
  });
  const end = () => { from = null; page.classList.remove('side-drag'); if (moved && w > 170) save('sideWidth', parseInt(page.style.getPropertyValue('--side'))); };
  tab.addEventListener('pointerup', end); tab.addEventListener('pointercancel', end);
  tab.addEventListener('click', () => { if (!moved) set(page.classList.contains('side-off')); moved = false; });
  const label = () => { tab.title = t('sideTab'); tab.setAttribute('aria-label', t('sideTab')); };
  document.addEventListener('langchange', label); label();
}
// Fold button for a heading; `apply(open)` shows or hides what belongs to it.
const foldState = new Map();
function foldBtn(id, label, apply) {
  const b = document.createElement('button'), open = () => foldState.get(id) !== false;
  b.type = 'button'; b.className = 'fold-btn'; b.setAttribute('aria-label', label);
  b.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 4.5L7 10l5.5-5.5"/></svg>';
  const show = () => { b.setAttribute('aria-expanded', open()); apply(open()); };
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); foldState.set(id, !open()); show(); });
  queueMicrotask(show);
  return b;
}
document.addEventListener('langchange', () => document.querySelectorAll('#side > h2').forEach((h, i) => { // the text of the heading is set again with every language
  const body = []; for (let e = h.nextElementSibling; e && e.tagName !== 'H2'; e = e.nextElementSibling) body.push(e);
  h.querySelector('.fold-btn')?.remove();
  h.append(foldBtn('h' + i, h.textContent, open => body.forEach(e => e.classList.toggle('folded', !open))));
}));

// ---- component registry ----------------------------------------------------
// A component = the Blender collection an object belongs to (glTF extra "component").
const components = new Map(); // id -> { id, machine, name, nodes: [], hidden }
let selectedId = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const hiddenParts = new Set(); // single parts hidden with Hide: this part

function setComponentVisible(id, visible) {
  const c = components.get(id);
  if (!c) return;
  c.hidden = !visible;
  for (const n of c.nodes) n.visible = visible && !hiddenParts.has(n);
  updateLabels();
  renderTree();
}

function togglePart(node, id) {
  const c = components.get(id);
  if (!node || !c) return;
  if (hiddenParts.has(node)) {
    hiddenParts.delete(node);
    node.visible = !c.hidden;
  } else {
    hiddenParts.add(node);
    node.visible = false;
  }
  renderTree();
}

function isolateComponent(id) {
  for (const c of components.values()) setComponentVisible(c.id, c.id === id);
}

function showAll() {
  hiddenParts.clear();
  for (const c of components.values()) setComponentVisible(c.id, true);
}

function getPartNode(obj) {
  let o = obj;
  while (o) {
    if (o.userData && o.userData.component && o.userData.__machine) return o;
    o = o.parent;
  }
  return null;
}

function componentIdOf(obj) {
  let o = obj;
  while (o) {
    if (o.userData && o.userData.component && o.userData.__machine) {
      return o.userData.__machine + '::' + o.userData.component;
    }
    o = o.parent;
  }
  return null;
}

// Heading with a checkbox that shows or hides whole machines at once.
function groupRow(cls, text, machines) {
  const comps = [...components.values()].filter(c => machines.some(m => m.key === c.machine));
  const row = document.createElement('label');
  row.className = cls + ' group';
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = comps.some(c => !c.hidden);
  cb.indeterminate = cb.checked && comps.some(c => c.hidden);
  cb.addEventListener('change', () => { for (const c of comps) setComponentVisible(c.id, cb.checked); });
  row.append(cb, text);
  return row;
}

// ---- side tree -------------------------------------------------------------
function renderTree() {
  treeEl.innerHTML = '';
  let zone = null;
  const refold = () => treeEl.querySelectorAll('[data-m], [data-z]').forEach(e => e.classList.toggle('folded', foldState.get('z' + e.dataset.z) === false || (!!e.dataset.m && foldState.get('m' + e.dataset.m) === false)));
  for (const m of MACHINES) {
    if (m.zone && m.zone !== zone) {
      zone = m.zone;
      const zh = groupRow('zone-head', t(zone), MACHINES.filter(x => x.zone === zone));
      zh.append(foldBtn('z' + zone, t(zone), refold));
      treeEl.appendChild(zh);
    }
    const mh = MACHINES.length > 1 ? groupRow('machine', m.label, [m]) : Object.assign(document.createElement('div'), { className: 'machine', textContent: m.label });
    if (m.zone) mh.dataset.z = m.zone;
    treeEl.appendChild(mh);
    const list = [...components.values()]
      .filter(c => c.machine === m.key)
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
    if (list.length) mh.append(foldBtn('m' + m.key, m.label, refold));
    for (const c of list) {
      const row = document.createElement('label');
      row.dataset.m = m.key; if (m.zone) row.dataset.z = m.zone;
      row.className = 'comp' + (c.hidden ? ' hidden' : '') + (c.id === selectedId ? ' sel' : '');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !c.hidden;
      cb.addEventListener('change', () => setComponentVisible(c.id, cb.checked));
      const nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = c.name;
      const cnt = document.createElement('span');
      cnt.className = 'cnt';
      cnt.textContent = c.nodes.length;
      row.append(cb, nm, cnt);
      row.addEventListener('click', e => { if (e.target !== cb) selectComponent(c.id); });
      treeEl.appendChild(row);
    }
  }
}

function selectComponent(id) {
  selectedId = id;
  const c = components.get(id);
  infoEl.innerHTML = c
    ? `<b>${escHtml(c.name)}</b><br>${escHtml(LABEL[c.machine])} · ${c.nodes.length} ${t('pieces')}<br>${t('statusLabel')}: ${c.hidden ? t('hidden') : t('shown')}`
    : t('selectHint');
  renderTree();
}

// ---- part properties (models/props.json, exported from the Blender file) ----
let partProps = { winder: {}, takeup: {} };
fetch('models/props.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : null))
  .then(j => { if (j) partProps = j; })
  .catch(() => {});

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showPartInfo(hit) {
  const machineLabel = LABEL[hit.machine] || hit.machine;
  const rec = (partProps[hit.machine] || {})[hit.obj.name];
  const comp = components.get(hit.id);
  if (!rec) {
    infoEl.innerHTML = `<b>${escHtml(hit.obj.name)}</b><br><span class="note">${escHtml(machineLabel)} · ${escHtml(comp ? comp.name : '')}</span><br><span class="note">${t('noData')}</span>`;
    return;
  }
  const fmt = a => (a ? a.map(v => v.toFixed(1)).join(' × ') : '-');
  const fmtLoc = a => (a ? a.map(v => v.toFixed(1)).join(', ') : '-');
  const custom = Object.entries(rec.custom || {})
    .map(([k, v]) => `<tr><td>${escHtml(k)}</td><td>${escHtml(v)}</td></tr>`).join('')
    || `<tr><td colspan="2">${t('noCustom')}</td></tr>`;
  infoEl.innerHTML =
    `<b>${escHtml(rec.object)}</b><br>` +
    `<span class="note">${escHtml(machineLabel)} · ${escHtml(rec.component)}</span><br>` +
    `<span class="note">Collection: ${escHtml(rec.collection_path)}</span>` +
    `<table class="props">` +
      `<tr><td>${t('propType')}</td><td>${escHtml(rec.type)}</td></tr>` +
      `<tr><td>${t('propSize')}</td><td>${fmt(rec.size_mm)}</td></tr>` +
      `<tr><td>${t('propLoc')}</td><td>${fmtLoc(rec.location_mm)}</td></tr>` +
    `</table>` +
    `<div class="note" style="margin-top:8px">${t('propCustom')}</div>` +
    `<table class="props">${custom}</table>`;
}

// ---- right-click menu (Hide / Select) ---------------------------------------
let menuState = null; // { id, partNode } of the open menu, so it can be rebuilt on language change

function closeMenu() { menuEl.style.display = 'none'; menuEl.innerHTML = ''; menuState = null; }

function buildMenu() {
  if (!menuState) return;
  const { id, partNode } = menuState;
  const c = components.get(id);
  if (!c) return closeMenu();
  menuEl.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'title';
  title.textContent = `${LABEL[c.machine]} › ${c.name}`;
  menuEl.appendChild(title);
  const items = [
    [partNode && hiddenParts.has(partNode) ? t('showPart') : t('hidePart'), () => togglePart(partNode, id)],
    [c.hidden ? t('showComp') : t('hideComp'), () => setComponentVisible(id, c.hidden)],
    [t('isolate'), () => isolateComponent(id)],
    [t('showAllComp'), () => showAll()],
  ];
  for (const [label, fn] of items) {
    const b = document.createElement('button');
    b.textContent = label;
    b.addEventListener('click', () => { fn(); selectComponent(id); closeMenu(); });
    menuEl.appendChild(b);
  }
}

function openMenu(x, y, id, partNode) {
  if (!components.get(id)) return;
  menuState = { id, partNode };
  buildMenu();
  menuEl.style.left = Math.min(x, window.innerWidth - 260) + 'px';
  menuEl.style.top = Math.min(y, window.innerHeight - 200) + 'px';
  menuEl.style.display = 'block';
}

// returns { id, machine, obj } for the first visible part under the pointer
function pickHit(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  for (const h of hits) {
    if (!h.object.visible || h.object.userData.noPick) continue;
    const id = componentIdOf(h.object);
    if (id) return { id, machine: id.split('::')[0], obj: h.object };
  }
  return null;
}

renderer.domElement.addEventListener('contextmenu', e => {
  e.preventDefault();
  const hit = pickHit(e);
  if (hit) {
    showPartInfo(hit);
    openMenu(e.clientX, e.clientY, hit.id, getPartNode(hit.obj));
  } else closeMenu();
});

// left click (not drag) selects a component
let downX = 0, downY = 0;
renderer.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; closeMenu(); });
renderer.domElement.addEventListener('pointerup', e => {
  if (e.button !== 0) return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) return;
  const hit = pickHit(e);
  if (hit) { selectComponent(hit.id); showPartInfo(hit); }
});
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

document.getElementById('btnShowAll').addEventListener('click', showAll);
let homeView = null;
document.getElementById('btnResetView').addEventListener('click', () => {
  if (!homeView) return;
  camera.position.copy(homeView.pos);
  controls.target.copy(homeView.target);
  controls.update();
});

// language change: refresh the parts list, info panel and any open menu
document.addEventListener('langchange', () => {
  renderTree();
  if (selectedId) selectComponent(selectedId); else infoEl.textContent = t('selectHint');
  buildMenu();
});

let flowTick = null;

// ---- load models -----------------------------------------------------------
const loader = new GLTFLoader();
const sceneBox = new THREE.Box3();

// Name tags in the scene (overview and Spinning Zone). Hidden together with their machine.
const labels = [];
function addLabel(m, pos) {
  const cv = document.createElement('canvas');
  let g = cv.getContext('2d');
  const font = '700 44px Helvetica, Arial, "Noto Sans Thai", sans-serif';
  g.font = font;
  cv.width = Math.ceil(g.measureText(m.tag).width) + 48;
  cv.height = 72;
  g = cv.getContext('2d');
  g.fillStyle = m.light ? '#5b7694' : '#0B3D7A'; // lighter tag = reference shape, no model yet
  g.beginPath(); g.roundRect(0, 0, cv.width, cv.height, 14); g.fill();
  g.font = font; g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.fillText(m.tag, 24, 38);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false }));
  const hgt = 0.032;
  s.scale.set(hgt * cv.width / cv.height, hgt, 1);
  s.center.set(0.5, 0);
  s.position.copy(pos);
  s.renderOrder = 10;
  s.userData.noPick = true;
  s.raycast = () => {};
  scene.add(s);
  labels.push({ key: m.key, sprite: s });
}
let labelsOn = true;
function updateLabels() {
  for (const l of labels) l.sprite.visible = labelsOn && (l.key === null || [...components.values()].some(c => c.machine === l.key && !c.hidden));
}
document.getElementById('btnLabels')?.addEventListener('click', () => { labelsOn = !labelsOn; updateLabels(); });

async function loadModel(m) {
  statusEl.textContent = `${t('loading')} ${m.label}...`;
  // m.url may list several files separated by "|" (Winder is split into common + L + R parts); they merge into one machine.
  const urls = String(m.url).split('|');
  const parts = [];
  for (let i = 0; i < urls.length; i++) {
    parts.push(await loader.loadAsync(urls[i], xhr => {
      // Hosts that gzip report the compressed total, so loaded can pass it: show MB instead of a wrong percent.
      statusEl.textContent = `${t('loading')} ${m.label}${urls.length > 1 ? ` (${i + 1}/${urls.length})` : ''}: ${(xhr.loaded / 1048576).toFixed(1)} MB`;
    }));
  }
  const root = parts[0].scene;
  for (let i = 1; i < parts.length; i++) root.add(...parts[i].scene.children);
  root.name = m.key;
  toneModel(root);
  root.position.set(...(m.offset || [0, 0, 0]));
  root.rotation.y = m.rotY || 0; // optional turn about the vertical axis (overview only)
  scene.add(root);

  if (m.tag) {
    const box = new THREE.Box3().setFromObject(root);
    const c = box.getCenter(new THREE.Vector3());
    addLabel(m, m.tagAt ? new THREE.Vector3(...m.tagAt) : new THREE.Vector3(c.x, box.max.y + 0.12, c.z));
  }

  root.traverse(obj => {
    const comp = obj.userData && obj.userData.component;
    if (!comp) return;
    obj.userData.__machine = m.key;
    const id = m.key + '::' + comp;
    if (!components.has(id)) components.set(id, { id, machine: m.key, name: comp, nodes: [], hidden: false });
    components.get(id).nodes.push(obj);
  });
}

(async () => {
  try {
    for (const m of MACHINES) await loadModel(m);
    // Overview only: translucent floor slabs (data-floors). Heights are ASSUMED; slabs are not pickable.
    for (const f of JSON.parse(body.dataset.floors || '[]')) {
      const geo = new THREE.BoxGeometry(f.w || 3.2, 0.03, f.d || 3.0);
      const slab = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8fc4ee, transparent: true, opacity: 0.16, depthWrite: false }));
      slab.position.set(f.cx ?? 0.7, f.y, f.cz ?? 0.4);
      slab.userData.noPick = true;
      slab.renderOrder = 2;
      scene.add(slab);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x2b6cb0, transparent: true, opacity: 0.7 }));
      edges.position.copy(slab.position);
      edges.userData.noPick = true;
      scene.add(edges);
    }
    // Overview only: reference shapes (data-refs), e.g. Spinbox and Metering Pump. Not pickable, not real models.
    for (const r of JSON.parse(body.dataset.refs || '[]')) {
      const geo = new THREE.BoxGeometry(...r.size);
      const box = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xbfe3f5, transparent: true, opacity: 0.22, depthWrite: false }));
      box.position.set(...r.center);
      box.userData.noPick = true;
      box.renderOrder = 2;
      scene.add(box);
      if (r.tag) addLabel({ key: null, tag: r.tag, light: true }, new THREE.Vector3(r.center[0], r.center[1], r.center[2]));
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x1f6fa8, transparent: true, opacity: 0.85 }));
      edges.position.copy(box.position);
      edges.userData.noPick = true;
      scene.add(edges);
    }
    sceneBox.setFromObject(scene);
    const center = sceneBox.getCenter(new THREE.Vector3());
    const size = sceneBox.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 0.6 * FIT;
    controls.target.copy(center);
    if (body.dataset.view === 'front') {
      // Overview: look from the front and fit the full height of the stack (+10% margin)
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const dist = (Math.max(size.y, size.x * 0.5) / 2) / Math.tan(fovRad / 2) * 1.1 + size.z;
      camera.position.copy(center).add(new THREE.Vector3(0, size.y * 0.02, dist));
    } else if (body.dataset.view === 'iso') {
      // Multi-machine pages: from the front left, slightly above, whole stack in view
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const need = Math.max(size.y, Math.hypot(size.x, size.z) * 0.9 / Math.min(camera.aspect, 1.6));
      const dist = need / 2 / Math.tan(fov / 2) * 1.15 + Math.hypot(size.x, size.z) * 0.25;
      camera.position.copy(center).add(new THREE.Vector3(-0.72, 0.28, 0.64).normalize().multiplyScalar(dist));
    } else {
      camera.position.copy(center).add(new THREE.Vector3(radius, radius * 0.6, radius * 1.2));
    }
    camera.near = Math.max(radius / 500, 0.01);
    camera.far = radius * 40;
    camera.updateProjectionMatrix();
    controls.maxDistance = radius * 8;
    controls.update();
    homeView = { pos: camera.position.clone(), target: center.clone() };

    // review hooks: ?cam=x,y,z&tgt=x,y,z and ?only=Name1,Name2 (names as in the list)
    const q = new URLSearchParams(location.search);
    if (q.has('cam')) camera.position.fromArray(q.get('cam').split(',').map(Number));
    if (q.has('tgt')) controls.target.fromArray(q.get('tgt').split(',').map(Number));
    if (q.has('only')) {
      const keep = q.get('only').split(',');
      for (const c of components.values()) setComponentVisible(c.id, keep.includes(c.name));
    }
    controls.update();

    // Green ground: a separate scene plane ("SceneGround"), not a model part.
    const groundSize = Math.max(radius * 12, 20);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(groundSize, groundSize),
      new THREE.MeshStandardMaterial({ color: 0xc3cec5, roughness: 0.95, metalness: 0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(center.x, sceneBox.min.y - 0.002, center.z);
    ground.name = 'SceneGround';
    scene.add(ground);
    const grid = new THREE.GridHelper(Math.ceil(radius * 4), Math.ceil(radius * 4), 0xa3b0a6, 0xb1bdb3);
    grid.position.y = sceneBox.min.y - 0.001;
    scene.add(grid);

    renderTree();
    // Overview only: chip to yarn simulation. The page still works if it cannot start.
    flowTick = await initFlow({ scene, camera, controls, renderer, components, homeView: () => homeView }).catch(e => { console.error(e); return null; });
    statusEl.textContent = `${t('loaded')}: ${components.size} ${t('pieces')}`;
    setTimeout(() => { statusEl.style.opacity = '0.5'; }, 2500);
  } catch (err) {
    console.error(err);
    statusEl.textContent = t('loadFailed') + ' · ' + err.message;
  }
})();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  flowTick?.(Math.min(clock.getDelta(), 0.1));
  controls.update();
  renderer.render(scene, camera);
});

mountLangPicker();
