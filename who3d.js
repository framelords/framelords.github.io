// Real-time chrome 3D icons for the "С кем я работаю" cards
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const chrome = () => new THREE.MeshPhysicalMaterial({ color: 0xf2f6fc, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 2.2 });
const blueChrome = () => new THREE.MeshPhysicalMaterial({ color: 0x6fa8ff, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 2.4 });
const darkMetal = () => new THREE.MeshPhysicalMaterial({ color: 0x1c2333, metalness: 0.9, roughness: 0.35 });

function bubble() {
  const g = new THREE.Group();
  const w = 2.3, h = 1.5, r = 0.62, x0 = -w / 2, y0 = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + 0.95, y0);
  s.quadraticCurveTo(x0 + 0.62, y0 - 0.2, x0 + 0.28, y0 - 0.52);   // smooth tail
  s.quadraticCurveTo(x0 + 0.42, y0 - 0.18, x0 + 0.42, y0 + 0.02);
  s.quadraticCurveTo(x0, y0 + 0.02, x0, y0 + r);
  s.lineTo(x0, y0 + h - r);
  s.quadraticCurveTo(x0, y0 + h, x0 + r, y0 + h);
  s.lineTo(x0 + w - r, y0 + h);
  s.quadraticCurveTo(x0 + w, y0 + h, x0 + w, y0 + h - r);
  s.lineTo(x0 + w, y0 + r);
  s.quadraticCurveTo(x0 + w, y0, x0 + w - r, y0);
  s.lineTo(x0 + r, y0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.16, bevelSegments: 18, curveSegments: 48 });
  geo.translate(0, 0.12, -0.15);
  g.add(new THREE.Mesh(geo, chrome()));
  const dotM = blueChrome();
  const dots = [];
  [-0.6, 0, 0.6].forEach((x) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.19, 48, 48), dotM);
    d.position.set(x, 0.12, 0.38);
    d.scale.z = 0.6;
    g.add(d); dots.push(d);
  });
  g.userData.dots = dots;
  g.scale.setScalar(0.88); g.position.y = 0.08;
  return g;
}

function girl() {
  // extruded "flat icon" girl: long hair, side fringe, ears, smile, glasses, top
  const g = new THREE.Group();
  const ext = (shape, depth, bevel, mat, z) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 8, curveSegments: 48 });
    const m = new THREE.Mesh(geo, mat); m.position.z = z; g.add(m); return m;
  };
  const silver = chrome();
  const hair = new THREE.MeshPhysicalMaterial({ color: 0x2a62f0, metalness: 0.45, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.9 });
  const top = blueChrome(); top.color.set(0x9cc6ff); top.roughness = 0.3;
  const ink = new THREE.MeshPhysicalMaterial({ color: 0x0d1220, metalness: 0.6, roughness: 0.3, clearcoat: 1 });

  // long hair behind (longer on the right)
  const hb = new THREE.Shape();
  hb.moveTo(-0.72, 0.3); hb.absarc(0, 0.3, 0.72, Math.PI, 0, true);
  hb.lineTo(0.72, -0.95); hb.quadraticCurveTo(0.72, -1.08, 0.6, -1.08); hb.lineTo(0.46, -1.08); hb.lineTo(0.46, -0.32);
  hb.lineTo(-0.56, -0.32); hb.quadraticCurveTo(-0.72, -0.32, -0.72, -0.12); hb.lineTo(-0.72, 0.3);
  ext(hb, 0.3, 0.06, hair, -0.3);
  // shoulders / top
  const sh = new THREE.Shape();
  sh.moveTo(-0.95, -1.22); sh.absellipse(0, -1.22, 0.95, 0.62, Math.PI, 0, true); sh.lineTo(-0.95, -1.22);
  ext(sh, 0.26, 0.08, top, -0.12);
  // neck
  const nk = new THREE.Shape(); nk.moveTo(-0.16, -0.75); nk.lineTo(0.16, -0.75); nk.lineTo(0.16, -0.2); nk.lineTo(-0.16, -0.2); nk.lineTo(-0.16, -0.75);
  ext(nk, 0.2, 0.05, silver, -0.08);
  // collar
  const col = new THREE.Shape();
  col.moveTo(-0.3, -0.6); col.quadraticCurveTo(0, -0.95, 0.3, -0.6); col.lineTo(0.22, -0.6); col.quadraticCurveTo(0, -0.84, -0.22, -0.6); col.lineTo(-0.3, -0.6);
  ext(col, 0.06, 0.03, silver, 0.2);
  // ears + face
  [-0.47, 0.47].forEach((x) => { const e = new THREE.Shape(); e.absarc(x, 0.12, 0.1, 0, Math.PI * 2, false); ext(e, 0.14, 0.05, silver, -0.04); });
  const face = new THREE.Shape(); face.absellipse(0, 0.18, 0.47, 0.54, 0, Math.PI * 2, false);
  ext(face, 0.26, 0.1, silver, 0);
  // side fringe
  const fr = new THREE.Shape();
  fr.moveTo(-0.565, 0.0); fr.absarc(0, 0.2, 0.6, Math.PI + 0.34, -0.25, true);
  fr.lineTo(0.56, -0.18);
  fr.quadraticCurveTo(0.47, -0.08, 0.41, 0.05);   // right locks
  fr.quadraticCurveTo(0.36, 0.0, 0.31, 0.15);
  fr.quadraticCurveTo(0.22, 0.17, 0.12, 0.25);
  fr.quadraticCurveTo(0.07, 0.2, 0.0, 0.29);
  fr.quadraticCurveTo(-0.12, 0.3, -0.24, 0.35);
  fr.quadraticCurveTo(-0.34, 0.3, -0.4, 0.2);    // left side lock down the cheek
  fr.quadraticCurveTo(-0.44, 0.06, -0.47, -0.06);
  fr.quadraticCurveTo(-0.53, -0.04, -0.565, 0.0);
  ext(fr, 0.4, 0.06, hair, -0.02);
  // eyes, smile
  [-0.17, 0.17].forEach((x) => { const e = new THREE.Shape(); e.absarc(x, 0.08, 0.045, 0, Math.PI * 2, false); ext(e, 0.02, 0.015, ink, 0.37); });
  const sm = new THREE.Shape(); sm.absarc(0, -0.08, 0.12, Math.PI * 1.1, Math.PI * 1.9, false); sm.absarc(0, -0.08, 0.08, Math.PI * 1.9, Math.PI * 1.1, true);
  ext(sm, 0.02, 0.015, ink, 0.37);
  // glasses
  [-0.18, 0.18].forEach((x) => {
    const o = new THREE.Shape(); o.absarc(x, 0.08, 0.15, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(x, 0.08, 0.11, 0, Math.PI * 2, true); o.holes.push(h);
    ext(o, 0.03, 0.02, ink, 0.42);
  });
  const br = new THREE.Shape(); br.moveTo(-0.04, 0.1); br.lineTo(0.04, 0.1); br.lineTo(0.04, 0.13); br.lineTo(-0.04, 0.13); br.lineTo(-0.04, 0.1);
  ext(br, 0.03, 0.015, ink, 0.42);

  g.position.y = 0.12;
  g.scale.setScalar(1.05);
  return g;
}

function mic() {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.75, 16, 48), chrome());
  head.position.y = 0.45;
  g.add(head);
  const ringM = darkMetal();
  [0.2, 0.38, 0.56, 0.74].forEach((y) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.028, 12, 64), ringM);
    t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t);
  });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.12, 64), blueChrome());
  band.position.y = 0.02; g.add(band);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 24, 80, Math.PI), chrome());
  yoke.rotation.z = Math.PI; yoke.position.y = 0.3; g.add(yoke);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 24), chrome());
  stem.position.y = -0.62; g.add(stem);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.12, 64), chrome());
  base.position.y = -0.92; g.add(base);
  g.position.y = 0.1;
  return g;
}

function chart() {
  const g = new THREE.Group();
  const m = chrome();
  [[-0.62, 0.75], [0, 1.15], [0.62, 1.65]].forEach(([x, hgt]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.44, hgt, 0.44, 5, 0.07), m);
    b.position.set(x, -0.95 + hgt / 2, 0);
    g.add(b);
  });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, -0.05, 0.4), new THREE.Vector3(-0.4, 0.15, 0.45),
    new THREE.Vector3(0.2, 0.55, 0.45), new THREE.Vector3(0.78, 1.05, 0.4),
  ]);
  const am = blueChrome();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.07, 16, false), am));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 32), am);
  const end = curve.getPoint(1), tan = curve.getTangent(1);
  tip.position.copy(end).addScaledVector(tan, 0.12);
  tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  g.add(tip);
  g.position.y = -0.15; g.scale.setScalar(0.92);
  return g;
}

function youtube() {
  // Diamond Play Button: mirror-chrome plaque with big irregular facets + clear faceted crystal triangle
  const g = new THREE.Group();
  const w = 2.4, h = 1.7, r = 0.42, x0 = -w / 2, y0 = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const out = s.getPoints(2); if (out[0].equals(out[out.length - 1])) out.pop();
  const n = out.length, P = [];
  const face = (p1, p2, p3) => P.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rnd = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const G0 = out.map((p) => V(p.x, p.y, 0.06)), G1 = out.map((p) => V(p.x, p.y, -0.12));
  const M = out.map((p, i) => { const q = out[(i + 1) % n]; const k = 0.5 + rnd(i) * 0.22;
    return V((p.x + q.x) / 2 * k + (rnd(i + 7) - 0.5) * 0.18, (p.y + q.y) / 2 * k + (rnd(i + 3) - 0.5) * 0.18, 0.22 + rnd(i + 11) * 0.12); });
  const C = V(0.05, 0.02, 0.3), B = V(0, 0, -0.3);
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    face(G0[i], G0[i2], M[i]); face(M[i], G0[i2], M[i2]);
    face(C, M[i], M[i2]);
    face(G1[i2], G1[i], G0[i]); face(G1[i2], G0[i], G0[i2]);
    face(B, G1[i2], G1[i]);
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  body.computeVertexNormals();
  const mirror = new THREE.MeshPhysicalMaterial({ color: 0xf4f7fc, metalness: 1, roughness: 0.04, flatShading: true, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 3.4 });
  g.add(new THREE.Mesh(body, mirror));
  // crystal triangle
  const tr = new THREE.Shape();
  tr.moveTo(-0.32, -0.44); tr.lineTo(0.5, 0); tr.lineTo(-0.32, 0.44); tr.lineTo(-0.32, -0.44);
  const tg = new THREE.ExtrudeGeometry(tr, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.07, bevelSegments: 1 });
  const crystal = new THREE.MeshPhysicalMaterial({ color: 0xe6f0ff, metalness: 0.35, roughness: 0, transmission: 0.35, thickness: 0.4, ior: 2.4,
    flatShading: true, iridescence: 1, iridescenceIOR: 2.2, iridescenceThicknessRange: [200, 800], clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 4,
    emissive: 0x8fb4ff, emissiveIntensity: 0.15 });
  const play = new THREE.Mesh(tg, crystal); play.position.set(0.03, 0.01, 0.29); play.scale.setScalar(0.74); g.add(play);
  // sparkles
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const cx = cv.getContext('2d');
  const grd = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(200,220,255,.55)'); grd.addColorStop(1, 'rgba(120,160,255,0)');
  cx.fillStyle = grd; cx.fillRect(0, 0, 64, 64);
  cx.fillStyle = 'rgba(255,255,255,.9)'; cx.fillRect(31, 2, 2, 60); cx.fillRect(2, 31, 60, 2);
  const sm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  g.userData.sparkles = [[-1.05, 0.72, 0.45], [1.12, 0.5, 0.4], [0.95, -0.78, 0.45], [-0.2, 0.3, 0.5], [0.35, -0.25, 0.5]].map(([x, y, z], k) => {
    const sp = new THREE.Sprite(sm); sp.position.set(x, y, z); sp.userData.k = k; g.add(sp); return sp;
  });
  g.scale.setScalar(0.88);
  return g;
}

function rocket() {
  const g = new THREE.Group();
  const prof = [[0, -0.88], [0.3, -0.84], [0.4, -0.45], [0.43, 0.05], [0.38, 0.5], [0.24, 0.86], [0.08, 1.04], [0, 1.08]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), chrome()));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.035, 16, 64), blueChrome());
  band.rotation.x = Math.PI / 2; band.position.y = 0.46; g.add(band);
  const win = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 16, 48), blueChrome());
  win.position.set(0, 0.12, 0.41); g.add(win);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 32), darkMetal());
  glass.scale.z = 0.4; glass.position.set(0, 0.12, 0.4); g.add(glass);
  const fin = new THREE.Shape();
  fin.moveTo(0.36, -0.25); fin.quadraticCurveTo(0.72, -0.55, 0.78, -1.02); fin.lineTo(0.62, -0.98); fin.lineTo(0.3, -0.8); fin.lineTo(0.36, -0.25);
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 6 });
  fg.translate(0, 0, -0.025);
  const fm = blueChrome();
  for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(fg, fm); f.rotation.y = k * Math.PI * 2 / 3 + Math.PI / 2; g.add(f); }
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.16, 48), darkMetal());
  noz.position.y = -0.95; g.add(noz);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 32), new THREE.MeshBasicMaterial({ color: 0x7fb6ff, transparent: true, opacity: 0.85 }));
  flame.rotation.x = Math.PI; flame.position.y = -1.38; g.add(flame);
  const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  flame2.rotation.x = Math.PI; flame2.position.y = -1.24; g.add(flame2);
  g.userData.flame = [flame, flame2];
  const outer = new THREE.Group(); outer.add(g);
  g.rotation.z = -0.62; g.scale.setScalar(1.1); g.position.y = 0.05;
  outer.userData = g.userData;
  return outer;
}

function briefcase() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.1, 1.4, 0.62, 6, 0.16), chrome());
  body.position.y = -0.2; g.add(body);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.08, 0.66, 3, 0.03), blueChrome());
  lid.position.y = 0.12; g.add(lid);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 20, 64, Math.PI), blueChrome());
  handle.position.y = 0.52; g.add(handle);
  [-0.34, 0.34].forEach((x) => { const f = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.12, 0.2, 3, 0.04), blueChrome()); f.position.set(x, 0.53, 0); g.add(f); });
  const clasp = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.26, 0.12, 4, 0.05), blueChrome());
  clasp.position.set(0, 0.06, 0.34); g.add(clasp);
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.06, 0.04, 2, 0.02), darkMetal());
  slot.position.set(0, 0.04, 0.41); g.add(slot);
  g.position.y = 0.05; g.scale.setScalar(0.95);
  return g;
}

const builders = [girl, youtube, briefcase];
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

document.querySelectorAll('.who__card').forEach((card, i) => {
  const stage = card.querySelector('.who__stage');
  if (!stage || !builders[i]) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.className = 'who__gl';
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const blue = new THREE.DirectionalLight(0x3d8bff, 2.2); blue.position.set(-3, 1, -2); scene.add(blue);
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(2, 3, 4); scene.add(key);
  const front = new THREE.PointLight(0xcfe4ff, 30, 20); front.position.set(0, 1.5, 4); scene.add(front);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 6);
  const obj = builders[i]();
  const pivot = new THREE.Group(); pivot.add(obj); scene.add(pivot);

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize(); addEventListener('resize', resize);

  let mx = 0, my = 0, tx = 0, ty = 0, hover = 0, hv = 0, visible = false;
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  card.addEventListener('mouseenter', () => { hover = 1; });
  card.addEventListener('mouseleave', () => { hover = 0; tx = 0; ty = 0; });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);

  stage.classList.add('is-3d');
  const clock = new THREE.Clock();
  const t0 = i * 1.7;
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime() + t0;
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; hv += (hover - hv) * 0.05;
    const sway = reduce ? 0 : Math.sin(t * 0.55) * 0.55;
    pivot.rotation.y = sway + mx * 0.6;
    pivot.rotation.x = -0.12 + my * 0.35 + (reduce ? 0 : Math.sin(t * 0.8) * 0.05);
    pivot.position.y = reduce ? 0 : Math.sin(t * 1.1) * 0.1;
    pivot.scale.setScalar(1 + hv * 0.08);
    if (obj.userData.sparkles) obj.userData.sparkles.forEach((sp) => { const v = Math.max(0, Math.sin(t * 2.2 + sp.userData.k * 1.7)); sp.scale.setScalar(0.05 + v * v * 0.45); });
    if (obj.userData.flame && !reduce) obj.userData.flame.forEach((f, k) => { f.scale.y = 1 + Math.sin(t * 18 + k) * 0.12 + Math.sin(t * 31) * 0.06; });
    if (obj.userData.dots && !reduce) obj.userData.dots.forEach((d, k) => {
      const p = Math.max(0, Math.sin(t * 4.2 - k * 0.9));
      d.position.y = 0.12 + p * p * 0.16;
    });
    renderer.render(scene, camera);
  };
  tick();
});
