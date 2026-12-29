// Moving 3D pictures of pfy.html: filaments running onto a package (top), and close-ups of chips, filaments and yarn.
// Shapes, sizes, numbers of filaments and speeds are drawn for viewing only.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const spots = [...document.querySelectorAll('canvas[data-pfy3d]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { /* the page reads well without pictures */ }
if (renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  const stage = (fov, eye, at) => {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
    scene.environment = env; camera.position.set(...eye); camera.lookAt(...at);
    const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 5, 4); scene.add(key, new THREE.HemisphereLight(0xffffff, 0xa9c4ea, 1.5));
    return { scene, camera };
  };
  // many round threads in one mesh; heat: orange where the polymer is still hot; light runs along the thread
  const threads = (curves, r, { hot = 0, seg = 90, color = 0xeaf2ff } = {}) => {
    const pos = [], nor = [], uv = [], idx = [], SIDES = 6, p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), T = new THREE.Vector3(), up = new THREE.Vector3(0.13, 0.2, 0.97);
    curves.forEach((c, k) => {
      const base = pos.length / 3, off = rnd();
      for (let i = 0; i <= seg; i++) {
        const u = i / seg; c(u, p); c(Math.min(1, u + 0.002), T); if (u > 0.997) { c(u - 0.002, T); T.subVectors(p, T); } else T.sub(p); T.normalize();
        b.crossVectors(T, up).normalize(); n.crossVectors(b, T);
        for (let s = 0; s < SIDES; s++) { const a = s / SIDES * Math.PI * 2, x = n.x * Math.cos(a) + b.x * Math.sin(a), y = n.y * Math.cos(a) + b.y * Math.sin(a), z = n.z * Math.cos(a) + b.z * Math.sin(a); pos.push(p.x + x * r, p.y + y * r, p.z + z * r); nor.push(x, y, z); uv.push(u, off); }
        if (i) for (let s = 0; s < SIDES; s++) { const q = base + (i - 1) * SIDES, s2 = (s + 1) % SIDES; idx.push(q + s, q + s2, q + SIDES + s, q + s2, q + SIDES + s2, q + SIDES + s); }
      }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, envMapIntensity: 0.9, side: THREE.DoubleSide }), t = { value: 0 };
    m.defines = { USE_UV: '' };
    m.onBeforeCompile = s => {
      s.uniforms.time = t; s.uniforms.hot = { value: hot };
      s.fragmentShader = 'uniform float time, hot;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `
        float heat = hot > 0. ? 1. - smoothstep(0., hot, vUv.x) : 0.;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .16, .02), heat);
        float run = pow(.5 + .5 * sin((vUv.x * 5. - time * .55 + vUv.y) * 6.2832), 24.);
        totalEmissiveRadiance += vec3(1., .16, .01) * heat * .55 + vec3(.55, .75, 1.) * run * (1. - heat) * .5;`);
    };
    const mesh = new THREE.Mesh(g, m); mesh.userData.t = t; return mesh;
  };
  const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const steel = new THREE.MeshStandardMaterial({ color: 0x9fb0c6, metalness: 0.62, roughness: 0.3 });

  // cross-wound package
  const wound = document.createElement('canvas'); wound.width = wound.height = 512;
  { const g = wound.getContext('2d'); g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 512, 512); g.lineWidth = 3;
    for (const [d, c] of [[1, 'rgba(140,160,190,.55)'], [-1, 'rgba(178,194,216,.7)']]) { g.strokeStyle = c; for (let i = -16; i < 32; i++) { g.beginPath(); g.moveTo(i * 32, d > 0 ? 0 : 512); g.lineTo(i * 32 + 256, d > 0 ? 512 : 0); g.stroke(); } } }
  const pkg = (r, len) => {
    const tex = new THREE.CanvasTexture(wound); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 1.4); tex.anisotropy = 8;
    const h = len / 2, pr = [[r * 0.36, -h], [r * 0.93, -h], [r, -h + 0.06], [r, h - 0.06], [r * 0.93, h], [r * 0.36, h]].map(q => new THREE.Vector2(...q)), g = new THREE.Group();
    const cop = new THREE.Mesh(new THREE.LatheGeometry(pr, 96), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.5, roughness: 0.62 })); cop.geometry.computeVertexNormals();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.36, r * 0.36, len * 1.16, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xed6942, roughness: 0.7, side: THREE.DoubleSide }));
    g.add(cop, tube); return g;
  };

  const make = {
    // spinneret on the left, filaments cool and come together, the yarn runs onto the turning package
    hero() {
      const s = stage(26, [0.4, 1.5, 12.5], [0.1, 0, 0]), N = 72, curves = [], JOIN = new THREE.Vector3(0.7, 0.1, 0);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.3, 96).rotateZ(Math.PI / 2), steel); plate.position.x = -4.25;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.07, 12, 96).rotateY(Math.PI / 2), steel); rim.position.x = -4.1; s.scene.add(plate, rim);
      const w = new THREE.Vector3();
      for (let i = 0; i < N; i++) {
        const ring = i < 14 ? 0.55 : i < 38 ? 0.95 : 1.38, n = i < 14 ? 14 : i < 38 ? 24 : 34, a = (i < 14 ? i : i < 38 ? i - 14 : i - 38) / n * Math.PI * 2, y = Math.cos(a) * ring, z = Math.sin(a) * ring;
        curves.push((u, p) => { const k = ease(u); return p.set(-4.1 + 4.8 * u, JOIN.y + (y - JOIN.y) * (1 - k) + 0.02 * Math.cos(a) * k, z * (1 - k) + 0.02 * Math.sin(a) * k); });
      }
      const fil = threads(curves, 0.0135, { hot: 0.42 }); s.scene.add(fil);
      const cop = pkg(1.32, 2.5), turn = new THREE.Group(); turn.add(cop); cop.rotation.x = Math.PI / 2; turn.position.set(3.55, -0.35, 0); 
      const tilt = new THREE.Group(); tilt.add(turn); s.scene.add(tilt);
      // the yarn from the joining point, moving from side to side
      const yarnM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fbfe8, emissiveIntensity: 0.35, roughness: 0.4 });
      const yarn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1, 10), yarnM), up = new THREE.Vector3(0, 1, 0), to = new THREE.Vector3(); s.scene.add(yarn);
      s.move = t => {
        fil.userData.t.value = t; cop.rotation.y = -t * 1.1;
        const z = Math.asin(Math.sin(t * 1.3)) / (Math.PI / 2) * 1.1; to.set(3.35, 0.965, z); w.subVectors(to, JOIN);
        yarn.position.copy(JOIN).addScaledVector(w, 0.5); yarn.scale.y = w.length(); yarn.quaternion.setFromUnitVectors(up, w.normalize());
      };
      turn.rotation.y = 0; s.camera.position.set(-2.4, 2.2, 12.4); s.camera.lookAt(0.15, -0.02, 0); s.wide = 10.6; return s;
    },
    // a heap of chips
    chips() {
      const s = stage(30, [0, 2.6, 5.6], [0, 0.42, 0]), M = 230, R = 0.15, at = [];
      for (let i = 0; i < M; i++) { let best = null; for (let k = 0; k < 14; k++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 1.55, x = Math.cos(a) * d, z = Math.sin(a) * d; let y = R; for (const q of at) { const h = (q.x - x) ** 2 + (q.z - z) ** 2, c = 4 * R * R * 0.8; if (h < c) y = Math.max(y, q.y + Math.sqrt(c - h)); } const cost = y + d * 0.55; if (!best || cost < best.c) best = { c: cost, x, y, z }; } at.push(best); }
      const g = new THREE.CapsuleGeometry(0.105, 0.1, 6, 18); g.scale(1, 1, 0.78);
      const m = new THREE.MeshPhysicalMaterial({ color: 0xf3f7ff, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.25 }), FALL = 9, inst = new THREE.InstancedMesh(g, m, M + FALL), turn = new THREE.Group();
      const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
      at.forEach((o, i) => { q.setFromEuler(e.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3)); inst.setMatrixAt(i, mt.compose(p.set(o.x, o.y, o.z), q, one)); });
      for (let i = 0; i < M + FALL; i++) inst.setColorAt(i, c.setHSL(0.6, 0.35, 0.86 + rnd() * 0.12));
      const drops = Array.from({ length: FALL }, (_, i) => ({ o: i / FALL, x: (rnd() - 0.5) * 0.7, z: (rnd() - 0.5) * 0.7, a: rnd() * 6, b: rnd() * 6 }));
      turn.add(inst); s.scene.add(turn);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(2.3, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main(){ float d = length(v - .5) * 2.; gl_FragColor = vec4(.05, .16, .36, .3 * (1. - smoothstep(.45, 1., d))); }' })); sh.position.y = 0.01; s.scene.add(sh);
      s.move = t => { turn.rotation.y = t * 0.16; drops.forEach((d, i) => { const u = (d.o + t * 0.28) % 1, y = 3.3 - 2.55 * u * u; q.setFromEuler(e.set(d.a + t * 2, d.b + t * 1.4, 0)); inst.setMatrixAt(M + i, mt.compose(p.set(d.x * (0.5 + u), y, d.z * (0.5 + u)), q, one)); }); inst.instanceMatrix.needsUpdate = true; };
      return s;
    },
    // filaments leave the holes of the Spinneret
    filament() {
      const s = stage(30, [2.2, -0.75, 5.6], [0, 0.02, 0]), curves = [], holes = [];
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.34, 96), steel); plate.position.y = 1.35;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 12, 96).rotateX(Math.PI / 2), steel); lip.position.y = 1.2; s.scene.add(plate, lip);
      for (const [r, n] of [[0.35, 8], [0.7, 16], [1.05, 24], [1.32, 30]]) for (let i = 0; i < n; i++) { const a = (i + (n % 16 ? 0.5 : 0)) / n * Math.PI * 2; holes.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const dot = new THREE.InstancedMesh(new THREE.CircleGeometry(0.046, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a1f, toneMapped: false }), holes.length), mt = new THREE.Matrix4();
      holes.forEach(([x, z], i) => { dot.setMatrixAt(i, mt.makeTranslation(x, 1.178, z)); curves.push((u, p) => { const k = 1 - 0.42 * ease(u); return p.set(x * k, 1.18 - 3.6 * u, z * k); }); });
      const f = threads(curves, 0.017, { hot: 0.5, color: 0x9fc0ee }); s.scene.add(dot, f); s.move = t => { f.userData.t.value = t; s.scene.rotation.y = Math.sin(t * 0.25) * 0.35; }; return s;
    },
    // a yarn close up: many filaments side by side, held together at the knots
    yarn() {
      const s = stage(30, [0, 1.1, 6], [0, 0, 0]), curves = [], KNOT = 1.9;
      for (let i = 0; i < 46; i++) {
        const r = Math.sqrt((i + 0.5) / 46) * 0.62, a = i * 2.39996, w = rnd() * 6.3;
        curves.push((u, p) => { const x = -3.6 + 7.2 * u, d = Math.abs(((x + KNOT * 10.5) % KNOT) - KNOT / 2) / (KNOT / 2), open = 0.3 + 0.7 * ease(d * 1.25), b = a + x * 0.45 + (1 - open) * 1.4; return p.set(x, Math.cos(b) * r * open + Math.sin(x * 2 + w) * 0.03 * open, Math.sin(b) * r * open); });
      }
      const f = threads(curves, 0.05, { seg: 150, color: 0xb9d2f7 }), g = new THREE.Group(); g.add(f); g.rotation.z = 0.2; s.scene.add(g); s.move = t => { f.userData.t.value = t * 0.7; g.rotation.x = t * 0.22; }; return s;
    },
  };

  const views = spots.map(cv => { const v = { cv, ctx: cv.getContext('2d'), on: false, ...make[cv.dataset.pfy3d]() }; v.fov = v.camera.fov; return v; });
  const draw = (v, t) => {
    const k = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2), w = Math.round(v.cv.clientWidth * k), h = Math.round(v.cv.clientHeight * k); if (!w || !h) return;
    if (v.cv.width !== w || v.cv.height !== h) { v.cv.width = w; v.cv.height = h; }
    const size = renderer.getSize(new THREE.Vector2()); if (size.x < w || size.y < h) renderer.setSize(Math.max(size.x, w), Math.max(size.y, h), false);
    const H = renderer.domElement.height; renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true);
    v.camera.aspect = w / h;
    if (v.wide) { const d = v.camera.position.length(); v.camera.fov = Math.max(v.fov * 0.62, 2 * Math.atan(v.wide / 2 / d / v.camera.aspect) * 180 / Math.PI); } // the whole picture fits the width
    v.camera.updateProjectionMatrix(); v.move(t); renderer.clear(); renderer.render(v.scene, v.camera);
    v.ctx.clearRect(0, 0, w, h); v.ctx.drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
  };
  const seen = new IntersectionObserver(es => { for (const e of es) { const v = views.find(x => x.cv === e.target); v.on = e.isIntersecting; if (calm && v.on) draw(v, 1.2); } }, { rootMargin: '80px' });
  views.forEach(v => seen.observe(v.cv));
  document.documentElement.classList.add('has-pfy3d');
  if (calm) addEventListener('resize', () => views.forEach(v => v.on && draw(v, 1.2)));
  else renderer.setAnimationLoop(ms => { for (const v of views) if (v.on) draw(v, ms / 1000); });
}
