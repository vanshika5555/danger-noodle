// ===== Danger Noodle — game logic =====
const N = 20;                                  // grid is 20 x 20 cells
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const C = cv.width / N;                        // size of one cell in px
const $ = id => document.getElementById(id);

let snake, dir, queue, apple, score, speed;
let best = 0, timer = null, state = 'idle', pops = [];

try { best = +localStorage.getItem('snakeBest') || 0; } catch (e) {}
$('best').textContent = best;

// ---------- Game state ----------
function reset() {
  snake = [{ x: 6, y: 10 }, { x: 5, y: 10 }, { x: 4, y: 10 }];
  dir = { x: 1, y: 0 };
  queue = [];
  score = 0;
  speed = 140;                                 // ms per tick
  pops = [];
  $('score').textContent = 0;
  placeApple();
}

function placeApple() {
  do {
    apple = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
  } while (snake.some(s => s.x === apple.x && s.y === apple.y));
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
  const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  const hitWall = h.x < 0 || h.y < 0 || h.x >= N || h.y >= N;
  const hitSelf = snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y);
  if (hitWall || hitSelf) return over();

  snake.unshift(h);
  if (h.x === apple.x && h.y === apple.y) {
    score++;
    $('score').textContent = score;
    pops.push({ x: apple.x, y: apple.y, t: 0 });
    placeApple();
    if (speed > 60) { speed -= 5; loop(); }    // speed up
  } else {
    snake.pop();
  }
  draw();
}

function loop() {
  clearInterval(timer);
  timer = setInterval(step, speed);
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
  const newBest = score > best;
  if (newBest) {
    best = score;
    $('best').textContent = best;
    try { localStorage.setItem('snakeBest', best); } catch (e) {}
  }
  $('ovT').textContent = newBest ? 'New best!' : 'Game over';
  $('ovP').textContent = 'You ate ' + score + ' apple' + (score === 1 ? '' : 's') + '.';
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
});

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

reset();
draw();
