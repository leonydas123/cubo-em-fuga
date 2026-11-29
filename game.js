import * as THREE from 'three';

const $ = id => document.getElementById(id);
const RACE = 1200;
const LANES = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const COLORS = ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#9b5de5', '#06d6a0'];

// Opções que o jogador edita na garagem
const opts = { body: '#e63946', width: 1, helmet: '#ffd166', jacket: '#2b2d42', exhaust: '#9aa0a6', exhaustType: '1', mirror: '#222222', wheel: '#f1f1f1', helmetFig: '🔥', bikeFig: '⚡', track: 'city' };

// ---------- Cena ----------
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 300);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x556677, 1.15));
const sun = new THREE.DirectionalLight(0xffffff, 1.1);
sun.position.set(6, 12, 8);
scene.add(sun);

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const SPH = new THREE.SphereGeometry(1, 16, 12);
const CONE = new THREE.ConeGeometry(0.5, 1, 8);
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
function buildBike(o) {
  const root = new THREE.Group(), rig = new THREE.Group();
  root.add(rig);
  const dark = mat(0x18181d), steel = mat(0x888e99), bodyM = mat(o.body), mirM = mat(o.mirror);
  const jackM = mat(o.jacket), exM = mat(o.exhaust), wheelM = mat(o.wheel), W = o.width;
  const wheels = [], fires = [];
  for (const z of [0, -2.2]) {
    const w = new THREE.Group();
    w.position.set(0, 0.45, z);
    const tire = new THREE.Mesh(CYL, dark);
    tire.scale.set(0.45, 0.26, 0.45);
    tire.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(CYL, wheelM);
    hub.scale.set(0.3, 0.3, 0.3);
    hub.rotation.z = Math.PI / 2;
    w.add(tire, hub);
    bx(0.34, 0.08, 0.56, dark, 0, 0, 0, w);
    rig.add(w);
    wheels.push(w);
  }
  bx(0.5 * W, 0.42, 1.5, bodyM, 0, 0.95, -1, rig);
  bx(0.42 * W, 0.14, 0.9, dark, 0, 0.8, -0.1, rig);
  bx(0.3 * W, 0.1, 0.5, bodyM, 0, 0.88, 0.45, rig);
  bx(0.1, 1.05, 0.1, steel, 0, 0.9, -2.05, rig).rotation.x = 0.3;
  bx(0.9 * W, 0.07, 0.07, dark, 0, 1.4, -1.9, rig);
  for (const s of [-1, 1]) {
    bx(0.04, 0.3, 0.04, mirM, s * 0.46 * W, 1.56, -1.9, rig);
    bx(0.18, 0.11, 0.04, mirM, s * 0.46 * W, 1.74, -1.9, rig);
  }
  const fireM = new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.85 });
  for (const s of (o.exhaustType === '2' ? [-1, 1] : [1])) {
    const ex = new THREE.Mesh(CYL, exM);
    ex.scale.set(0.09, 1.1, 0.09);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(s * (0.3 * W + 0.12), 0.55, 0.35);
    rig.add(ex);
    const f = new THREE.Mesh(CONE, fireM);
    f.rotation.x = Math.PI / 2;
    f.position.set(ex.position.x, 0.55, 1.2);
    f.visible = false;
    rig.add(f);
    fires.push(f);
  }
  // piloto
  bx(0.5, 0.7, 0.34, jackM, 0, 1.45, -0.75, rig).rotation.x = -0.45;
  for (const s of [-1, 1]) {
    bx(0.14, 0.14, 0.85, jackM, s * 0.32, 1.38, -1.3, rig);
    bx(0.17, 0.62, 0.2, dark, s * 0.27, 0.78, -0.95, rig);
  }
  const hm = new THREE.Mesh(SPH, mat(o.helmet));
  hm.scale.set(0.29, 0.29, 0.31);
  hm.position.set(0, 2, -1.05);
  rig.add(hm);
  bx(0.34, 0.1, 0.14, mat(0x0a0a10), 0, 2.02, -1.3, rig);
  for (const s of [-1, 1]) {
    if (o.helmetFig) {
      const d = decal(o.helmetFig, 0.26);
      d.position.set(s * 0.295, 2.03, -1.05);
      d.rotation.y = s * Math.PI / 2;
      rig.add(d);
    }
    if (o.bikeFig) {
      const d = decal(o.bikeFig, 0.4);
      d.position.set(s * (0.25 * W + 0.01), 0.98, -1);
      d.rotation.y = s * Math.PI / 2;
      rig.add(d);
    }
  }
  return { root, rig, wheels, fires };
}

// ---------- Pista ----------
let world = null;
const people = [], cars = [], ais = [];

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

function buildTrack(kind) {
  if (world) scene.remove(world);
  world = new THREE.Group();
  people.length = 0; cars.length = 0;
  const beach = kind === 'beach';
  const sky = beach ? 0x7fd0ff : 0x9ec9f5;
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, 50, 170);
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

  // prédios dos lados
  const pal = Array.from({ length: 8 }, () => mat(new THREE.Color().setHSL(Math.random(), 0.3, rnd(0.5, 0.72))));
  for (let z = 20; z > -(RACE + 220); z -= 16) {
    for (const s of [-1, 1]) {
      if (beach && s === 1) continue;
      const w = rnd(8, 14), h = beach ? rnd(6, 16) : rnd(10, 42);
      bx(w, h, 12, pick(pal), s * (beach ? 18 : 15) + s * w / 2, h / 2, z, world);
    }
  }
  // torcida
  const skin = mat(0xf1c27d), legs = mat(0x222831), shirts = [0xe63946, 0x457b9d, 0xffd166, 0x06d6a0, 0xf78c6b, 0x9b5de5].map(mat);
  for (let z = 0; z > -(RACE + 60); z -= 26) {
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * rnd(10.5, 12.5), 0, z + rnd(-5, 5));
      bx(0.35, 0.4, 0.22, legs, 0, 0.2, 0, g);
      bx(0.45, 0.9, 0.3, pick(shirts), 0, 0.85, 0, g);
      bx(0.12, 0.5, 0.12, skin, 0.3, 1.45, 0, g);
      const hd = new THREE.Mesh(SPH, skin);
      hd.scale.set(0.2, 0.2, 0.2);
      hd.position.y = 1.5;
      g.add(hd);
      world.add(g);
      people.push({ g, s: Math.random() * 6 });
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
  // carros no trânsito
  const carCols = [0x2a9d8f, 0x264653, 0xe9c46a, 0xf4a261, 0xe76f51, 0x6d6875, 0xffffff];
  const glass = mat(0x1b2a38), tail = mat(0xff2222);
  for (let z = -90; z > -(RACE - 40); z -= rnd(30, 44)) {
    const used = [];
    const n = Math.random() < 0.35 ? 2 : 1;
    while (used.length < n) { const l = Math.floor(rnd(0, 6)); if (!used.includes(l)) used.push(l); }
    for (const l of used) {
      const g = new THREE.Group();
      bx(1.9, 0.75, 3.9, mat(pick(carCols)), 0, 0.65, 0, g);
      bx(1.6, 0.6, 2.1, glass, 0, 1.3, 0.2, g);
      bx(0.35, 0.18, 0.1, tail, -0.65, 0.75, 1.95, g);
      bx(0.35, 0.18, 0.1, tail, 0.65, 0.75, 1.95, g);
      g.position.set(LANES[l], 0, z);
      world.add(g);
      cars.push({ g, x: LANES[l], z, v: rnd(14, 22) });
    }
  }
  scene.add(world);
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
let gBike = null;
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
  ['Capacete', 'helmet', 'color'], ['Jaqueta', 'jacket', 'color'],
  ['Figura no capacete', 'helmetFig', FIG], ['Figura na moto', 'bikeFig', FIG],
  ['Cor do escapamento', 'exhaust', 'color'], ['Escapamento', 'exhaustType', [['1', 'Simples'], ['2', 'Duplo']]],
  ['Retrovisores', 'mirror', 'color'], ['Rodas', 'wheel', 'color'],
  ['Pista', 'track', [['city', 'Cidade'], ['beach', 'Praia']]]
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
  rebuildGarage();
});

// ---------- Estado ----------
let state = 'garage', player = null, countT = 0, finishOrder = [], time = 0;
const ui = (ids, show) => ids.forEach(i => $(i).classList.toggle('hide', !show));

function goGarage() {
  state = 'garage';
  if (world) scene.remove(world);
  scene.add(garageGroup);
  scene.background = new THREE.Color(0x1b2233);
  scene.fog = null;
  camera.fov = 50; camera.updateProjectionMatrix();
  rebuildGarage();
  ui(['hud', 'ctl', 'msg', 'end'], false);
  ui(['garage'], true);
}

function startRace() {
  scene.remove(garageGroup);
  buildTrack(opts.track);
  const b = buildBike(opts);
  world.add(b.root);
  player = { b, x: LANES[2], z: 0, speed: 0, nitro: 1, pitch: 0, lean: 0, crashT: 0, inv: 0 };
  ais.length = 0;
  finishOrder = [];
  [0, 1, 3, 4, 5].forEach(l => {
    const ob = { body: pick(COLORS), width: rnd(0.9, 1.3), helmet: pick(COLORS), jacket: pick(COLORS), exhaust: '#9aa0a6', exhaustType: pick(['1', '2']), mirror: '#222222', wheel: pick(['#ffffff', '#ffd166', '#e63946']), helmetFig: pick(['', '🔥', '⭐']), bikeFig: pick(['', '⚡', '💀']) };
    const bb = buildBike(ob);
    world.add(bb.root);
    ais.push({ b: bb, color: ob.body, lane: l, x: LANES[l], z: 0, speed: 0, max: rnd(53, 61), done: false, cool: 0, seed: rnd(0, 10), p: 0 });
  });
  state = 'count';
  countT = 3.4;
  ui(['garage', 'end'], false);
  ui(['hud', 'ctl'], true);
}
$('go').onclick = startRace;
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
const keys = {}, btn = {};
let touchSteer = 0;
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const cv = renderer.domElement;
cv.addEventListener('pointerdown', e => { touchSteer = e.clientX < innerWidth / 2 ? -1 : 1; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => cv.addEventListener(ev, () => { touchSteer = 0; }));
function hold(id, key) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { btn[key] = true; e.preventDefault(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => { btn[key] = false; }));
}
hold('bw', 'w'); hold('bt', 't');
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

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
  pivot.rotation.y += dt * 0.5;
  camera.position.set(0, 1.8, 6.2);
  camera.lookAt(0, -0.3, 0);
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

  if (run) {
    if (P.crashT > 0) {
      P.crashT -= dt;
      P.speed = Math.max(7, P.speed - 40 * dt);
      emit(P.x, 0.1, P.z, 4, P.speed);
      if (P.crashT <= 0) recover();
    } else if (state === 'race') {
      const max = (turbo ? 80 : 62) - (wheelie ? 5 : 0);
      P.speed += (max - P.speed) * Math.min(1, dt * (turbo ? 1.8 : 0.9));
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
    if (fl) { f.scale.set(0.28, (turbo ? 1.6 : 0.8) * rnd(0.7, 1.3), 0.28); f.position.z = 0.9 + f.scale.y / 2; }
  });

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
    a.b.fires.forEach(f => { f.visible = wh; f.scale.set(0.28, 0.8, 0.28); f.position.z = 1.3; });
    a.b.wheels.forEach(w => { w.rotation.x -= a.speed * dt / 0.45; });
  }
  people.forEach(p => { p.g.position.y = Math.abs(Math.sin(time * 3 + p.s)) * 0.2; });
  updSparks(dt);

  // câmera
  const sh = P.crashT > 0 ? (Math.random() - 0.5) * 0.25 : 0;
  camera.position.set(P.x * 0.55 + sh, 3.3 + P.pitch * 1.2, P.z + 8.2);
  camera.lookAt(P.x * 0.8, 1.3, P.z - 9);
  camera.fov = 60 + (P.speed / 80) * 14;
  camera.updateProjectionMatrix();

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
