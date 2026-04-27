const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const CX = W / 2, CY = H / 2 - 10;

const COLORS = {
  red:    { hex: '#E24B4A', name: 'Красный' },
  yellow: { hex: '#EF9F27', name: 'Жёлтый' },
  blue:   { hex: '#378ADD', name: 'Синий' },
  orange: { hex: '#D85A30', name: 'Оранжевый' },
  green:  { hex: '#639922', name: 'Зелёный' },
  purple: { hex: '#7F77DD', name: 'Фиолетовый' },
};
const BASE  = ['red', 'yellow', 'blue'];
const MIXED = ['orange', 'green', 'purple'];
const MIX = {
  'red+yellow': 'orange', 'yellow+red': 'orange',
  'yellow+blue': 'green', 'blue+yellow': 'green',
  'red+blue': 'purple',   'blue+red': 'purple',
};
const POSITIONS = [
  { x: CX,       y: CY - 130 },
  { x: CX + 130, y: CY - 55  },
  { x: CX + 115, y: CY + 85  },
  { x: CX,       y: CY + 140 },
  { x: CX - 115, y: CY + 85  },
  { x: CX - 130, y: CY - 55  },
];
const EDGES  = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3],[1,4],[2,5]];
const NODE_R = 30;
const BLOB_FRAMES = 20; // ~333ms at 60fps

let nodes = [], selected = null, queue = [], combo = 1;
let score = 0, timeLeft = 30, maxTime = 30, alive = false;
let timerInterval = null, rafId = null;
let particles = [], flyingBlobs = [];
let rerollMode = false;

function lerp(a, b, t) { return a + (b - a) * t; }
function easeOutCubic(t) { return 1 - (1 - t) ** 3; }
function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function colorsOnGraph() { return new Set(nodes.map(n => n.color)); }

function nextQueueColor(exclude = []) {
  const onGraph = colorsOnGraph();
  const excludeSet = new Set(exclude);
  const candidates = MIXED.filter(c => !onGraph.has(c) && !excludeSet.has(c));
  if (candidates.length) return rnd(candidates);
  const fallback = MIXED.filter(c => !excludeSet.has(c));
  return rnd(fallback.length ? fallback : MIXED);
}

function buildQueue(size = 5) {
  const q = [];
  for (let i = 0; i < size; i++) q.push(nextQueueColor(q.slice(-1)));
  return q;
}

function refreshQueueHead() {
  queue[0] = nextQueueColor(queue.slice(1, 2));
}

function mixKey(a, b)       { return MIX[a + '+' + b] || null; }
function areNeighbors(a, b) { return EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a)); }

function renderQueue() {
  const wrap = document.getElementById('queue-balls');
  wrap.innerHTML = '';
  queue.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'qball' + (i === 0 ? ' active' : '');
    d.style.background = COLORS[c] ? COLORS[c].hex : '#ccc';
    d.title = COLORS[c] ? COLORS[c].name : c;
    wrap.appendChild(d);
  });
}

function initGame() {
  alive = true; score = 0; timeLeft = 30; maxTime = 30;
  selected = null; particles = []; flyingBlobs = []; combo = 1; rerollMode = false;
  nodes = POSITIONS.map((p, i) => ({
    ...p, color: rnd(BASE), id: i,
    flashLife: 0, flashColor: null,
    spawnLife: 0, draining: false,
  }));
  queue = buildQueue(5);
  updateHUD(); renderQueue();
  clearInterval(timerInterval);
  timerInterval = setInterval(tick, 100);
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(renderLoop);
  document.getElementById('overlay').style.display = 'none';
  setStatus('Кликни узел — потом соседний чтобы смешать');
  setHint('');
}

// Game timer — runs at 100ms
function tick() {
  if (!alive) return;
  timeLeft = Math.max(0, timeLeft - 0.1);
  updateHUD();
  if (timeLeft <= 0) endGame();
}

// Render loop — runs at 60fps via rAF
function renderLoop() {
  updateFlyingBlobs();
  updateNodeAnimations();
  updateParticles();
  draw();
  rafId = requestAnimationFrame(renderLoop);
}

function updateFlyingBlobs() {
  flyingBlobs = flyingBlobs.filter(b => {
    b.t++;
    const p = easeOutCubic(Math.min(b.t / BLOB_FRAMES, 1));
    b.x = lerp(b.startX, b.tx, p);
    b.y = lerp(b.startY, b.ty, p);
    if (b.t >= BLOB_FRAMES) { b.onArrive(); return false; }
    return true;
  });
}

function updateNodeAnimations() {
  nodes.forEach(n => {
    if (n.flashLife > 0) n.flashLife = Math.max(0, n.flashLife - 0.05);
    if (n.spawnLife > 0) n.spawnLife = Math.max(0, n.spawnLife - 0.04);
  });
}

function spawnBlob(fromNode, toNode, color, onArrive) {
  flyingBlobs.push({
    x: fromNode.x, y: fromNode.y,
    startX: fromNode.x, startY: fromNode.y,
    tx: toNode.x, ty: toNode.y,
    t: 0, color, onArrive,
  });
}

function updateHUD() {
  document.getElementById('score-val').textContent = Math.round(score);
  document.getElementById('combo-val').textContent = 'x' + combo;
  document.getElementById('time-num').textContent  = Math.round(timeLeft);
  const pct = timeLeft / maxTime;
  const bar = document.getElementById('timer-bar');
  bar.style.width      = (pct * 100) + '%';
  bar.style.background = pct > 0.5 ? '#639922' : pct > 0.25 ? '#EF9F27' : '#E24B4A';
}

function setHint(t)   { document.getElementById('hint').textContent   = t; }
function setStatus(t) { document.getElementById('status').textContent = t; }

function tryMix(nA, nB) {
  const result = mixKey(nA.color, nB.color);
  if (!result) {
    setHint(COLORS[nA.color].name + ' + ' + COLORS[nB.color].name + ' — не смешиваются, −2с');
    timeLeft = Math.max(0, timeLeft - 2);
    combo = 1; updateHUD(); return;
  }

  const blobColor = COLORS[nA.color].hex;
  nA.draining = true;

  spawnBlob(nA, nB, blobColor, () => {
    nA.draining = false;

    // nB получает смешанный цвет + вспышка
    nB.color      = result;
    nB.flashColor = COLORS[result].hex;
    nB.flashLife  = 1.0;

    // nA получает новый базовый цвет + пульс появления
    nA.color     = rnd(BASE);
    nA.spawnLife = 1.0;

    const target = queue[0];
    if (result === target) {
      const points = (100 + Math.round(timeLeft)) * combo;
      score    += points;
      timeLeft  = Math.min(maxTime, timeLeft + 4);
      combo     = Math.min(combo + 1, 8);
      spawnParticles(nB.x, nB.y, COLORS[result].hex);
      queue.shift();
      nB.color = rnd(BASE);
      nB.spawnLife = 0.8;
      queue.push(nextQueueColor(queue.slice(-1)));
      refreshQueueHead();
      setHint('+' + Math.round(points) + ' очков! Комбо x' + combo + ' — +4с');
      renderQueue(); updateHUD();
    } else {
      combo = 1;
      const tname = COLORS[target] ? COLORS[target].name : target;
      setHint('Получился ' + COLORS[result].name + ' — нужен ' + tname + '. Комбо сброшено');
      updateHUD();
    }
  });
}

function spawnParticles(x, y, color) {
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 / 14) * i + Math.random() * 0.2;
    const s = 2.5 + Math.random() * 3;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}

function updateParticles() {
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.04; });
}

function endGame() {
  alive = false; clearInterval(timerInterval);
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  document.getElementById('ov-body').textContent = 'Итог: ' + Math.round(score) + ' очков';
  document.getElementById('overlay').style.display = 'block';
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  // Рёбра графа
  EDGES.forEach(([a, b]) => {
    ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y);
    ctx.strokeStyle = 'rgba(140,140,140,0.18)'; ctx.lineWidth = 1.5; ctx.stroke();
  });

  // Выделенные рёбра при выборе узла
  if (selected !== null) {
    EDGES.forEach(([a, b]) => {
      if (a === selected || b === selected) {
        const o = a === selected ? b : a;
        ctx.beginPath(); ctx.moveTo(nodes[selected].x, nodes[selected].y); ctx.lineTo(nodes[o].x, nodes[o].y);
        ctx.strokeStyle = 'rgba(140,140,140,0.5)'; ctx.lineWidth = 2; ctx.stroke();
      }
    });
  }

  // Узлы
  nodes.forEach((n, i) => {
    const isSel      = selected === i;
    const isNeighbor = selected !== null && selected !== i && areNeighbors(selected, i);
    const mixed      = isNeighbor ? mixKey(nodes[selected].color, n.color) : null;
    const isTarget   = mixed && mixed === queue[0];

    // Пунктир предпросмотра смешивания
    if (isNeighbor && mixed) {
      ctx.beginPath(); ctx.arc(n.x, n.y, NODE_R + 12, 0, Math.PI * 2);
      ctx.strokeStyle = isTarget ? COLORS[mixed].hex : 'rgba(180,180,180,0.4)';
      ctx.lineWidth = isTarget ? 3 : 1.5;
      ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
    }

    if (rerollMode) {
      ctx.beginPath(); ctx.arc(n.x, n.y, NODE_R + 14, 0, Math.PI * 2);
      ctx.strokeStyle = '#EF9F27'; ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    }

    // Пульс появления нового цвета на узле A
    if (n.spawnLife > 0) {
      const pulse = Math.sin(n.spawnLife * Math.PI); // 0→1→0
      ctx.beginPath(); ctx.arc(n.x, n.y, NODE_R + 18 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS[n.color].hex;
      ctx.lineWidth = 2;
      ctx.globalAlpha = n.spawnLife * 0.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Сам узел (полупрозрачный пока вытекает)
    ctx.globalAlpha = n.draining ? 0.35 : 1;
    ctx.beginPath(); ctx.arc(n.x, n.y, NODE_R + (isSel ? 5 : 0), 0, Math.PI * 2);
    ctx.fillStyle = COLORS[n.color].hex; ctx.fill();
    ctx.lineWidth   = isSel ? 3 : isNeighbor ? 2 : 1;
    ctx.strokeStyle = isSel ? 'rgba(0,0,0,0.5)' : isNeighbor ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.12)';
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Вспышка при получении смешанного цвета
    if (n.flashLife > 0 && n.flashColor) {
      ctx.beginPath(); ctx.arc(n.x, n.y, NODE_R + (isSel ? 5 : 0), 0, Math.PI * 2);
      ctx.fillStyle = n.flashColor;
      ctx.globalAlpha = n.flashLife * 0.7;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Подпись цвета
    ctx.globalAlpha = n.draining ? 0.35 : 1;
    ctx.fillStyle    = 'rgba(0,0,0,0.5)';
    ctx.font         = '10px var(--font-sans)';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(COLORS[n.color].name, n.x, n.y);
    ctx.globalAlpha = 1;
  });

  // Летящие блобы
  flyingBlobs.forEach(b => {
    const progress = b.t / BLOB_FRAMES;
    const radius = lerp(NODE_R * 0.7, NODE_R * 0.25, progress);
    ctx.beginPath(); ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.globalAlpha = lerp(0.95, 0.6, progress);
    ctx.fill();
    // Хвост
    ctx.beginPath(); ctx.arc(b.x, b.y, radius * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.globalAlpha = lerp(0.3, 0.0, progress);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // Частицы успеха
  particles.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2);
    const alpha = Math.round(p.life * 220).toString(16).padStart(2, '0');
    ctx.fillStyle = p.color + alpha; ctx.fill();
  });
}

canvas.addEventListener('click', e => {
  if (!alive) return;
  const rect = canvas.getBoundingClientRect();
  const sx = W / rect.width, sy = H / rect.height;
  const mx = (e.clientX - rect.left) * sx;
  const my = (e.clientY - rect.top)  * sy;
  const hit = nodes.findIndex(n => Math.hypot(mx - n.x, my - n.y) < NODE_R + 10);

  if (rerollMode) {
    if (hit !== -1) {
      const cur    = nodes[hit].color;
      const target = queue[0];
      const pool   = BASE.filter(c => c !== target);
      nodes[hit].color     = rnd(pool.length ? pool : BASE);
      nodes[hit].spawnLife = 1.0;
      timeLeft = Math.max(0, timeLeft - 3);
      setHint('Сменён ' + COLORS[cur].name + ' → ' + COLORS[nodes[hit].color].name + ' (−3с)');
      updateHUD();
    }
    rerollMode = false; selected = null;
    setStatus('Выбери узел'); return;
  }

  if (hit === -1)        { selected = null; setHint(''); return; }
  if (selected === null) { selected = hit; setStatus('Теперь кликни соседний узел чтобы смешать'); return; }
  if (hit === selected)  { selected = null; setHint(''); return; }

  if (areNeighbors(selected, hit)) {
    tryMix(nodes[selected], nodes[hit]);
    selected = null; setStatus('Выбери следующий узел');
  } else {
    setHint('Не соседи — выбери другой');
  }
});

document.getElementById('btn-reroll').addEventListener('click', () => {
  if (!alive) return;
  rerollMode = true; selected = null;
  setStatus('Кликни на узел чтобы сменить цвет (−3с)');
  setHint('');
});
document.getElementById('btn-deselect').addEventListener('click', () => {
  selected = null; rerollMode = false; setHint('');
});
document.getElementById('btn-restart').addEventListener('click',    initGame);
document.getElementById('btn-ov-restart').addEventListener('click', initGame);

initGame();
