import { BASE, COLORS, POSITIONS } from './constants.js';
import { state, resetState } from './state.js';
import { buildQueue, nextQueueColor, refreshQueueHead } from './queue.js';
import { mixKey } from './mix.js';
import { renderQueue, updateHUD, setHint, setStatus } from './hud.js';
import { spawnBlob, spawnParticles, updateFlyingBlobs, updateParticles, updateNodeAnimations } from './animation.js';
import { draw } from './render.js';
import { rnd } from './utils.js';

function makeNode(pos, i) {
  return {
    ...pos,
    id:        i,
    color:     rnd(BASE),
    flashLife: 0,
    flashColor: null,
    spawnLife: 0,
    draining:  false,
    arriving:  false,
  };
}

export function initGame() {
  resetState();
  state.alive  = true;
  state.nodes  = POSITIONS.map((p, i) => makeNode(p, i));
  state.queue  = buildQueue(5);
  updateHUD();
  renderQueue();
  document.getElementById('overlay').style.display = 'none';
  setStatus('Кликни узел — потом соседний чтобы смешать');
  setHint('');
  startLoop();
}

function startLoop() {
  state.lastTime = performance.now();
  state.rafId    = requestAnimationFrame(renderLoop);
}

function renderLoop(timestamp) {
  const dt = Math.min(timestamp - state.lastTime, 50); // кап 50ms на случай потери фокуса
  state.lastTime = timestamp;

  if (state.alive) updateGame(dt);

  updateFlyingBlobs(dt);
  updateNodeAnimations(dt);
  updateParticles(dt);
  draw();

  state.rafId = requestAnimationFrame(renderLoop);
}

function updateGame(dt) {
  state.timeLeft = Math.max(0, state.timeLeft - dt / 1000);
  updateHUD();
  if (state.timeLeft <= 0) endGame();
}

function endGame() {
  state.alive = false;
  document.getElementById('ov-body').textContent  = 'Итог: ' + Math.round(state.score) + ' очков';
  document.getElementById('overlay').style.display = 'block';
}

export function tryMix(nA, nB) {
  const result = mixKey(nA.color, nB.color);

  if (!result) {
    setHint(`${COLORS[nA.color].name} + ${COLORS[nB.color].name} — не смешиваются, −2с`);
    state.timeLeft = Math.max(0, state.timeLeft - 2);
    state.combo    = 1;
    updateHUD();
    return;
  }

  nA.draining = true;
  nB.arriving = true;
  const blobColor = COLORS[nA.color].hex;

  spawnBlob(nA, nB, blobColor, () => {
    nA.draining = false;
    nB.arriving = false;

    // nB получает смешанный цвет + вспышка
    nB.color      = result;
    nB.flashColor = COLORS[result].hex;
    nB.flashLife  = 1.0;

    // nA получает новый базовый цвет + пульс появления
    nA.color     = rnd(BASE);
    nA.spawnLife = 1.0;

    const target = state.queue[0];

    if (result === target) {
      const points    = (100 + Math.round(state.timeLeft)) * state.combo;
      state.score    += points;
      state.timeLeft  = Math.min(state.maxTime, state.timeLeft + 4);
      state.combo     = Math.min(state.combo + 1, 8);

      spawnParticles(nB.x, nB.y, COLORS[result].hex);

      state.queue.shift();
      nB.color     = rnd(BASE);
      nB.spawnLife = 0.8;
      state.queue.push(nextQueueColor(state.queue.slice(-1)));
      refreshQueueHead();

      setHint(`+${Math.round(points)} очков! Комбо x${state.combo} — +4с`);
      renderQueue();
      updateHUD();
    } else {
      state.combo = 1;
      const tname = COLORS[target]?.name ?? target;
      setHint(`Получился ${COLORS[result].name} — нужен ${tname}. Комбо сброшено`);
      updateHUD();
    }
  });
}
