// ===== Danger Noodle — game logic =====
const N = 20;                                  // grid is 20 x 20 cells
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const C = cv.width / N;                        // size of one cell in px
const $ = id => document.getElementById(id);

// ---------- Difficulty levels ----------
// start: ms per tick at the start · step: ms faster per apple · min: fastest it gets
// wrap: snake passes through walls · rocks: obstacles on the board
const LEVELS = {
  easy:   { name: 'Easy',   start: 170, step: 3, min: 100, wrap: true,  rocks: 0,
            hint: 'Slow snake. Walls wrap around — go off one side, come back the other.' },
  medium: { name: 'Medium', start: 140, step: 5, min: 70,  wrap: false, rocks: 0,
            hint: 'Classic rules. Walls are deadly.' },
  hard:   { name: 'Hard',   start: 100, step: 6, min: 50,  wrap: false, rocks: 8,
            hint: 'Fast snake, deadly walls, and rocks in the grass.' },
};

let snake, dir, queue, apple, score, speed, rocks = [];
let level = 'medium', bests = { easy: 0, medium: 0, hard: 0 };
let timer = null, state = 'idle', pops = [];

try {
  const saved = JSON.parse(localStorage.getItem('snakeBests') || '{}');
  bests = { ...bests, ...saved };
  const old = +localStorage.getItem('snakeBest') || 0;   // score from before levels existed
  if (old > bests.medium) bests.medium = old;
  if (LEVELS[localStorage.getItem('snakeLevel')]) level = localStorage.getItem('snakeLevel');
} catch (e) {}

function setLevel(l) {
  if (!LEVELS[l] || state === 'play' || state === 'paused') return;
  level = l;
  try { localStorage.setItem('snakeLevel', l); } catch (e) {}
  document.querySelectorAll('.lvl').forEach(b => b.setAttribute('aria-checked', b.dataset.l === l));
  $('hint').textContent = LEVELS[l].hint;
  $('best').textContent = bests[l];
  $('bestLbl').textContent = 'Best · ' + LEVELS[l].name;
  reset();
  draw();
}

// ---------- Game state ----------
function reset() {
  const L = LEVELS[level];
  snake = [{ x: 6, y: 10 }, { x: 5, y: 10 }, { x: 4, y: 10 }];
  dir = { x: 1, y: 0 };
  queue = [];
  score = 0;
  speed = L.start;
  pops = [];
  rocks = [];
  $('score').textContent = 0;
  while (rocks.length < L.rocks) {
    const r = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
    const nearStart = r.y >= 8 && r.y <= 12 && r.x <= 12;   // keep the starting lane clear
    if (!nearStart && !isBlocked(r)) rocks.push(r);
  }
  placeApple();
}

function isBlocked(p) {
  return snake.some(s => s.x === p.x && s.y === p.y) || rocks.some(r => r.x === p.x && r.y === p.y);
}

function placeApple() {
  do {
    apple = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
  } while (isBlocked(apple));
}

// Queue turns so fast double-taps aren't lost, and block 180° reversals
function turn(dx, dy) {
  if (state !== 'play') return;
  const last = queue.length ? queue[queue.length - 1] : dir;
  if (dx === -last.x && dy === -last.y) return;
  if (dx === last.x && dy === last.y) return;
  if (queue.length < 3) queue.push({ x: dx, y: dy });
}

// One tick: move, check collisions, eat
function step() {
  if (queue.length) dir = queue.shift();
  const L = LEVELS[level];
  const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (L.wrap) { h.x = (h.x + N) % N; h.y = (h.y + N) % N; }
  const hitWall = h.x < 0 || h.y < 0 || h.x >= N || h.y >= N;
  const hitSelf = snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y);
  const hitRock = rocks.some(r => r.x === h.x && r.y === h.y);
  if (hitWall || hitSelf || hitRock) return over();

  snake.unshift(h);
  if (h.x === apple.x && h.y === apple.y) {
    score++;
    $('score').textContent = score;
    pops.push({ x: apple.x, y: apple.y, t: 0 });
    placeApple();
    if (speed > L.min) { speed = Math.max(L.min, speed - L.step); loop(); }   // speed up
  } else {
    snake.pop();
  }
  draw();
}

function loop() {
  clearInterval(timer);
  timer = setInterval(step, speed);
}

function showMenu(on) {
  $('levels').hidden = !on;
  $('hint').textContent = on ? LEVELS[level].hint : '';
}

function start() {
  reset();
  state = 'play';
  $('ov').hidden = true;
  $('pause').textContent = 'Pause';
  draw();
  loop();
}

function over() {
  clearInterval(timer);
  state = 'over';
  const newBest = score > bests[level];
  if (newBest) {
    bests[level] = score;
    $('best').textContent = score;
    try { localStorage.setItem('snakeBests', JSON.stringify(bests)); } catch (e) {}
  }
  $('ovT').textContent = newBest ? 'New best!' : 'Game over';
  $('ovP').textContent = 'You ate ' + score + ' apple' + (score === 1 ? '' : 's') + ' on ' + LEVELS[level].name + '.';
  showMenu(true);
  $('go').textContent = 'Play again';
  $('ov').hidden = false;
  $('go').focus();
}

function pause() {
  if (state === 'play') {
    clearInterval(timer);
    state = 'paused';
    $('pause').textContent = 'Resume';
    $('ovT').textContent = 'Paused';
    $('ovP').textContent = 'Take a breather.';
    showMenu(false);
    $('go').textContent = 'Resume';
    $('ov').hidden = false;
  } else if (state === 'paused') {
    state = 'play';
    $('pause').textContent = 'Pause';
    $('ov').hidden = true;
    loop();
  }
}

// ---------- Drawing ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }

function draw() {
  // checkerboard grass
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#7cc456' : '#86ce5e';
      ctx.fillRect(i * C, j * C, C, C);
    }

  // rocks (hard level)
  rocks.forEach(r => {
    const rx = r.x * C + C / 2, ry = r.y * C + C / 2;
    ctx.fillStyle = '#0003';
    ctx.beginPath(); ctx.ellipse(rx, ry + C * .34, C * .4, C * .1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d7f86';
    ctx.beginPath(); ctx.ellipse(rx, ry + 2, C * .42, C * .36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a3a6ad';
    ctx.beginPath(); ctx.ellipse(rx - C * .1, ry - C * .08, C * .2, C * .14, -.4, 0, 7); ctx.fill();
  });

  // apple
  const ax = apple.x * C + C / 2, ay = apple.y * C + C / 2;
  ctx.fillStyle = '#0003';
  ctx.beginPath(); ctx.ellipse(ax, ay + C * .38, C * .32, C * .1, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8382c';
  ctx.beginPath(); ctx.arc(ax, ay + 2, C * .38, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8a7a';
  ctx.beginPath(); ctx.arc(ax - C * .13, ay - C * .06, C * .1, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax, ay - C * .28); ctx.lineTo(ax + 2, ay - C * .46); ctx.stroke();
  ctx.fillStyle = '#3f9d2f';
  ctx.beginPath(); ctx.ellipse(ax + C * .14, ay - C * .4, C * .14, C * .07, -.5, 0, 7); ctx.fill();

  // snake body (tapers toward the tail)
  snake.forEach((s, i) => {
    const t = i / snake.length, pad = i === 0 ? 2 : 3 + t * 3;
    ctx.fillStyle = i === 0 ? '#1f6fb8' : (i % 2 ? '#2a86d6' : '#3596e6');
    rr(s.x * C + pad, s.y * C + pad, C - pad * 2, C - pad * 2, C * .35);
  });

  // eyes + tongue
  const h = snake[0], hx = h.x * C + C / 2, hy = h.y * C + C / 2, px = -dir.y, py = dir.x;
  [1, -1].forEach(k => {
    const ex = hx + px * k * C * .18 + dir.x * C * .12;
    const ey = hy + py * k * C * .18 + dir.y * C * .12;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex, ey, C * .13, 0, 7); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(ex + dir.x * 3, ey + dir.y * 3, C * .06, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = '#e8382c'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx + dir.x * C * .45, hy + dir.y * C * .45);
  ctx.lineTo(hx + dir.x * C * .7, hy + dir.y * C * .7);
  ctx.stroke();

  // floating "+1" after eating
  pops = pops.filter(p => p.t < 6);
  pops.forEach(p => {
    ctx.fillStyle = 'rgba(255,255,255,' + (1 - p.t / 6) + ')';
    ctx.font = 'bold 22px Nunito';
    ctx.textAlign = 'center';
    ctx.fillText('+1', p.x * C + C / 2, p.y * C + C / 2 - p.t * 5);
    p.t++;
  });
}

// ---------- Input ----------
const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
};

document.addEventListener('keydown', e => {
  if (KEYS[e.key]) { e.preventDefault(); turn(...KEYS[e.key]); }
  else if (e.key === ' ') { e.preventDefault(); (state === 'idle' || state === 'over') ? start() : pause(); }
  else if (e.key === 'Enter' && (state === 'idle' || state === 'over')) start();
  else if (e.key === '1') setLevel('easy');
  else if (e.key === '2') setLevel('medium');
  else if (e.key === '3') setLevel('hard');
});

document.querySelectorAll('.lvl').forEach(b => b.addEventListener('click', () => setLevel(b.dataset.l)));

document.querySelectorAll('.dpad button').forEach(b =>
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    turn(...b.dataset.d.split(',').map(Number));
  })
);

$('go').addEventListener('click', () => state === 'paused' ? pause() : start());
$('pause').addEventListener('click', () => { if (state === 'play' || state === 'paused') pause(); });

// swipe on phones
let sx, sy;
cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
});

setLevel(level);
