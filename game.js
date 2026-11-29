import * as THREE from 'three';

// ==========================================
// 1. SISTEMA DE ÁUDIO REALISTA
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

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    this.engineGain = this.ctx.createGain();

    this.engineOsc1.type = 'sawtooth';
    this.engineOsc2.type = 'triangle';
    this.engineOsc1.frequency.value = 45;
    this.engineOsc2.frequency.value = 22.5;

    filter.type = 'lowpass';
    filter.frequency.value = 280;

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
    const gear = Math.min(5, Math.floor(speedRatio * 6));
    const gearProgress = (speedRatio * 6) - gear;
    const baseFreq = 40 + gear * 14 + gearProgress * 52 + (isTurbo ? 35 : 0);

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, this.ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(isTurbo ? 0.18 : 0.12, this.ctx.currentTime, 0.05);
  }

  playCrash() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.35);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playTurboWhoosh() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.3);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playThunder() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(45, now);
    osc.frequency.exponentialRampToValueAtTime(15, now + 1.2);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.3);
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
      gain.gain.setValueAtTime(0.04, now);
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
// 2. CONFIGURAÇÕES DA GARAGEM
// ==========================================
const cfg = {
  mapTheme: 'city',
  weather: 'auto',      // 'auto' (chuva aleatória), 'clear' (limpo), 'storm' (tempestade)
  bikeModel: 'naked',
  bikeColor: '#1c1f26',
  decalColor: '#ffb703',
  exhaustType: 'single',
  exhaustSize: 'normal',
  headlightColor: '#ffffff',
  outfit: 'street',
  shirtColor: '#111111',
  pantsColor: '#1d84b5',
  helmet: 'sport',
  helmetColor: '#d90429',
  visorColor: '#090d16',
  shoes: 'flipflop',
  period: 'auto',
  trackLen: 2200
};

const fieldDefs = [
  { key: 'mapTheme', label: 'Cenário da Corrida', type: 'select', opts: [
    ['city', '🏙️ Cidade (Prédios e Postes)'],
    ['beach', '🏖️ Praia (Mar à Direita e Areia)']
  ]},
  { key: 'weather', label: 'Condição Climática', type: 'select', opts: [
    ['auto', '⛈️ Dinâmico (Sol / Chuva / Tempestade)'],
    ['clear', '☀️ Céu Limpo e Ensolarado'],
    ['storm', '🌧️ Chuva Forte e Tempestade']
  ]},
  { key: 'bikeModel', label: 'Modelo da Moto', type: 'select', opts: [
    ['naked', 'Naked Urbana (Estilo Grau BR)'],
    ['sport', 'Superbike Carenada (Pista)'],
    ['trail', 'Moto Cross / Trilha Alta']
  ]},
  { key: 'bikeColor', label: 'Cor Principal da Moto', type: 'color' },
  { key: 'decalColor', label: 'Cor dos Adesivos / Faixas', type: 'color' },
  { key: 'exhaustType', label: 'Escapamento', type: 'select', opts: [
    ['single', 'Cano Único Esportivo'],
    ['double', 'Cano Duplo (Par)']
  ]},
  { key: 'exhaustSize', label: 'Tamanho da Ponteira', type: 'select', opts: [
    ['short', 'Curto (Direto / Estalado)'],
    ['normal', 'Tamanho Padrão'],
    ['long', 'Longo Estendido']
  ]},
  { key: 'headlightColor', label: 'Luz do Farol', type: 'select', opts: [
    ['#ffffff', 'Branco LED Super Brilho'],
    ['#fef08a', 'Amarelo / Xenon Ouro'],
    ['#38bdf8', 'Azulado Neon Xênon']
  ]},
  { key: 'helmetColor', label: 'Cor do Capacete', type: 'color' },
  { key: 'visorColor', label: 'Cor da Viseira (Espelho)', type: 'color' },
  { key: 'outfit', label: 'Roupa do Piloto', type: 'select', opts: [
    ['street', 'Camiseta & Bermuda'],
    ['racer', 'Jaqueta Esportiva'],
    ['hoodie', 'Moletom Urbano']
  ]},
  { key: 'shirtColor', label: 'Cor da Camisa/Jaqueta', type: 'color' },
  { key: 'helmet', label: 'Modelo de Capacete', type: 'select', opts: [
    ['sport', 'Esportivo com Viseira Espelhada'],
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
  { key: 'trackLen', label: 'Distância da Pista', type: 'select', opts: [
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
// 3. CENA THREE.JS E ILUMINAÇÃO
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
// 4. CONSTRUTOR DE MOTO E PILOTO
// ==========================================
function createMotoAndRider(options, isPlayer = false) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.42, 0.72);
  root.add(pivot);

  const bike = new THREE.Group();
  bike.position.set(0, -0.42, -0.72);
  pivot.add(bike);

  const rider = new THREE.Group();
  bike.add(rider);

  const matFrame = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.7, roughness: 0.35 });
  const matPaint = new THREE.MeshStandardMaterial({ color: options.bikeColor, metalness: 0.55, roughness: 0.25 });
  const matDecal = new THREE.MeshStandardMaterial({ color: options.decalColor || 0xffb703, metalness: 0.4, roughness: 0.3 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.15 });
  const matTire = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: 0.85 });
  const matExhaust = new THREE.MeshStandardMaterial({ color: options.bikeModel === 'trail' ? 0x222222 : 0xb08d57, metalness: 0.8, roughness: 0.3 });

  function makeWheel(zPos, width, isKnobby = false) {
    const wg = new THREE.Group();
    wg.position.set(0, 0.42, zPos);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(isKnobby ? 0.36 : 0.34, width, 14, 28), matTire);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, width * 1.1, 16), matFrame);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, width * 1.35, 16), matChrome);
    disc.rotation.z = Math.PI / 2;
    wg.add(disc);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.025), matFrame);
      spoke.rotation.x = (i * Math.PI) / 6;
      wg.add(spoke);
    }
    return wg;
  }

  const isTrail = options.bikeModel === 'trail';
  const isSport = options.bikeModel === 'sport';

  const rearWheel = makeWheel(0.72, isTrail ? 0.13 : 0.11, isTrail);
  const frontWheel = makeWheel(-0.76, isTrail ? 0.10 : 0.085, isTrail);
  bike.add(rearWheel, frontWheel);

  const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.65), matFrame);
  swingarm.position.set(0, isTrail ? 0.52 : 0.44, 0.42);
  swingarm.rotation.x = -0.15;
  bike.add(swingarm);

  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.44), matFrame);
  engineBlock.position.set(0, isTrail ? 0.58 : 0.52, 0.02);
  engineBlock.castShadow = true;
  bike.add(engineBlock);

  let tank, tail;
  if (isSport) {
    tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.62), matPaint);
    tank.position.set(0, 0.88, -0.12);
    tank.rotation.x = 0.18;
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.50), matPaint);
    tail.position.set(0, 0.90, 0.62);
    tail.rotation.x = 0.25;

    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.45, 0.55), matPaint);
    fairing.position.set(0, 0.85, -0.42);
    fairing.rotation.x = -0.3;
    bike.add(fairing);
  } else if (isTrail) {
    tank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.52), matPaint);
    tank.position.set(0, 0.94, -0.10);
    tank.rotation.x = 0.08;
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.48), matPaint);
    tail.position.set(0, 1.02, 0.55);
    tail.rotation.x = 0.12;
  } else {
    tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.56), matPaint);
    tank.position.set(0, 0.86, -0.14);
    tank.rotation.x = 0.14;
    tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.44), matPaint);
    tail.position.set(0, 0.86, 0.64);
    tail.rotation.x = 0.28;
  }
  tank.castShadow = true;
  bike.add(tank, tail);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.46), matTire);
  seat.position.set(0, isTrail ? 0.92 : 0.77, 0.30);
  bike.add(seat);

  const lengthMult = options.exhaustSize === 'short' ? 0.6 : (options.exhaustSize === 'long' ? 1.4 : 1.0);
  const exhaustSides = options.exhaustType === 'double' ? [-0.2, 0.2] : [0.19];

  exhaustSides.forEach(exX => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.75 * lengthMult, 12), matExhaust);
    pipe.rotation.x = Math.PI / 2 - 0.18;
    pipe.position.set(exX, isTrail ? 0.62 : 0.36, 0.36 + (lengthMult - 1) * 0.1);
    bike.add(pipe);

    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.042, 0.34 * lengthMult, 12), matFrame);
    muffler.rotation.x = Math.PI / 2 - 0.25;
    muffler.position.set(exX * 1.02, isTrail ? 0.72 : 0.45, 0.68 + (lengthMult - 1) * 0.12);
    bike.add(muffler);
  });

  const handlebarY = isTrail ? 1.22 : (isSport ? 0.98 : 1.04);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 10), matFrame);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, handlebarY, -0.45);
  bike.add(handlebar);

  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.09, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  dash.position.set(0, handlebarY + 0.03, -0.53);
  dash.rotation.x = -0.5;
  bike.add(dash);

  const headlightMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.14),
    new THREE.MeshBasicMaterial({ color: options.headlightColor || 0xffffff })
  );
  headlightMesh.position.set(0, isSport ? 0.88 : 0.90, -0.62);
  bike.add(headlightMesh);

  const leftIndicator = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
  leftIndicator.position.set(-0.32, handlebarY, -0.45);
  leftIndicator.name = 'leftIndicator';
  const rightIndicator = leftIndicator.clone();
  rightIndicator.position.x = 0.32;
  rightIndicator.name = 'rightIndicator';
  bike.add(leftIndicator, rightIndicator);

  let spotLight = null;
  let headCone = null;
  if (isPlayer) {
    spotLight = new THREE.SpotLight(options.headlightColor || 0xfff6d6, 0, 85, Math.PI / 4.2, 0.45, 1);
    spotLight.position.set(0, 0.92, -0.68);
    spotLight.target.position.set(0, 0.1, -26);
    bike.add(spotLight);
    bike.add(spotLight.target);

    const coneGeo = new THREE.ConeGeometry(3.5, 18, 20, 1, true);
    coneGeo.translate(0, -9, 0);
    coneGeo.rotateX(Math.PI / 2 - 0.08);
    const coneMat = new THREE.MeshBasicMaterial({
      color: options.headlightColor || 0xfff8dc, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false
    });
    headCone = new THREE.Mesh(coneGeo, coneMat);
    headCone.position.set(0, 0.88, -0.68);
    bike.add(headCone);
  }

  const rider = new THREE.Group();
  bike.add(rider);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: options.shirtColor, roughness: 0.75 });
  const pantsColor = options.outfit === 'racer' ? 0x1e293b : (options.outfit === 'hoodie' ? 0x334155 : options.pantsColor);
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });

  const torsoY = isTrail ? 1.20 : 1.06;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.22), shirtMat);
  torso.position.set(0, torsoY, 0.14);
  torso.rotation.x = isSport ? 0.65 : 0.48;
  torso.castShadow = true;
  rider.add(torso);

  [-0.21, 0.21].forEach(ax => {
    const sleeveMat = options.outfit === 'street' ? skinMat : shirtMat;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.48, 10), sleeveMat);
    arm.position.set(ax * 1.15, torsoY + 0.06, -0.14);
    arm.rotation.x = isSport ? 1.35 : 1.18;
    arm.rotation.z = ax > 0 ? 0.22 : -0.22;
    rider.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.set(ax * 1.35, handlebarY + 0.01, -0.44);
    rider.add(hand);
  });

  [-0.17, 0.17].forEach(lx => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.40, 10), pantsMat);
    thigh.position.set(lx, torsoY - 0.28, 0.10);
    thigh.rotation.x = -1.05;
    rider.add(thigh);

    const shinMat = options.outfit === 'street' ? skinMat : pantsMat;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.40, 10), shinMat);
    shin.position.set(lx * 1.1, torsoY - 0.50, 0.02);
    shin.rotation.x = 0.35;
    rider.add(shin);

    if (options.shoes === 'flipflop') {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.22), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      sole.position.set(lx * 1.1, torsoY - 0.68, 0.06);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.19), skinMat);
      foot.position.set(lx * 1.1, torsoY - 0.65, 0.06);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.03, 0.04), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      strap.position.set(lx * 1.1, torsoY - 0.64, 0.02);
      rider.add(sole, foot, strap);
    } else if (options.shoes === 'boot') {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      boot.position.set(lx * 1.1, torsoY - 0.62, 0.05);
      rider.add(boot);
    } else {
      const sneaker = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.08, 0.23), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      sneaker.position.set(lx * 1.1, torsoY - 0.66, 0.05);
      rider.add(sneaker);
    }
  });

  const headGroup = new THREE.Group();
  headGroup.position.set(0, torsoY + 0.30, -0.02);
  rider.add(headGroup);

  const helmMat = new THREE.MeshStandardMaterial({ color: options.helmetColor, metalness: 0.4, roughness: 0.25 });
  const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 18), helmMat);
  headGroup.add(helmetShell);

  const visorMat = new THREE.MeshStandardMaterial({
    color: options.visorColor || 0x090d16,
    metalness: 0.95,
    roughness: 0.05,
    envMapIntensity: 1.5
  });
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.11, 0.15), visorMat);
  visor.position.set(0, 0.01, -0.11);
  headGroup.add(visor);

  return { root, pivot, bike, rider, rearWheel, frontWheel, spotLight, headCone, bikeGroup: bike };
}

// ==========================================
// 5. PISTA, CURVAS E CENÁRIOS
// ==========================================
const roadWidth = 11;
const roadGroup = new THREE.Group();
scene.add(roadGroup);

const trackSegments = 130;
const segmentLength = 40;
const totalTrackLen = trackSegments * segmentLength;

function getTrackX(z) {
  const norm = -z / totalTrackLen;
  return Math.sin(norm * Math.PI * 4.2) * 8.0 + Math.sin(norm * Math.PI * 1.5) * 4.5;
}

const roadMat = new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.85 });
const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.95 });
const sandMat = new THREE.MeshStandardMaterial({ color: 0xe2bb75, roughness: 0.9 });
const waterMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2, metalness: 0.8 });

let environmentMeshes = [];

function buildEnvironment() {
  environmentMeshes.forEach(m => roadGroup.remove(m));
  environmentMeshes = [];

  for (let i = 0; i < trackSegments; i++) {
    const zPos = -i * segmentLength - segmentLength / 2;
    const tx = getTrackX(zPos);

    const geom = new THREE.PlaneGeometry(roadWidth, segmentLength + 0.5, 1, 15);
    const mesh = new THREE.Mesh(geom, roadMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(tx, 0.01, zPos);
    mesh.receiveShadow = true;
    roadGroup.add(mesh);
    environmentMeshes.push(mesh);

    if (cfg.mapTheme === 'beach') {
      const leftSide = new THREE.Mesh(new THREE.PlaneGeometry(120, segmentLength + 0.5), grassMat);
      leftSide.rotation.x = -Math.PI / 2;
      leftSide.position.set(tx - 65, -0.02, zPos);
      roadGroup.add(leftSide);
      environmentMeshes.push(leftSide);

      const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, segmentLength + 0.5), sandMat);
      sand.rotation.x = -Math.PI / 2;
      sand.position.set(tx + 46, -0.015, zPos);
      roadGroup.add(sand);
      environmentMeshes.push(sand);

      const water = new THREE.Mesh(new THREE.PlaneGeometry(300, segmentLength + 0.5), waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.set(tx + 220, -0.03, zPos);
      roadGroup.add(water);
      environmentMeshes.push(water);
    } else {
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, segmentLength + 0.5), grassMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(tx, -0.03, zPos);
      roadGroup.add(ground);
      environmentMeshes.push(ground);
    }
  }

  const buildingMats = [
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
  ];

  for (let z = 10; z > -totalTrackLen; z -= 50) {
    const tx = getTrackX(z);
    [-1, 1].forEach(side => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
      post.position.set(tx + side * (roadWidth / 2 + 0.6), 1.6, z);
      roadGroup.add(post);
      environmentMeshes.push(post);

      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.08), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      signBoard.position.set(tx + side * (roadWidth / 2 + 0.6), 3.0, z);
      roadGroup.add(signBoard);
      environmentMeshes.push(signBoard);

      if (cfg.mapTheme === 'city') {
        const h = 14 + Math.random() * 20;
        const bld = new THREE.Mesh(new THREE.BoxGeometry(10, h, 14), buildingMats[Math.floor(Math.random() * buildingMats.length)]);
        bld.position.set(tx + side * (roadWidth / 2 + 12), h / 2, z);
        roadGroup.add(bld);
        environmentMeshes.push(bld);
      }
    });
  }
}

let finishLine = new THREE.Mesh(
  new THREE.BoxGeometry(roadWidth, 0.06, 3),
  new THREE.MeshBasicMaterial({ color: 0xfacc15 })
);
scene.add(finishLine);

// ==========================================
// 6. CHUVA E TEMPESTADE (PARTÍCULAS)
// ==========================================
const rainDrops = [];
const rainGeo = new THREE.BoxGeometry(0.03, 0.8, 0.03);
const rainMat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.6 });

function initRain() {
  for (let i = 0; i < 350; i++) {
    const m = new THREE.Mesh(rainGeo, rainMat);
    m.position.set(
      (Math.random() - 0.5) * 35,
      Math.random() * 20,
      (Math.random() - 0.5) * 120
    );
    scene.add(m);
    rainDrops.push(m);
  }
}
initRain();

// ==========================================
// 7. PARTÍCULAS DE FOGO E FAÍSCAS
// ==========================================
const sparks = [];
const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.22);

function spawnExhaustFlame(worldPos, isTurbo) {
  for (let i = 0; i < (isTurbo ? 6 : 2); i++) {
    const flameColors = isTurbo ? [0x38bdf8, 0x0ea5e9, 0xffffff] : [0xff5400, 0xff9e00, 0xffea00];
    const mat = new THREE.MeshBasicMaterial({
      color: flameColors[Math.floor(Math.random() * flameColors.length)],
      transparent: true,
      opacity: 0.9
    });
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(worldPos);
    m.position.x += (Math.random() - 0.5) * 0.14;
    m.position.y += (Math.random() - 0.5) * 0.14;
    scene.add(m);
    sparks.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 3,
      vy: 0.5 + Math.random() * 2,
      vz: 6 + Math.random() * 8,
      life: 0.2 + Math.random() * 0.18
    });
  }
}

// ==========================================
// 8. JOGADOR, RIVAIS E TRÂNSITO
// ==========================================
let player = null;
function rebuildPlayer() {
  if (player) scene.remove(player.root);
  player = createMotoAndRider(cfg, true);
  player.root.position.set(0, 0, 0);
  scene.add(player.root);
}
rebuildPlayer();
buildEnvironment();

const rivals = [];
const rivalPresets = [
  { bikeModel: 'sport', bikeColor: '#2563eb', decalColor: '#ffffff', shirtColor: '#f8fafc', pantsColor: '#3b82f6', helmetColor: '#dc2626', visorColor: '#111827', outfit: 'racer', helmet: 'sport', shoes: 'boot' },
  { bikeModel: 'naked', bikeColor: '#16a34a', decalColor: '#facc15', shirtColor: '#16a34a', pantsColor: '#f8fafc', helmetColor: '#16a34a', visorColor: '#0ea5e9', outfit: 'street', helmet: 'cross', shoes: 'sneaker' },
  { bikeModel: 'sport', bikeColor: '#dc2626', decalColor: '#000000', shirtColor: '#dc2626', pantsColor: '#e2e8f0', helmetColor: '#dc2626', visorColor: '#111827', outfit: 'racer', helmet: 'sport', shoes: 'boot' }
];

const traffic = [];
function createTrafficVehicle(isTruck) {
  const g = new THREE.Group();
  if (isTruck) {
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.4, 2.1),
      new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0xdc2626 : 0x1d4ed8, roughness: 0.4 })
    );
    cab.position.set(0, 1.4, -2.6);
    cab.castShadow = true;
    g.add(cab);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 3.0, 5.8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    cargo.position.set(0, 1.8, 1.2);
    cargo.castShadow = true;
    g.add(cargo);
    g.userData = { halfW: 1.2, halfLen: 4.2, isTruck: true };
  } else {
    const colors = [0x94a3b8, 0x0f172a, 0xb91c1c, 0x0369a1, 0xfacc15];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.75, 3.8),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.5, roughness: 0.3 })
    );
    body.position.y = 0.65;
    body.castShadow = true;
    g.add(body);
    g.userData = { halfW: 0.95, halfLen: 2.0, isTruck: false };
  }
  return g;
}

// ==========================================
// 9. ESTADO E CONTROLES
// ==========================================
const state = {
  mode: 'garage',
  speed: 0,
  x: 0,
  targetX: 0,
  z: 0,
  wheelieAngle: 0,
  holdingWheelie: false,
  holdingTurbo: false,
  hazardLights: false,
  nitro: 100,
  score: 0,
  firstPerson: false,
  garageYaw: 1.1,
  nightFactor: 0,
  rainFactor: 0,
  crashed: false,
  crashTimer: 0,
  invulnerableTimer: 0
};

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
    state.garageYaw += dx * 0.015;
  } else if (state.mode === 'race' && !state.crashed) {
    state.targetX = THREE.MathUtils.clamp(state.targetX + dx * 0.025, -4.2, 4.2);
  }
});
window.addEventListener('pointerup', () => { pointerDown = false; });

const bw = document.getElementById('bw');
const bt = document.getElementById('bt');
const bhazard = document.getElementById('bhazard');

bw.addEventListener('pointerdown', e => { e.stopPropagation(); sound.init(); state.holdingWheelie = true; });
bw.addEventListener('pointerup', () => { state.holdingWheelie = false; });
bw.addEventListener('pointerleave', () => { state.holdingWheelie = false; });

bt.addEventListener('pointerdown', e => {
  e.stopPropagation();
  sound.init();
  state.holdingTurbo = true;
  if (state.nitro > 10) sound.playTurboWhoosh();
});
bt.addEventListener('pointerup', () => { state.holdingTurbo = false; });
bt.addEventListener('pointerleave', () => { state.holdingTurbo = false; });

bhazard.addEventListener('pointerdown', e => {
  e.stopPropagation();
  state.hazardLights = !state.hazardLights;
  bhazard.style.background = state.hazardLights ? '#ef4444' : 'rgba(255,255,255,.2)';
});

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

window.addEventListener('keydown', e => {
  if (state.crashed) return;
  if (e.key === 'ArrowLeft' || e.key === 'a') state.targetX = Math.max(-4.2, state.targetX - 1.2);
  if (e.key === 'ArrowRight' || e.key === 'd') state.targetX = Math.min(4.2, state.targetX + 1.2);
  if (e.key === 'ArrowUp' || e.key === 'w') state.holdingWheelie = true;
  if (e.key === ' ' || e.key === 'Shift') {
    state.holdingTurbo = true;
    sound.playTurboWhoosh();
  }
  if (e.key === 'h') state.hazardLights = !state.hazardLights;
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
// 10. INICIAR E REINICIAR CORRIDA
// ==========================================
function startRace() {
  sound.init();
  document.getElementById('garage').classList.add('hide');
  document.getElementById('end').classList.add('hide');
  document.getElementById('hud').classList.remove('hide');
  document.getElementById('ctl').classList.remove('hide');

  buildEnvironment();

  state.mode = 'countdown';
  state.speed = 0;
  state.x = 0;
  state.targetX = 0;
  state.z = 0;
  state.wheelieAngle = 0;
  state.nitro = 100;
  state.score = 0;
  state.crashed = false;
  state.crashTimer = 0;
  state.invulnerableTimer = 0;

  player.root.position.set(0, 0, 0);
  player.pivot.rotation.x = 0;
  player.root.rotation.z = 0;
  player.rider.rotation.x = 0;
  finishLine.position.z = -totalTrackLen;

  rivals.forEach(r => scene.remove(r.moto.root));
  rivals.length = 0;
  traffic.forEach(t => scene.remove(t));
  traffic.length = 0;

  const lanes = [-3.5, 0, 3.5];
  rivalPresets.forEach((p, idx) => {
    const m = createMotoAndRider(p, false);
    m.root.position.set(lanes[idx], 0, -4 - idx * 2.5);
    scene.add(m.root);
    rivals.push({
      moto: m,
      x: lanes[idx],
      z: -4 - idx * 2.5,
      baseSpeed: 46 + Math.random() * 8,
      speed: 0,
      wheelieTimer: Math.random() * 5
    });
  });

  const trLanes = [-3.5, 0, 3.5];
  for (let z = -120; z > -totalTrackLen + 60; z -= 65) {
    const isTruck = Math.random() > 0.5;
    const veh = createTrafficVehicle(isTruck);
    const lane = trLanes[Math.floor(Math.random() * trLanes.length)];
    veh.position.set(lane, 0, z);
    veh.userData.speed = isTruck ? 18 : 24;
    veh.userData.passed = false;
    scene.add(veh);
    traffic.push(veh);
  }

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
      sound.playTurboWhoosh();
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
// 11. AMBIENTE (DIA/NOITE E CHUVA/TEMPESTADE)
// ==========================================
const daySky = new THREE.Color(0x7ec0ee);
const nightSky = new THREE.Color(0x070b19);
const stormSky = new THREE.Color(0x1e293b);

function updateEnvironment(progress, dt) {
  let targetNight = 0;
  if (cfg.period === 'night') targetNight = 1;
  else if (cfg.period === 'day') targetNight = 0;
  else targetNight = THREE.MathUtils.smoothstep(progress, 0.2, 0.7);

  state.nightFactor = THREE.MathUtils.lerp(state.nightFactor, targetNight, 0.05);

  let targetRain = 0;
  if (cfg.weather === 'storm') targetRain = 1;
  else if (cfg.weather === 'clear') targetRain = 0;
  else targetRain = progress > 0.35 ? 1 : 0; // Dinâmico na segunda metade

  state.rainFactor = THREE.MathUtils.lerp(state.rainFactor, targetRain, 0.05);

  const nf = state.nightFactor;
  const rf = state.rainFactor;

  let baseSky = daySky.clone().lerp(nightSky, nf);
  if (rf > 0.5) baseSky.lerp(stormSky, rf * 0.8);
  scene.background.copy(baseSky);
  scene.fog.color.copy(scene.background);

  sunLight.intensity = THREE.MathUtils.lerp(1.6, rf > 0.5 ? 0.3 : 0.18, nf > 0.5 ? 1 : rf);
  hemiLight.intensity = THREE.MathUtils.lerp(1.1, 0.3, rf);

  if (player.spotLight) {
    player.spotLight.intensity = (nf > 0.4 || rf > 0.5 ? 16 : 0);
    player.headCone.material.opacity = (nf > 0.4 || rf > 0.5 ? 0.28 : 0);
  }

  // Anima gotas de chuva e relâmpagos eventuais
  rainDrops.forEach(drop => {
    drop.position.y -= (65 + state.speed * 0.4) * dt;
    drop.position.z += state.speed * dt * 0.2;
    if (drop.position.y < 0) {
      drop.position.y = 20;
      drop.position.x = player.root.position.x + (Math.random() - 0.5) * 35;
      drop.position.z = player.root.position.z + (Math.random() - 0.5) * 60;
    }
  });

  if (rf > 0.7 && Math.random() < 0.003) {
    sound.playThunder();
    sunLight.intensity = 3.5;
    setTimeout(() => { sunLight.intensity = 0.4; }, 120);
  }
}

// ==========================================
// 12. MINIMAPA
// ==========================================
const mapCanvas = document.getElementById('map');
const mctx = mapCanvas.getContext('2d');

function drawMinimap() {
  mctx.clearRect(0, 0, 46, 170);
  mctx.fillStyle = 'rgba(255,255,255,0.12)';
  mctx.fillRect(18, 10, 10, 150);

  rivals.forEach(r => {
    const p = THREE.MathUtils.clamp(-r.z / totalTrackLen, 0, 1);
    const y = 158 - p * 146;
    mctx.fillStyle = '#38bdf8';
    mctx.beginPath();
    mctx.arc(23 + r.x * 1.2, y, 3, 0, Math.PI * 2);
    mctx.fill();
  });

  const pp = THREE.MathUtils.clamp(-state.z / totalTrackLen, 0, 1);
  const py = 158 - pp * 146;
  mctx.fillStyle = '#ffb703';
  mctx.beginPath();
  mctx.arc(23 + state.x * 1.2, py, 4.2, 0, Math.PI * 2);
  mctx.fill();
}

// ==========================================
// 13. LOOP PRINCIPAL
// ==========================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (player && player.bikeGroup) {
    const leftInd = player.bikeGroup.getObjectByName('leftIndicator');
    const rightInd = player.bikeGroup.getObjectByName('rightIndicator');
    if (leftInd && rightInd) {
      const flash = state.hazardLights && Math.floor(clock.elapsedTime * 6) % 2 === 0;
      leftInd.material.color.setHex(flash ? 0xffaa00 : 0x553300);
      rightInd.material.color.setHex(flash ? 0xffaa00 : 0x553300);
    }
  }

  if (state.mode === 'garage') {
    updateEnvironment(0, dt);
    player.root.position.set(0, 0, 0);
    player.root.rotation.y = state.garageYaw;
    camera.position.set(0, 1.2, 3.2);
    camera.lookAt(0, 0.8, 0);
    renderer.render(scene, camera);
    return;
  }

  player.root.rotation.y = 0;

  const progress = THREE.MathUtils.clamp(-state.z / totalTrackLen, 0, 1);
  updateEnvironment(progress, dt);

  if (state.mode === 'race') {
    if (state.crashed) {
      state.crashTimer -= dt;
      state.speed = Math.max(0, state.speed - 70 * dt);
      player.root.rotation.z = THREE.MathUtils.lerp(player.root.rotation.z, Math.PI / 2, dt * 6);
      player.rider.rotation.x = THREE.MathUtils.lerp(player.rider.rotation.x, -1.2, dt * 6);

      if (state.crashTimer <= 0) {
        state.crashed = false;
        state.invulnerableTimer = 2.0;
        player.root.rotation.z = 0;
        player.rider.rotation.x = 0;
      }
    } else {
      if (state.invulnerableTimer > 0) {
        state.invulnerableTimer -= dt;
        player.root.visible = Math.floor(clock.elapsedTime * 15) % 2 === 0;
      } else {
        player.root.visible = true;
      }

      const usingTurbo = state.holdingTurbo && state.nitro > 1;
      const maxSpd = usingTurbo ? 85 : (state.holdingWheelie ? 66 : 60);
      const accel = usingTurbo ? 42 : 22;

      if (state.speed < maxSpd) {
        state.speed = Math.min(maxSpd, state.speed + accel * dt);
      } else {
        state.speed = THREE.MathUtils.lerp(state.speed, maxSpd, dt * 2.5);
      }

      if (usingTurbo) {
        state.nitro = Math.max(0, state.nitro - 30 * dt);
      } else {
        const regen = state.holdingWheelie ? 18 : 7;
        state.nitro = Math.min(100, state.nitro + regen * dt);
      }

      const trackCenter = getTrackX(state.z);
      const prevX = state.x;
      const desiredX = trackCenter + state.targetX;
      state.x = THREE.MathUtils.lerp(state.x, desiredX, dt * 6);

      const lean = (prevX - state.x) * 3.5;
      player.root.rotation.z = THREE.MathUtils.clamp(lean, -0.42, 0.42);

      const targetWheelie = state.holdingWheelie ? 0.65 : 0;
      state.wheelieAngle = THREE.MathUtils.lerp(state.wheelieAngle, targetWheelie, dt * 5.5);
      player.pivot.rotation.x = state.wheelieAngle;

      if (state.wheelieAngle > 0.35) {
        state.score += Math.round(state.speed * dt * 3);
      }

      state.z -= state.speed * dt;
      player.root.position.set(state.x, 0, state.z);

      player.rearWheel.rotation.x -= state.speed * dt * 3;
      if (!state.holdingWheelie) {
        player.frontWheel.rotation.x -= state.speed * dt * 3;
      }

      if (usingTurbo || state.wheelieAngle > 0.5 || Math.random() < 0.25) {
        const exhaustPos = new THREE.Vector3(state.x + 0.19, 0.42, state.z + 0.85);
        spawnExhaustFlame(exhaustPos, usingTurbo);
      }

      // Inteligência dos Rivais na Competição (desviam e tentam te ultrapassar)
      rivals.forEach(r => {
        const rTrackCenter = getTrackX(r.z);
        const targetRSpd = r.baseSpeed + Math.sin(clock.elapsedTime + r.x) * 4;
        r.speed = THREE.MathUtils.lerp(r.speed, targetRSpd, dt * 2);
        r.z -= r.speed * dt;
        
        // Se o jogador bater, rivais ganham vantagem e passam
        const targetRx = rTrackCenter + r.x;
        r.x = THREE.MathUtils.lerp(r.x, targetRx, dt * 4);
        r.moto.root.position.set(r.x, 0, r.z);
        r.moto.rearWheel.rotation.x -= r.speed * dt * 3;
        r.moto.frontWheel.rotation.x -= r.speed * dt * 3;

        r.wheelieTimer -= dt;
        const rWheelie = (r.wheelieTimer < 0 && r.wheelieTimer > -1.8) ? 0.48 : 0;
        if (r.wheelieTimer < -4) r.wheelieTimer = 3 + Math.random() * 4;
        r.moto.pivot.rotation.x = THREE.MathUtils.lerp(r.moto.pivot.rotation.x, rWheelie, dt * 4);
      });

      // Tráfego e colisão rigorosa (moto para e cai)
      traffic.forEach(veh => {
        veh.position.z -= veh.userData.speed * dt;
        const dz = Math.abs(veh.position.z - state.z);
        const dx = Math.abs(veh.position.x - state.x);

        if (dz < veh.userData.halfLen + 0.5 && dx < veh.userData.halfW + 0.25 && state.invulnerableTimer <= 0 && !state.crashed) {
          state.crashed = true;
          state.crashTimer = 1.8;
          sound.playCrash();
          spawnExhaustFlame(new THREE.Vector3(state.x, 0.7, state.z - 0.5), true);
          showBonusText('COLISÃO! MOTO PAROU');
        }

        if (!veh.userData.passed && veh.position.z > state.z + veh.userData.halfLen) {
          veh.userData.passed = true;
          if (dx < veh.userData.halfW + 1.2) {
            state.score += 300;
            state.nitro = Math.min(100, state.nitro + 22);
            sound.playBonus();
            showBonusText('FINA PERFEITA! +300 PTS');
          }
        }
      });

      if (-state.z >= totalTrackLen) {
        state.mode = 'end';
        const ahead = rivals.filter(r => r.z < state.z).length;
        const place = ahead + 1;
        document.getElementById('hud').classList.add('hide');
        document.getElementById('ctl').classList.add('hide');
        document.getElementById('end').classList.remove('hide');
        document.getElementById('endT').textContent = place === 1 ? '🏆 1º LUGAR!' : `${place}º LUGAR!`;
        document.getElementById('endStats').innerHTML = `Pontuação: <b>${state.score} pts</b><br>Velocidade Máx: <b>${Math.round(maxSpd * 3.6)} km/h</b>`;
      }
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.mesh.position.x += s.vx * dt;
    s.mesh.position.y += s.vy * dt;
    s.mesh.position.z += s.vz * dt;
    s.vy -= 9.8 * dt;
    s.mesh.scale.multiplyScalar(0.92);
    if (s.life <= 0) {
      scene.remove(s.mesh);
      sparks.splice(i, 1);
    }
  }

  const lookTargetZ = state.z - 16;
  const lookTargetX = getTrackX(lookTargetZ) + state.x * 0.35;

  if (state.firstPerson) {
    camera.position.set(
      state.x,
      1.38 + Math.sin(state.wheelieAngle) * 0.45,
      state.z - 0.18
    );
    camera.lookAt(lookTargetX, 1.15 + Math.sin(state.wheelieAngle) * 1.4, lookTargetZ);
  } else {
    const turboZoom = state.holdingTurbo && state.nitro > 1 ? 0.6 : 0;
    camera.position.lerp(
      new THREE.Vector3(state.x * 0.75, 1.85, state.z + 3.8 + turboZoom),
      dt * 10
    );
    camera.lookAt(lookTargetX, 1.05, lookTargetZ);
  }

  sound.updateEngine(state.speed / 85, state.holdingTurbo && state.nitro > 1, state.mode === 'race' && !state.crashed);
  const kmh = Math.round(state.speed * 3.6);
  document.getElementById('spd').textContent = kmh;
  document.getElementById('nfill').style.width = `${state.nitro}%`;
  document.getElementById('pts').textContent = state.score;
  document.getElementById('pfill').style.width = `${progress * 100}%`;
  document.getElementById('dist').textContent = `${Math.max(0, Math.round(totalTrackLen + state.z))} m`;

  const place = rivals.filter(r => r.z < state.z).length + 1;
  document.getElementById('rank').textContent = `${place}º / 4`;

  drawMinimap();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

animate();
