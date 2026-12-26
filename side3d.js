// Side 3D objects (clapperboard + film reel) with scroll parallax and mouse tilt
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

const chrome = () => new THREE.MeshPhysicalMaterial({ color: 0xf2f4fc, metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 2.2 });
const indigo = () => new THREE.MeshPhysicalMaterial({ color: 0x5e6bff, metalness: 0.6, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.8 });
const dark = () => new THREE.MeshPhysicalMaterial({ color: 0x151a33, metalness: 0.7, roughness: 0.3, clearcoat: 1, envMapIntensity: 1.2 });

function stripes(w, h, d, n) {
  const g = new THREE.Group();
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(sw * 0.96, h, d, 2, 0.02), i % 2 ? chrome() : indigo());
    m.position.x = -w / 2 + sw * (i + 0.5);
    m.rotation.z = 0; g.add(m);
  }
  return g;
}

function clap() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.5, 0.16, 5, 0.08), dark());
  board.position.y = -0.35; g.add(board);
  // lines on board
  for (let i = 0; i < 3; i++) {
    const l = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.05, 0.02, 1, 0.01), chrome());
    l.position.set(0, -0.05 - i * 0.36, 0.09); g.add(l);
  }
  const base = stripes(2.2, 0.34, 0.18, 6); base.position.y = 0.58; g.add(base);
  const arm = new THREE.Group();
  const a = stripes(2.2, 0.34, 0.18, 6); a.position.set(1.1, 0.17, 0); arm.add(a);
  arm.position.set(-1.1, 0.76, 0);
  g.add(arm);
  g.userData.arm = arm;
  g.rotation.set(0.15, 0.5, -0.12);
  g.scale.setScalar(0.92);
  return g;
}

function reel() {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.absarc(0, 0, 1.15, 0, Math.PI * 2, false);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, h = new THREE.Path();
    h.absarc(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.26, 0, Math.PI * 2, true); s.holes.push(h);
  }
  const hub = new THREE.Path(); hub.absarc(0, 0, 0.12, 0, Math.PI * 2, true); s.holes.push(hub);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 48 });
  geo.translate(0, 0, -0.06);
  const disc = new THREE.Mesh(geo, chrome()); g.add(disc);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 40), indigo());
  core.rotation.x = Math.PI / 2; g.add(core);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.05, 16, 80), indigo()); g.add(ring);
  // film strip trailing
  const film = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.42, 0.04, 2, 0.02), dark());
  film.position.set(0.9, -1.05, -0.1); film.rotation.z = -0.35; g.add(film);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.07, 0.03, 1, 0.01), chrome());
    p.position.set(0.3 + i * 0.24, -0.86 - i * 0.085, -0.06); p.rotation.z = -0.35; g.add(p);
  }
  g.userData.spin = disc;
  g.rotation.set(-0.2, -0.55, 0.1);
  g.scale.setScalar(0.9);
  return g;
}

const builders = { clap, reel };
const items = [];

document.querySelectorAll('.side3d').forEach((el) => {
  const build = builders[el.dataset.obj];
  if (!build) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0x9aa6ff, 2.2); key.position.set(-3, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5e6bff, 2.5); rim.position.set(3, -1, -2); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.z = 7.2;
  const obj = build(); const holder = new THREE.Group(); holder.add(obj); scene.add(holder);
  const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const it = { el, renderer, scene, cam, obj, holder, visible: false, dir: el.classList.contains('side3d--l') ? 1 : -1 };
  new IntersectionObserver(([e]) => { it.visible = e.isIntersecting; }, { rootMargin: '200px' }).observe(el);
  items.push(it);
});

let mx = 0, my = 0;
addEventListener('mousemove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

function tick(ms) {
  const t = ms / 1000;
  items.forEach((it) => {
    if (!it.visible) return;
    // scroll parallax: move against scroll, slight rotation by position
    const r = it.el.parentElement.getBoundingClientRect();
    const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    it.el.style.transform = 'translate3d(0,' + (k * -140).toFixed(1) + 'px,0)';
    it.holder.rotation.y += ((mx * 0.6 + k * 0.5 * it.dir) - it.holder.rotation.y) * 0.06;
    it.holder.rotation.x += ((my * 0.4) - it.holder.rotation.x) * 0.06;
    if (!reduce) {
      it.holder.position.y = Math.sin(t * 1.1 + it.dir) * 0.08;
      if (it.obj.userData.arm) { const c = (t % 3) / 3; it.obj.userData.arm.rotation.z = c < 0.85 ? 0.42 * Math.min(1, c / 0.15) : 0.42 * (1 - (c - 0.85) / 0.15); }
      if (it.obj.userData.spin) it.obj.userData.spin.rotation.z = t * 0.6;
    }
    it.renderer.render(it.scene, it.cam);
  });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
