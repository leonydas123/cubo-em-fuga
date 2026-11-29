import * as THREE from 'three';

// --- Cena básica ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe8ff);
scene.fog = new THREE.Fog(0xcfe8ff, 20, 70);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 4, 8);
camera.lookAt(0, 0, -6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(5, 10, 5);
scene.add(sun);

// --- Pista ---
const LANES = [-3, 0, 3];
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 200),
  new THREE.MeshStandardMaterial({ color: 0x2b2d42 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.z = -80;
scene.add(ground);

const stripes = [];
for (const x of [-1.5, 1.5]) {
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.02, 3),
      new THREE.MeshBasicMaterial({ color: 0xf1f1f1 })
    );
    s.position.set(x, 0.01, -i * 8);
    scene.add(s);
    stripes.push(s);
  }
}

// --- Jogador e obstáculos ---
const player = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.2, 1.2),
  new THREE.MeshStandardMaterial({ color: 0xffd166 })
);
player.position.y = 0.6;
scene.add(player);

const obstacleGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
const obstacleMat = new THREE.MeshStandardMaterial({ color: 0xef476f });
let obstacles = [];

// --- Estado do jogo ---
let lane = 1, playing = false, score = 0, speed = 14, spawnTimer = 0;
let best = 0;
try { best = Number(localStorage.getItem('cubo-em-fuga-best')) || 0; } catch {}

const $score = document.getElementById('score');
const $best = document.getElementById('best');
const $msg = document.getElementById('msg');
const $title = document.getElementById('title');
const $sub = document.getElementById('sub');
$best.textContent = `Recorde: ${best}`;

function start() {
  obstacles.forEach(o => scene.remove(o));
  obstacles = [];
  lane = 1; score = 0; speed = 14; spawnTimer = 0;
  playing = true;
  $msg.classList.add('hidden');
}

function gameOver() {
  playing = false;
  const final = Math.floor(score);
  if (final > best) {
    best = final;
    try { localStorage.setItem('cubo-em-fuga-best', best); } catch {}
  }
  $best.textContent = `Recorde: ${best}`;
  $title.textContent = 'Fim de jogo';
  $sub.textContent = `Você fez ${final} pontos.`;
  $msg.classList.remove('hidden');
}

function move(dir) {
  if (!playing) return;
  lane = Math.max(0, Math.min(2, lane + dir));
}

// --- Controles ---
addEventListener('keydown', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') move(-1);
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') move(1);
  else if (e.code === 'Space' && !playing) start();
});
addEventListener('pointerdown', e => {
  if (!playing) start();
  else move(e.clientX < innerWidth / 2 ? -1 : 1);
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// --- Loop principal ---
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);

  player.position.x += (LANES[lane] - player.position.x) * Math.min(1, dt * 14);

  if (playing) {
    speed += dt * 0.4;
    score += dt * 10;
    $score.textContent = Math.floor(score);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const o = new THREE.Mesh(obstacleGeo, obstacleMat);
      o.position.set(LANES[Math.floor(Math.random() * 3)], 0.9, -60);
      scene.add(o);
      obstacles.push(o);
      spawnTimer = Math.max(0.45, 1.1 - score / 400);
    }

    for (const o of obstacles) {
      o.position.z += speed * dt;
      if (Math.abs(o.position.x - player.position.x) < 1.4 && Math.abs(o.position.z - player.position.z) < 1.5) {
        gameOver();
      }
    }
    obstacles = obstacles.filter(o => {
      if (o.position.z > 12) { scene.remove(o); return false; }
      return true;
    });

    for (const s of stripes) {
      s.position.z += speed * dt;
      if (s.position.z > 10) s.position.z -= 96;
    }
  }

  renderer.render(scene, camera);
}
loop();
