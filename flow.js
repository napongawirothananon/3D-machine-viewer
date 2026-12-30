// Material flow simulation for the overview page: chip -> polymer -> filament -> yarn -> yarn package.
// Paths come from models/flow.json (centrelines, rollers and yarn curves of the Blender files).
// Speeds are for viewing only, not process values. Flow inside the hopper, pump and distribution block is ASSUMED;
// inside the Screw it uses the turning screw and melt of Extruder_P75-25_Chip_Flow.blend, and
// inside the Pack it uses the polymer body and arrival times drawn in Pack.blend (a teaching picture, not a flow calculation).
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { t, canFull, isFull, toggleFull } from './i18n.js?v=20261230i';
import { voice } from './voice.js?v=20261230i';

const PACK_DIR = [-0.95, 0.2, 0.2];
const SCREW_VIEW = { dist: 0.95, dir: [-0.93, 0.26, 0.26] };
// dur = seconds the front needs; at/dist/dir = camera for the stage
const COPVIEW = { at: [2.0, 0.72, 1.26], dist: 1.4, dir: [0.86, 0.24, 0.5] };              // the right head, from the operator's side
const STAGES = [
  { key: 'flowChip', dur: 8, at: [-0.558, 8.0, -1.95], dist: 3.6 },
  // Screw zones as named by the plant, at the four heaters of the Extruder model
  { key: 'flowC1', dur: 7, at: [-0.558, 6.75, -1.70], ...SCREW_VIEW },
  { key: 'flowC2', dur: 7, at: [-0.558, 6.75, -1.22], ...SCREW_VIEW },
  { key: 'flowC3', dur: 7, at: [-0.558, 6.75, -0.82], ...SCREW_VIEW },
  { key: 'flowC4', dur: 7, at: [-0.558, 6.75, -0.38], ...SCREW_VIEW },
  { key: 'flowMelt', dur: 5, at: [-0.05, 6.45, 0.15], dist: 2.6 },
  { key: 'flowPump', dur: 5, at: [0.587, 6.25, 0.35], dist: 2.4 },
  // one Pack cut in half, layer by layer; melt = arrival times (packflow.py) the front covers in this stage
  { key: 'flowPkInlet', dur: 10, at: [0.167, 6.18, 0.537], dist: 0.76, dir: PACK_DIR, melt: [12, 62] },
  { key: 'flowPkDisp', dur: 11, at: [0.167, 6.12, 0.537], dist: 0.47, dir: PACK_DIR, melt: [62, 140] },
  { key: 'flowPkFilter', dur: 12, at: [0.167, 6.107, 0.537], dist: 0.42, dir: PACK_DIR, melt: [140, 203] },
  { key: 'flowPkBridge', dur: 11, at: [0.167, 6.09, 0.537], dist: 0.44, dir: PACK_DIR, melt: [203, 253] },
  { key: 'flowPkSpin', dur: 12, at: [0.167, 6.07, 0.537], dist: 0.46, dir: PACK_DIR, melt: [253, 313] },
  // Chimney, drawing name "heat keeping and cooling set" (JQC-5100T): insulated box, side-blow air window, filaments set
  { key: 'flowCoolHeat', dur: 7, at: [0.3, 5.0, 0.35], dist: 2.9, dir: [-0.93, 0.12, 0.36] },
  { key: 'flowCoolAir', dur: 9, at: [0.3, 4.4, 0.15], dist: 3.0, dir: [-0.93, 0.12, 0.36] },
  { key: 'flowCoolSet', dur: 8, at: [0.3, 4.0, 0.45], dist: 2.8, dir: [-0.84, 0.1, 0.54] },
  { key: 'flowOil', dur: 10, at: [0.31, 2.2, 0.52], dist: 0.98, dir: [-0.3, 0.3, 0.9] },
  { key: 'flowGather', dur: 10, at: [0.585, 1.93, 0.52], dist: 1.0, dir: [-0.25, 0.14, 0.95], yarn: 0.0118 },
  { key: 'flowGGR', dur: 10, at: [0.585, 1.79, 0.53], dist: 1.0, dir: [-0.25, 0.14, 0.95], yarn: 0.0225 },
  { key: 'flow1GR', dur: 17, at: [0.47, 1.3, 0.62], dist: 1.5, dir: [-0.3, 0.2, 0.92], yarn: 0.132, run: 0.85 },
  { key: 'flow2GR', dur: 17, at: [0.3, 0.72, 0.8], dist: 1.4, dir: [-0.3, 0.2, 0.92], yarn: 0.253, run: 0.85 },
  { key: 'flowNeck', dur: 12, at: [0.58, 1.02, 0.85], dist: 0.5, dir: [-0.3, 0.2, 0.93], yarn: 0.305 },
  { key: 'flowAG1', dur: 8, at: [0.935, 1.79, 0.85], dist: 0.42, dir: [-0.5, 0.2, 0.84], yarn: 0.306 },
  { key: 'flowDraw1', dur: 17, at: [1.3, 2.3, 0.95], dist: 1.9, dir: [-0.22, 0.1, 0.97], yarn: 0.49, run: 0.85 },
  { key: 'flowAG2', dur: 9, at: [1.695, 2.735, 1.03], dist: 0.42, dir: [-0.25, 0.35, 0.9], yarn: 0.51 },
  { key: 'flowDraw2', dur: 20, at: [1.95, 2.35, 1.15], dist: 1.8, dir: [-0.22, 0.1, 0.97], yarn: 0.724, run: 0.85 },
  { key: 'flowAG3', dur: 9, at: [2.24, 1.875, 1.31], dist: 0.42, dir: [-0.55, 0.15, 0.82], yarn: 0.745 },
  { key: 'flowRelax', dur: 17, at: [1.950, 1.85, 1.34], dist: 2.07, dir: [-0.22, 0.1, 0.97], yarn: 0.924, run: 0.85 },
  { key: 'flowSlit', dur: 11, at: [1.225, 1.59, 1.315], dist: 0.46, dir: [0.66, 0.3, 0.69], yarn: 1, run: 0.12 },
  { key: 'flowSep', dur: 9, at: [0.905, 1.55, 1.284], dist: 0.36, dir: [0.4, 0.42, 0.81], yarn: 1 },
  { key: 'flowIGR', dur: 10, at: [0.84, 1.5, 1.27], dist: 0.62, dir: [-0.35, 0.22, 0.91], yarn: 1 },
  { key: 'flowInterlace', dur: 13, at: [0.795, 0.675, 1.272], dist: 0.56, dir: [-0.8, 0.15, 0.58], yarn: 1 },
  { key: 'flowOFR', dur: 10, at: [0.88, 0.22, 1.27], dist: 0.85, dir: [-0.35, 0.28, 0.9], yarn: 1 },
  { key: 'flowTension', dur: 13, at: [1.29, 0.285, 1.447], dist: 0.46, dir: [0.6, 0.3, 0.74] },
  { key: 'flowTraverse', dur: 18, at: [1.25, 0.83, 1.4476], dist: 0.72, dir: [0.6, 0.8, 0.04] },
  { key: 'flowWinder', dur: 24, at: [1.65, 0.75, 1.17], dist: 2.7, dir: [-0.45, 0.3, 0.85] },
  { key: 'flowDoffShift', dur: 4.5, ...COPVIEW, go: true },
  { key: 'flowDoffDown', dur: 4, ...COPVIEW, go: true },
  { key: 'flowDoffTurn', dur: 8, ...COPVIEW, at: [2.0, 0.84, 1.3], dist: 1.75, go: true },
  { key: 'flowDoffUp', dur: 7, ...COPVIEW, go: true },
  { key: 'flowDoffPush', dur: 6.5, at: [1.65, 1.0, 1.55], dist: 2.6, dir: [0.42, 0.3, 0.86], go: true },
];
let sum = 0;
for (const s of STAGES) { s.start = sum; sum += s.dur; }
const at = key => STAGES.findIndex(s => s.key === key);
const WIND = { start: STAGES[at('flowTraverse')].start, dur: STAGES[at('flowTraverse')].dur + STAGES[at('flowWinder')].dur }, DOFF = { start: STAGES[at('flowDoffShift')].start, dur: STAGES.filter(s => s.key.startsWith('flowDoff')).reduce((a, s) => a + s.dur, 0) };
const NEW_WIND = 20.6;                                 // second of the cop change at which the yarn is cut and the new paper tube starts winding
const R0 = 0.0455, R1 = 0.111, BAIL = 0.0305;           // new and full package radius, Roller Bail radius (Winder file)
const CHIP = new THREE.Color(0xffffff), MELT = new THREE.Color(0xff9a1f), YARN = new THREE.Color(0xf4f8ff);
const v3 = a => new THREE.Vector3(...a);
// Godet Rollers in yarn order; main and pair are the two rolls of a set, both driven, both turning the same way. heat 0 = no heater set, 1 (warm) to 4 (hottest): the order only. speed = bar length for the picture.
// Real temperatures and speeds are not on this public page.
const HEAT = [0x9fb6d3, 0xffe27a, 0xffa51f, 0xf2640c, 0xcf1b1b], hex = h => '#' + h.toString(16).padStart(6, '0');
const ROLLS = [
  { name: '1GR', heat: 1, speed: 18, main: '1GR_Main_Roll_D233', pair: '1GR_Second_Roll_D233' }, { name: '2GR', heat: 2, speed: 21, main: '2GR_Main_Roll_D233', pair: '2GR_Second_Roll_D233' },
  { name: '3GR', heat: 3, speed: 55, main: '3GR_Fixed_Roll_D233', pair: '3GR_Second_Roll_D233' }, { name: '4GR', heat: 4, speed: 91, main: '4GR_Fixed_Roll_D233', pair: '4GR_Second_Roll_D233' },
  { name: '5GR', heat: 0, speed: 84, main: '5GR_Right_Fixed_Roll_D233', pair: '5GR_Left_Second_Roll_D233' }, { name: 'OFR', heat: -1, speed: 98, main: 'OFR_Front_Roll_D65' },
];
// ratio shown at a stage and the two rolls it compares
const RATIO = {
  flow1GR: ['', '1GR', '1GR'], flow2GR: ['Prestretch = 2GR ÷ 1GR', '1GR', '2GR'], flowDraw1: ['First Draw Ratio = 3GR ÷ 1GR', '1GR', '3GR'],
  flowDraw2: ['Total Draw Ratio = 4GR ÷ 1GR', '1GR', '4GR'], flowRelax: ['Relax Ratio (%) = (4GR − 5GR) ÷ 4GR × 100', '4GR', '5GR'],
  flowOFR: ['OFR Ratio (%) = (OFR − 5GR) ÷ 5GR × 100', '5GR', 'OFR'],
};
// layers of the Pack from the top: part names of the Pack file, colour, stage
const LAYERS = [
  { name: 'T-Block', re: /^(CMP-003|CMP-018)/, color: 0x8fb0dc, stage: 'flowPkInlet', y: 0.22 },
  { name: 'Locking Plate', re: /^CMP-004/, color: 0x6f86a8, stage: 'flowPkInlet', y: 0.165 },
  { name: 'Dispersion Plate', re: /^CMP-006/, color: 0x35b8a6, stage: 'flowPkDisp', y: 0.115 },
  { name: 'Lining Filter', re: /^CMP-012/, color: 0xe254b4, stage: 'flowPkFilter', y: 0.0985 },
  { name: 'Wire Net', re: /^CMP-013/, color: 0xb4dc4a, stage: 'flowPkBridge', y: 0.0962 },
  { name: 'Bridge Plate', re: /^CMP-005/, color: 0x4d8ff0, stage: 'flowPkBridge', y: 0.075 },
  { name: 'Spinneret', re: /^CMP-019/, color: 0x9a7bf0, stage: 'flowPkSpin', y: 0.041 },
];
const PACK = new Set(LAYERS.map(l => l.stage));
const TAKEUP = new Set(['flow1GR', 'flow2GR', 'flowNeck', 'flowAG1', 'flowDraw1', 'flowAG2', 'flowDraw2', 'flowAG3', 'flowRelax', 'flowInterlace', 'flowOFR']);
const clamp01 = x => Math.min(1, Math.max(0, x));

class Path extends THREE.Curve {
  constructor(pts) {
    super();
    this.p = pts.map(v3);
    this.s = [0];
    for (let i = 1; i < pts.length; i++) this.s.push(this.s[i - 1] + this.p[i].distanceTo(this.p[i - 1]));
    this.len = this.s[this.s.length - 1];
  }
  getPoint(u, out = new THREE.Vector3()) {
    const d = clamp01(u) * this.len;
    let a = 0, b = this.s.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (this.s[m] <= d) a = m; else b = m; }
    return out.lerpVectors(this.p[a], this.p[b], (d - this.s[a]) / (this.s[b] - this.s[a] || 1));
  }
  getPointAt(u, out) { return this.getPoint(u, out); }
}

// Fat line made of separate segments: seg = [x1,y1,z1,x2,y2,z2,...], dist = [d1,d2,...] along the path for moving dashes
function fatLine(seg, dist, mat, colors) {
  const g = new LineSegmentsGeometry().setPositions(seg);
  if (colors) g.setColors(colors);
  const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(dist), 2, 1);
  g.setAttribute('instanceDistanceStart', new THREE.InterleavedBufferAttribute(buf, 1, 0));
  g.setAttribute('instanceDistanceEnd', new THREE.InterleavedBufferAttribute(buf, 1, 1));
  const l = new LineSegments2(g, mat);
  l.frustumCulled = false;
  l.raycast = () => {};
  l.renderOrder = 5;
  l.userData.count = dist.length / 2;
  return l;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function initFlow({ scene, camera, controls, renderer, components, homeView }) {
  const bar = document.getElementById('flowBar');
  if (!bar) return null;
  const D = await fetch('models/flow.json').then(r => { if (!r.ok) throw new Error('flow.json ' + r.status); return r.json(); });

  const SF = await fetch('models/screw_flow.bin').then(r => { if (!r.ok) throw new Error('screw_flow.bin ' + r.status); return r.arrayBuffer(); });
  const PF = await fetch('models/pack_flow.bin').then(r => { if (!r.ok) throw new Error('pack_flow.bin ' + r.status); return r.arrayBuffer(); });

  const group = new THREE.Group();
  group.visible = false;
  group.userData.noPick = true;
  scene.add(group);
  const lineMats = [];
  const lineMat = o => { const m = new LineMaterial({ toneMapped: false, ...o }); lineMats.push(m); return m; };
  const mat4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), col = new THREE.Color();

  // ---- chips ----
  const chipGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8); // drawn larger than real chips so they can be seen
  const chipSets = D.chips.map(p => {
    const path = new Path(p), n = 170;
    const m = new THREE.InstancedMesh(chipGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), n);
    const seed = Array.from({ length: n }, (_, i) => ({ u: i / n, x: Math.random() - 0.5, y: Math.random() - 0.5, z: Math.random() - 0.5, q: new THREE.Quaternion().random() }));
    m.frustumCulled = false; m.raycast = () => {};
    group.add(m);
    return { path, m, seed };
  });
  // Screw: x of the Extruder file in metres; zone limits are the middle of the gaps between the heaters
  const AXIS = v3(D.screw.a), X0 = 0.745, LIM = [0.70, 1.2735, 1.6785, 2.0835, 2.613];
  const PITCH = 0.075, PHASE = -1.117, SPIN = 9, SLIP = 0.62; // flight of the model; turning speed for viewing only
  const screwPos = x => AXIS.z + (x - X0);
  const melted = x => clamp01((x - 1.30) / (LIM[2] - 1.30)); // share of melt along C2
  const nS = 2600, V = SPIN * PITCH / (2 * Math.PI) * SLIP, SPAN = LIM[2] + 0.02 - LIM[0];
  const screwMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.0075, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }), nS);
  screwMesh.frustumCulled = false; screwMesh.raycast = () => {};
  group.add(screwMesh);
  const screwSeed = Array.from({ length: nS }, () => ({ u: Math.random(), d: (Math.random() - 0.5) * 5.0, r: Math.random(), k: Math.random(), q: new THREE.Quaternion().random() }));
  const screwTurn = new THREE.Group();
  screwTurn.position.set(AXIS.x, AXIS.y, AXIS.z - X0);
  group.add(screwTurn);
  const meltMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { front: { value: 0 }, now: { value: 0 } },
    vertexShader: 'varying vec3 vO; varying vec3 vP; void main() { vO = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float front; uniform float now; varying vec3 vO; varying vec3 vP;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        if (vO.z > front) discard;
        float turn = atan(vO.y, vO.x) / 6.2831853;
        float across = fract(vO.z / 0.075 - turn);                 // position between two flights
        float along = vO.z / 0.075 * 1.6;
        float share = clamp((vO.z - 1.30) / 0.3785, 0.0, 1.0);     // melt pool widens along C2
        if (across * 0.8 + 0.2 * n(vec2(along * 5.0, across * 9.0 - now)) > share * 1.05) discard;
        float mix4 = 1.0 - smoothstep(2.02, 2.35, vO.z);           // streaks fade in C4
        float s = n(vec2(across * 16.0, along * 1.5 - now * 1.4)) * mix4;
        vec3 c = mix(vec3(0.98, 0.52, 0.10), vec3(1.0, 0.88, 0.62), smoothstep(0.35, 0.8, s));
        float l = abs(normalize(cross(dFdx(vP), dFdy(vP))).z);
        gl_FragColor = vec4(c * (0.6 + 0.4 * l), 1.0);
      }`,
  });
  {
    const n = new Uint32Array(SF, 0, 4);
    let off = 16;
    const read = (nV, nI) => {
      const raw = new Int16Array(SF, off, nV * 3), p = new Float32Array(nV * 3);
      for (let i = 0; i < p.length; i++) p[i] = raw[i] / 1e4;
      off += Math.ceil(nV * 6 / 4) * 4;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(SF, off, nI), 1));
      off += Math.ceil(nI * 2 / 4) * 4;
      return g;
    };
    const steel = new THREE.Mesh(read(n[0], n[1]), new THREE.MeshStandardMaterial({ color: 0x8fa3bd, metalness: 0.35, roughness: 0.45, flatShading: true }));
    const melt = new THREE.Mesh(read(n[2], n[3]), meltMat);
    steel.raycast = melt.raycast = () => {};
    screwTurn.add(steel, melt);
  }
  // heater rings with the zone names
  const zoneMarks = ['C1 Feeding', 'C2 Melting', 'C3 Metering', 'C4 Homogenizing'].map((name, i) => {
    const x = 1.071 + i * 0.405;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.38, 40, 1, true).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    ring.position.set(AXIS.x, AXIS.y, screwPos(x)); ring.raycast = () => {};
    const tex = canvasTexture(420, 72, (g, w, h) => {
      g.fillStyle = '#c9560a'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
      g.font = '700 40px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, 38);
    });
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    tag.scale.set(0.21, 0.036, 1); tag.position.set(AXIS.x, AXIS.y + 0.165, screwPos(x)); tag.renderOrder = 11; tag.raycast = () => {};
    group.add(ring, tag);
    return { ring, tag };
  });

  // ---- polymer ----
  const meltTex = canvasTexture(128, 8, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#ff8a12'); gr.addColorStop(0.5, '#ffd06a'); gr.addColorStop(1, '#ff8a12');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const tubes = [];
  const tube = (pts, r, stage, from, to) => {
    const path = new Path(pts), seg = Math.max(24, Math.round(path.len / 0.015));
    const tex = meltTex.clone(); tex.repeat.set(path.len / 0.22, 1);
    const m = new THREE.Mesh(new THREE.TubeGeometry(path, seg, r, 10), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.raycast = () => {}; m.renderOrder = 4;
    group.add(m);
    tubes.push({ m, tex, stage, from, to, total: m.geometry.index.count, seg });
  };
  tube(D.meltMain, 0.014, at('flowMelt'), 0, 0.8);
  D.meltBranch.forEach(p => tube(p, 0.012, at('flowMelt'), 0.8, 1));
  D.meltPack.forEach(p => tube(p, 0.011, at('flowPump'), 0, 1));
  // Inside each Pack: T-Block, over the dispersion plate, above the filter, bridge plate holes, above and through the Spinneret.
  // Every point carries the time the melt gets there. Only the far half is drawn, so the inside can be seen.
  const packMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { now: { value: 0 }, beat: { value: 0 }, slab: { value: 1 } }, // slab: how deep behind the cut the polymer is drawn
    vertexShader: 'attribute float arrival; varying float vA; varying vec3 vP; varying float vD; void main() { vA = arrival; vD = abs(position.z); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float now; uniform float beat; uniform float slab; varying float vA; varying vec3 vP; varying float vD;
      void main() {
        if (vA > now || vD > slab) discard;
        float w = 0.5 + 0.5 * sin(vA * 0.35 - beat);
        vec3 c = mix(vec3(0.95, 0.36, 0.03), vec3(1.0, 0.78, 0.3), w);
        float l = abs(normalize(cross(dFdx(vP), dFdy(vP))).z);
        gl_FragColor = vec4(c * (0.62 + 0.38 * l), 1.0);
      }`,
  });
  {
    const [nV, nI] = new Uint32Array(PF, 0, 2), raw = new Int16Array(PF, 8, nV * 4);
    const p = new Float32Array(nV * 3), a = new Float32Array(nV);
    for (let i = 0; i < nV; i++) { p[i * 3] = raw[i * 4] / 1e4; p[i * 3 + 1] = raw[i * 4 + 2] / 1e4; p[i * 3 + 2] = raw[i * 4 + 1] / 1e4; a[i] = raw[i * 4 + 3] / 100; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('arrival', new THREE.BufferAttribute(a, 1));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(PF, 8 + nV * 8, nI), 1));
    for (const f of D.filament) {
      const m = new THREE.Mesh(g, packMat);
      m.position.set(f.from[0], f.from[1] - 0.028, f.from[2]); // Pack origin: 28 mm under the Spinneret face
      m.rotation.y = Math.PI / 2;
      m.raycast = () => {};
      group.add(m);
    }
  }
  // cut Pack: the half towards the viewer is left out; inside faces seen through the cut are painted flat, like a section drawing
  const CX = D.filament[0].from[0], CY = D.filament[0].from[1] - 0.028, CZ = D.filament[0].from[2];
  const cutMat = c => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    uniforms: { c: { value: new THREE.Color(c) }, lit: { value: 1 } },
    vertexShader: 'varying vec3 vW; varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 p = viewMatrix * w; vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform vec3 c; uniform float lit; varying vec3 vW; varying vec3 vP;
      void main() {
        if (vW.x < ${CX.toFixed(4)}) discard;
        float l = abs(normalize(cross(dFdx(vP), dFdy(vP))).z);
        vec3 k = mix(vec3(0.16, 0.21, 0.29), c, lit);
        gl_FragColor = vec4(sRGBTransferOETF(vec4(gl_FrontFacing ? k * (0.25 + 0.3 * l) : k * 0.85, 1.0)).rgb, 1.0);
      }`,
  });
  const cutMats = LAYERS.map(l => cutMat(l.color)), cutRest = cutMat(0x7d8898);
  const cutOf = n => { const i = LAYERS.findIndex(l => l.re.test(n)); return i < 0 ? cutRest : cutMats[i]; };
  const layerTags = LAYERS.map(l => {
    const tex = canvasTexture(420, 72, (g, w, h) => {
      g.fillStyle = hex(l.color); g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill();
      g.font = '700 44px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#0d1b30'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.name, w / 2, h / 2 + 3);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    sp.scale.set(0.05, 0.0086, 1); sp.renderOrder = 12; sp.raycast = () => {}; sp.position.set(CX - 0.01, CY + l.y + (l.name === 'Wire Net' ? 0.008 : 0), CZ + 0.095); group.add(sp);
    return { sp, l };
  });
  // dirt held back by the Lining Filter (drawn for viewing, ASSUMED)
  const dirt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0009, 0), new THREE.MeshBasicMaterial({ color: 0x2a1405 }), 90);
  dirt.frustumCulled = false; dirt.raycast = () => {}; group.add(dirt);
  const dirtAt = Array.from({ length: 90 }, (_, i) => ({ r: 0.072 * Math.sqrt(((i * 0.618) % 1)), a: i * 2.4, w: i / 90, k: 0.6 + (i * 7 % 10) / 10 }));
  function drawDirt(shown, melt) {
    dirt.visible = shown === 'flowPkFilter' || shown === 'flowPkBridge';
    layerTags.forEach(({ sp, l }) => { sp.visible = l.stage === shown; });
    if (!dirt.visible) return;
    const s0 = STAGES[at('flowPkFilter')].start;
    dirtAt.forEach((d, i) => {
      const u = clamp01((time - s0 - 1.5 - d.w * 7) / 1.6), x = CX - 0.0006, z = CZ + ((i * 0.618) % 1 - 0.5) * 0.146;
      dirt.setMatrixAt(i, mat4.compose(pos.set(x, CY + 0.1003 + (i % 3) * 0.0007 + (1 - u) * 0.006, z), quat.identity(), scl.setScalar(u > 0 ? d.k : 0)));
    });
    dirt.instanceMatrix.needsUpdate = true;
  }
  const gearShape = new THREE.Shape();
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = i % 4 < 2 ? 0.034 : 0.026; gearShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const gearGeo = new THREE.ExtrudeGeometry(gearShape, { depth: 0.024, bevelEnabled: false }).translate(0, 0, -0.012);
  const gears = [];
  for (const p of D.pump) for (const s of [-1, 1]) {
    const g = new THREE.Mesh(gearGeo, new THREE.MeshStandardMaterial({ color: 0x9fc6ff, metalness: 0.3, roughness: 0.4 }));
    g.position.set(p[0], p[1] + s * 0.03, p[2]); g.raycast = () => {};
    group.add(g); gears.push({ g, s });
  }

  // ---- filaments: Pack to the oiling roller ----
  // share of the way down at the top and bottom of the air window (Chimney file: 193 to 1433 mm above its floor)
  const BAND = 0.034;
  const CH = [0.587, 3.539, 0.448], K_AIR = (6.04 - CH[1] - 1.433) / 3.672, K_SET = (6.04 - CH[1] - 0.193) / 3.672;
  const LV = 40, NF = 18, filMat = lineMat({ linewidth: 1.3, vertexColors: true, dashed: true, dashSize: 0.16, gapSize: 0.035 });
  const fils = D.filament.map(f => {
    const a = v3(f.from), b = v3(f.to), seg = [], dist = [], colr = [], p = new THREE.Vector3();
    const point = (i, l) => {
      const k = l / LV, ang = i / NF * Math.PI * 2 + (i % 3), band = (i / (NF - 1) - 0.5) * BAND * k, r = f.r * (0.35 + 0.65 * ((i % 3) / 2)) * (1 - k);
      p.lerpVectors(a, b, k); p.x += Math.cos(ang) * r; p.z += Math.sin(ang) * r + band; // a flat band when it reaches the Oiling Roller
      col.copy(MELT).lerp(YARN, clamp01((k - K_AIR) / (K_SET - K_AIR))); // hot in the insulated box, cools in front of the air window
    };
    const L = a.distanceTo(b) / LV;
    for (let l = 0; l < LV; l++) for (let i = 0; i < NF; i++) {
      point(i, l); seg.push(p.x, p.y, p.z); colr.push(col.r, col.g, col.b);
      point(i, l + 1); seg.push(p.x, p.y, p.z); colr.push(col.r, col.g, col.b);
      dist.push(l * L + i * 0.07, (l + 1) * L + i * 0.07);
    }
    const line = fatLine(seg, dist, filMat, colr);
    group.add(line);
    return line;
  });

  // ---- cooling air: hose and damper, Air Box, perforated plate and filter meshes, across the filaments ----
  // Hose, box, plate and lane positions are from the Chimney file; the spread inside the Air Box is ASSUMED.
  const airMat = lineMat({ linewidth: 2.2, vertexColors: true, dashed: true, dashSize: 0.07, gapSize: 0.06, transparent: true, opacity: 0.9 });
  const COLD = new THREE.Color(0x38b6ff), WARM = new THREE.Color(0xffc79a);
  const airSeg = [];
  for (const lane of [-0.42, -0.14, 0.14, 0.42]) for (let j = 0; j < 12; j++) for (const side of [-1, 1]) {
    const h = 0.25 + j * 0.103, a = (j + (side > 0 ? 0.5 : 0)) / 12 * Math.PI * 2, x = lane + side * (0.03 + (j % 3) * 0.022);
    const path = new Path([[lane + Math.cos(a) * 0.07, 0.31 + Math.sin(a) * 0.07, -1.27], [lane + Math.cos(a) * 0.07, 0.31 + Math.sin(a) * 0.07, -0.33],
      [x, 0.31 + (h - 0.31) * 0.25, -0.26], [x, 0.31 + (h - 0.31) * 0.85, -0.21], [x, h, -0.14], [x, h, 0.0], [x, h, 0.16], [x, h, 0.48]]
      .map(p => [p[0] + CH[0], p[1] + CH[1], p[2] + CH[2]]));
    for (let i = 1; i < path.p.length; i++) airSeg.push({ a: path.p[i - 1], b: path.p[i], s0: path.s[i - 1] + j * 0.037, s1: path.s[i] + j * 0.037, o: path.s[i], z: [path.p[i - 1].z - CH[2], path.p[i].z - CH[2]] });
  }
  airSeg.sort((p, q) => p.o - q.o); // the air front moves on by drawing more of the list
  const airCol = [];
  for (const g of airSeg) for (const z of g.z) { col.copy(COLD).lerp(WARM, clamp01(z / 0.3)); airCol.push(col.r, col.g, col.b); }
  const air = fatLine(airSeg.flatMap(g => [...g.a.toArray(), ...g.b.toArray()]), airSeg.flatMap(g => [g.s0, g.s1]), airMat, airCol);
  group.add(air);
  // coloured areas and names of the Cooling Set
  const coolMark = (size, c, color, stage, name, tagAt) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    box.position.set(c[0] + CH[0], c[1] + CH[1], c[2] + CH[2]); box.raycast = () => {};
    const tex = canvasTexture(640, 72, (g, w, h) => {
      g.fillStyle = stage === 0 ? '#c9560a' : '#0b6fae'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
      g.font = '700 38px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, 38);
    });
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    tag.scale.set(0.64, 0.072, 1); tag.position.set(tagAt[0] + CH[0], tagAt[1] + CH[1], tagAt[2] + CH[2]); tag.renderOrder = 11; tag.raycast = () => {};
    group.add(box, tag);
    return { box, tag, stage };
  };
  const coolMarks = [
    coolMark([1.11, 0.45, 0.4], [0, 1.669, 0.07], 0xff7a1a, 0, 'Heat-keeping Box', [-0.56, 1.98, 0.07]),
    coolMark([1.15, 1.24, 0.03], [0, 0.813, -0.122], 0x38b6ff, 1, 'Perforated Plate + Filter Mesh', [-0.56, 1.5, -0.42]),
    coolMark([1.084, 1.203, 0.19], [0, 0.812, -0.235], 0x38b6ff, 1, 'Air Box', [-0.56, 0.95, -0.62]),
    coolMark([1.0, 0.2, 0.9], [0, 0.31, -0.8], 0x38b6ff, 1, 'Cooling Air', [-0.56, 0.53, -0.95]),
    coolMark([1.08, 0.49, 0.29], [0, -0.055, 0.125], 0x38b6ff, 2, 'Yarn Tube', [-0.56, -0.05, 0.6]),
  ];

  // ---- oiling: the Ceramic Roller dips into the Oil Tray and carries an oil film to the filaments ----
  // Roller and tray sizes are from the Take Up file; oil level, film and drops are drawn for viewing (ASSUMED).
  const OIL = new THREE.Color(0xffd83d), OIL_Y = 2.263, OR = 0.055;
  const oilGroup = new THREE.Group(); group.add(oilGroup);
  const OROLL = [[0.2165, 0.525, -1], [0.3965, 0.510, 1], [0.7765, 0.525, -1], [0.9565, 0.510, 1]]; // x, z, side the filaments touch
  const rollTex = canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#f3efe4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c2b0';
    for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 3, h);
  });
  const rollGeo = new THREE.CylinderGeometry(OR, OR, 0.1, 48).rotateX(Math.PI / 2), filmGeo = new THREE.CylinderGeometry(OR + 0.0012, OR + 0.0012, 0.088, 48, 1, true).rotateX(Math.PI / 2);
  const rollMat = new THREE.MeshStandardMaterial({ map: rollTex, roughness: 0.4 });
  const oilMat = new THREE.MeshBasicMaterial({ color: OIL, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const oilRolls = OROLL.map(([x, z, side]) => {
    const g = new THREE.Group(); g.position.set(x, 2.307, z);
    g.add(new THREE.Mesh(rollGeo, rollMat), new THREE.Mesh(filmGeo, oilMat));
    oilGroup.add(g);
    return { g, side };
  });
  for (const x of [0.3065, 0.8665]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.268, OIL_Y - 2.236, 0.172), oilMat);
    m.position.set(x, (OIL_Y + 2.236) / 2, 0.53); oilGroup.add(m);
  }
  // filaments past the roller: they pick up oil and gather at the Gathering Guide
  const oilLineMat = lineMat({ linewidth: 2, vertexColors: true });
  const OV = 16, oilFils = D.yarn.map(y => {
    const a = y[0], b = y[1], seg = [], dist = [], colr = [], touch = (a[1] - 2.307) / (a[1] - b[1]);
    const put = (i, l) => {
      const k = l / OV, w = (i / (NF - 1) - 0.5) * BAND * Math.min(1, (1 - k) / (1 - touch));
      seg.push(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + w);
      col.copy(YARN).lerp(OIL, k < touch ? 0 : 1 - 0.55 * (k - touch) / (1 - touch)); colr.push(col.r, col.g, col.b);
    };
    for (let l = 0; l < OV; l++) for (let i = 0; i < NF; i++) { put(i, l); put(i, l + 1); dist.push(l, l + 1); }
    const line = fatLine(seg, dist, oilLineMat, colr);
    oilGroup.add(line);
    return { line, a, b, touch };
  });
  const nDrop = 14, dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0026, 10, 8), new THREE.MeshBasicMaterial({ color: OIL, toneMapped: false }), nDrop * 4);
  dropMesh.frustumCulled = false; oilGroup.add(dropMesh);
  oilGroup.traverse(o => { o.raycast = () => {}; });
  const oilTags = [['Ceramic Roller', [0.3065, 2.415, 0.52]], ['Oil Tray', [0.3065, 2.205, 0.64]], ['Gathering Guide', [0.285, 2.0, 0.55]]].map(([name, p]) => {
    const tex = canvasTexture(420, 72, (g, w, h) => {
      g.fillStyle = '#8a6a00'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
      g.font = '700 40px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, 38);
    });
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    tag.scale.set(0.15, 0.0257, 1); tag.position.set(...p); tag.renderOrder = 11; tag.raycast = () => {};
    group.add(tag);
    return tag;
  });

  // ---- yarn through the Take Up to the guide roller of the Winder ----
  const yarnMat = lineMat({ color: 0xe9f1ff, linewidth: 2, dashed: true, dashSize: 0.2, gapSize: 0.05 });
  const yarns = D.yarn.map(pts => {
    const path = new Path(pts), seg = [], dist = [];
    for (let i = 1; i < path.p.length; i++) {
      const a = path.p[i - 1], b = path.p[i], n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.08));
      for (let k = 0; k < n; k++) {
        const p = new THREE.Vector3().lerpVectors(a, b, k / n), q = new THREE.Vector3().lerpVectors(a, b, (k + 1) / n);
        seg.push(p.x, p.y, p.z, q.x, q.y, q.z);
        const d = path.s[i] - path.s[i - 1];
        dist.push(path.s[i - 1] + d * k / n, path.s[i - 1] + d * (k + 1) / n);
      }
    }
    const line = fatLine(seg, dist, yarnMat);
    group.add(line);
    let slit = 0; for (let i = 0; i < seg.length; i += 6) if (Math.hypot(seg[i] - 1.218, seg[i + 1] - 1.581) < 0.004) slit = i / seg.length; // share of the segments up to the Slit Guide
    return { line, path, slit, end: path.p[path.p.length - 1], len: path.len };
  });

  // ---- Air Guides 1 to 3 and the Interlace Air Guide: air jets tangle the filaments of each yarn ----
  // Nozzle places are from the Take Up file; filaments, tangles and jets are drawn for viewing (ASSUMED).
  const GUIDES = [
    { key: 'flowAG1', at: [[0.935, 1.815, 0.848]], pitch: 0.05, tight: 0.5, oil: true, name: 'Air Guide 1', tag: [0.87, 1.925, 0.85] },
    { key: 'flowAG2', at: [[1.696, 2.762, 1.03]], pitch: 0.05, tight: 0.5, oil: true, name: 'Air Guide 2', tag: [1.62, 2.83, 1.03] },
    { key: 'flowAG3', at: [[2.24, 1.9, 1.31]], pitch: 0.05, tight: 0.5, name: 'Air Guide 3', tag: [2.17, 1.99, 1.31] },
    { key: 'flowInterlace', at: [[0.795, 0.76, 1.216], [0.795, 0.76, 1.329], [0.794, 0.64, 1.176], [0.794, 0.64, 1.369]], pitch: 0.0165, tight: 0.12, knots: true, name: 'Interlace Air Guide', tag: [0.75, 0.835, 1.272] },
  ];
  const NB = 9, SB = 112, HALF = 0.1, JET = 10;
  const RIDE = 14, FLY = 34, dropGeo = new THREE.SphereGeometry(1, 10, 8), dropMat = new THREE.MeshStandardMaterial({ color: 0xffb81c, emissive: 0xb87400, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0 });
  const tangleMat = lineMat({ linewidth: 1.6, vertexColors: true });
  const jetMat = lineMat({ linewidth: 2.4, color: 0x38b6ff, transparent: true, opacity: 0.9 });
  // Interlace: two strong air streams meet at each yarn, and a small knot stays wherever they closed the filaments
  const tA0 = new THREE.Vector3(), KNOTS = 9, STREAK = 14, CONE = 0.042, knotGeo = new THREE.TorusKnotGeometry(0.0019, 0.00085, 48, 7, 2, 3), knotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fb4cc, emissiveIntensity: 0.35, roughness: 0.6 });
  const coneGeo = new THREE.CylinderGeometry(0.0058, 0.002, CONE, 20, 1, true), coneMat = new THREE.MeshBasicMaterial({ color: 0x4cc3ff, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const burstMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTexture(64, 64, (c, w) => { const f = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); f.addColorStop(0, 'rgba(190,235,255,.95)'); f.addColorStop(0.4, 'rgba(90,195,255,.45)'); f.addColorStop(1, 'rgba(90,195,255,0)'); c.fillStyle = f; c.fillRect(0, 0, w, w); }) });
  for (const g of GUIDES) {
    // the point of each yarn next to its nozzle; every Interlace nozzle takes one yarn
    const near = yarns.map(y => g.at.map(c => {
      let best = [9, 0]; const c3 = v3(c), p = new THREE.Vector3();
      for (let s = 0; s < y.path.len; s += 0.01) { const d = y.path.getPoint(s / y.path.len, p).distanceTo(c3); if (d < best[0]) best = [d, s]; }
      return best;
    }).reduce((a, b) => (b[0] < a[0] ? b : a))[1]);
    const colr = [], dist = [];
    for (let l = 0; l < SB; l++) for (let i = 0; i < NB; i++) { col.set(i % 3 ? 0xffffff : i % 2 ? 0xffd9a8 : 0xa8d4ff); for (let k = 0; k < 2; k++) colr.push(col.r, col.g, col.b); dist.push(0, 1); }
    g.yarn = near.map((s0, j) => {
      const line = fatLine(new Array(SB * NB * 6).fill(0), dist, tangleMat, colr), jet = fatLine(new Array(JET * 6).fill(0), Array.from({ length: JET * 2 }, () => 0), jetMat);
      group.add(line, jet);
      // frame along the yarn: centre, n1 along the row of yarns, n2 across it (the air comes from here)
      const pts = Array.from({ length: SB + 1 }, (_, l) => {
        const u = s0 + (l / SB * 2 - 1) * HALF, L = yarns[j].path.len;
        const c = yarns[j].path.getPoint(u / L), T = yarns[j].path.getPoint((u + 0.004) / L).sub(yarns[j].path.getPoint((u - 0.004) / L)).normalize();
        const n1 = new THREE.Vector3(0, 0, 1).addScaledVector(T, -T.z).normalize();
        return { c, n1, n2: new THREE.Vector3().crossVectors(T, n1), d: (l / SB * 2 - 1) * HALF };
      });
      // Air Guides 1 and 2 also shake excess oil off: beads ride in on the yarn, fly off at the nozzle and fall (drawn for viewing)
      let oil = null;
      if (g.oil) { oil = new THREE.InstancedMesh(dropGeo, dropMat, RIDE + FLY); oil.frustumCulled = false; oil.raycast = () => {}; group.add(oil); }
      let air = null;
      if (g.knots) {
        air = { group: new THREE.Group(), knots: new THREE.InstancedMesh(knotGeo, knotMat, KNOTS), streaks: fatLine(new Array(STREAK * 2 * 6).fill(0), Array.from({ length: STREAK * 4 }, () => 0), jetMat) };
        const m = pts[SB / 2];
        for (const side of [1, -1]) { const c = new THREE.Mesh(coneGeo, coneMat); c.position.copy(m.c).addScaledVector(m.n2, side * CONE / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tA0.copy(m.n2).multiplyScalar(-side)); c.raycast = () => {}; air.group.add(c); }
        air.burst = new THREE.Sprite(burstMat); air.burst.position.copy(m.c); air.burst.raycast = () => {};
        air.knots.frustumCulled = false; air.knots.raycast = () => {}; air.group.add(air.knots, air.streaks, air.burst); group.add(air.group);
      }
      return { line, jet, pts, s0, oil, air };
    });
    const tex = canvasTexture(480, 72, (c, w, h) => {
      c.fillStyle = '#0b6fae'; c.beginPath(); c.roundRect(0, 0, w, h, 14); c.fill();
      c.font = '700 40px Helvetica, Arial, "Noto Sans Thai", sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g.name, w / 2, 38);
    });
    g.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    const k = g.key === 'flowInterlace' ? 1.7 : 1;
    g.sprite.scale.set(0.1 * k, 0.015 * k, 1); g.sprite.position.set(...g.tag); g.sprite.renderOrder = 11; g.sprite.raycast = () => {};
    group.add(g.sprite);
  }
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), dropM = new THREE.Matrix4(), rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  function drawOil(y) {
    const half = SB / 2;
    for (let i = 0; i < RIDE; i++) { // on the yarn, up to the nozzle
      const u = (time * 0.35 + i / RIDE) % 1, p = y.pts[Math.min(half, Math.floor(u * half))], r = 0.0007 + rnd(i) * 0.0004;
      tA.copy(p.c).addScaledVector(p.n1, (rnd(i + 20) - 0.5) * 0.0085).addScaledVector(p.n2, (rnd(i + 40) - 0.5) * 0.002);
      y.oil.setMatrixAt(i, dropM.makeScale(r, r, r).setPosition(tA));
    }
    const mid = y.pts[half];
    for (let i = 0; i < FLY; i++) { // thrown off, slowing down in the air and falling
      const c = time * 0.8 + i / FLY, u = c % 1, n = i + Math.floor(c) * 7, a = rnd(n) * Math.PI * 2, far = (0.012 + rnd(n + 60) * 0.03) * (1 - (1 - u) ** 2), r = (0.0006 + rnd(n + 90) * 0.0008) * Math.min(1, (1 - u) * 4);
      tA.copy(mid.c).addScaledVector(mid.n1, Math.cos(a) * far).addScaledVector(mid.n2, Math.sin(a) * far); tA.y -= 0.03 * u * u;
      y.oil.setMatrixAt(RIDE + i, dropM.makeScale(r, r, r).setPosition(tA));
    }
    y.oil.instanceMatrix.needsUpdate = true;
  }
  function drawAir(g, y) {
    const mid = y.pts[SB / 2], b = y.air.streaks.geometry.attributes.instanceStart.data;
    for (let i = 0; i < STREAK * 2; i++) { // fast streaks inside the two streams
      const u = (time * 2.4 + rnd(i)) % 1, side = i % 2 ? 1 : -1, a = rnd(i + 50) * 6.28, d = CONE * (1 - u), e = Math.max(0, d - 0.009);
      const w = q => (0.002 + 0.0036 * (1 - q / CONE)) * (0.3 + 0.6 * rnd(i + 90));
      tA.copy(mid.c).addScaledVector(mid.n2, side * d).addScaledVector(mid.n1, Math.cos(a) * w(d)); tA.y += Math.sin(a) * w(d);
      tB.copy(mid.c).addScaledVector(mid.n2, side * e).addScaledVector(mid.n1, Math.cos(a) * w(e)); tB.y += Math.sin(a) * w(e);
      tA.toArray(b.array, i * 6); tB.toArray(b.array, i * 6 + 3);
    }
    b.needsUpdate = true;
    const s = 0.022 + 0.006 * Math.sin(time * 40); y.air.burst.scale.set(s, s, 1);
    const run = time * 0.05, first = Math.ceil((0.008 - run) / g.pitch); // the knots ride on the yarn, one at every pitch
    for (let k = 0; k < KNOTS; k++) {
      const d = (first + k) * g.pitch + run, f = (d / HALF + 1) * SB / 2, on = f < SB, p = y.pts[Math.min(SB, Math.round(f))], q = y.pts[Math.min(SB, Math.floor(f))], n = y.pts[Math.min(SB, Math.floor(f) + 1)];
      const z = on ? clamp01((d - 0.004) / 0.012) : 0; tA.copy(q.c).lerp(n.c, f - Math.floor(f));
      dropM.makeBasis(p.n1, p.n2, tB.crossVectors(p.n1, p.n2)).scale(tB.set(z, z, z)).setPosition(tA); y.air.knots.setMatrixAt(k, dropM);
    }
    y.air.knots.instanceMatrix.needsUpdate = true;
  }
  function drawGuides(active) {
    for (const g of GUIDES) {
      const own = g.key === active;
      g.sprite.visible = own;
      for (const y of g.yarn) { y.line.visible = own; y.jet.visible = own && !y.air; if (y.oil) y.oil.visible = own; if (y.air) y.air.group.visible = own; }
      if (!own) continue;
      for (const y of g.yarn) {
        const strand = (i, p, out) => {
          const past = clamp01((p.d + 0.006) / 0.02);                                  // 0 before the nozzle, 1 after it
          const run = (p.d - time * 0.05) / g.pitch * Math.PI, wave = Math.abs(Math.sin(run));
          const flat = ((i / (NB - 1)) - 0.5) * 0.0085, r = 0.0034 * (g.tight * 0.25 + (1 - g.tight * 0.25) * wave), a = i * 2.4 + (i % 2 ? 1 : -1) * run;
          const shake = Math.exp(-Math.abs(p.d) / 0.012) * Math.sin(time * 26 + i * 2) * 0.0016;
          return out.copy(p.c).addScaledVector(p.n1, flat * (1 - past) + Math.cos(a) * r * past + shake).addScaledVector(p.n2, Math.sin(a) * r * past);
        };
        const buf = y.line.geometry.attributes.instanceStart.data, arr = buf.array;
        for (let l = 0, o = 0; l < SB; l++) for (let i = 0; i < NB; i++, o += 6) { strand(i, y.pts[l], tA).toArray(arr, o); strand(i, y.pts[l + 1], tB).toArray(arr, o + 3); }
        buf.needsUpdate = true;
        const mid = y.pts[SB / 2], jb = y.jet.geometry.attributes.instanceStart.data;
        for (let i = 0; i < JET; i++) {
          const u = (time * 1.1 + i / JET * 2) % 1, side = i % 2 ? 1 : -1, d = 0.045 * (1 - u);
          tA.copy(mid.c).addScaledVector(mid.n2, side * (d + 0.0035)); tB.copy(mid.c).addScaledVector(mid.n2, side * (d + 0.0135));
          tA.toArray(jb.array, i * 6); tB.toArray(jb.array, i * 6 + 3);
        }
        jb.needsUpdate = true;
        if (y.oil) drawOil(y);
        if (y.air) drawAir(g, y);
      }
    }
  }

  // ---- Slit Guide (stops Keba, loose fluff), Separate Bar and Tension Detector: names, fluff and tension trace are drawn for viewing (ASSUMED) ----
  const label = (name, p, h, color) => {
    const tex = canvasTexture(560, 80, (g, w, ht) => {
      g.font = '700 46px Helvetica, Arial, "Noto Sans Thai", sans-serif'; const tw = g.measureText(name).width + 48;
      g.fillStyle = color; g.beginPath(); g.roundRect((w - tw) / 2, 0, tw, ht, 14); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, ht / 2 + 3);
    });
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
    o.scale.set(h * 7, h, 1); o.position.set(...p); o.renderOrder = 11; o.raycast = () => {}; group.add(o); return o;
  };
  const partTags = { flowSlit: [label('Slit Guide', [1.225, 1.68, 1.33], 0.017, '#0b6fae'), label('Keba', [1.262, 1.555, 1.36], 0.014, '#b4501e')], flowSep: [label('Separate Bar', [0.905, 1.625, 1.285], 0.013, '#0b6fae')], flowTension: [label('Tension Detector', [1.25, 0.345, 1.447], 0.016, '#0b6fae'), label('Strain Gauge', [1.24, 0.238, 1.447], 0.014, '#c8650a'), label('Guide Roller', [1.26, 0.125, 1.447], 0.014, '#5d6b7d')] };
  const doffTags = { down: label('TR Box ▼', [2.16, 0.6, 1.34], 0.044, '#0b6fae'), up: label('TR Box ▲', [2.16, 0.6, 1.34], 0.044, '#0b6fae'), shift: label('Yarn Shift Guide', [2.1, 0.6, 1.2], 0.042, '#16834b'), cut: label('Cutter', [2.13, 1.05, 1.2], 0.044, '#c0392b'), turret: label('Turret', [2.0, 1.36, 1.3], 0.05, '#0b6fae'), push: label('Pusher', [1.62, 1.4, 1.6], 0.07, '#c8650a') };
  const doffYarn = lineMat({ color: 0xffe25a, linewidth: 4 }); // the yarn stands out while the cop changes
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, toneMapped: false, map: canvasTexture(128, 128, (g, w) => { g.strokeStyle = '#ffd54a'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 26, w / 2 + Math.sin(a) * 26); g.lineTo(w / 2 + Math.cos(a) * 56, w / 2 + Math.sin(a) * 56); g.stroke(); } }) }));
  spark.position.set(2.0, 1.06, 1.2); spark.renderOrder = 12; spark.raycast = () => {}; group.add(spark);
  const gaugeMat = new THREE.MeshBasicMaterial({ color: 0xffd54a, toneMapped: false });
  const HAIR = 15, HSEG = 5, fluffMat = lineMat({ linewidth: 2, color: 0xffd9a8 });
  const fluff = fatLine(new Array(4 * HAIR * HSEG * 6).fill(0), Array.from({ length: 4 * HAIR * HSEG * 2 }, () => 0), fluffMat); group.add(fluff);
  const slitZ = yarns.map(y => y.path.p.reduce((a, p) => (Math.abs(p.x - 1.218) < 0.002 && Math.abs(p.y - 1.581) < 0.002 ? p.z : a), 1.31));
  const upLines = yarns.map((y, i) => { const w = D.winder[i], l = fatLine([y.end.x, y.end.y, y.end.z, w.trav, 0.267, w.z, w.trav, 0.267, w.z, w.trav, 0.7, w.z], [y.len, y.len + 0.07, y.len + 0.07, y.len + 0.5], yarnMat); group.add(l); return l; });
  const trace = document.createElement('canvas'); trace.width = 560; trace.height = 330;
  const traceTex = new THREE.CanvasTexture(trace), traceTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: traceTex, depthTest: false, toneMapped: false }));
  traceTag.scale.set(0.128, 0.0754, 1); traceTag.position.set(1.402, 0.325, 1.447); traceTag.renderOrder = 11; traceTag.raycast = () => {}; group.add(traceTag);
  // Tension Detector: the yarn is led on and off the ceramic guide so that one can see what makes the signal. On the guide it bends the strain gauge and the
  // signal rises; off the guide it falls back. Movement and curve are for explaining (ASSUMED), there is no real value in them.
  const press = s => { // 0 = the yarn does not touch, 1 = it presses; s = seconds after the yarn starts to rise
    if (s < 1.2) return 0;
    const c = (s - 1.2) % 4.6, up = clamp01(c / 0.45), off = clamp01((c - 2.9) / 0.5);
    return up * up * (3 - 2 * up) * (1 - off * off * (3 - 2 * off));
  };
  const signal = s => { const p = press(s); return p * (0.86 + 0.05 * Math.sin(s * 9) + 0.035 * Math.sin(s * 23 + 1)) + 0.012 * Math.sin(s * 31); };
  const gauges = [];
  scene.traverse(o => { if (/^Tension_Detector_(Ceramic_Guide|Ceramic_Plate|Clamp|Board)_/.test(o.name)) { o.parent.updateWorldMatrix(true, false); gauges.push({ o, pos: o.position.clone(), dir: new THREE.Vector3(-0.0022, 0, 0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(o.parent.matrixWorld.clone().invert())) }); } });
  const setGauge = p => { for (const g of gauges) g.o.position.copy(g.pos).addScaledVector(g.dir, p); gaugeMat.color.set(0xffd54a).lerp(new THREE.Color(0xff5a2a), p); };
  function drawParts(shown) {
    for (const k in partTags) for (const o of partTags[k]) o.visible = k === shown;
    fluff.visible = shown === 'flowSlit'; traceTag.visible = shown === 'flowTension';
    const from = STAGES[at('flowTension')].start + 1, up = clamp01((time - from) / 1.5), force = shown === 'flowTension' ? press(time - from) : 1;
    setGauge(shown === 'flowTension' ? force : 0);
    upLines.forEach((l, i) => { // the yarn leaves the Guide Roller and runs up through the detector
      const e = yarns[i].end, w = D.winder[i], b = l.geometry.attributes.instanceStart.data;
      l.visible = up > 0 && time < WIND.start; if (!l.visible) return;
      // through the ceramic guide: free of it (right) or pressed against it (left)
      const gx = w.trav + 0.0065 - 0.0135 * force, gy = 0.267, a = clamp01(up / 0.14), c = clamp01((up - 0.14) / 0.86), mx = e.x + (gx - e.x) * a, my = e.y + (gy - e.y) * a, mz = e.z + (w.z - e.z) * a;
      b.array.set([e.x, e.y, e.z, mx, my, mz, mx, my, mz, mx + (w.trav - gx) * c, my + (0.7 - gy) * c, mz]); b.needsUpdate = true;
    });
    if (fluff.visible) {
      const b = fluff.geometry.attributes.instanceStart.data;
      for (let j = 0, o = 0; j < 4; j++) for (let i = 0; i < HAIR; i++) {
        const c = time * 0.16 + i / HAIR + j * 0.21, u = c % 1, n = i + j * 31, ride = clamp01(u / 0.35), fall = clamp01((u - 0.88) / 0.12), sp = 0.4 + 0.6 * ride;
        const x = 1.2235 + 0.16 * (1 - ride) + rnd(n) * 0.004 + fall * 0.01, y = 1.581 + (x - 1.218) * 0.047 + (rnd(n + 9) - 0.5) * 0.02 * sp - fall * fall * 0.06, z = slitZ[j] + (rnd(n + 17) - 0.5) * 0.007 * sp;
        let q = null;
        for (let h = 0; h <= HSEG; h++) {
          const a = rnd(n + 23) * 6.28 + h * (0.7 + rnd(n + 31) * 0.5) + Math.sin(time * 5 + n) * 0.15, r = 0.0026 + rnd(n + 41) * 0.0022;
          const p = [x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r, z + Math.cos(a) * r * 0.7];
          if (q) { b.array.set([...q, ...p], o); o += 6; } q = p;
        }
      }
      b.needsUpdate = true;
    }
    if (traceTag.visible) {
      const g = trace.getContext('2d'), W = trace.width, H = trace.height, x0 = 62, x1 = W - 26, lo = 246, hi = 92, font = 'Helvetica, Arial, "Noto Sans Thai", "Noto Sans JP", sans-serif';
      const now = time - from, span = 7, y = s => lo - (lo - hi) * signal(s), X = s => x1 - (now - s) / span * (x1 - x0);
      g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(9,20,38,.88)'; g.beginPath(); g.roundRect(0, 0, W, H, 14); g.fill();
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 32px ' + font; g.fillText('Strain Gauge', 22, 34);
      g.textAlign = 'right'; g.font = '700 28px ' + font; g.fillStyle = force > 0.5 ? '#ff9a6b' : '#a9bdd6'; g.fillText(t(force > 0.5 ? 'flowGaugeOn' : 'flowGaugeOff'), W - 22, 34);
      for (let s = Math.max(0, now - span); s < now; s += 0.05) if (press(s) > 0.5) { g.fillStyle = 'rgba(255,122,70,.2)'; g.fillRect(X(s), 70, 0.05 / span * (x1 - x0) + 1, lo - 70); } // while the yarn presses
      g.strokeStyle = '#8fa6c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 66); g.lineTo(x0, lo + 8); g.lineTo(x1, lo + 8); g.stroke();
      g.save(); g.translate(34, (66 + lo) / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillStyle = '#cfe0f7'; g.font = '700 26px ' + font; g.fillText('Volt', 0, 0); g.restore();
      g.strokeStyle = '#ffd54a'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
      const s0 = Math.max(0, now - span); g.moveTo(X(s0), y(s0)); for (let s = s0; s < now; s += 0.04) g.lineTo(X(s), y(s)); g.lineTo(x1, y(Math.max(0, now))); g.stroke();
      g.fillStyle = '#ff8a5c'; g.beginPath(); g.arc(x1, y(Math.max(0, now)), 10, 0, 7); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#a9bdd6'; g.font = '25px ' + font; g.fillText(t('flowGaugeNote'), 22, H - 32);
      traceTex.needsUpdate = true;
    }
  }

  // ---- Godet Rollers: name and a turning arrow ring (speed for viewing), turning the way the yarn goes ----
  const markOf = (r, path, stages) => {
    const o = scene.getObjectByName(r.main); if (!o) return null;
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), size = /_D(\d{2,3})$/.exec(r.main), rad = size ? size[1] / 2000 : (box.max.y - box.min.y) / 2;
    // a paired roll stands at a small angle: find its own axis from the middle of its two ends
    const ends = [new THREE.Box3(), new THREE.Box3()], v = new THREE.Vector3(), pts = [];
    o.updateWorldMatrix(true, true);
    o.traverse(m => { const a = m.geometry?.attributes.position; if (a) for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); pts.push(v.clone()); ends[v.z > c.z ? 1 : 0].expandByPoint(v); } });
    const axis = ends[1].getCenter(new THREE.Vector3()).sub(ends[0].getCenter(new THREE.Vector3())).normalize();
    const face = c.clone().addScaledVector(axis, pts.reduce((m, q) => Math.max(m, v.copy(q).sub(c).dot(axis)), 0) + 0.006);
    let turn = 0;
    const p = path.p;
    // in small steps: a long straight piece may touch the roller between two points of the path
    for (let i = 1; i < p.length; i++) {
      const n = Math.max(1, Math.ceil(p[i - 1].distanceTo(p[i]) / 0.004)), dx = (p[i].x - p[i - 1].x) / n, dy = (p[i].y - p[i - 1].y) / n;
      if (p[i].z < box.min.z - 0.05 || p[i].z > box.max.z + 0.05) continue;
      for (let j = 0; j < n; j++) {
        const x = p[i - 1].x + dx * (j + 0.5) - c.x, y = p[i - 1].y + dy * (j + 0.5) - c.y;
        if (Math.hypot(x, y) < rad * 1.25) turn += x * dy - y * dx;
      }
    }
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false, side: THREE.DoubleSide, map: canvasTexture(256, 256, (g, w) => {
      g.translate(w / 2, w / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 13;
      for (let k = 0; k < 3; k++) {
        g.beginPath(); g.arc(0, 0, 100, 0.35, 1.75); g.stroke();
        g.save(); g.rotate(0.35); g.beginPath(); g.moveTo(100, -34); g.lineTo(76, 6); g.lineTo(124, 6); g.fill(); g.restore();
        g.rotate(Math.PI * 2 / 3);
      }
    }) }));
    const dir = turn >= 0 ? 1 : -1;
    const hold = new THREE.Group(); hold.position.copy(face); hold.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis); hold.add(ring);
    ring.scale.set(rad * 0.92 * dir, rad * 0.92, 1); ring.renderOrder = 9; ring.raycast = () => {};
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, toneMapped: false, map: canvasTexture(160, 80, (g, w, h) => {
      g.font = '700 58px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#0d1b30'; g.lineJoin = 'round';
      g.strokeText(r.name, w / 2, h / 2 + 4); g.fillStyle = '#fff'; g.fillText(r.name, w / 2, h / 2 + 4);
    }) }));
    const k = Math.max(rad, 0.06);
    tag.position.copy(face); if (rad < 0.05) tag.position.y += 0.085; tag.scale.set(k * 1.05, k * 0.525, 1); tag.renderOrder = 10; tag.raycast = () => {};
    group.add(hold, tag);
    return { ring, tag, stages, rate: dir * r.speed * (rad < 0.05 ? 0.05 : 0.03) };
  };
  const rollMarks = [...ROLLS.flatMap(r => [r.main, r.pair].filter(Boolean).map(main => markOf({ ...r, main }, yarns[0].path, null))), ...['a', 'b', 'c', 'd'].map((k, j) => markOf({ name: 'GGR', speed: 40, main: `GGR_${k}_Roll_D7767` }, yarns[j].path, 'flowGGR')), markOf({ name: 'IGR', speed: 40, main: 'IGR_Roll_D65' }, yarns[0].path, 'flowIGR')].filter(Boolean);
  function drawRolls(shown) {
    for (const m of rollMarks) {
      const on = m.stages ? m.stages === shown : !!RATIO[shown]; m.ring.visible = m.tag.visible = on; if (on) m.ring.rotation.z = time * m.rate; }
  }

  // ---- Draw Point (Necking Point) between 2GR and 3GR: the filaments turn thin at once. Place and size are drawn for viewing (ASSUMED). ----
  const NECK_T = 0.25, neckGroup = new THREE.Group();
  {
    const LEN = 0.17, H = 26, wide = 0.0034, thin = wide / Math.sqrt(3.5), prof = [], cols = [];
    const back = new THREE.Color(0xff9a1f), front = new THREE.Color(0x5cc8ff);
    for (let i = 0; i <= H; i++) { const x = (i / H - 0.5) * LEN, u = clamp01((x + 0.012) / 0.024), e = u * u * (3 - 2 * u); prof.push(new THREE.Vector2(wide + (thin - wide) * e, x)); cols.push(back.clone().lerp(front, e)); }
    const geo = new THREE.LatheGeometry(prof, 10), cc = [];
    for (let i = 0; i < geo.attributes.position.count; i++) cc.push(...cols[i % (H + 1)].toArray());
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x333333 });
    const mid = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (const y of yarns) {
      const i = y.path.p.findIndex((b, k) => k && y.path.p[k - 1].x < 0.7 && b.x > 1.2 && b.y > 2);
      const a = y.path.p[i - 1], b = y.path.p[i], T = b.clone().sub(a).normalize();
      const c = a.clone().lerp(b, NECK_T); mid.addScaledVector(c, 1 / yarns.length);
      const m = new THREE.Mesh(geo, mat); m.position.copy(c); m.quaternion.setFromUnitVectors(up, T); m.raycast = () => {}; neckGroup.add(m);
      neckGroup.userData.T = T;
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, toneMapped: false, map: canvasTexture(256, 256, (g, w) => { g.strokeStyle = '#ffd54a'; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, w / 2, 112, 0, 7); g.stroke(); }) }));
    halo.position.copy(mid); halo.scale.set(0.085, 0.085, 1); halo.renderOrder = 11;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, toneMapped: false, map: canvasTexture(620, 84, (g, w, h) => {
      g.fillStyle = '#ffd54a'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.font = '700 44px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#14233a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Draw Point (Necking Point)', w / 2, h / 2 + 4);
    }) }));
    tag.position.copy(mid).add(new THREE.Vector3(0.062, -0.062, 0.02)); tag.scale.set(0.148, 0.02, 1); tag.renderOrder = 12;
    halo.raycast = tag.raycast = () => {};
    neckGroup.add(halo, tag); neckGroup.userData.halo = halo; group.add(neckGroup);
  }

  // ---- Traverse: the Hanetora blades. Each rotor has two blades turning against each other; one takes the yarn out, the other brings it back.
  // Centres, blade length and the 60 degree steps between rotors are measured from the Winder file; the speed is for viewing.
  const blades = [], rotors = [];
  {
    const root = scene.getObjectByName('winder'), box = new THREE.Box3(), inBox = new Set([...D.trNodes, ...D.trNodesL]);
    root?.updateWorldMatrix(true, true);
    const own1 = o => { o.geometry.computeBoundingBox(); return box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(new THREE.Vector3()); }; // without its children: the blades hang on the discs
    const cen = n => { const o = scene.getObjectByName(n); return o?.isMesh ? own1(o) : null; };
    for (const h of ['L', 'R']) for (let n = 1; n <= 6; n++) {
      const c = cen(`Hanetora_Disc_Lower${n}_${h}`), lo = cen(`Hanetora_Ceramic_Lower${n}_${h}`), upc = cen(`Hanetora_Ceramic_Upper${n}_${h}`);
      if (!c || !lo || !upc) continue;
      const snap = q => Math.round(Math.atan2(q.z - c.z, q.x - c.x) / (Math.PI / 6)) * Math.PI / 6; // the file sets the blades 60 degrees apart
      rotors.push({ h, c, lower: snap(lo), upper: snap(upc) });
    }
    root?.traverse(o => {
      const m = /^Hanetora_(?:Blade|Blade_Screw|Ceramic|Disc|Disc_Screws)_(Lower|Upper)(\d)_([LR])/.exec(o.name);
      if (!m) return;
      let own = inBox.has(o.name);
      for (let p = o.parent; p; p = p.parent) { if (blades.some(b => b.o === p)) return; if (inBox.has(p.name)) own = false; } // follows its parent
      const c = cen(`Hanetora_Disc_Lower${m[2]}_${m[3]}`); if (!c) return;
      blades.push({ o, dir: m[1] === 'Lower' ? 1 : -1, h: m[3], own, c, pos: o.position.clone(), quat: o.quaternion.clone(), pw: o.parent.matrixWorld.clone(), pi: o.parent.matrixWorld.clone().invert() });
    });
  }
  // the yarn of this stage: a thick line with a dot where the blade holds it
  const holdMat = lineMat({ color: 0xffffff, linewidth: 5 });
  const holds = D.winder.map(() => {
    const line = fatLine(new Array(12).fill(0), [0, 1, 1, 2], holdMat), dot = new THREE.Mesh(new THREE.SphereGeometry(0.006, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd54a, toneMapped: false, depthTest: false }));
    dot.renderOrder = 9; line.raycast = dot.raycast = () => {}; group.add(line, dot); return { line, dot };
  });
  let traPhase = 0;                                                    // turns of the blades; one turn = out and back
  function setBlades(turn, dyL, dyR) {
    const mW = new THREE.Matrix4(), mT = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (const b of blades) {
      // angles are measured from x towards z, so a positive step is a negative turn about y
      mW.makeTranslation(b.c.x, b.c.y + (b.own ? (b.h === 'L' ? dyL : dyR) : 0), b.c.z).multiply(mT.makeRotationY(-b.dir * turn * Math.PI * 2)).multiply(mT.makeTranslation(-b.c.x, -b.c.y, -b.c.z));
      mW.premultiply(b.pi).multiply(b.pw).decompose(p, q, s);
      b.o.position.copy(b.pos).applyMatrix4(mW); b.o.quaternion.copy(b.quat).premultiply(q);
    }
  }
  // z of the yarn: the blade whose tip is on the yarn side pushes it along the guide
  const wrap = a => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
  const travers = D.winder.map(w => rotors.filter(r => r.h === w.head && Math.abs(r.c.z - w.z) < 0.15));
  function yarnZ(i, turn) {
    let best = [9, 0];
    for (const r of travers[i]) for (const [a0, dir] of [[r.lower, 1], [r.upper, -1]]) {
      const a = wrap(a0 + dir * turn * Math.PI * 2);
      if (Math.abs(a) < best[0]) best = [Math.abs(a), r.c.z + 0.0866 * Math.tan(Math.max(-Math.PI / 6, Math.min(Math.PI / 6, a)))];
    }
    return best[0] < 9 ? best[1] : D.winder[i].z;
  }

  // ---- yarn packages ----
  const packTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a9b9cf'; g.lineWidth = 3;
    for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 128, h); g.moveTo(i * 32, 0); g.lineTo(i * 32 - 128, h); g.stroke(); }
  });
  packTex.repeat.set(2, 2);
  const RUN = 42;
  const packs = D.winder.map((w, i) => {
    const holder = new THREE.Group();
    holder.position.set(w.spin[0], w.spin[1], w.z);
    const geo = new THREE.CylinderGeometry(1, 1, 0.306, 48).rotateX(Math.PI / 2);
    const side = new THREE.MeshStandardMaterial({ map: packTex, roughness: 0.8 }), cap = new THREE.MeshStandardMaterial({ color: 0xe4e0d4, roughness: 0.9 });
    const cop = new THREE.Mesh(geo, [side, cap, cap]);
    const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.0445, 0.0445, 0.334, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.9 }));
    cop.raycast = paper.raycast = () => {};
    holder.add(cop, paper);
    group.add(holder);
    const bail = new THREE.Mesh(new THREE.CylinderGeometry(BAIL, BAIL, 0.32, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8fb7e8, transparent: true, opacity: 0.55, metalness: 0.4, roughness: 0.3 }));
    bail.position.set(w.bail[0], w.bail[1], w.z); bail.raycast = () => {};
    group.add(bail);
    const run = fatLine(new Array(RUN * 6).fill(0), Array.from({ length: RUN * 2 }, (_, k) => k * 0.05), yarnMat);
    group.add(run);
    const next = new THREE.Group(), cop2 = new THREE.Mesh(geo, [side, cap, cap]), paper2 = new THREE.Mesh(paper.geometry, paper.material);
    cop2.raycast = paper2.raycast = () => {}; cop2.scale.set(R0, R0, 1); next.add(cop2, paper2); group.add(next);
    const piv = D.pivot[w.head];
    return { w, holder, cop, paper, bail, run, i, next, cop2, piv };
  });

  const tails = D.winder.map(() => { const n = D.change.tail[0].length / 3 - 1, l = fatLine(new Array(n * 6).fill(0), new Array(n * 2).fill(0), yarnMat); l.raycast = () => {}; l.visible = false; group.add(l); return l; });

  // The TR Boxes of the Winder: they sink while the package grows, so the Roller Bail keeps touching it.
  const trBox = { L: [], R: [] };
  {
    const nameR = new Set(D.trNodes), nameL = new Set(D.trNodesL);
    const root = scene.getObjectByName('winder');
    root?.updateWorldMatrix(true, true);
    root?.traverse(o => {
      for (const [k, set] of [['R', nameR], ['L', nameL]]) {
        if (!set.has(o.name)) continue;
        for (let p = o.parent; p; p = p.parent) if (set.has(p.name)) return;
        const up = new THREE.Vector3(0, 1, 0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(o.parent.matrixWorld).invert());
        trBox[k].push({ o, home: o.position.clone(), up });
      }
    });
  }
  // Turret and Pusher of the Winder: parts, places and strokes from the yarn change in the Winder file (frames 1096 to 1338).
  const movers = [];
  {
    const root = scene.getObjectByName('winder');
    const take = (names, head, kind, pivot) => {
      const set = new Set(names);
      root?.traverse(o => {
        if (!set.has(o.name)) return;
        for (let p = o.parent; p; p = p.parent) if (set.has(p.name)) return;
        movers.push({ o, kind, pivot, pos: o.position.clone(), quat: o.quaternion.clone(), pw: o.parent.matrixWorld.clone(), pi: o.parent.matrixWorld.clone().invert() });
      });
    };
    root?.updateWorldMatrix(true, true);
    for (const h of ['L', 'R']) { take(D.turret[h], h, 'turret', D.pivot[h]); take(D.pushArm[h], h, 'arm', D.pivot['arm' + h]); take(D.pushRod[h], h, 'rod', D.pivot['arm' + h]); }
  }
  const mW = new THREE.Matrix4(), mT = new THREE.Matrix4(), qT = new THREE.Quaternion(), sT = new THREE.Vector3(), pT = new THREE.Vector3();
  let moved = false;
  function setTurret(th, swing, slide) {
    if (!moved && !th && !swing && !slide) return;
    moved = !!(th || swing || slide);
    for (const m of movers) {
      const a = m.kind === 'turret' ? th : m.kind === 'arm' ? -swing : 0;
      mW.makeTranslation(m.pivot[0], m.pivot[1], m.kind === 'turret' ? 0 : slide).multiply(mT.makeRotationZ(a)).multiply(mT.makeTranslation(-m.pivot[0], -m.pivot[1], 0));
      mW.premultiply(m.pi).multiply(m.pw).decompose(pT, qT, sT);
      m.o.position.copy(m.pos).applyMatrix4(mW); m.o.quaternion.copy(m.quat).premultiply(qT);
    }
  }
  const ease = u => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const SWING = [[0, 0], [6, 0.05], [12, 0.367], [18, 0.506], [24, 0.332], [30, 0], [48, 0], [54, 0.122], [60, 0.367], [66, 0], [106, 0]]; // frames after 1096, rad
  const swingAt = fr => { for (let i = 1; i < SWING.length; i++) if (fr <= SWING[i][0]) { const [a, x] = SWING[i - 1], [b, y] = SWING[i]; return x + (y - x) * (fr - a) / (b - a); } return 0; };

  // Yarn Shift Guide, Yarn Change Arm and Wave Guide Cover ride on the TR Box; strokes and pivot from the Winder file.
  const COPS = D.change, riders = [], SHIFT = 0.264, COVER = 0.025;
  {
    const root = scene.getObjectByName('winder'), inBox = new Set([...D.trNodes, ...D.trNodesL]);
    root?.updateWorldMatrix(true, true);
    for (const h of ['L', 'R']) for (const kind of ['shift', 'swing', 'cover']) {
      const set = new Set(COPS.nodes[h][kind]);
      root?.traverse(o => {
        if (!set.has(o.name)) return;
        let ride = true;
        for (let p = o.parent; p; p = p.parent) { if (set.has(p.name)) return; if (inBox.has(p.name)) ride = false; } // follows its parent
        riders.push({ o, h, kind, ride, px: D.pivot[h][0] + 0.054, py: D.pivot[h][1] - 0.3687, pos: o.position.clone(), quat: o.quaternion.clone(), pw: o.parent.matrixWorld.clone(), pi: o.parent.matrixWorld.clone().invert() });
      });
    }
  }
  function setRiders(dy, shift, swing, cover) {
    for (const m of riders) {
      mW.makeTranslation(m.px + (m.kind === 'cover' ? cover * COVER : 0), m.py + (m.ride ? dy : 0), m.kind === 'shift' ? -shift * SHIFT : 0).multiply(mT.makeRotationZ(m.kind === 'swing' ? swing * Math.PI / 2 : 0)).multiply(mT.makeTranslation(-m.px, -m.py, 0));
      mW.premultiply(m.pi).multiply(m.pw).decompose(pT, qT, sT);
      m.o.position.copy(m.pos).applyMatrix4(mW); m.o.quaternion.copy(m.quat).premultiply(qT);
    }
  }
  const TURN = [0, 0, 3.7, 12.3, 21.3, 30.2, 39.1, 47.9, 56.6, 65.3, 73.9, 82.4, 90.8, 99, 107.2, 115.1, 122.9, 130.4, 137.7, 144.8, 151.5, 158, 164.2, 170, 174.9, 178.4, 180]; // degrees, every 4 frames from 1096
  const turnAt = f => { const u = Math.max(0, Math.min(TURN.length - 1.001, (f - 1096) / 4)), i = Math.floor(u); return (TURN[i] + (TURN[i + 1] - TURN[i]) * (u - i)) * Math.PI / 180; };
  // the yarn of the file at frame f: points from the Turret axis, z from the middle of the package
  const pathAt = (F, P, f) => { let i = 1; while (i < F.length - 1 && F[i] < f) i++; const u = clamp01((f - F[i - 1]) / (F[i] - F[i - 1])), a = P[i - 1], b = P[i], out = []; for (let j = 0; j < a.length; j += 3) out.push([0, 1, 2].map(k => (a[j + k] + (b[j + k] - a[j + k]) * u) / 1000)); return out; };

  const setBox = (k, dy) => { for (const n of trBox[k]) n.o.position.copy(n.home).addScaledVector(n.up, dy); };

  // ---- see-through machines and dark room while the flow runs ----
  // One light material per colour instead of the full metal shader, and parts under 8 cm are left out, so it stays smooth.
  let saved = null, ghosts = null;
  const ground = () => scene.getObjectByName('SceneGround');
  const grid = () => scene.children.find(o => o.type === 'GridHelper');
  function listGhosts() {
    const byColor = new Map(), out = [], ball = new THREE.Sphere();
    const ghostOf = m => {
      const k = m.color ? m.color.getHex() : 0xffffff;
      if (!byColor.has(k)) byColor.set(k, new THREE.MeshLambertMaterial({ color: k, transparent: true, opacity: 0.1, depthWrite: false }));
      return byColor.get(k);
    };
    for (const key of new Set([...components.values()].map(c => c.machine))) {
      const root = scene.getObjectByName(key);
      root?.updateWorldMatrix(true, true);
      root?.traverse(o => {
        if (!o.isMesh) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        out.push({ o, own: o.material, ghost: Array.isArray(o.material) ? o.material.map(ghostOf) : ghostOf(o.material), small: ball.radius < 0.08, pack1: key === 'pack1' });
      });
    }
    return out;
  }
  function setGhost(on) {
    if (on && !saved) {
      ghosts ||= listGhosts();
      saved = { bg: scene.background, gc: ground().material.color.getHex() };
      for (const g of ghosts) { g.o.material = g.ghost; if (g.small) g.o.layers.disable(0); }
      scene.background = new THREE.Color(0x14243c);
      ground().material.color.set(0x1a2d49);
      if (grid()) grid().visible = false;
    } else if (!on && saved) {
      for (const g of ghosts) { g.o.material = g.own; g.o.layers.enable(0); }
      scene.background = saved.bg;
      ground().material.color.setHex(saved.gc);
      if (grid()) grid().visible = true;
      saved = null;
    }
  }

  // parts of the stage on show stand out from the see-through machines
  const BOX = 'MPT_Body_|MPT_Top_Cover|MPT_Side_Cover|Roller_Bail_(Bracket|Foot|Cover)_', GUIDE = 'Yarn_Shift_Guide\\d|Shift_(Guide_Pipe|Slider|Cylinder_Rod)', ARM = 'Yarn_Change_(Arm|Bar|Clamp)|Threading_Guide\\d_|Swing_Arm_Hub';
  const FOCUS = { flowSlit: /^SlitGuide_/, flowSep: /^SeparateBar_/, flowIGR: /^IGR_(Roll|Front_Flared|Rear_Guard|Shaft|Motor$)/, flowTension: /^(Tension_Detector_|Guide_Roller_(Front|Rear)_)/, flowGather: /^GatheringGuide_/, flowGGR: /^GGR_[a-d]_(Roll|Round|Motor_Front)/, flowOil: /^(OilTray_|GatheringGuide_|OilingRoll_\d_Housing)/, flowAG1: /^AirGuide1_/, flowAG2: /^AirGuide2_/, flowAG3: /^AirGuide3_(?!Sol_|Box$|Mount_Angle)/, flowInterlace: /^Interlace_(?!Door|Hinge|Support|Panel)/, flowTraverse: /^(Hanetora_(Blade|Ceramic|Disc)_(Upper|Lower)|Wave_Guide_Curve)/, flowDoffDown: new RegExp(`^(${BOX})`), flowDoffShift: new RegExp(`^(${GUIDE})`), flowDoffTurn: /^(Pusher_|Spindle_Drum|Turret_Ring_\w$|Yarn_Shift_Guide\d)/, flowDoffUp: new RegExp(`^(${BOX}|${ARM})`), flowDoffPush: /^(Pusher_|Spindle_Drum|Turret_Ring_\w$)/ };
  const focusMat = new THREE.MeshLambertMaterial({ color: 0xb9c9e0, transparent: true, opacity: 0.32, depthWrite: false });
  const pushMat = new THREE.MeshLambertMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.95 });
  const solid = c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.18, toneMapped: false });
  const heatMats = HEAT.map(solid), lowMat = solid(0xff8a1f), upMat = solid(0x38a8f0);
  const ofrMat = solid(0xdfe8f5);
  const partMat = solid(0x6f9fd8), touchMat = solid(0xf6f1e4); partMat.transparent = true; partMat.opacity = 0.62; partMat.depthWrite = false; // touchMat: the pieces the yarn touches
  const shiftMat = solid(0x35d07f), armMat = solid(0xff5a4d), boxMat = new THREE.MeshLambertMaterial({ color: 0x4aa3ff, emissive: 0x1d5fae, transparent: true, opacity: 0.4, depthWrite: false });
  const focusOf = n => n.startsWith('Tension_Detector_Board') ? gaugeMat : /^(MPT_|Roller_Bail_)/.test(n) ? boxMat : /^(Yarn_Shift_Guide|Shift_)/.test(n) ? shiftMat : /^(Yarn_Change_|Threading_Guide|Swing_Arm)/.test(n) ? armMat : /^(SlitGuide_Slit_Blades|SeparateBar_Pins_x5|IGR_Roll|Tension_Detector_(Ceramic|Slit)|Guide_Roller_(Front|Rear)_)/.test(n) ? touchMat : /^(SlitGuide|SeparateBar|IGR|Tension_Detector|Guide_Roller)_/.test(n) ? partMat : n.startsWith('Pusher_') ? pushMat : /^Hanetora_(Blade|Ceramic)_Lower/.test(n) ? lowMat : /^Hanetora_(Blade|Ceramic)_Upper/.test(n) ? upMat : focusMat;
  let focusNow = null;
  function setFocus(key) {
    if (key === focusNow || !ghosts) return;
    focusNow = key;
    const re = FOCUS[key];
    cutMats.forEach((m, i) => { m.uniforms.lit.value = LAYERS[i].stage === key ? 1 : 0.3; }); cutRest.uniforms.lit.value = 0.3;
    for (const g of ghosts) {
      const roll = TAKEUP.has(key) && /^(?:([1-5])GR_\w*Roll_D233|OFR_\w+_Roll_D65)$/.exec(g.o.name);
      const own = roll || (re && re.test(g.o.name));
      g.o.material = roll ? (roll[1] ? heatMats[ROLLS[roll[1] - 1].heat] : ofrMat) : own ? focusOf(g.o.name) : g.ghost;
      if (g.pack1 && PACK.has(key)) { g.o.material = cutOf(g.o.name); g.o.layers.enable(0); continue; }
      if (g.small) { if (own) g.o.layers.enable(0); else g.o.layers.disable(0); }
    }
  }

  // ---- control bar ----
  const play = document.createElement('button');
  play.className = 'btn primary'; play.type = 'button'; play.id = 'flowPlay';
  const list = document.createElement('div');
  list.className = 'flow-stages';
  const chips = STAGES.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', () => { if (!running) start(); jump(s.start); follow = true; tell(0); }); // plays on from this stage
    list.appendChild(b);
    return b;
  });
  const note = document.createElement('div');
  note.className = 'flow-note';
  const again = document.createElement('button'), sound = document.createElement('button'), tools = document.createElement('div');
  again.className = sound.className = 'btn'; again.type = sound.type = 'button'; again.id = 'flowAgain'; sound.id = 'flowSound'; tools.className = 'flow-tools';
  const full = document.createElement('button'); full.className = 'btn'; full.type = 'button'; full.id = 'flowFull'; full.hidden = !canFull;
  full.addEventListener('click', toggleFull);
  document.addEventListener('fullscreenchange', () => text());
  tools.append(again, sound, full);
  bar.append(play, tools, list); list.append(note);
  const cap = document.createElement('div');
  cap.id = 'flowCap';
  const capB = document.createElement('b'), capP = document.createElement('p');
  cap.append(capB, capP);
  bar.parentElement.append(cap);
  // Godet panel: heat level and speed of every roll, the ratio of the stage, and a magnified filament at the Draw Point
  const panel = document.createElement('div'); panel.id = 'flowPanel';
  const panT = document.createElement('b'), panR = document.createElement('div'), panF = document.createElement('p'), panN = document.createElement('small'), neckCv = document.createElement('canvas');
  panR.className = 'rolls'; panF.className = 'formula'; neckCv.width = 760; neckCv.height = 400;
  const rows = ROLLS.map(r => {
    const row = document.createElement('div'), nm = document.createElement('span'), sw = document.createElement('i'), wd = document.createElement('span'), tr = document.createElement('span'), bar = document.createElement('u');
    nm.textContent = r.name; nm.className = 'nm'; wd.className = 'wd'; tr.className = 'tr'; bar.style.width = r.speed + '%';
    sw.style.background = r.heat < 0 ? 'transparent' : hex(HEAT[r.heat]);
    tr.append(bar); row.append(nm, sw, wd, tr); panR.append(row);
    return { r, row, wd };
  });
  panel.append(panT, neckCv, panR, panF, panN);
  bar.parentElement.append(panel);
  function setPanel(key) {
    const neck = key === 'flowNeck', pack = PACK.has(key), on = RATIO[key] || neck || pack;
    panel.hidden = !on; if (!on) return;
    neckCv.hidden = !neck; panL.hidden = !pack; panR.hidden = neck || pack; panF.hidden = !RATIO[key]?.[0]; panN.hidden = false;
    panT.textContent = t(neck ? 'flowNeckZoom' : pack ? 'flowLayers' : 'flowRolls');
    panN.textContent = t(neck ? 'flowNeckNote' : pack ? 'flowLayersNote' : 'flowRollsNote');
    if (pack) for (const { l, row } of layerRows) row.classList.toggle('on', l.stage === key);
    if (neck || pack) return;
    const [f, a, b] = RATIO[key]; panF.textContent = f;
    for (const { r, row, wd } of rows) { row.classList.toggle('on', r.name === a || r.name === b); wd.textContent = r.heat < 0 ? '' : t('flowHeat' + r.heat); }
  }
  // one filament, magnified: thick and slow with tangled molecules, then thin and fast with molecules in line
  function drawNeck() {
    const g = neckCv.getContext('2d'), W = 760, H = 400, cx = 330, cy = 215, S = 3.5;
    const e = x => { const u = clamp01((x - cx + 45) / 90); return u * u * (3 - 2 * u); };
    const rad = x => 78 * (1 + (1 / Math.sqrt(S) - 1) * e(x));
    g.clearRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#ff9a1f'); gr.addColorStop((cx - 45) / W, '#ff9a1f'); gr.addColorStop((cx + 45) / W, '#5cc8ff'); gr.addColorStop(1, '#5cc8ff');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, cy - rad(0));
    for (let x = 0; x <= W; x += 6) g.lineTo(x, cy - rad(x)); for (let x = W; x >= 0; x -= 6) g.lineTo(x, cy + rad(x));
    g.fill();
    // molecules move with the material: speed = 1 before the neck and S after it (constant volume)
    const v0 = 42, tL = (cx - 0) / v0, tR = (W - cx) / (v0 * S), T = tL + tR, N = 78;
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(20,35,58,.78)';
    for (let i = 0; i < N; i++) {
      const u = ((i / N * T + time) % T), x = u < tL ? u * v0 : cx + (u - tL) * v0 * S;
      const k = e(x), y = cy + (((i * 37) % 17) / 16 - 0.5) * 1.65 * rad(x), a = (i * 2.4 % Math.PI) * (1 - k), L = 15 + 15 * k, bend = 9 * (1 - k);
      g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L / 2, -bend * 1.6, 0, 0); g.quadraticCurveTo(L / 2, bend * 1.6, L, 0); g.stroke(); g.restore();
    }
    g.strokeStyle = '#ffd54a'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(cx, 62); g.lineTo(cx, H - 60); g.stroke(); g.setLineDash([]);
    g.textAlign = 'center'; g.font = '700 30px Helvetica, Arial, "Noto Sans Thai", sans-serif'; g.fillStyle = '#ffd54a'; g.fillText('Draw Point', cx, 44);
    g.fillStyle = '#ffc27a'; g.textAlign = 'left'; g.fillText('← 2GR', 8, 44); g.fillText(t('flowNeckA'), 8, H - 22);
    g.fillStyle = '#9adfff'; g.textAlign = 'right'; g.fillText('3GR →', W - 8, 44); g.fillText(t('flowNeckB'), W - 8, H - 22);
  }
  const layerRows = LAYERS.map(l => { const row = document.createElement('div'), sw = document.createElement('i'), nm = document.createElement('span'); sw.style.background = hex(l.color); nm.textContent = l.name; row.append(sw, nm); return { l, row }; });
  const panL = document.createElement('div'); panL.className = 'layers'; panL.append(...layerRows.map(x => x.row)); panel.insertBefore(panL, panR);
  let capKey = '';
  const caption = key => { if (key === capKey) return; capKey = key; capB.textContent = t(key); capP.textContent = t(key + 'Text'); setPanel(key); const i = STAGES.findIndex(s => s.key === key), b = chips[i]; list.scrollTop = b.offsetTop - list.offsetTop - list.clientHeight / 2; list.scrollLeft = b.offsetLeft - list.offsetLeft - 40; };
  const text = () => {
    const k = capKey; capKey = ''; if (k) caption(k);
    play.textContent = running ? t('flowStop') : t('flowPlay');
    chips.forEach((b, i) => { b.textContent = t(STAGES[i].key); });
    note.textContent = t('flowNote');
    again.textContent = t('flowAgain'); full.textContent = t(isFull() ? 'flowFullOff' : 'flowFullOn'); full.classList.toggle('off', isFull());
    sound.classList.toggle('off', !voice.on); sound.setAttribute('aria-pressed', voice.on); sound.textContent = t(voice.on ? 'flowSoundOn' : 'flowSoundOff');
  };

  let tags = null;                                                     // machine names; left out in close-ups
  let running = false, time = 0, view = -1, follow = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // While it plays the model gets the room: the list of parts slides away and, on a low screen, the machine menu too (site.css). Both come back afterwards.
  const page = bar.closest('.machine-page'); let hadSide = false;
  function stagePage(playing) {
    document.body.classList.toggle('flow-on', playing);
    if (playing) { hadSide = !page.classList.contains('side-off'); page.classList.add('side-off'); } else if (hadSide) page.classList.remove('side-off');
    dispatchEvent(new Event('resize'));
  }
  // Free room between the panel on the left, the buttons on the right and the text below; the picture is centred in it.
  function fitPage(w, h) {
    const capH = cap.offsetHeight + 24, room = h - capH - 24;
    if (!panel.hidden) { panel.style.zoom = 1; const z = Math.min(1, room / panel.offsetHeight); if (z < 1) panel.style.zoom = z.toFixed(3); }
    const left = panel.hidden ? 0 : panel.getBoundingClientRect().width + 12, right = bar.offsetWidth + 36;
    free = { x: (right - left) / 2, y: capH / 2, k: Math.max(1, 0.72 * h / (h - capH), 0.52 * w / (w - left - right)) };
  }
  let free = { x: 0, y: 0, k: 1 }, fitKey = '';
  function start() {
    running = true; time = 0; traPhase = 0; view = -1; follow = !calm; told = '';
    setGhost(true); group.visible = true;
    if (!tags) { tags = []; scene.traverse(o => { if (o.isSprite && o.material.sizeAttenuation === false) tags.push([o, o.visible]); }); }
    bar.classList.add('on'); bar.parentElement.classList.add('flowing'); stagePage(true); text();
  }
  // Goes to a moment of the simulation and plays on from there.
  function jump(s) { time = s; traPhase = Math.max(0, s - WIND.start) * 0.16; told = ''; }
  // Every stage is read aloud once; a stage shorter than its text runs slower, so that picture and voice end together.
  let told = '', slow = 1;
  function tell(dt) {
    const i = stageAt(time), s = STAGES[i];
    if (told !== s.key) {
      told = s.key;
      const sec = voice.say(s.key, STAGES[i + 1]?.key);
      slow = Math.min(1, Math.max(0.3, (s.start + s.dur - time) / (sec + 0.8)));
    }
    const next = time + dt * (voice.busy ? slow : 1);
    return voice.busy && time < sum && next >= s.start + s.dur ? time : next;
  }
  function stop() {
    voice.stop(); setGauge(0);
    running = false; follow = false;
    group.visible = false; focusNow = null; setGhost(false);
    tags?.forEach(([o, v]) => { o.visible = v; }); tags = null;
    setBox('L', 0); setBox('R', 0); setRiders(0, 0, 0, 0); setTurret(0, 0, 0); setBlades(0, 0, 0);
    camera.clearViewOffset();
    bar.classList.remove('on'); bar.parentElement.classList.remove('flowing'); stagePage(false); chips.forEach(b => b.removeAttribute('aria-current'));
    text();
  }
  play.addEventListener('click', () => {
    if (!running) { start(); tell(0); return; } // speaks within the click: some browsers allow sound only then
    stop();
    camera.position.copy(homeView().pos); controls.target.copy(homeView().target);
  });
  again.addEventListener('click', () => { // from the first stage, with the camera where it was at the start
    jump(0); follow = !calm; tell(0);
    camera.position.copy(homeView().pos); controls.target.copy(homeView().target);
  });
  sound.addEventListener('click', () => { voice.on = !voice.on; told = ''; text(); });
  const release = () => { follow = false; };
  controls.addEventListener('start', release); // the visitor takes over the camera
  document.getElementById('btnResetView')?.addEventListener('click', release);
  document.addEventListener('langchange', () => { told = ''; text(); });
  text();
  bar.hidden = false;

  const stageAt = tm => { let i = 0; STAGES.forEach((s, k) => { if (tm >= s.start) i = k; }); return i; };
  const goal = new THREE.Vector3(), eye = new THREE.Vector3(), tmp = new THREE.Vector3();

  function moveCamera(dt) {
    if (!follow) return;
    view = time > sum ? -1 : stageAt(time);
    if (view < 0) { goal.copy(homeView().target); eye.copy(homeView().pos); }
    else {
      const s = STAGES[view];
      goal.fromArray(s.at);
      eye.fromArray(s.dir || [-0.72, 0.28, 0.64]).normalize().multiplyScalar(s.dist * Math.max(1, 1.35 / camera.aspect) * free.k).add(goal);
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * 1.8);
    controls.target.lerp(goal, k);
    camera.position.lerp(eye, k);
  }

  function frame(dt) {
    if (!running) return;
    time = frozen ? time : tell(dt);
    const f = i => clamp01((time - STAGES[i].start) / STAGES[i].dur);
    const now = stageAt(time);
    chips.forEach((b, i) => { b.classList.toggle('done', i <= now); if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const shown = STAGES[now].key;
    caption(shown); setFocus(shown); drawGuides(shown); drawRolls(shown); drawParts(shown);
    const near = follow && STAGES[now].dist < 2.4; tags?.forEach(([o, v]) => { o.visible = v && !near; });
    neckGroup.visible = shown === 'flowNeck'; if (neckGroup.visible) { drawNeck(); neckGroup.userData.halo.scale.setScalar(0.085 * (1 + 0.06 * Math.sin(time * 4))); }
    moveCamera(dt);

    // chips fall through the feeders, are stirred in the hopper and drop into the Extruder
    for (const c of chipSets) {
      const front = time / STAGES[0].dur;
      c.seed.forEach((s, i) => {
        const u = (s.u + front) % 1, seen = u <= front;
        c.path.getPoint(u, pos); pos.x += s.x * 0.05; pos.y += s.y * 0.05; pos.z += s.z * 0.05;
        c.m.setMatrixAt(i, mat4.compose(pos, s.q, scl.setScalar(seen ? 1 : 0)));
      });
      c.m.instanceMatrix.needsUpdate = true;
    }
    // along the Screw: solid in C1, melting in C2, melt in C3 and C4. Front = how far the material has come.
    let xf = LIM[0];
    for (let i = 0; i < 4; i++) xf += f(at('flowC1') + i) * (LIM[i + 1] - LIM[i]);
    const started = f(at('flowC1')) > 0, turn = started ? -SPIN * (time - STAGES[at('flowC1')].start) : 0;
    screwTurn.rotation.z = turn;
    meltMat.uniforms.front.value = started ? xf : 0;
    meltMat.uniforms.now.value = time;
    screwSeed.forEach((s, i) => {
      const x = LIM[0] + (s.u * SPAN + time * V) % SPAN, m = melted(x);
      const core = 0.023 + 0.008 * clamp01((x - 1.30) / 0.37), r = core + 0.004 + (0.0335 - core - 0.004) * s.r;
      // chips stay between the flights: opposite the flight of the turning screw
      const a = 2 * Math.PI * x / PITCH + PHASE + turn + Math.PI + s.d * (1 - m * 0.6);
      pos.set(AXIS.x + Math.cos(a) * r, AXIS.y + Math.sin(a) * r, screwPos(x));
      screwMesh.setMatrixAt(i, mat4.compose(pos, s.q, scl.setScalar(started && x <= xf && s.k > m ? 1 : 0)));
      screwMesh.setColorAt(i, col.copy(CHIP).lerp(MELT, m * 0.5));
    });
    screwMesh.instanceMatrix.needsUpdate = true;
    screwMesh.instanceColor.needsUpdate = true;
    const zoneNow = now - at('flowC1');
    zoneMarks.forEach((z, i) => { z.ring.material.opacity = zoneNow === i ? 0.13 : 0.03; z.tag.visible = zoneNow >= 0 && zoneNow < 4; z.tag.material.opacity = zoneNow === i ? 1 : 0.55; });

    for (const p of tubes) {
      const k = clamp01((f(p.stage) - p.from) / (p.to - p.from));
      p.m.geometry.setDrawRange(0, Math.floor(k * p.seg) * (p.total / p.seg));
      p.tex.offset.x = -time * 0.9;
    }
    if (f(at('flowPump')) > 0) for (const { g, s } of gears) g.rotation.z = s * time * 2;

    let melt = -1;
    for (const s of STAGES) if (s.melt && time > s.start) melt = s.melt[0] + (s.melt[1] - s.melt[0]) * clamp01((time - s.start) / (s.dur * 0.8));
    packMat.uniforms.now.value = melt; packMat.uniforms.slab.value = PACK.has(shown) ? 0.0035 : 1;
    drawDirt(shown, melt);
    packMat.uniforms.beat.value = time * 5;

    const c0 = at('flowCoolHeat'), coolNow = now - c0;
    const fk = f(c0) * K_AIR + f(c0 + 1) * (K_SET - K_AIR) + f(c0 + 2) * (1 - K_SET);
    const ak = clamp01((time - STAGES[c0].start - 3) / 4); // the air is already blowing when the filaments reach it
    airMat.dashOffset = -time * 0.55;
    air.geometry.instanceCount = Math.floor(ak * airSeg.length); air.visible = ak > 0;
    coolMarks.forEach(m => { const own = coolNow === m.stage; m.box.material.opacity = own ? 0.12 : 0; m.tag.visible = own; });
    filMat.dashOffset = -time * 1.1;
    for (const l of fils) { l.geometry.instanceCount = Math.floor(fk * LV) * NF; l.visible = fk > 0; }

    const ok = f(at('flowOil')), oilOn = ak > 0, nowOil = shown === 'flowOil';
    oilGroup.visible = oilOn; oilTags.forEach(tag => { tag.visible = nowOil; });
    if (oilOn) {
      const touchNow = clamp01(ok * 3); // the front runs from the roller to the Gathering Guide in the first third
      for (const r of oilRolls) r.g.rotation.z = -r.side * time * 2.2;
      oilFils.forEach((o, j) => {
        o.line.geometry.instanceCount = Math.floor(touchNow * OV) * NF; o.line.visible = ok > 0;
        for (let i = 0; i < nDrop; i++) {
          const u = (i / nDrop + time * 0.22) % 1, k = o.touch + u * (1 - o.touch), w = ((i * 7 % nDrop) / (nDrop - 1) - 0.5) * BAND * (1 - u);
          pos.set(o.a[0] + (o.b[0] - o.a[0]) * k, o.a[1] + (o.b[1] - o.a[1]) * k, o.a[2] + (o.b[2] - o.a[2]) * k + w);
          dropMesh.setMatrixAt(j * nDrop + i, mat4.compose(pos, quat.identity(), scl.setScalar(k <= touchNow ? 1 - 0.75 * u : 0))); // drops shrink: the yarn absorbs the oil
        }
      });
      dropMesh.instanceMatrix.needsUpdate = true;
    }

    let yk = 0;
    for (const s of STAGES) if (s.yarn && time > s.start) yk += (s.yarn - yk) * clamp01((time - s.start) / (s.dur * (s.run || 0.45))); // reaches the guide early, then the camera stays
    yarnMat.dashOffset = -time * 1.6;
    for (const y of yarns) { // the four yarns differ in length: they are kept in step up to the Slit Guide, and all run through to the Winder from there
      const a = yarns[0].slit, k = yk < a ? yk * y.slit / a : y.slit + (yk - a) / (1 - a) * (1 - y.slit);
      y.line.geometry.instanceCount = Math.round(k * y.line.userData.count); y.line.visible = yk > 0;
    }

    // winding: the package grows, the yarn is traversed over its width
    let w = time - WIND.start; const on = w > 0, first = WIND.dur + DOFF.dur;
    if (w > first) w = (w - first) % (first - (DOFF.dur - NEW_WIND)) + (DOFF.dur - NEW_WIND); // later rounds go on from the package started in the cop change
    const p = on ? clamp01(w / WIND.dur) : 0, c = Math.max(0, w - WIND.dur); // c = seconds into the cop change
    const size = q => Math.sqrt(R0 * R0 + (R1 * R1 - R0 * R0) * q);
    const R = size(p), changing = on && c > 0, caught = c >= NEW_WIND, cut = caught;
    // cop change, in the order of the Winder file: Yarn Shift Guide drags the yarn, TR Box down, Turret turns, TR Box up with the cut, Pusher
    const drop = ease((c - 5.3) / 2.4), drag = c < NEW_WIND + 0.7 ? ease((c - 1.2) / 2.6) : 1 - ease((c - NEW_WIND - 0.7) / 1.2);
    const turnF = 1093 + 108 * clamp01((c - 8.9) / 6.9), rise = ease((c - 17) / 2.2), arm = c < NEW_WIND + 1.6 ? ease((c - 19.2) / 1.3) : 1 - ease((c - NEW_WIND - 1.6) / 1);
    const open = changing ? ease((c - 0.5) / 0.6) * (1 - ease((c - NEW_WIND) / 0.6)) : 0;
    const th = changing ? turnAt(turnF) : 0, half = th / Math.PI, push0 = DOFF.dur - 5.9;
    const push = c < push0 ? 0 : c < push0 + 2.5 ? ease((c - push0) / 2.5) : c < push0 + 3 ? 1 : 1 - ease((c - push0 - 3) / 2);
    const out = c < push0 ? 0 : ease((c - push0) / 2.5) * 0.707;
    const R2 = caught ? size((c - NEW_WIND) / WIND.dur) : R0;
    setTurret(th, changing ? swingAt(turnF - 1096) : 0, push * 0.726);
    // TR Box: goes down from the full package, clears the turning Turret, then comes up to the new paper tube
    const home = D.winder[0].bail[1], full = D.winder[0].spin[1] - R1 - BAIL, low = home;
    const bailY = !changing ? D.winder[0].spin[1] - R - BAIL : c < 16 ? full + (low - full) * drop : low + (D.winder[0].spin[1] - R2 - BAIL - low) * rise;
    const slow = shown === 'flowTraverse';                             // blades turn slowly here and the package is left out, so they can be seen
    if (on && (!changing || caught)) traPhase += dt * (slow ? 0.16 : 0.45);
    for (const k of packs) {
      k.holder.visible = k.bail.visible = !slow;
      const by = bailY, dx = k.w.spin[0] - k.piv[0], dy = k.w.spin[1] - k.piv[1], co = Math.cos(th), si = Math.sin(th);
      const fx = k.piv[0] + dx * co - dy * si, fy = k.piv[1] + dx * si + dy * co, nx = 2 * k.piv[0] - fx, ny = 2 * k.piv[1] - fy; // full package, new paper tube
      k.holder.position.set(fx, fy, k.w.z + out);
      k.next.position.set(nx, ny, k.w.z);
      k.next.visible = changing; k.cop2.visible = caught; k.cop2.scale.set(R2, R2, 1);
      k.cop.visible = on; k.run.visible = on && !slow;
      const hd = holds[k.i]; hd.line.visible = hd.dot.visible = on && slow;
      k.cop.scale.set(R, R, 1);
      if (on) {
        if (!cut) k.holder.rotation.z -= dt * 5 * R0 / R;                      // same surface speed
        k.next.rotation.z -= dt * 5; if (!changing || caught) k.bail.rotation.z += dt * 5 * R0 / BAIL;
      }
      k.bail.position.y = by;
      if (!on) continue;
      const z = changing && !caught ? k.w.z : yarnZ(k.i, traPhase), zp = k.w.z + (z - k.w.z) * 0.94; // zp: on the package
      const a = k.run.geometry.attributes.instanceStart.data.array, q = [];
      const e = yarns[k.i].end;
      if (slow) {
        const b = hd.line.geometry.attributes.instanceStart.data, m = [k.w.trav, by - 0.043, z];
        b.array.set([e.x, e.y, e.z, ...m, ...m, k.w.trav, by + 0.1, zp]); b.needsUpdate = true; hd.dot.position.set(...m);
      }
      const dg2 = changing && caught ? drag : 0; // the yarn slides back to the traverse
      q.push([e.x, e.y, e.z], [k.w.trav, by - 0.043, z + (k.w.z - 0.146 - z) * dg2]);
      if (dg2) q.splice(1, 0, [k.w.trav, by - 0.2, k.w.z - 0.178 * dg2]);
      const tail = tails[k.i]; tail.visible = changing && cut && c < NEW_WIND + 1.2;
      if (tail.visible) { // the cut end runs back to the full package
        const P = pathAt(COPS.tf, COPS.tail, 1249 + 12 * (c - NEW_WIND) / 1.2), b = tail.geometry.attributes.instanceStart.data;
        for (let j = 0; j < P.length - 1; j++) for (const e of [0, 1]) b.array.set([k.piv[0] + P[j + e][0], k.piv[1] + P[j + e][2], k.w.z + P[j + e][1]], j * 6 + e * 3);
        b.needsUpdate = true;
      }
      if (changing && !cut) {
        const f = c < 8.9 ? 1066 + 27 * drop : c < 16.5 ? Math.max(1093, turnF) : arm > 0 ? 1235 + 8 * arm : 1201 + 25 * rise;
        q.length = 1;
        const side = Math.max(0, (SHIFT * drag - (k.i % 2 ? 0.0934 : 0.0864)) / 0.1776); // the edge of the guide meets the yarn after a third of its way and pushes it from there on
        for (const [x, z2, y] of pathAt(COPS.f, COPS.run, f)) q.push([k.piv[0] + x, k.piv[1] + y, k.w.z + z2 * side]); // in the file: across, along the Spindle, height
        while (q.length <= RUN) q.push(q[q.length - 1]);
      } else for (let j = 0, m = RUN + 1 - q.length; j < m; j++) { const g = j / (m - 1) * Math.PI / 2; q.push([k.w.bail[0] + Math.cos(g) * (BAIL + 0.002), by + Math.sin(g) * (BAIL + 0.002), zp]); }
      for (let j = 0; j < RUN; j++) { a.set(q[j], j * 6); a.set(q[j + 1], j * 6 + 3); }
      k.run.geometry.attributes.instanceStart.data.needsUpdate = true;
      const dd = k.run.geometry.attributes.instanceDistanceStart.data; // dashes run on from the yarn before the guide
      let len = yarns[k.i].len;
      for (let j = 0; j < RUN; j++) { dd.array[j * 2] = len; len += Math.hypot(q[j + 1][0] - q[j][0], q[j + 1][1] - q[j][1], q[j + 1][2] - q[j][2]); dd.array[j * 2 + 1] = len; }
      dd.needsUpdate = true;
    }
    setBox('L', bailY - home - D.trPose.L);
    setBox('R', bailY - home - D.trPose.R);
    setRiders(bailY - home, changing ? drag : 0, changing ? arm : 0, open);
    const step = shown.startsWith('flowDoff') && changing;
    doffTags.down.visible = step && shown === 'flowDoffDown'; doffTags.up.visible = step && shown === 'flowDoffUp'; doffTags.down.position.y = doffTags.up.position.y = bailY - 0.14;
    for (const k of packs) { k.run.material = step ? doffYarn : yarnMat; tails[k.i].material = doffYarn; }
    doffTags.shift.visible = step && shown === 'flowDoffShift'; doffTags.shift.position.set(2.1, bailY - 0.27, 1.27 - drag * SHIFT * 0.6);
    doffTags.cut.visible = step && shown === 'flowDoffUp' && arm > 0.2 && c < NEW_WIND + 2; doffTags.turret.visible = step && shown === 'flowDoffTurn'; doffTags.push.visible = step && shown === 'flowDoffPush' && c > push0 - 0.5;
    spark.visible = step && c > NEW_WIND - 0.15 && c < NEW_WIND + 0.7; if (spark.visible) spark.scale.setScalar(0.05 + 0.09 * clamp01((c - NEW_WIND + 0.15) / 0.5));
    setBlades(traPhase, bailY - home - D.trPose.L, bailY - home - D.trPose.R);
    renderer.getSize(tmp);
    for (const m of lineMats) m.resolution.set(tmp.x, tmp.y);
    if (tmp.x > 760) {
      const key = [tmp.x, tmp.y, shown, document.documentElement.lang].join(); // measured again only when something changed
      if (key !== fitKey) { fitKey = key; fitPage(tmp.x, tmp.y); }
      camera.setViewOffset(tmp.x, tmp.y, free.x, free.y, tmp.x, tmp.y);
    } else { free = { x: 0, y: 0, k: 1 }; fitKey = ''; panel.style.zoom = 1; camera.clearViewOffset(); }
  }

  // review hook: ?flow=12 starts the simulation 12 s in and holds it there
  const q = new URLSearchParams(location.search);
  let frozen = false;
  if (q.has('flow')) {
    start();
    time = Number(q.get('flow')) || 0;
    frozen = q.has('hold');
    const settle = () => { follow = !q.has('cam'); for (let i = 0; i < 60; i++) moveCamera(0.2); };
    window.flowGhosts = () => [ghosts.length, ghosts.filter(g => g.small).length];
    if (frozen) { settle(); window.flowSeek = s => { jump(s); settle(); }; }
  }
  return dt => frame(frozen ? 0 : dt);
}
