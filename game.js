import * as THREE from 'three';

const $ = id => document.getElementById(id);
const RACE = 4000;
const LANES = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const COLORS = ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#9b5de5', '#06d6a0'];

// Opções que o jogador edita na garagem
const opts = { body: '#e63946', width: 1, helmet: '#ffd166', visor: '#15151c', jacket: '#2b2d42', legs: 'calca', legColor: '#1d3557', shoe: 'tenis', shoeColor: '#ffffff', exhaust: '#9aa0a6', exhaustType: '1', mirror: '#222222', wheel: '#f1f1f1', headColor: '#fff6c8', helmetFig: '🔥', bikeFig: '⚡', track: 'city', time: 'day' };

// ---------- Cena ----------
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 300);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);
const hemi = new THREE.HemisphereLight(0xffffff, 0x556677, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.1);
sun.position.set(6, 12, 8);
scene.add(sun);

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const SPH = new THREE.SphereGeometry(1, 16, 12);
const CONE = new THREE.ConeGeometry(0.5, 1, 8);
const TORUS = new THREE.TorusGeometry(0.36, 0.1, 10, 28);
const CIRC = new THREE.CircleGeometry(1, 20);
const SHADOW = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false });
const mat = c => new THREE.MeshStandardMaterial({ color: c });
const bx = (w, h, d, m, x, y, z, p) => {
  const o = new THREE.Mesh(BOX, m);
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  p.add(o);
  return o;
};

function decal(emoji, size) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.font = '48px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(emoji, 32, 36);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}

// ---------- Moto + piloto ----------
const _y = new THREE.Vector3(0, 1, 0);
function limb(p, a, b, r, m) {
  const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]);
  const d = B.clone().sub(A), len = d.length();
  const c = new THREE.Mesh(CYL, m);
  c.scale.set(r, len, r);
  c.position.copy(A).add(B).multiplyScalar(0.5);
  c.quaternion.setFromUnitVectors(_y, d.normalize());
  p.add(c);
  for (const e of [A, B]) { const s = new THREE.Mesh(SPH, m); s.scale.setScalar(r); s.position.copy(e); p.add(s); }
}

function buildBike(o) {
  const root = new THREE.Group(), rig = new THREE.Group();
  root.add(rig);
  const dark = mat(0x18181d), steel = mat(0x9aa0aa), skin = mat(0xf1c27d), W = o.width;
  const bodyM = mat(o.body), jackM = mat(o.jacket), legM = mat(o.legColor), exM = mat(o.exhaust), shoeM = mat(o.shoeColor), mirM = mat(o.mirror);
  const wheels = [], fires = [];
  // rodas com pneu redondo, aro, disco de freio e raios
  for (const z of [0, -2.1]) {
    const w = new THREE.Group();
    w.position.set(0, 0.46, z);
    const tire = new THREE.Mesh(TORUS, dark); tire.rotation.y = Math.PI / 2; w.add(tire);
    const rim = new THREE.Mesh(CYL, mat(o.wheel)); rim.scale.set(0.3, 0.09, 0.3); rim.rotation.z = Math.PI / 2; w.add(rim);
    const disc = new THREE.Mesh(CYL, steel); disc.scale.set(0.2, 0.15, 0.2); disc.rotation.z = Math.PI / 2; w.add(disc);
    bx(0.1, 0.03, 0.58, dark, 0, 0, 0, w); bx(0.1, 0.58, 0.03, dark, 0, 0, 0, w);
    rig.add(w); wheels.push(w);
  }
  // motor, quadro, garfo e balança
  bx(0.34, 0.38, 0.62, dark, 0, 0.62, -1.0, rig);
  for (let i = 0; i < 4; i++) bx(0.4, 0.03, 0.5, steel, 0, 0.5 + i * 0.1, -1.0, rig);
  for (const s of [-1, 1]) {
    limb(rig, [s * 0.14, 1.15, -1.7], [s * 0.14, 0.62, -0.5], 0.03, steel);
    limb(rig, [s * 0.14, 0.55, -0.45], [s * 0.14, 0.46, 0], 0.035, steel);
    limb(rig, [s * 0.1, 1.22, -1.72], [s * 0.1, 0.46, -2.1], 0.035, steel);
  }
  const tank = new THREE.Mesh(SPH, bodyM);
  tank.scale.set(0.27 * W, 0.22, 0.5); tank.position.set(0, 1.02, -1.0); rig.add(tank);
  bx(0.3 * W, 0.12, 0.85, dark, 0, 0.9, -0.2, rig);
  bx(0.26 * W, 0.12, 0.55, bodyM, 0, 1.0, 0.45, rig);
  bx(0.16, 0.04, 0.5, bodyM, 0, 0.86, -2.05, rig);
  // guidão e retrovisores
  limb(rig, [-0.45 * W, 1.4, -1.58], [0.45 * W, 1.4, -1.58], 0.022, dark);
  for (const s of [-1, 1]) {
    limb(rig, [s * 0.45 * W, 1.4, -1.58], [s * 0.5 * W, 1.65, -1.6], 0.014, steel);
    bx(0.17, 0.1, 0.03, mirM, s * 0.5 * W, 1.7, -1.6, rig);
  }
  // farol com feixe de luz colorido
  const hm = new THREE.MeshBasicMaterial({ color: o.headColor });
  const hs = new THREE.Mesh(SPH, dark); hs.scale.set(0.2, 0.2, 0.15); hs.position.set(0, 1.15, -1.92); rig.add(hs);
  const lens = new THREE.Mesh(SPH, hm); lens.scale.set(0.15, 0.15, 0.08); lens.position.set(0, 1.15, -2.04); rig.add(lens);
  const beam = new THREE.Mesh(CONE, new THREE.MeshBasicMaterial({ color: o.headColor, transparent: true, opacity: 0.16, depthWrite: false }));
  beam.scale.set(3.2, 9, 3.2); beam.rotation.x = Math.PI / 2; beam.position.set(0, 1.1, -6.6); rig.add(beam);
  // lanterna traseira (freio) e pisca-alerta
  const tail = new THREE.MeshBasicMaterial({ color: 0x7a0000 }), haz = new THREE.MeshBasicMaterial({ color: 0x4a3000 });
  bx(0.2, 0.08, 0.05, tail, 0, 1.0, 0.74, rig);
  for (const s of [-1, 1]) {
    bx(0.09, 0.07, 0.05, haz, s * 0.2, 0.98, 0.74, rig);
    bx(0.09, 0.07, 0.05, haz, s * (0.45 * W + 0.05), 1.3, -1.7, rig);
  }
  // escapamento simples ou duplo, com fogo
  const fireM = new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.85 });
  for (const s of (o.exhaustType === '2' ? [-1, 1] : [1])) {
    const x = s * 0.27;
    limb(rig, [s * 0.2, 0.4, -1.15], [x, 0.4, -0.2], 0.05, exM);
    limb(rig, [x, 0.42, -0.2], [x, 0.7, 0.75], 0.085, exM);
    const f = new THREE.Mesh(CONE, fireM);
    f.rotation.x = Math.PI / 2; f.position.set(x, 0.7, 1.2); f.visible = false;
    rig.add(f); fires.push(f);
  }
  // piloto: tronco, braços, pernas e calçado
  const torso = new THREE.Mesh(SPH, jackM);
  torso.scale.set(0.28, 0.4, 0.2); torso.position.set(0, 1.42, -0.55); torso.rotation.x = -0.6; rig.add(torso);
  const hip = new THREE.Mesh(SPH, legM);
  hip.scale.set(0.24, 0.16, 0.22); hip.position.set(0, 0.98, -0.2); rig.add(hip);
  for (const s of [-1, 1]) {
    const sh = [s * 0.3, 1.64, -0.78], el = [s * (0.34 * W + 0.1), 1.35, -1.12], hd = [s * 0.45 * W, 1.4, -1.58];
    limb(rig, sh, el, 0.065, jackM); limb(rig, el, hd, 0.055, jackM);
    const gl = new THREE.Mesh(SPH, dark); gl.scale.setScalar(0.07); gl.position.set(hd[0], hd[1], hd[2]); rig.add(gl);
    const hp = [s * 0.16, 0.98, -0.2], kn = [s * 0.3, 1.0, -0.95], an = [s * 0.27, 0.52, -0.5];
    limb(rig, hp, kn, 0.1, legM);
    limb(rig, kn, an, 0.075, o.legs === 'bermuda' ? skin : legM);
    const fz = an[2] - 0.1;
    if (o.shoe === 'chinelo') {
      bx(0.16, 0.035, 0.34, shoeM, an[0], 0.4, fz, rig);
      bx(0.13, 0.08, 0.3, skin, an[0], 0.46, fz, rig);
      bx(0.17, 0.03, 0.06, shoeM, an[0], 0.5, fz - 0.03, rig);
    } else {
      bx(0.17, o.shoe === 'sapato' ? 0.14 : 0.11, 0.36, shoeM, an[0], 0.45, fz, rig);
      bx(0.18, 0.04, 0.38, o.shoe === 'sapato' ? dark : mat(0xffffff), an[0], 0.38, fz, rig);
    }
  }
  // capacete com viseira
  const helmM = mat(o.helmet);
  const h = new THREE.Mesh(SPH, helmM); h.scale.set(0.27, 0.26, 0.3); h.position.set(0, 1.98, -1.0); rig.add(h);
  const ch = new THREE.Mesh(SPH, helmM); ch.scale.set(0.2, 0.15, 0.19); ch.position.set(0, 1.84, -1.2); rig.add(ch);
  bx(0.32, 0.1, 0.1, new THREE.MeshStandardMaterial({ color: o.visor, metalness: 0.6, roughness: 0.2 }), 0, 1.99, -1.26, rig);
  for (const s of [-1, 1]) {
    if (o.helmetFig) { const d = decal(o.helmetFig, 0.26); d.position.set(s * 0.275, 2.0, -1.0); d.rotation.y = s * Math.PI / 2; rig.add(d); }
    if (o.bikeFig) { const d = decal(o.bikeFig, 0.4); d.position.set(s * (0.27 * W + 0.01), 1.03, -1.0); d.rotation.y = s * Math.PI / 2; rig.add(d); }
  }
  const sd = new THREE.Mesh(CIRC, SHADOW);
  sd.rotation.x = -Math.PI / 2; sd.scale.set(0.6, 1.6, 1); sd.position.set(0, 0.08, -1.05);
  root.add(sd);
  // farol de verdade (ilumina a pista à noite)
  let spot = null;
  if (!o.noSpot) {
    spot = new THREE.SpotLight(new THREE.Color(o.headColor), 0, 0, 0.5, 0.6, 2);
    spot.position.set(0, 1.15, -2);
    spot.target.position.set(0, 0.2, -14);
    rig.add(spot, spot.target);
  }
  return { root, rig, wheels, fires, tail, haz, spot };
}

// ---------- Pista ----------
let world = null, nextCar = -90;
const people = [], cars = [], ais = [], recyc = [];

function roadTexture() {
  const c = document.createElement('canvas');
  c.width = 180; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#2e3036'; g.fillRect(0, 0, 180, 128);
  g.fillStyle = '#f4f4f4';
  g.fillRect(0, 0, 4, 128); g.fillRect(176, 0, 4, 128);
  for (let i = 1; i < 6; i++) g.fillRect(i * 30 - 2, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function checker() {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 20;
  const g = c.getContext('2d');
  for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 10, y * 10, 10, 10); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildTrack(kind, night) {
  if (world) scene.remove(world);
  world = new THREE.Group();
  people.length = 0; cars.length = 0; recyc.length = 0; nextCar = -90;
  const beach = kind === 'beach';
  const sky = night ? 0x0a1024 : beach ? 0x7fd0ff : 0x9ec9f5;
  hemi.intensity = night ? 0.5 : 1.15;
  sun.intensity = night ? 0.3 : 1.1;
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, night ? 30 : 50, night ? 120 : 170);
  const L = RACE + 260, cz = -(RACE + 200) / 2;
  const plane = (w, h, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(c));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    world.add(m);
  };
  plane(400, L, beach ? 0xe8d49b : 0x555b63, 0, 0, cz);
  if (beach) plane(160, L, 0x1e88e5, 106, 0.03, cz);
  else { plane(4, L, 0x9a9a9a, 11, 0.03, cz); plane(4, L, 0x9a9a9a, -11, 0.03, cz); }
  const rt = roadTexture();
  rt.repeat.set(1, L / 12);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(18, L), new THREE.MeshStandardMaterial({ map: rt }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.05, cz);
  world.add(road);

  // prédios, postes e torcida são reaproveitados conforme a moto avança (pista longa sem pesar)
  const winTex = (wall, win) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = wall; g.fillRect(0, 0, 64, 64);
    g.fillStyle = win; g.fillRect(14, 12, 36, 40);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const wallT = winTex('#ffffff', '#3c5a78'), glowT = winTex('#000000', '#ffd27a');
  const HS = beach ? [6, 9, 12, 16] : [12, 20, 28, 36, 44];
  const bmats = HS.map(h => {
    const m = wallT.clone(), e = glowT.clone();
    m.repeat.set(3, h / 4); e.repeat.set(3, h / 4);
    m.needsUpdate = true; e.needsUpdate = true;
    return Array.from({ length: 4 }, () => new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.3, rnd(0.55, 0.75)), map: m, emissive: night ? 0xffffff : 0x000000, emissiveMap: e }));
  });
  const reshape = g => { const k = Math.floor(rnd(0, HS.length)); g.scale.y = HS[k]; g.position.y = HS[k] / 2; g.material = pick(bmats[k]); };
  const poleM = mat(0x555a63), lampM = new THREE.MeshBasicMaterial({ color: night ? 0xfff0b0 : 0x999999 });
  const skin = mat(0xf1c27d), legs = mat(0x222831), shirts = [0xe63946, 0x457b9d, 0xffd166, 0x06d6a0, 0xf78c6b, 0x9b5de5].map(mat);
  for (const s of [-1, 1]) {
    if (!(beach && s === 1)) {
      for (let i = 0; i < 16; i++) {
        const b = bx(12, 10, 12, bmats[0][0], s * ((beach ? 18 : 15) + 6), 5, 40 - i * 16, world);
        reshape(b);
        recyc.push({ g: b, span: 256, wrap: reshape });
      }
      for (let i = 0; i < 12; i++) {
        const g = new THREE.Group();
        g.position.set(s * 9.6, 0, 30 - i * 30);
        bx(0.14, 7, 0.14, poleM, 0, 3.5, 0, g);
        bx(1.6, 0.1, 0.1, poleM, -s * 0.8, 7, 0, g);
        bx(0.6, 0.14, 0.3, lampM, -s * 1.5, 6.9, 0, g);
        world.add(g);
        recyc.push({ g, span: 360 });
      }
    }
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group();
      g.position.set(s * rnd(10.8, 12.5), 0, -i * 26 + rnd(-5, 5));
      bx(0.35, 0.4, 0.22, legs, 0, 0.2, 0, g);
      bx(0.45, 0.9, 0.3, pick(shirts), 0, 0.85, 0, g);
      bx(0.12, 0.5, 0.12, skin, 0.3, 1.45, 0, g);
      const hd = new THREE.Mesh(SPH, skin);
      hd.scale.set(0.2, 0.2, 0.2); hd.position.y = 1.5;
      g.add(hd);
      world.add(g);
      people.push({ g, s: Math.random() * 6 });
      recyc.push({ g, span: 260 });
    }
  }
  // linha de chegada
  const ck = checker();
  const arch = new THREE.Group();
  arch.position.z = -RACE;
  world.add(arch);
  for (const s of [-1, 1]) bx(0.7, 8, 0.7, mat(0x222222), s * 9.6, 4, 0, arch);
  const ban = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ map: ck }));
  ban.scale.set(19.6, 1.8, 0.4);
  ban.position.set(0, 7.6, 0);
  arch.add(ban);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(18, 2), new THREE.MeshBasicMaterial({ map: ck }));
  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.08, -RACE);
  world.add(line);
  // carros do trânsito (grupo reaproveitado)
  const glass = mat(0x1b2a38), tl = mat(0xff2222);
  for (let i = 0; i < 22; i++) {
    const g = new THREE.Group(), m = mat(0xffffff);
    bx(1.9, 0.75, 3.9, m, 0, 0.65, 0, g);
    bx(1.6, 0.6, 2.1, glass, 0, 1.3, 0.2, g);
    bx(0.35, 0.18, 0.1, tl, -0.65, 0.75, 1.95, g);
    bx(0.35, 0.18, 0.1, tl, 0.65, 0.75, 1.95, g);
    const sd = new THREE.Mesh(CIRC, SHADOW);
    sd.rotation.x = -Math.PI / 2; sd.scale.set(1.2, 2.3, 1); sd.position.y = 0.08;
    g.add(sd);
    g.visible = false;
    world.add(g);
    cars.push({ g, m, x: 0, z: 0, v: 0 });
  }
  scene.add(world);
}

const carCols = [0x2a9d8f, 0x264653, 0xe9c46a, 0xf4a261, 0xe76f51, 0x6d6875, 0xffffff];
function spawnCars(pz) {
  while (nextCar > pz - 230 && nextCar > -(RACE - 40)) {
    const n = Math.random() < 0.35 ? 2 : 1, used = [];
    while (used.length < n) { const l = Math.floor(rnd(0, 6)); if (!used.includes(l)) used.push(l); }
    for (const l of used) {
      const c = cars.find(c => !c.g.visible);
      if (!c) break;
      c.m.color.set(pick(carCols));
      c.x = LANES[l]; c.z = nextCar; c.v = rnd(14, 22);
      c.g.visible = true;
      c.g.position.set(c.x, 0, c.z);
    }
    nextCar -= rnd(30, 44);
  }
  const rear = Math.max(pz, ...ais.map(a => a.z));
  for (const c of cars) if (c.g.visible && c.z > rear + 40) c.g.visible = false;
}
function recycle(pz) {
  for (const r of recyc) {
    if (r.g.position.z > pz + 50) {
      r.g.position.z -= r.span;
      r.g.visible = r.g.position.z > -(RACE + 150);
      if (r.wrap) r.wrap(r.g);
    }
  }
}

// ---------- Faíscas ----------
const sparks = [];
const sparkM = new THREE.MeshBasicMaterial({ color: 0xffc233 });
for (let i = 0; i < 70; i++) {
  const m = new THREE.Mesh(BOX, sparkM);
  m.scale.setScalar(0.1);
  m.visible = false;
  scene.add(m);
  sparks.push({ m, v: new THREE.Vector3(), life: 0 });
}
function emit(x, y, z, n, spd) {
  for (let k = 0; k < n; k++) {
    const s = sparks.find(s => s.life <= 0);
    if (!s) return;
    s.life = rnd(0.3, 0.7);
    s.m.visible = true;
    s.m.position.set(x + rnd(-0.3, 0.3), y, z + rnd(-0.5, 0.5));
    s.v.set(rnd(-4, 4), rnd(1.5, 5), rnd(-3, 3) - spd * 0.15);
  }
}
function updSparks(dt) {
  for (const s of sparks) {
    if (s.life <= 0) continue;
    s.life -= dt;
    s.v.y -= 14 * dt;
    s.m.position.addScaledVector(s.v, dt);
    if (s.m.position.y < 0) { s.m.position.y = 0; s.v.y *= -0.3; }
    if (s.life <= 0) s.m.visible = false;
  }
}

// ---------- Garagem ----------
const garageGroup = new THREE.Group(), pivot = new THREE.Group();
const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 40), mat(0x2b3350));
floor.rotation.x = -Math.PI / 2;
garageGroup.add(floor, pivot);
let gBike = null, garageDirty = false;
function rebuildGarage() {
  if (gBike) pivot.remove(gBike.root);
  gBike = buildBike(opts);
  gBike.root.position.z = 1.1;
  pivot.add(gBike.root);
}
const S = a => a.map(v => [v, v || 'Nenhuma']);
const FIG = S(['', '🔥', '⭐', '💀', '⚡', '🐺', '🦁']);
const F = [
  ['Cor da moto', 'body', 'color'], ['Largura da moto', 'width', 'range'],
  ['Cor do farol', 'headColor', 'color'], ['Escapamento', 'exhaustType', [['1', 'Simples'], ['2', 'Duplo']]],
  ['Cor do escapamento', 'exhaust', 'color'], ['Retrovisores', 'mirror', 'color'],
  ['Rodas', 'wheel', 'color'], ['Capacete', 'helmet', 'color'],
  ['Viseira', 'visor', 'color'], ['Jaqueta', 'jacket', 'color'],
  ['Calça / bermuda', 'legs', [['calca', 'Calça'], ['bermuda', 'Bermuda']]], ['Cor da roupa', 'legColor', 'color'],
  ['Calçado', 'shoe', [['tenis', 'Tênis'], ['sapato', 'Sapato'], ['chinelo', 'Chinelo']]], ['Cor do calçado', 'shoeColor', 'color'],
  ['Figura no capacete', 'helmetFig', FIG], ['Figura na moto', 'bikeFig', FIG],
  ['Pista', 'track', [['city', 'Cidade'], ['beach', 'Praia']]], ['Horário', 'time', [['day', 'Dia'], ['night', 'Noite']]]
];
$('fields').innerHTML = F.map(([l, k, t]) => {
  let inp;
  if (t === 'color') inp = `<input type="color" data-k="${k}" value="${opts[k]}">`;
  else if (t === 'range') inp = `<input type="range" data-k="${k}" min="0.8" max="1.7" step="0.05" value="${opts[k]}">`;
  else inp = `<select data-k="${k}">${t.map(([v, n]) => `<option value="${v}"${opts[k] === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  return `<label>${l}${inp}</label>`;
}).join('');
$('fields').addEventListener('input', e => {
  const k = e.target.dataset.k;
  if (!k) return;
  opts[k] = k === 'width' ? parseFloat(e.target.value) : e.target.value;
  garageDirty = true;
});

// ---------- Estado ----------
let state = 'garage', player = null, countT = 0, finishOrder = [], time = 0;
const ui = (ids, show) => ids.forEach(i => { const e = $(i); if (e) e.classList.toggle('hide', !show); });

function goGarage() {
  state = 'garage';
  if (world) scene.remove(world);
  scene.add(garageGroup);
  scene.background = new THREE.Color(0x1b2233);
  scene.fog = null;
  hemi.intensity = 1.15; sun.intensity = 1.1;
  camera.fov = 50; camera.updateProjectionMatrix();
  rebuildGarage();
  ui(['hud', 'ctl', 'snd', 'msg', 'end'], false);
  ui(['garage'], true);
  engineSound(0, false, false, false);
  layoutGarage();
}

function startRace() {
  initAudio();
  camera.clearViewOffset();
  scene.remove(garageGroup);
  buildTrack(opts.track, opts.time === 'night');
  if (hazard) toggleHaz();
  const b = buildBike(opts);
  world.add(b.root);
  if (b.spot) b.spot.intensity = opts.time === 'night' ? 300 : 0;
  player = { b, x: LANES[2], z: 0, speed: 0, nitro: 1, pitch: 0, lean: 0, crashT: 0, inv: 0 };
  ais.length = 0;
  finishOrder = [];
  [0, 1, 3, 4, 5].forEach(l => {
    const ob = { ...opts, noSpot: true, body: pick(COLORS), width: rnd(0.9, 1.3), helmet: pick(COLORS), jacket: pick(COLORS), legs: pick(['calca', 'bermuda']), legColor: pick(['#1d3557', '#222831', '#3a3a3a']), shoe: pick(['tenis', 'sapato', 'chinelo']), shoeColor: pick(COLORS), exhaustType: pick(['1', '2']), wheel: pick(['#ffffff', '#ffd166', '#e63946']), helmetFig: pick(['', '🔥', '⭐']), bikeFig: pick(['', '⚡', '💀']) };
    const bb = buildBike(ob);
    world.add(bb.root);
    ais.push({ b: bb, color: ob.body, lane: l, x: LANES[l], z: 0, speed: 0, max: rnd(53, 61), done: false, cool: 0, seed: rnd(0, 10), p: 0 });
  });
  spawnCars(0);
  state = 'count';
  countT = 3.4;
  ui(['garage', 'end'], false);
  ui(['hud', 'ctl', 'snd'], true);
}
$('go').onclick = startRace;
if ($('gmin')) $('gmin').onclick = () => {
  const g = $('garage');
  g.classList.toggle('min');
  $('gmin').textContent = g.classList.contains('min') ? '▴ Editar' : '▾ Recolher';
  layoutGarage();
};
$('again').onclick = startRace;
$('back').onclick = goGarage;

function finishP() {
  state = 'finish';
  finishOrder.push('P');
  const r = finishOrder.length;
  $('endT').textContent = r === 1 ? '🏆 Você venceu!' : `🏁 Você chegou em ${r}º lugar`;
  $('end').classList.remove('hide');
}
function recover() {
  const P = player;
  P.inv = 1.6;
  P.speed = 16;
  for (const c of cars) if (Math.abs(c.z - P.z) < 12) c.g.visible = false;
}

// ---------- Controles ----------
let hazard = false;
function toggleHaz() { hazard = !hazard; const b = $('bh'); if (b) b.textContent = hazard ? '⚠ Pisca ON' : '⚠ Pisca'; }
const keys = {}, btn = {};
let touchSteer = 0;
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') e.preventDefault(); if (e.code === 'KeyH') toggleHaz(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const cv = renderer.domElement;
cv.addEventListener('pointerdown', e => { touchSteer = e.clientX < innerWidth / 2 ? -1 : 1; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => cv.addEventListener(ev, () => { touchSteer = 0; }));
function hold(id, key) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { btn[key] = true; e.preventDefault(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => { btn[key] = false; }));
}
hold('bw', 'w'); hold('bt', 't'); hold('bb', 'b');
if ($('bh')) $('bh').onclick = toggleHaz;
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  layoutGarage();
});

// ---------- Som do motor e do cano ----------
let ac = null, eng = null, muted = false;
function initAudio() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  // iPhone: faz o som tocar mesmo com o botão de silêncio ligado
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { const a = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA'); a.loop = true; a.play().catch(() => {}); } catch (e) {}
  ac = new AC();
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
  const master = ac.createGain(); master.gain.value = 0; master.connect(comp);
  const shaper = ac.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) curve[i] = Math.tanh((i / 128 - 1) * 3);
  shaper.curve = curve;
  const pipe = ac.createBiquadFilter(); pipe.type = 'lowpass'; pipe.frequency.value = 1200; pipe.Q.value = 4;
  shaper.connect(pipe); pipe.connect(master);
  const mk = (type, g) => { const o = ac.createOscillator(); o.type = type; const gn = ac.createGain(); gn.gain.value = g; o.connect(gn); gn.connect(shaper); o.start(); return o; };
  const o1 = mk('sawtooth', 0.5), o2 = mk('square', 0.35), o3 = mk('triangle', 0.6), o4 = mk('sawtooth', 0.3);
  // ruído: atrito no asfalto (ng) e estouro do escapamento (pg)
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500;
  const bp2 = ac.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 900;
  const ng = ac.createGain(); ng.gain.value = 0;
  const pg = ac.createGain(); pg.gain.value = 0;
  ns.connect(bp); bp.connect(ng); ng.connect(comp);
  ns.connect(bp2); bp2.connect(pg); pg.connect(comp);
  ns.start();
  eng = { master, pipe, o1, o2, o3, o4, ng, pg, pt: false };
}
function engineSound(speed, turbo, crash, on) {
  if (!eng) return;
  const t = ac.currentTime, gear = Math.floor(speed / 24), f = (45 + (speed % 24) * 5.5 + gear * 24) * (turbo ? 1.2 : 1);
  const dual = opts.exhaustType === '2';
  eng.o1.frequency.setTargetAtTime(f, t, 0.04);
  eng.o2.frequency.setTargetAtTime(f * 0.5, t, 0.04);
  eng.o3.frequency.setTargetAtTime(f * 0.25, t, 0.04);
  eng.o4.frequency.setTargetAtTime(f * (dual ? 1.015 : 1.5), t, 0.04);
  eng.pipe.frequency.setTargetAtTime(700 + speed * 22 + (turbo ? 900 : 0), t, 0.08);
  eng.master.gain.setTargetAtTime(on && !muted ? 0.35 + Math.min(speed, 80) * 0.004 + (turbo ? 0.15 : 0) : 0, t, 0.08);
  eng.ng.gain.setTargetAtTime(crash && !muted ? 0.35 : 0, t, 0.05);
  if (turbo && !eng.pt && !muted) { eng.pg.gain.setValueAtTime(0.7, t); eng.pg.gain.setTargetAtTime(0, t + 0.04, 0.07); }
  eng.pt = turbo;
}
['click', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, () => initAudio()));
document.addEventListener('visibilitychange', () => { if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
if ($('snd')) $('snd').onclick = () => { muted = !muted; $('snd').textContent = muted ? '🔇' : '🔊'; };

// ---------- Garagem dividida: painel de um lado, moto do outro ----------
function layoutGarage() {
  if (state !== 'garage') return;
  const r = $('garage').getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const side = r.width < W * 0.9;
  camera.setViewOffset(W, H, side ? -r.width / 2 : 0, side ? 0 : r.height / 2, W, H);
}

// ---------- Minimapa ----------
const mc = $('map'), mg = mc.getContext('2d');
function drawMap() {
  const W = mc.width, H = mc.height;
  mg.clearRect(0, 0, W, H);
  mg.fillStyle = 'rgba(10,14,24,.65)'; mg.fillRect(0, 0, W, H);
  mg.fillStyle = '#555'; mg.fillRect(W / 2 - 14, 18, 28, H - 26);
  mg.font = '14px sans-serif'; mg.textAlign = 'center'; mg.fillStyle = '#fff'; mg.fillText('🏁', W / 2, 14);
  const y = z => H - 8 - clamp(-z / RACE, 0, 1) * (H - 26);
  const dot = (x, z, c, r) => { mg.fillStyle = c; mg.beginPath(); mg.arc(W / 2 + clamp(x / 8.5, -1, 1) * 10, y(z), r, 0, 7); mg.fill(); };
  ais.forEach(a => dot(a.x, a.z, a.color, 4));
  dot(player.x, player.z, '#fff', 6.5);
  dot(player.x, player.z, opts.body, 4.5);
}

// ---------- Loop ----------
const clock = new THREE.Clock();
function garageUpdate(dt) {
  if (garageDirty) { garageDirty = false; rebuildGarage(); }
  pivot.rotation.y += dt * 0.5;
  camera.position.set(2.6, 1.6, 4.4);
  camera.lookAt(0, -0.1, 0);
}

function raceUpdate(dt) {
  const P = player, run = state === 'race' || state === 'finish';
  if (state === 'count') {
    countT -= dt;
    const m = $('msg');
    m.classList.remove('hide');
    m.textContent = countT > 0.4 ? Math.ceil(countT - 0.4) : 'VAI!';
    if (countT <= 0) { state = 'race'; setTimeout(() => m.classList.add('hide'), 700); }
  }
  const steer = clamp((keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + touchSteer, -1, 1);
  const wheelie = (keys.Space || keys.ArrowUp || btn.w) && P.crashT <= 0;
  const turbo = (keys.ShiftLeft || keys.KeyZ || btn.t) && P.nitro > 0.02 && P.crashT <= 0;
  const brake = (keys.ArrowDown || keys.KeyS || btn.b) && P.crashT <= 0;

  if (run) {
    if (P.crashT > 0) {
      P.crashT -= dt;
      P.speed = Math.max(7, P.speed - 40 * dt);
      emit(P.x, 0.1, P.z, 4, P.speed);
      if (P.crashT <= 0) recover();
    } else if (state === 'race') {
      if (brake) P.speed = Math.max(0, P.speed - 60 * dt);
      else {
        const max = (turbo ? 80 : 62) - (wheelie ? 5 : 0);
        P.speed += (max - P.speed) * Math.min(1, dt * (turbo ? 1.8 : 0.9));
      }
      P.nitro = clamp(P.nitro + (turbo ? -0.3 : 0.06) * dt, 0, 1);
      P.x = clamp(P.x + steer * 13 * dt, -8.3, 8.3);
    } else P.speed *= 1 - dt * 0.5;
    P.z -= P.speed * dt;
    P.inv = Math.max(0, P.inv - dt);
    if (state === 'race' && P.crashT <= 0 && P.inv <= 0) {
      for (const c of cars) {
        if (c.g.visible && Math.abs(c.x - P.x) < 1.55 && Math.abs(c.z - P.z) < 2.7) { P.crashT = 1.8; break; }
      }
    }
    if (state === 'race' && -P.z >= RACE) finishP();
  }
  // pose do jogador
  P.pitch += ((wheelie && P.speed > 20 ? 0.75 : 0) - P.pitch) * Math.min(1, dt * 5);
  P.lean += ((P.crashT > 0 ? 1.45 : -steer * 0.35) - P.lean) * Math.min(1, dt * 8);
  const b = P.b;
  b.root.position.set(P.x, P.crashT > 0 ? 0.25 : 0, P.z);
  b.root.rotation.z = P.lean;
  b.root.rotation.y = P.crashT > 0 ? P.lean * 0.1 : -steer * 0.08;
  b.root.visible = P.inv <= 0 || Math.floor(time * 14) % 2 === 0;
  b.rig.rotation.x = P.pitch;
  b.wheels.forEach(w => { w.rotation.x -= P.speed * dt / 0.45; });
  const fl = P.crashT <= 0 && (turbo || wheelie);
  b.fires.forEach(f => {
    f.visible = fl;
    if (fl) { f.scale.set(0.28, (turbo ? 1.6 : 0.8) * rnd(0.7, 1.3), 0.28); f.position.z = 0.85 + f.scale.y / 2; }
  });

  b.tail.color.set(brake ? 0xff2a2a : 0x7a0000);
  b.haz.color.set(hazard && Math.floor(time * 3) % 2 ? 0xffa500 : 0x4a3000);

  // trânsito e adversários
  if (run) {
    for (const c of cars) { c.z -= c.v * dt; c.g.position.z = c.z; }
    for (const a of ais) {
      if (!a.done) a.speed += (a.max - a.speed) * Math.min(1, dt * 0.8); else a.speed *= 1 - dt * 0.5;
      a.z -= a.speed * dt;
      a.cool -= dt;
      if (a.cool <= 0 && !a.done) {
        const near = (l, ahead) => cars.some(c => c.g.visible && Math.abs(c.x - LANES[l]) < 2 && a.z - c.z > -4 && a.z - c.z < ahead);
        if (near(a.lane, 24)) {
          const alts = [a.lane - 1, a.lane + 1].filter(l => l >= 0 && l < 6 && !near(l, 34));
          if (alts.length) a.lane = pick(alts);
          a.cool = 0.7;
        }
      }
      if (!a.done && -a.z >= RACE) { a.done = true; finishOrder.push('A'); }
    }
  }
  for (const a of ais) {
    a.x += (LANES[a.lane] - a.x) * Math.min(1, dt * 3);
    const wh = a.speed > 30 && Math.sin(time * 0.6 + a.seed) > 0.93;
    a.p += ((wh ? 0.6 : 0) - a.p) * Math.min(1, dt * 4);
    a.b.root.position.set(a.x, 0, a.z);
    a.b.root.rotation.z = -(LANES[a.lane] - a.x) * 0.12;
    a.b.rig.rotation.x = a.p;
    a.b.fires.forEach(f => { f.visible = wh; f.scale.set(0.28, 0.8, 0.28); f.position.z = 1.25; });
    a.b.wheels.forEach(w => { w.rotation.x -= a.speed * dt / 0.45; });
  }
  people.forEach(p => { p.g.position.y = Math.abs(Math.sin(time * 3 + p.s)) * 0.2; });
  spawnCars(P.z);
  recycle(P.z);
  updSparks(dt);

  // câmera
  const sh = P.crashT > 0 ? (Math.random() - 0.5) * 0.25 : 0;
  camera.position.set(P.x * 0.55 + sh, 2.9 + P.pitch * 1.2, P.z + 6.8);
  camera.lookAt(P.x * 0.8, 1.3, P.z - 9);
  camera.fov = 60 + (P.speed / 80) * 14;
  camera.updateProjectionMatrix();

  engineSound(P.speed, turbo, P.crashT > 0, state !== 'finish' || P.speed > 3);

  // HUD
  const kmh = Math.round(P.speed * 3);
  $('spd').textContent = kmh;
  $('spd').style.color = kmh < 90 ? '#3ddc84' : kmh < 140 ? '#ffd23f' : '#ff4d4d';
  $('nfill').style.width = (P.nitro * 100) + '%';
  $('rank').textContent = (1 + ais.filter(a => a.z < P.z).length) + '/6';
  $('dist').textContent = 'Chegada em ' + Math.max(0, Math.round(RACE + P.z)) + ' m';
  drawMap();
}

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;
  if (state === 'garage') garageUpdate(dt); else raceUpdate(dt);
  renderer.render(scene, camera);
}
goGarage();
loop();
