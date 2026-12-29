// Simple 3D models of the products made from the yarn (Application section of pfy.html).
// Generic shapes drawn for illustration: not to scale, no brand, not taken from any product drawing.
// makeUses(THREE) returns get(key, hex): a group centred on the origin that fits a sphere of radius 2.15.

export function makeUses(THREE) {
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  const mat = (color, roughness = .6, metalness = 0, more) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const steel = mat(0xaab2bb, .28, 1), dark = mat(0x23272d, .55), black = mat(0x16181b, .7), wood = mat(0xb98a54, .8), rubber = mat(0x1d1f22, .85);
  const add = (g, geo, m, p, r, s) => { const o = new THREE.Mesh(geo, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); g.add(o); return o; };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  // woven belt: fine ribs along the belt with a crossing weave
  const weave = canvas(64, 64, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(0,0,0,.26)' : 'rgba(0,0,0,.05)'; g.fillRect(i * 8, j * 8, 7, 7); } });
  const braid = back => canvas(128, 128, (g, w) => { g.fillStyle = back; g.fillRect(0, 0, w, w); g.lineWidth = 11; for (const [c, d] of [['#d9d7cf', 1], ['#f7f6f1', -1]]) { g.strokeStyle = c; for (let k = -2; k < 5; k++) { g.beginPath(); g.moveTo(-10, k * 64 - d * 10); g.lineTo(w + 10, k * 64 + d * (w + 10)); g.stroke(); } } });
  const cloth = hex => mat(hex, .75, 0, { map: weave });

  // flat belt that follows a curve in the xy plane; its width lies along z
  function belt(curve, width, thick, m, n = 120) {
    const pos = [], uv = [], idx = [], closed = curve.closed, len = curve.getLength();
    for (let i = 0; i <= n; i++) {
      const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), nx = -t.y, ny = t.x, k = Math.hypot(nx, ny) || 1;
      for (const [s, z] of [[1, -1], [1, 1], [1, 1], [-1, 1], [-1, 1], [-1, -1], [-1, -1], [1, -1]]) pos.push(p.x + nx / k * s * thick / 2, p.y + ny / k * s * thick / 2, p.z + z * width / 2);
      for (let f = 0; f < 4; f++) { const w = f % 2 ? thick : width; uv.push(i / n * len * 3, 0, i / n * len * 3, w * 3); }
      if (i < n) for (let f = 0; f < 4; f++) { const a = i * 8 + f * 2, b = a + 8; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    if (!closed) { idx.push(0, 4, 2, 0, 6, 4); const e = n * 8; idx.push(e, e + 2, e + 4, e, e + 4, e + 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mm = m.clone(); mm.side = THREE.DoubleSide; return new THREE.Mesh(g, mm);
  }
  // twisted rope: strands wound around a centre line
  function rope(g, curve, R, m, strands = 3, pitch = R * 7, closed = false) {
    const len = curve.getLength(), n = Math.min(900, Math.ceil(len / (pitch / 12))), fr = curve.computeFrenetFrames(n, closed), P = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(i / n)), r = strands > 3 ? R * .42 : R * .54;
    for (let s = 0; s < strands; s++) {
      const pts = P.map((p, i) => { const a = i / n * Math.round(len / pitch) * Math.PI * 2 + s / strands * Math.PI * 2; return p.clone().addScaledVector(fr.normals[i], Math.cos(a) * (R - r)).addScaledVector(fr.binormals[i], Math.sin(a) * (R - r)); });
      add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 7), m);
    }
  }
  const tube = (g, pts, r, m, closed) => { const c = C(pts); c.closed = !!closed; return add(g, new THREE.TubeGeometry(c, 110, r, 12, !!closed), m); };
  // diamond net over a surface f(u, v)
  function net(g, f, nu, nv, r, m, wrap = true) {
    const edges = [], at = (i, j) => f((i + (j % 2) / 2) / nu, j / nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const d of [0, 1]) { const k = i + (j % 2 ? d : d - 1); if (!wrap && (k < 0 || k > nu - (j % 2 ? 0 : 1))) continue; edges.push([at(i, j), at(k, j + 1)]); }
    const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 6), m, edges.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1);
    edges.forEach(([a, b], i) => { const d = b.clone().sub(a), l = d.length(); q.setFromUnitVectors(up, d.normalize()); o.setMatrixAt(i, M.compose(a.clone().add(b).multiplyScalar(.5), q, V(1, l, 1))); });
    g.add(o);
    return o;
  }
  // lifting hook with its eye; the load hangs at y = 0
  function hook(g, y) {
    const h = new THREE.Group(); h.position.y = y; g.add(h);
    tube(h, [[0, .95], [0, .7], [.02, .52], [.2, .34], [.24, .12], [.08, -.06], [-.14, -.05], [-.27, .1], [-.27, .24]], .075, steel);
    add(h, new THREE.TorusGeometry(.17, .06, 12, 28), steel, [0, 1.12, 0]);
    return h;
  }
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const soft = (w, h, d, r) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(d * .3, r * .6), e = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b * .8, bevelSegments: 4, curveSegments: 10 }); e.translate(0, 0, -d / 2 + b); return e; };
  const carabiner = (g, p, rz, s = 1) => { const h = new THREE.Group(); h.position.set(...p); h.rotation.z = rz; h.scale.setScalar(s); g.add(h); tube(h, [[-.2, -.5], [.2, -.5], [.34, -.3], [.34, .3], [.16, .56], [-.12, .56], [-.3, .3], [-.3, -.3]], .06, steel, true); add(h, new THREE.CylinderGeometry(.085, .085, .42, 16), mat(0xd23b2f, .4, .3), [.345, 0, 0]); };

  const MAKE = {
    seatbelt(g, m) {
      const seat = mat(0x4b525c, .85), trim = mat(0x343a42, .85);
      add(g, soft(1.7, 2.3, .42, .3), seat, [0, .75, -.55], [-.16, 0, 0]); add(g, soft(1.1, 1.75, .1, .2), trim, [0, .7, -.31], [-.16, 0, 0]);
      add(g, soft(.85, .55, .32, .2), seat, [0, 2.2, -.8], [-.16, 0, 0]); for (const x of [-.2, .2]) add(g, new THREE.CylinderGeometry(.035, .035, .4, 8), steel, [x, 1.9, -.74]);
      add(g, soft(1.8, 1.75, .45, .3), seat, [0, -.5, .35], [Math.PI / 2 - .06, 0, 0]);
      const strap = (a, b, c, w) => { const n = 40, cv = new THREE.QuadraticBezierCurve3(V(...a), V(...b), V(...c)), pos = [], uv = [], ix = [], L = cv.getLength(); for (let i = 0; i <= n; i++) { const p = cv.getPoint(i / n), t = cv.getTangent(i / n), s = V(0, .15, 1).cross(t).normalize().multiplyScalar(w / 2); pos.push(...p.clone().add(s).toArray(), ...p.clone().sub(s).toArray()); uv.push(i / n * L * 3, 0, i / n * L * 3, w * 3); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; add(g, q, mm); };
      strap([-.78, 1.95, -.5], [-.1, .95, .35], [.8, -.12, .0], .24); strap([-.98, -.2, -.15], [-.1, .2, .75], [.8, -.12, .02], .24);
      add(g, soft(.22, .42, .14, .05), black, [.93, -.3, .0], [0, 0, -.5]); add(g, box(.13, .1, .05), mat(0xd8261c, .4), [.87, -.17, .07], [0, 0, -.5]);
    },
    sling(g, m) {
      add(g, box(2.3, 1.05, 1.3), wood, [0, -1.2, 0]);
      for (const y of [-1.52, -1.2, -.88]) add(g, box(2.34, .035, 1.34), mat(0x7c5730, .9), [0, y + .16, 0]);
      hook(g, 1.0);
      for (const z of [-.32, .32]) { const c = new THREE.CurvePath(), P = [[0, 1.0, 0], [1.2, -.64, z], [1.2, -1.76, z], [-1.2, -1.76, z], [-1.2, -.64, z], [0, 1.0, 0]].map(p => V(...p)); for (let i = 1; i < P.length; i++) c.add(new THREE.LineCurve3(P[i - 1], P[i])); g.add(belt(c, .3, .05, m, 200)); }
    },
    accessory(g, m) {
      const c = C([[0, -.62, 0], [1.1, -.5, 0], [1.65, 0, 0], [1.1, .5, 0], [0, .62, 0], [-1.1, .5, 0], [-1.65, 0, 0], [-1.1, -.5, 0]]); c.closed = true;
      const b = new THREE.Group(); b.rotation.x = Math.PI / 2; g.add(b); b.add(belt(c, .46, .06, m, 160));
      const f = new THREE.Group(); f.position.set(0, 0, .66); g.add(f);
      add(f, soft(.62, .66, .2, .1), black, [-.26, 0, 0]); add(f, soft(.36, .56, .16, .08), dark, [.26, 0, 0]);
      for (const y of [-.3, .3]) add(f, soft(.3, .1, .15, .04), dark, [.02, y, .03]);
      add(f, box(.07, .6, .2), black, [.52, 0, 0]); add(f, soft(.2, .58, .16, .05), black, [-.98, 0, -.03]);
    },
    rope(g, m) {
      const P = []; for (let i = 0; i <= 150; i++) { const t = i / 150 * 5, a = t * Math.PI * 2, r = 1.25 + (Math.floor(t) % 2) * .06; P.push([Math.cos(a) * r, -.5 + t * .23, Math.sin(a) * r]); }
      P.push([1.5, .72, .5], [1.75, .3, .95], [1.9, -.35, 1.1], [1.75, -.55, 1.5]);
      rope(g, C(P), .125, m);
    },
    resinhose(g) {
      const P = []; for (let i = 0; i <= 130; i++) { const t = i / 130 * 4, a = t * Math.PI * 2; P.push([Math.cos(a) * 1.3, -.55 + t * .3, Math.sin(a) * 1.3]); }
      P.push([1.45, .75, .55], [1.65, .7, 1.2]);
      const t = braid('#3f9fd6'); t.repeat.set(70, 2);
      add(g, new THREE.TubeGeometry(C(P), 420, .15, 14), new THREE.MeshPhysicalMaterial({ map: t, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 }));
      const n = new THREE.Group(); n.position.set(1.7, .68, 1.36); n.rotation.set(1.45, 0, -.2); g.add(n);
      add(n, new THREE.CylinderGeometry(.2, .2, .28, 20), mat(0xf0a51e, .4)); add(n, new THREE.CylinderGeometry(.09, .16, .5, 20), mat(0x2f3740, .4), [0, .38, 0]);
    },
    rubberhose(g) {
      const h = new THREE.Group(); h.rotation.z = Math.PI / 2; g.add(h); const t = braid('#8d8a80'); t.repeat.set(6, 3);
      const pipe = (ro, ri, y0, y1, m) => add(h, new THREE.LatheGeometry([[ri, y0], [ro, y0], [ro, y1], [ri, y1], [ri, y0]].map(p => new THREE.Vector2(...p)), 48), m);
      pipe(.78, .62, -1.9, .35, mat(0x1d1f22, .8, 0, { side: THREE.DoubleSide })); pipe(.64, .52, -1.88, 1.15, mat(0xffffff, .7, 0, { map: t, side: THREE.DoubleSide })); pipe(.53, .4, -1.86, 1.95, mat(0x33373c, .8, 0, { side: THREE.DoubleSide }));
      for (const y of [-1.35, -.75, -.15]) add(h, new THREE.TorusGeometry(.785, .018, 8, 48), mat(0x3a3e44, .7), [0, y, 0], [Math.PI / 2, 0, 0]);
    },
    fishingnet(g, m) {
      const f = (u, v) => { const a = u * Math.PI * 2, r = 1.55 * Math.pow(Math.cos(v * Math.PI / 2 * .97), .62); return V(Math.cos(a) * r, 1.05 - v * 2.5, Math.sin(a) * r); };
      net(g, f, 22, 17, .021, m); add(g, new THREE.TorusGeometry(1.55, .055, 10, 64), m, [0, 1.05, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(g, new THREE.SphereGeometry(.17, 18, 12), mat(0xf0761e, .4), [Math.cos(a) * 1.55, 1.08, Math.sin(a) * 1.55], [0, -a, 0], [.8, .8, 1.25]); }
      [[.1, -.45, .15, .4, 0x8fb1c9], [-.35, -.05, -.2, 2.2, 0xb9c6cf], [.35, .2, -.1, -.7, 0x7fa6c4]].forEach(([x, y, z, r, c]) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.set(.2, r, .25); g.add(q); const s = mat(c, .3, .4); add(q, new THREE.SphereGeometry(.4, 20, 14), s, null, null, [1, .42, .24]); add(q, new THREE.ConeGeometry(.2, .3, 4), s, [-.48, 0, 0], [0, 0, -Math.PI / 2], [1, 1, .25]); add(q, new THREE.SphereGeometry(.035, 8, 8), black, [.27, .05, .085]); });
    },
    shorenet(g, m) {
      const f = (u, v) => { const a = u * Math.PI * 2, t = v * Math.PI, r = 1.5 * Math.pow(Math.sin(t), .75) + .03; return V(Math.cos(a) * r, .05 + Math.cos(t) * (v < .5 ? 1.0 : .72), Math.sin(a) * r); };
      let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, stones = [0x9aa0a4, 0x7f868c, 0xaca59a, 0x8c8f8d].map(c => mat(c, .95, 0, { flatShading: true }));
      for (let i = 0; i < 95; i++) { const u = rnd(), v = .1 + rnd() * .82, p = f(u, v).multiplyScalar(i < 78 ? .84 : .5), k = .27 + rnd() * .1; add(g, new THREE.IcosahedronGeometry(k, 1), stones[i % 4], p.toArray(), [rnd() * 6, rnd() * 6, 0], [1, .75 + rnd() * .3, .9]); }
      net(g, f, 18, 14, .026, m); add(g, new THREE.TorusGeometry(.2, .05, 10, 28), steel, [0, 1.3, 0]); add(g, new THREE.CylinderGeometry(.13, .22, .2, 14), m, [0, 1.06, 0]);
      const w = new THREE.CircleGeometry(2.25, 60, 0), sea = new THREE.RingGeometry(0, 2.25, 60, 14); w.dispose(); const p = sea.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4 + p.getY(i) * 1.5) * .045); sea.computeVertexNormals();
      add(g, sea, mat(0x3b93cf, .12, .1, { transparent: true, opacity: .8, side: THREE.DoubleSide }), [0, -.52, 0], [-Math.PI / 2, 0, 0]);
    },
    safetyrope(g, m) {
      rope(g, C([[-1.35, .55, 0], [-1.2, -.2, .15], [-.75, -1.0, .1], [0, -1.35, -.1], [.75, -1.0, -.1], [1.2, -.2, .1], [1.35, .55, 0]]), .115, m);
      for (const x of [-1.35, 1.35]) { const e = C([[x, .5, 0], [x - .17, .78, 0], [x, 1.02, 0], [x + .17, .78, 0]]); e.closed = true; rope(g, e, .09, m, 3, .5, true); add(g, new THREE.CylinderGeometry(.15, .15, .42, 18), black, [x, .38, 0]); carabiner(g, [x, 1.38, 0], 0, .95); }
    },
    roundsling(g, m) {
      hook(g, 1.35);
      const c = C([[0, 1.3, 0], [.42, 1.05, 0], [.78, 0, 0], [.72, -1.2, 0], [0, -1.75, 0], [-.72, -1.2, 0], [-.78, 0, 0], [-.42, 1.05, 0]]); c.closed = true;
      const t = weave.clone(); t.needsUpdate = true; t.repeat.set(60, 6); const mm = m.clone(); mm.map = t;
      const o = add(g, new THREE.TubeGeometry(c, 180, .15, 16, true), mm); o.scale.z = 1.6;
      add(g, box(.36, .5, .54), mat(0xf4f4f0, .7), [.78, -.35, 0], [0, 0, .02]); add(g, box(.365, .1, .545), mat(0x0d4fb0, .6), [.78, -.22, 0], [0, 0, .02]);
    },
    sewing(g, m) {
      const base = mat(0xd9dde2, .4), t = braid('#cfcdc6'); t.repeat.set(8, 14);
      add(g, new THREE.CylinderGeometry(.42, .92, 2.3, 48), mat(0xffffff, .55, 0, { map: t }), [-.35, 0, 0]); add(g, new THREE.CylinderGeometry(.24, .3, .3, 24), base, [-.35, 1.28, 0]); add(g, new THREE.CylinderGeometry(1.02, 1.02, .12, 48), base, [-.35, -1.2, 0]);
      const n = new THREE.Group(); n.position.set(1.25, .1, .5); n.rotation.z = -.22; g.add(n); add(n, new THREE.CylinderGeometry(.055, .012, 2.5, 12), steel); add(n, new THREE.TorusGeometry(.085, .028, 8, 20), steel, [0, 1.32, 0], null, [.7, 1.5, 1]);
      tube(g, [[.3, -.6, .6], [.7, -1.0, .8], [1.1, -.6, .85], [1.2, .5, .7], [1.53, 1.38, .5], [1.75, .9, .35], [1.8, .1, .3]], .024, mat(0xe9593a, .6));
    },
    heavyrope(g, m) {
      const iron = mat(0x3c444d, .5, .6); add(g, new THREE.CylinderGeometry(.62, .68, 1.9, 40), iron, [0, -.1, 0]); add(g, new THREE.CylinderGeometry(.88, .8, .28, 40), iron, [0, .98, 0]); add(g, box(2.3, .22, 1.9), iron, [0, -1.14, 0]);
      for (const x of [-.95, .95]) for (const z of [-.75, .75]) add(g, new THREE.CylinderGeometry(.1, .1, .12, 6), steel, [x, -1, z]);
      const P = [[-2.1, -.95, 1.5], [-1.5, -.85, 1.25], [-.75, -.72, 1.0]]; for (let i = 6; i <= 66; i++) { const a = -Math.PI * 1.5 + i / 20 * -Math.PI * 2 * -1, y = -.68 + (i - 6) / 60 * 1.12; P.push([Math.cos(a + 2.1) * .86, y, Math.sin(a + 2.1) * .86]); }
      const e = P[P.length - 1], a = Math.atan2(e[2], e[0]) + .5; P.push([Math.cos(a) * 1.15, .4, Math.sin(a) * 1.15], [Math.cos(a + .25) * 1.75, .0, Math.sin(a + .25) * 1.75], [Math.cos(a + .35) * 2.1, -.6, Math.sin(a + .35) * 2.1]);
      rope(g, C(P), .19, m, 4, 1.2);
    },
    starterrope(g, m) {
      const h = new THREE.Group(); h.position.y = 1.15; g.add(h); add(h, soft(1.9, .48, .5, .2), black); add(h, soft(.5, .4, .42, .1), black, [0, -.36, 0]); for (const x of [-.6, -.3, .3, .6]) add(h, box(.05, .5, .56), dark, [x, 0, 0]);
      const P = [[0, .7, 0], [0, .2, 0], [.05, -.25, 0]]; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5 + .4, r = .55 + i / 60 * .42; P.push([Math.sin(a) * r, -1.0 + Math.cos(a) * r * .55, .1 + i / 60 * .25]); }
      rope(g, C(P), .062, m, 3, .4);
    },
    airbag(g, m) {
      add(g, new THREE.TorusGeometry(1.6, .13, 18, 80), black, [0, 0, -.2]); for (const r of [0, Math.PI, -Math.PI / 2]) add(g, box(1.5, .3, .12), dark, [Math.cos(r) * .8, Math.sin(r) * .8, -.32], [0, 0, r]);
      add(g, new THREE.CylinderGeometry(.13, .13, .9, 20), steel, [0, 0, -.8], [Math.PI / 2, 0, 0]);
      const s = new THREE.SphereGeometry(1.32, 64, 40), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), r = Math.hypot(x, y) / 1.32; p.setXYZ(i, x * (1 + .025 * Math.cos(a * 12) * r ** 4), y * (1 + .025 * Math.cos(a * 12) * r ** 4), p.getZ(i) * .55); } s.computeVertexNormals();
      const t = weave.clone(); t.needsUpdate = true; t.repeat.set(40, 24); const mm = m.clone(); mm.map = t; add(g, s, mm, [0, 0, .42]);
      add(g, new THREE.TorusGeometry(.62, .016, 8, 64), mat(0xc9ccd0, .8), [0, 0, 1.06]);
    },
    bicycle(g, m) {
      const w = new THREE.Group(); g.add(w); const gap = 1.15, t = braid('#a9a79f'); t.repeat.set(9, 3);
      add(w, new THREE.TorusGeometry(1.72, .17, 18, 110, Math.PI * 2 - gap), rubber, null, [0, 0, 1.0]);
      add(w, new THREE.TorusGeometry(1.72, .145, 18, 40, gap + .1), mat(0xffffff, .7, 0, { map: t }), null, [0, 0, 1.0 - gap - .05]); // the yarn fabric under the rubber
      const kn = new THREE.InstancedMesh(box(.07, .06, .2), rubber, 70), M = new THREE.Matrix4(); for (let i = 0; i < 70; i++) { const a = 1.03 + i / 70 * (Math.PI * 2 - gap - .05); M.makeRotationZ(a).setPosition(Math.cos(a) * 1.885, Math.sin(a) * 1.885, 0); kn.setMatrixAt(i, M); } w.add(kn);
      add(w, new THREE.TorusGeometry(1.52, .055, 12, 90), steel); add(w, new THREE.CylinderGeometry(.13, .13, .5, 20), steel, null, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, z = i % 2 ? .18 : -.18, b = a + (i % 4 < 2 ? .35 : -.35), A = V(Math.cos(b) * .13, Math.sin(b) * .13, z), B = V(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0), d = B.clone().sub(A), l = d.length(), o = add(w, new THREE.CylinderGeometry(.011, .011, l, 5), steel, A.clone().add(B).multiplyScalar(.5).toArray()); o.quaternion.setFromUnitVectors(V(0, 1), d.normalize()); }
    },
  };
  const made = new Map();
  return (key, hex) => {
    const id = key + hex; if (made.has(id)) return made.get(id);
    const inner = new THREE.Group(), out = new THREE.Group(); MAKE[key](inner, cloth(hex));
    inner.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(inner).getCenter(new THREE.Vector3()), v = new THREE.Vector3(), M = new THREE.Matrix4(); let far = 0;
    inner.traverse(o => {
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); far = Math.max(far, v.setFromMatrixPosition(M).distanceTo(c)); }
      else if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) far = Math.max(far, v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).distanceTo(c)); }
    });
    const k = 2.15 / far;
    inner.scale.setScalar(k); inner.position.copy(c).multiplyScalar(-k); out.add(inner); out.visible = false; made.set(id, out); return out;
  };
}
