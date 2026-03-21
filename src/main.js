import './style.css';

const ANIMALS = [
  '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷',
  '🐸','🐵','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🐺','🐴','🦄','🐝',
  '🦋','🐌','🐞','🐢','🐍','🦎','🐙','🐠','🐟','🐬','🐳','🦈','🐊',
  '🐅','🐆','🦓','🦍','🐘','🦛','🐪','🦒','🦘','🐄','🐎','🐑','🦙',
  '🐐','🦌','🐕','🐈','🐓','🦚','🦜','🦢','🦩','🐇','🦝','🦦','🦥',
  '🐁','🐿','🦔','🐉','🦕','🦖',
];

const VEHICLES = ['🚜','🚛','🏗','🚧','🚚'];

const CONFETTI_COLORS = [
  '#ff6b6b','#ffd93d','#6bcb77','#4d96ff',
  '#ff922b','#cc5de8','#f06595','#74c0fc',
];

const NOTES = [261, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784];

// --- Canvas confetti ---
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let particles = [];

function addConfetti(x, y) {
  for (let i = 0; i < 45; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 22,
      vy: (Math.random() - 1.1) * 16,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      w: Math.random() * 14 + 6,
      h: Math.random() * 8 + 4,
      gravity: 0.55,
      life: 1,
      decay: Math.random() * 0.018 + 0.008,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.2,
    });
  }
}

function drawLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.98;
    p.life -= p.decay;
    p.rotation += p.rotSpeed;
  }
  requestAnimationFrame(drawLoop);
}
drawLoop();

// --- Audio ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playNote(freq) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.6, audioCtx.currentTime + 0.12);
  gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.55);
}

// --- DOM helpers ---
function spawnEmoji(emoji, x, y) {
  const el = document.createElement('div');
  el.className = 'emoji-pop';
  el.textContent = emoji;
  el.style.left = `${Math.max(20, Math.min(x - 65, window.innerWidth - 160))}px`;
  el.style.top  = `${Math.max(20, Math.min(y - 65, window.innerHeight - 200))}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function showKey(key) {
  // Remove previous key label if any
  document.querySelectorAll('.key-label').forEach(el => el.remove());
  const el = document.createElement('div');
  el.className = 'key-label';
  el.textContent = key === ' ' ? '⭐' : key;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1700);
}

// --- Hint ---
const hint = document.getElementById('hint');
let hintGone = false;

function hideHint() {
  if (hintGone) return;
  hintGone = true;
  hint.style.opacity = '0';
  setTimeout(() => hint.remove(), 900);
}

// --- Shared trigger ---
function trigger(x, y, label = '') {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  hideHint();

  const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  spawnEmoji(animal, x, y);
  addConfetti(x + 65, y + 65);
  playNote(NOTES[Math.floor(Math.random() * NOTES.length)]);
  if (label) showKey(label);
}

// --- Keyboard handler ---
document.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const x = Math.random() * (window.innerWidth  - 200) + 100;
  const y = Math.random() * (window.innerHeight - 250) + 100;
  trigger(x, y, e.key.length === 1 ? e.key : '');
});

// --- Touch handler ---
document.addEventListener('touchstart', (e) => {
  e.preventDefault();
  for (const touch of e.changedTouches) {
    trigger(touch.clientX, touch.clientY);
  }
}, { passive: false });

// --- Vehicle crossings ---
function spawnVehicle() {
  const v = VEHICLES[Math.floor(Math.random() * VEHICLES.length)];
  const el = document.createElement('div');
  el.className = 'vehicle-cross';
  el.textContent = v;
  el.style.top = `${Math.random() * (window.innerHeight - 120) + 20}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 5000);
  setTimeout(spawnVehicle, Math.random() * 12000 + 15000);
}
setTimeout(spawnVehicle, 6000);
