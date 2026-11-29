import * as THREE from 'three';

// ==========================================
// 1. SISTEMA DE ÁUDIO REALISTA (WEB AUDIO API)
// ==========================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineGain = null;
    this.musicTimer = null;
    this.step = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    // Ronco grosso de motor (2 osciladores graves + distorção leve)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    this.engineGain = this.ctx.createGain();

    this.engineOsc1.type = 'sawtooth';
    this.engineOsc2.type = 'triangle';
    this.engineOsc1.frequency.value = 42;
    this.engineOsc2.frequency.value = 21;

    filter.type = 'lowpass';
    filter.frequency.value = 260;

    this.engineGain.gain.value = 0.001;

    this.engineOsc1.connect(filter);
    this.engineOsc2.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc1.start();
    this.engineOsc2.start();

    this.startMusic();
  }

  updateEngine(speedRatio, isTurbo, isPlaying) {
    if (!this.ctx || !this.engineGain) return;
    if (this.muted || !isPlaying) {
      this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      return;
    }
    // Simula marchas (1ª a 6ª) para o som subir e cair realisticamente
    const gear = Math.min(5, Math.floor(speedRatio * 6));
    const gearProgress = (speedRatio * 6) - gear;
    const baseFreq = 38 + gear * 12 + gearProgress * 48 + (isTurbo ? 22 : 0);

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, this.ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(isTurbo ? 0.16 : 0.11, this.ctx.currentTime, 0.05);
  }

  playBackfire() {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(110, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, this.ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.13);
  }

  playHorn() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [440, 554].forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  playBonus() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  startMusic() {
    const bassNotes = [55, 55, 65.41, 73.42, 55, 55, 82.41, 73.42];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassNotes[this.step % bassNotes.length], now);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
      this.step++;
    }, 220);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

const sound = new SoundEngine();

// ==========================================
// 2. CONFIGURAÇÕES E GARAGEM
// ==========================================
const cfg = {
  bikeColor: '#1c1f26',
  outfit: 'street',    // street (camiseta+bermuda), racer (jaqueta+calça), hoodie (moletom)
  shirtColor: '#111111',
  pantsColor: '#1d84b5',
  helmet: 'sport',     // sport, cross, open
  helmetColor: '#d90429',
  shoes: 'flipflop',   // flipflop (chinelo), sneaker (tênis), boot (bota)
  period: 'auto',      // auto, day, night
  trackLen: 2200
};

const fieldDefs = [
  { key: 'bikeColor', label: 'Cor da Moto', type: 'color' },
  { key: 'helmetColor', label: 'Cor do Capacete', type: 'color' },
  { key: 'outfit', label: 'Roupa do Piloto', type: 'select', opts: [
    ['street', 'Camiseta & Bermuda'],
    ['racer', 'Jaqueta Esportiva'],
    ['hoodie', 'Moletom Urbano']
  ]},
  { key: 'shirtColor', label: 'Cor da Camisa/Jaqueta', type: 'color' },
  { key: 'helmet', label: 'Modelo de Capacete', type: 'select', opts: [
    ['sport', 'Esportivo Viseira Escura'],
    ['cross', 'Motocross com Pala'],
    ['open', 'Coquinho / Aberto']
  ]},
  { key: 'shoes', label: 'Calçado', type: 'select', opts: [
    ['flipflop', 'Chinelo (Estilo Grau)'],
    ['sneaker', 'Tênis Esportivo'],
    ['boot', 'Bota de Piloto']
  ]},
  { key: 'period', label: 'Horário da Corrida', type: 'select', opts: [
    ['auto', 'Automático (Dia -> Noite)'],
    ['day', 'Sempre Dia'],
    ['night', 'Sempre Noite']
  ]},
  { key: 'trackLen', label: 'Distância', type: 'select', opts: [
    [1500, 'Curta (1.5 km)'],
    [2200, 'Média (2.2 km)'],
    [3500, 'Longa (3.5 km)']
  ]}
];

const fieldsEl = document.getElementById('fields');
fieldDefs.forEach(f => {
  const lbl = document.createElement('label');
  lbl.textContent = f.label;
  let el;
  if (f.type === 'select') {
    el = document.createElement('select');
    f.opts.forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      if (String(cfg[f.key]) === String(val)) o.selected = true;
      el.appendChild(o);
    });
  } else {
    el = document.createElement('input');
    el.type = f.type;
    el.value = cfg[f.key];
  }
  el.addEventListener('change', () => {
    cfg[f.key] = f.key === 'trackLen' ? Number(el.value) : el.value;
    rebuildPlayer();
  });
  lbl.appendChild(el);
  fieldsEl.appendChild(lbl);
});

// ==========================================
// 3. CENA THREE.JS, ILUMINAÇÃO E AMBIENTE
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7ec0ee);
scene.fog = new THREE.FogExp2(0x7ec0ee, 0.0045);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 450);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.insertBefore(renderer.domElement, document.body.firstChild);

const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.1);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.6);
sunLight.position.set(25, 45, 20);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 140;
const d = 35;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
scene.add(sunLight);

// ==========================================
// 4. CONSTRUTOR DE MOTO & PILOTO REALISTAS
// ==========================================
function createMotoAndRider(options, isPlayer = false) {
  const root = new THREE.Group();
  const pivot = new THREE.Group(); // Pivô na roda traseira para empinar realista!
  pivot.position.set(0, 0.42, 0.72);
  root.add(pivot);

  const bike = new THREE.Group();
  bike.position.set(0, -0.42, -0.72);
  pivot.add(bike);

  const matFrame = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.7, roughness: 0.35 });
  const matPaint = new THREE.MeshStandardMaterial({ color: options.bikeColor, metalness: 0.55, roughness: 0.25 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.15 });
  const matTire = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: 0.85 });
  const matExhaust = new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 0.8, roughness: 0.3 });

  // Função auxiliar de roda com disco de freio e raios
  function makeWheel(zPos, width) {
    const wg = new THREE.Group();
    wg.position.set(0, 0.42, zPos);

    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.34, width, 14, 28), matTire);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, width * 1.1, 16), matFrame);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, width * 1.35, 16), matChrome);
    disc.rotation.z = Math.PI / 2;
    wg.add(disc);

    // Raios
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.025), matFrame);
      spoke.rotation.x = (i * Math.PI) / 6;
      wg.add(spoke);
    }
    return wg;
  }

  const rearWheel = makeWheel(0.72, 0.11);
  const frontWheel = makeWheel(-0.76, 0.085);
  bike.add(rearWheel, frontWheel);

  // Balança traseira e suspensão
  const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.65), matFrame);
  swingarm.position.set(0, 0.44, 0.42);
  swingarm.rotation.x = -0.15;
  bike.add(swingarm);

  // Motor detalhado
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.44), matFrame);
  engineBlock.position.set(0, 0.52, 0.02);
  engineBlock.castShadow = true;
  bike.add(engineBlock);

  const clutchCover = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 16), matChrome);
  clutchCover.rotation.z = Math.PI / 2;
  clutchCover.position.set(0, 0.48, 0.06);
  bike.add(clutchCover);

  // Coletor e Escapamento duplo (onde saem as faíscas)
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.78, 12), matExhaust);
  pipe.rotation.x = Math.PI / 2 - 0.18;
  pipe.position.set(0.18, 0.36, 0.36);
  bike.add(pipe);

  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.34, 12), matFrame);
  muffler.rotation.x = Math.PI / 2 - 0.25;
  muffler.position.set(0.19, 0.45, 0.68);
  bike.add(muffler);

  // Tanque estilo MT-07 musculoso
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.56), matPaint);
  tank.position.set(0, 0.86, -0.14);
  tank.rotation.x = 0.14;
  tank.castShadow = true;
  bike.add(tank);

  // Banco e Rabeta esportiva
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.11, 0.46), matTire);
  seat.position.set(0, 0.77, 0.30);
  bike.add(seat);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.44), matPaint);
  tail.position.set(0, 0.86, 0.64);
  tail.rotation.x = 0.28;
  bike.add(tail);

  // Lanterna traseira LED vermelha
  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.05, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xff1e1e })
  );
  tailLight.position.set(0, 0.90, 0.86);
  bike.add(tailLight);

  // Garfo dianteiro (bengalas), Guidão, Painel e Retrovisores
  const forkL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 0.72, 10), matChrome);
  forkL.position.set(-0.11, 0.72, -0.60);
  forkL.rotation.x = -0.36;
  const forkR = forkL.clone();
  forkR.position.x = 0.11;
  bike.add(forkL, forkR);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 10), matFrame);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.04, -0.45);
  bike.add(handlebar);

  // Painel Digital (visível na câmera em 1ª pessoa!)
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.09, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  dash.position.set(0, 1.07, -0.53);
  dash.rotation.x = -0.5;
  bike.add(dash);

  // Retrovisores
  [-0.28, 0.28].forEach(mx => {
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.02), matFrame);
    stem.position.set(mx, 1.10, -0.46);
    stem.rotation.z = mx > 0 ? -0.4 : 0.4;
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.02), matChrome);
    mirror.position.set(mx * 1.18, 1.16, -0.45);
    bike.add(stem, mirror);
  });

  // Bloco do Farol
  const headlightMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  headlightMesh.position.set(0, 0.90, -0.62);
  bike.add(headlightMesh);

  // SpotLight real do Farol (para iluminar a pista à noite)
  let spotLight = null;
  let headCone = null;
  if (isPlayer) {
    spotLight = new THREE.SpotLight(0xfff6d6, 0, 75, Math.PI / 4.5, 0.45, 1);
    spotLight.position.set(0, 0.92, -0.68);
    spotLight.target.position.set(0, 0.1, -24);
    bike.add(spotLight);
    bike.add(spotLight.target);

    // Cone volumétrico visual do farol
    const coneGeo = new THREE.ConeGeometry(3.2, 16, 20, 1, true);
    coneGeo.translate(0, -8, 0);
    coneGeo.rotateX(Math.PI / 2 - 0.08);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfff8dc, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    headCone = new THREE.Mesh(coneGeo, coneMat);
    headCone.position.set(0, 0.88, -0.68);
    bike.add(headCone);
  }

  // --- PILOTO ARTICULADO ---
  const rider = new THREE.Group();
  bike.add(rider);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: options.shirtColor, roughness: 0.75 });
  const pantsColor = options.outfit === 'racer' ? 0x1e293b : (options.outfit === 'hoodie' ? 0x334155 : options.pantsColor);
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });

  // Tronco inclinado para frente
  const torsoWidth = options.outfit === 'hoodie' ? 0.38 : 0.34;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoWidth, 0.48, 0.22), shirtMat);
  torso.position.set(0, 1.06, 0.14);
  torso.rotation.x = 0.48;
  torso.castShadow = true;
  rider.add(torso);

  // Braços segurando o guidão
  [-0.21, 0.21].forEach(ax => {
    const sleeveMat = options.outfit === 'street' ? skinMat : shirtMat;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.48, 10), sleeveMat);
    arm.position.set(ax * 1.15, 1.12, -0.14);
    arm.rotation.x = 1.18;
    arm.rotation.z = ax > 0 ? 0.22 : -0.22;
    rider.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.set(ax * 1.35, 1.05, -0.44);
    rider.add(hand);
  });

  // Pernas e Calçados (Chinelo, Tênis ou Bota)
  [-0.17, 0.17].forEach(lx => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.40, 10), pantsMat);
    thigh.position.set(lx, 0.78, 0.10);
    thigh.rotation.x = -1.05;
    rider.add(thigh);

    const shinMat = options.outfit === 'street' ? skinMat : pantsMat;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.40, 10), shinMat);
    shin.position.set(lx * 1.1, 0.56, 0.02);
    shin.rotation.x = 0.35;
    rider.add(shin);

    // Calçado
    if (options.shoes === 'flipflop') {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.22), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      sole.position.set(lx * 1.1, 0.38, 0.06);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.19), skinMat);
      foot.position.set(lx * 1.1, 0.41, 0.06);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.03, 0.04), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      strap.position.set(lx * 1.1, 0.42, 0.02);
      rider.add(sole, foot, strap);
    } else if (options.shoes === 'boot') {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      boot.position.set(lx * 1.1, 0.44, 0.05);
      rider.add(boot);
    } else {
      const sneaker = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.08, 0.23), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      sneaker.position.set(lx * 1.1, 0.40, 0.05);
      rider.add(sneaker);
    }
  });

  // Cabeça e Capacete
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.36, -0.02);
  rider.add(headGroup);

  const helmMat = new THREE.MeshStandardMaterial({ color: options.helmetColor, metalness: 0.4, roughness: 0.25 });
  const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 18), helmMat);
  headGroup.add(helmetShell);

  if (options.helmet === 'sport') {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.10, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.9, roughness: 0.1 })
    );
    visor.position.set(0, 0.01, -0.11);
    headGroup.add(visor);
  } else if (options.helmet === 'cross') {
    const peak = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.02, 0.18), helmMat);
    peak.position.set(0, 0.13, -0.14);
    peak.rotation.x = 0.2;
    const chin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.14), helmMat);
    chin.position.set(0, -0.07, -0.12);
    headGroup.add(peak, chin);
  } else {
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), skinMat);
    face.position.set(0, -0.02, -0.04);
    headGroup.add(face);
  }

  return { root, pivot, rearWheel, frontWheel, spotLight, headCone };
}

// ==========================================
// 5. PISTA, PRÉDIOS, POSTES E TRÂNSITO (CAMINHÕES)
// ==========================================
const roadWidth = 11;
const roadGroup = new THREE.Group();
scene.add(roadGroup);

// Asfalto longo
const roadMat = new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.85 });
const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, 4500), roadMat);
roadMesh.rotation.x = -Math.PI / 2;
roadMesh.position.z = -2000;
roadMesh.receiveShadow = true;
roadGroup.add(roadMesh);

// Grama / Acostamento
const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.95 });
const grassMesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 4500), grassMat);
grassMesh.rotation.x = -Math.PI / 2;
grassMesh.position.set(0, -0.03, -2000);
roadGroup.add(grassMesh);

// Faixas da pista
const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
for (let z = 10; z > -4000; z -= 14) {
  [-1.8, 1.8].forEach(lx => {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 6), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(lx, 0.01, z);
    roadGroup.add(stripe);
  });
}

// Prédios, árvores e postes de luz nas laterais
const streetLights = [];
const buildingMats = [
  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
];

for (let z = 0; z > -4000; z -= 45) {
  [-1, 1].forEach(side => {
    // Poste de luz
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 6.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    );
    pole.position.set(side * (roadWidth / 2 + 0.8), 3.25, z);
    roadGroup.add(pole);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.set(side * (roadWidth / 2 - 0.3), 6.4, z);
    roadGroup.add(bulb);
    streetLights.push(bulb);

    // Prédio urbano
    const h = 12 + Math.random() * 24;
    const w = 10 + Math.random() * 8;
    const bld = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 16),
      buildingMats[Math.floor(Math.random() * buildingMats.length)]
    );
    bld.position.set(side * (roadWidth / 2 + 12 + Math.random() * 6), h / 2, z - 12);
    roadGroup.add(bld);
  });
}

// Linha de chegada
let finishLine = new THREE.Mesh(
  new THREE.BoxGeometry(roadWidth, 0.05, 3),
  new THREE.MeshBasicMaterial({ color: 0xfacc15 })
);
scene.add(finishLine);

// ==========================================
// 6. PARTÍCULAS DE FAÍSCA DO ESCAPAMENTO
// ==========================================
const sparks = [];
const sparkGeo = new THREE.BoxGeometry(0.06, 0.06, 0.18);
function spawnSparks(worldPos, count = 4, isBlue = false) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: isBlue ? 0x38bdf8 : (Math.random() > 0.4 ? 0xff9e00 : 0xffea00)
    });
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(worldPos);
    m.position.x += (Math.random() - 0.5) * 0.12;
    m.position.y += (Math.random() - 0.5) * 0.12;
    scene.add(m);
    sparks.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 0.8 + Math.random() * 2.5,
      vz: 4 + Math.random() * 6,
      life: 0.25 + Math.random() * 0.2
    });
  }
}

// ==========================================
// 7. JOGADOR, RIVAIS E TRÂNSITO (CAMINHÕES)
// ==========================================
let player = null;
function rebuildPlayer() {
  if (player) scene.remove(player.root);
  player = createMotoAndRider(cfg, true);
  player.root.position.set(0, 0, 0);
  scene.add(player.root);
}
rebuildPlayer();

const rivals = [];
const rivalPresets = [
  { bikeColor: '#2563eb', shirtColor: '#f8fafc', pantsColor: '#3b82f6', helmetColor: '#dc2626', outfit: 'street', helmet: 'cross', shoes: 'sneaker' },
  { bikeColor: '#16a34a', shirtColor: '#16a34a', pantsColor: '#f8fafc', helmetColor: '#16a34a', outfit: 'racer', helmet: 'sport', shoes: 'boot' },
  { bikeColor: '#dc2626', shirtColor: '#dc2626', pantsColor: '#e2e8f0', helmetColor: '#dc2626', outfit: 'racer', helmet: 'sport', shoes: 'boot' },
  { bikeColor: '#9333ea', shirtColor: '#7e22ce', pantsColor: '#f1f5f9', helmetColor: '#9333ea', outfit: 'hoodie', helmet: 'sport', shoes: 'sneaker' },
  { bikeColor: '#f59e0b', shirtColor: '#111827', pantsColor: '#0284c7', helmetColor: '#f59e0b', outfit: 'street', helmet: 'open', shoes: 'flipflop' }
];

// Criar Caminhões e Carros de Trânsito
const traffic = [];
function createTrafficVehicle(isTruck) {
  const g = new THREE.Group();
  if (isTruck) {
    // Cabine
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 2.5, 2.2),
      new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0xdc2626 : 0x1d4ed8, roughness: 0.4 })
    );
    cab.position.set(0, 1.45, -2.8);
    cab.castShadow = true;
    g.add(cab);

    // Baú grande estilo rodovia
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 3.1, 6.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    cargo.position.set(0, 1.85, 1.3);
    cargo.castShadow = true;
    g.add(cargo);

    // Lanternas traseiras do caminhão
    [-0.9, 0.9].forEach(lx => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
      tl.position.set(lx, 0.8, 4.42);
      g.add(tl);
    });
    g.userData = { halfW: 1.25, halfL: 4.4, isTruck: true };
  } else {
    const colors = [0x94a3b8, 0x0f172a, 0xb91c1c, 0x0369a1, 0xfacc15];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.75, 4.0),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3 })
    );
    body.position.y = 0.65;
    body.castShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.6, 2.1),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3 })
    );
    roof.position.set(0, 1.25, 0.1);
    g.add(roof);

    [-0.65, 0.65].forEach(lx => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
      tl.position.set(lx, 0.72, 2.02);
      g.add(tl);
    });
    g.userData = { halfW: 0.95, halfL: 2.0, isTruck: false };
  }
  return g;
}

// ==========================================
// 8. ESTADO DO JOGO E CONTROLES
// ==========================================
const state = {
  mode: 'garage', // garage, countdown, race, end
  speed: 0,
  x: 0,
  targetX: 0,
  z: 0,
  wheelieAngle: 0,
  holdingWheelie: false,
  holdingTurbo: false,
  nitro: 100,
  score: 0,
  firstPerson: false,
  garageYaw: 0.65,
  nightFactor: 0,
  hitCooldown: 0
};

// Controle de toque na tela (Arrastar para mudar de faixa / Girar moto na garagem)
let pointerDown = false;
let lastPointerX = 0;

renderer.domElement.addEventListener('pointerdown', e => {
  pointerDown = true;
  lastPointerX = e.clientX;
  sound.init();
});

window.addEventListener('pointermove', e => {
  if (!pointerDown) return;
  const dx = e.clientX - lastPointerX;
  lastPointerX = e.clientX;
  if (state.mode === 'garage') {
    state.garageYaw += dx * 0.012;
  } else if (state.mode === 'race') {
    state.targetX = THREE.MathUtils.clamp(state.targetX + dx * 0.025, -4.3, 4.3);
  }
});

window.addEventListener('pointerup', () => { pointerDown = false; });

// Botões de Grau, Turbo, Buzina, Câmera e Som
const bw = document.getElementById('bw');
const bt = document.getElementById('bt');

bw.addEventListener('pointerdown', e => { e.stopPropagation(); sound.init(); state.holdingWheelie = true; });
bw.addEventListener('pointerup', () => { state.holdingWheelie = false; });
bw.addEventListener('pointerleave', () => { state.holdingWheelie = false; });

bt.addEventListener('pointerdown', e => {
  e.stopPropagation();
  sound.init();
  state.holdingTurbo = true;
  if (state.nitro > 10) sound.playBackfire();
});
bt.addEventListener('pointerup', () => { state.holdingTurbo = false; });
bt.addEventListener('pointerleave', () => { state.holdingTurbo = false; });

document.getElementById('bhorn').addEventListener('pointerdown', e => {
  e.stopPropagation();
  sound.init();
  sound.playHorn();
});

document.getElementById('bcam').addEventListener('click', () => {
  state.firstPerson = !state.firstPerson;
});

document.getElementById('bmute').addEventListener('click', e => {
  const m = sound.toggleMute();
  e.target.textContent = m ? '🔇' : '🔊';
});

// Teclado no PC também funciona!
window.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') state.targetX = Math.max(-4.3, state.targetX - 1.2);
  if (e.key === 'ArrowRight' || e.key === 'd') state.targetX = Math.min(4.3, state.targetX + 1.2);
  if (e.key === 'ArrowUp' || e.key === 'w') state.holdingWheelie = true;
  if (e.key === ' ' || e.key === 'Shift') state.holdingTurbo = true;
  if (e.key === 'c') state.firstPerson = !state.firstPerson;
});
window.addEventListener('keyup', e => {
  if (e.key === 'ArrowUp' || e.key === 'w') state.holdingWheelie = false;
  if (e.key === ' ' || e.key === 'Shift') state.holdingTurbo = false;
});

function showBonusText(txt) {
  const el = document.getElementById('bonus');
  el.textContent = txt;
  el.style.opacity = '1';
  el.style.transform = 'translateY(-10px)';
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(0px)';
  }, 850);
}

// ==========================================
// 9. INICIAR E FINALIZAR CORRIDA
// ==========================================
function startRace() {
  sound.init();
  document.getElementById('garage').classList.add('hide');
  document.getElementById('end').classList.add('hide');
  document.getElementById('hud').classList.remove('hide');
  document.getElementById('ctl').classList.remove('hide');

  state.mode = 'countdown';
  state.speed = 0;
  state.x = 0;
  state.targetX = 0;
  state.z = 0;
  state.wheelieAngle = 0;
  state.nitro = 100;
  state.score = 0;
  state.hitCooldown = 0;

  player.root.position.set(0, 0, 0);
  player.pivot.rotation.x = 0;
  finishLine.position.z = -cfg.trackLen;

  // Limpa rivais e tráfego antigos
  rivals.forEach(r => scene.remove(r.moto.root));
  rivals.length = 0;
  traffic.forEach(t => scene.remove(t));
  traffic.length = 0;

  // Cria 5 rivais
  const lanes = [-3.6, -1.8, 1.8, 3.6, -2.7];
  rivalPresets.forEach((p, idx) => {
    const m = createMotoAndRider(p, false);
    m.root.position.set(lanes[idx], 0, -2 - idx * 1.5);
    scene.add(m.root);
    rivals.push({
      moto: m,
      x: lanes[idx],
      z: -2 - idx * 1.5,
      baseSpeed: 42 + Math.random() * 14,
      speed: 0,
      wheelieTimer: Math.random() * 5
    });
  });

  // Popula a pista com Caminhões e Carros
  const trLanes = [-3.5, 0, 3.5];
  for (let z = -90; z > -cfg.trackLen + 60; z -= 65) {
    const isTruck = Math.random() > 0.55;
    const veh = createTrafficVehicle(isTruck);
    const lane = trLanes[Math.floor(Math.random() * trLanes.length)];
    veh.position.set(lane, 0, z);
    veh.userData.speed = isTruck ? 16 : 22;
    veh.userData.passed = false;
    scene.add(veh);
    traffic.push(veh);
  }

  // Contagem regressiva 3, 2, 1, VAI!
  const msgEl = document.getElementById('msg');
  msgEl.classList.remove('hide');
  let count = 3;
  msgEl.textContent = count;
  const iv = setInterval(() => {
    count--;
    if (count > 0) {
      msgEl.textContent = count;
    } else if (count === 0) {
      msgEl.textContent = 'VAI!';
      state.mode = 'race';
      sound.playBackfire();
    } else {
      msgEl.classList.add('hide');
      clearInterval(iv);
    }
  }, 750);
}

document.getElementById('go').addEventListener('click', startRace);
document.getElementById('again').addEventListener('click', startRace);
document.getElementById('back').addEventListener('click', () => {
  state.mode = 'garage';
  document.getElementById('end').classList.add('hide');
  document.getElementById('hud').classList.add('hide');
  document.getElementById('ctl').classList.add('hide');
  document.getElementById('garage').classList.remove('hide');
  player.root.position.set(0, 0, 0);
  player.pivot.rotation.x = 0;
});

// ==========================================
// 10. ATUALIZAÇÃO DE AMBIENTE (DIA / NOITE)
// ==========================================
const daySky = new THREE.Color(0x7ec0ee);
const nightSky = new THREE.Color(0x070b19);

function updateDayNight(progress) {
  let targetNight = 0;
  if (cfg.period === 'night') targetNight = 1;
  else if (cfg.period === 'day') targetNight = 0;
  else {
    // Transição automática suave durante a corrida
    targetNight = THREE.MathUtils.smoothstep(progress, 0.25, 0.72);
  }

  state.nightFactor = THREE.MathUtils.lerp(state.nightFactor, targetNight, 0.05);
  const nf = state.nightFactor;

  scene.background.copy(daySky).lerp(nightSky, nf);
  scene.fog.color.copy(scene.background);
  sunLight.intensity = THREE.MathUtils.lerp(1.6, 0.18, nf);
  hemiLight.intensity = THREE.MathUtils.lerp(1.1, 0.35, nf);

  // Acende farol da moto e cone de luz quando escurece
  if (player.spotLight) {
    player.spotLight.intensity = nf * 14;
    player.headCone.material.opacity = nf * 0.22;
  }
}

// ==========================================
// 11. MINIMAPA
// ==========================================
const mapCanvas = document.getElementById('map');
const mctx = mapCanvas.getContext('2d');

function drawMinimap() {
  mctx.clearRect(0, 0, 46, 170);
  mctx.fillStyle = 'rgba(255,255,255,0.12)';
  mctx.fillRect(18, 10, 10, 150);

  // Rivais (pontos brancos/azuis)
  rivals.forEach(r => {
    const p = THREE.MathUtils.clamp(-r.z / cfg.trackLen, 0, 1);
    const y = 158 - p * 146;
    mctx.fillStyle = '#38bdf8';
    mctx.beginPath();
    mctx.arc(23 + r.x * 1.2, y, 3, 0, Math.PI * 2);
    mctx.fill();
  });

  // Jogador (ponto amarelo destaque)
  const pp = THREE.MathUtils.clamp(-state.z / cfg.trackLen, 0, 1);
  const py = 158 - pp * 146;
  mctx.fillStyle = '#ffb703';
  mctx.beginPath();
  mctx.arc(23 + state.x * 1.2, py, 4.2, 0, Math.PI * 2);
  mctx.fill();
}

// ==========================================
// 12. LOOP PRINCIPAL (FÍSICA, CÂMERA E RENDER)
// ==========================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.mode === 'garage') {
    updateDayNight(0);
    // Mostra a moto girando suavemente na garagem
    const camX = Math.sin(state.garageYaw) * 2.7;
    const camZ = Math.cos(state.garageYaw) * 2.7;
    camera.position.set(camX, 1.35, camZ);
    camera.lookAt(0, 0.85, 0);
    renderer.render(scene, camera);
    return;
  }

  const progress = THREE.MathUtils.clamp(-state.z / cfg.trackLen, 0, 1);
  updateDayNight(progress);

  if (state.mode === 'race') {
    // Aceleração e Turbo
    const usingTurbo = state.holdingTurbo && state.nitro > 1;
    const maxSpd = usingTurbo ? 78 : (state.holdingWheelie ? 62 : 56); // m/s (~280 km/h)
    const accel = usingTurbo ? 36 : 18;

    if (state.hitCooldown > 0) state.hitCooldown -= dt;

    if (state.speed < maxSpd) {
      state.speed = Math.min(maxSpd, state.speed + accel * dt);
    } else {
      state.speed = THREE.MathUtils.lerp(state.speed, maxSpd, dt * 2.5);
    }

    if (usingTurbo) {
      state.nitro = Math.max(0, state.nitro - 28 * dt);
    } else {
      // Empinar recarrega o nitro mais rápido!
      const regen = state.holdingWheelie ? 16 : 6;
      state.nitro = Math.min(100, state.nitro + regen * dt);
    }

    // Movimento lateral e inclinação da moto nas curvas
    const prevX = state.x;
    state.x = THREE.MathUtils.lerp(state.x, state.targetX, dt * 8);
    const lean = (prevX - state.x) * 3.2;
    player.root.rotation.z = THREE.MathUtils.clamp(lean, -0.38, 0.38);

    // Física de Empinar (Grau)
    const targetWheelie = state.holdingWheelie ? 0.62 : 0;
    state.wheelieAngle = THREE.MathUtils.lerp(state.wheelieAngle, targetWheelie, dt * 5.5);
    player.pivot.rotation.x = state.wheelieAngle;

    if (state.wheelieAngle > 0.35) {
      state.score += Math.round(state.speed * dt * 2.5);
    }

    // Avanço na pista
    state.z -= state.speed * dt;
    player.root.position.set(state.x, 0, state.z);

    // Giro das rodas
    player.rearWheel.rotation.x -= state.speed * dt * 2.8;
    if (!state.holdingWheelie) {
      player.frontWheel.rotation.x -= state.speed * dt * 2.8;
    }

    // Faíscas do escapamento (ao usar turbo ou raspar a rabeta no grau alto)
    if (usingTurbo || state.wheelieAngle > 0.52) {
      const exhaustPos = new THREE.Vector3(state.x + 0.19, 0.42, state.z + 0.85);
      spawnSparks(exhaustPos, usingTurbo ? 3 : 1, usingTurbo);
    }

    // Atualiza Rivais
    rivals.forEach(r => {
      const targetRSpd = r.baseSpeed + Math.sin(clock.elapsedTime + r.x) * 6;
      r.speed = THREE.MathUtils.lerp(r.speed, targetRSpd, dt * 1.5);
      r.z -= r.speed * dt;
      r.moto.root.position.set(r.x, 0, r.z);
      r.moto.rearWheel.rotation.x -= r.speed * dt * 2.8;
      r.moto.frontWheel.rotation.x -= r.speed * dt * 2.8;

      r.wheelieTimer -= dt;
      const rWheelie = (r.wheelieTimer < 0 && r.wheelieTimer > -1.8) ? 0.48 : 0;
      if (r.wheelieTimer < -4) r.wheelieTimer = 3 + Math.random() * 4;
      r.moto.pivot.rotation.x = THREE.MathUtils.lerp(r.moto.pivot.rotation.x, rWheelie, dt * 4);
    });

    // Atualiza Tráfego (Caminhões e Carros) + Detecção de Fina e Colisão
    traffic.forEach(veh => {
      veh.position.z -= veh.userData.speed * dt;
      const dz = Math.abs(veh.position.z - state.z);
      const dx = Math.abs(veh.position.x - state.x);

      // Colisão
      if (dz < veh.userData.halfL + 0.7 && dx < veh.userData.halfW + 0.35 && state.hitCooldown <= 0) {
        state.speed *= 0.35;
        state.hitCooldown = 1.0;
        sound.playBackfire();
        spawnSparks(new THREE.Vector3(state.x, 0.7, state.z - 0.5), 18, false);
        showBonusText('BATEU! -VELOCIDADE');
      }

      // Ultrapassagem "Fina" (Near Miss)
      if (!veh.userData.passed && veh.position.z > state.z + veh.userData.halfL) {
        veh.userData.passed = true;
        if (dx < veh.userData.halfW + 1.35) {
          state.score += 250;
          state.nitro = Math.min(100, state.nitro + 20);
          sound.playBonus();
          showBonusText('FINA! +250 PTS & NITRO');
        }
      }
    });

    // Verifica linha de chegada
    if (-state.z >= cfg.trackLen) {
      state.mode = 'end';
      const ahead = rivals.filter(r => r.z < state.z).length;
      const place = ahead + 1;
      document.getElementById('hud').classList.add('hide');
      document.getElementById('ctl').classList.add('hide');
      document.getElementById('end').classList.remove('hide');
      document.getElementById('endT').textContent = place === 1 ? '🏆 1º LUGAR!' : `${place}º LUGAR!`;
      document.getElementById('endStats').innerHTML = `Pontuação Total: <b>${state.score} pts</b><br>Velocidade Máxima: <b>${Math.round(maxSpd * 3.6)} km/h</b>`;
    }
  }

  // Atualiza partículas de faísca
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.mesh.position.x += s.vx * dt;
    s.mesh.position.y += s.vy * dt;
    s.mesh.position.z += s.vz * dt;
    s.vy -= 9.8 * dt;
    if (s.life <= 0) {
      scene.remove(s.mesh);
      sparks.splice(i, 1);
    }
  }

  // Câmera (1ª Pessoa no painel/guidão OU 3ª Pessoa dinâmica)
  if (state.firstPerson) {
    camera.position.set(
      state.x,
      1.38 + Math.sin(state.wheelieAngle) * 0.45,
      state.z - 0.18
    );
    camera.lookAt(state.x, 1.15 + Math.sin(state.wheelieAngle) * 1.4, state.z - 18);
  } else {
    const turboZoom = state.holdingTurbo && state.nitro > 1 ? 0.55 : 0;
    camera.position.lerp(
      new THREE.Vector3(state.x * 0.78, 1.85, state.z + 3.8 + turboZoom),
      dt * 10
    );
    camera.lookAt(state.x * 0.85, 1.05, state.z - 10);
  }

  // Atualiza Áudio e HUD
  sound.updateEngine(state.speed / 78, state.holdingTurbo && state.nitro > 1, state.mode === 'race');
  const kmh = Math.round(state.speed * 3.6);
  document.getElementById('spd').textContent = kmh;
  document.getElementById('nfill').style.width = `${state.nitro}%`;
  document.getElementById('pts').textContent = state.score;
  document.getElementById('pfill').style.width = `${progress * 100}%`;
  document.getElementById('dist').textContent = `${Math.max(0, Math.round(cfg.trackLen + state.z))} m`;

  const place = rivals.filter(r => r.z < state.z).length + 1;
  document.getElementById('rank').textContent = `${place}º / 6`;

  drawMinimap();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
