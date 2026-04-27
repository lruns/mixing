import { NODE_R, COLORS, BASE } from './constants.js';
import { state } from './state.js';
import { areNeighbors } from './mix.js';
import { setHint, setStatus, updateHUD } from './hud.js';
import { initGame, tryMix } from './game.js';
import { rnd } from './utils.js';

const canvas = document.getElementById('c');

/** Переводит координаты клика в координаты canvas с учётом масштаба. */
function canvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const sx   = canvas.width  / rect.width;
  const sy   = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * sx,
    y: (e.clientY - rect.top)  * sy,
  };
}

/** Находит индекс узла в радиусе клика, или -1. */
function hitTest(x, y) {
  return state.nodes.findIndex(n => Math.hypot(x - n.x, y - n.y) < NODE_R + 10);
}

canvas.addEventListener('click', e => {
  if (!state.alive) return;
  const { x, y } = canvasCoords(e);
  const hit      = hitTest(x, y);

  if (state.rerollMode) {
    handleReroll(hit);
    return;
  }

  if (hit === -1) {
    state.selected = null;
    setHint('');
    return;
  }

  if (state.selected === null) {
    // Нельзя выбрать узел занятый анимацией
    if (state.nodes[hit].draining || state.nodes[hit].arriving) return;
    state.selected = hit;
    setStatus('Теперь кликни соседний узел чтобы смешать');
    return;
  }

  if (hit === state.selected) {
    state.selected = null;
    setHint('');
    return;
  }

  if (areNeighbors(state.selected, hit)) {
    const nA = state.nodes[state.selected];
    const nB = state.nodes[hit];
    // Блокировать если кто-то ещё в анимации
    if (nA.draining || nB.draining || nA.arriving || nB.arriving) {
      setHint('Подожди — анимация не закончилась');
      return;
    }
    tryMix(nA, nB);
    state.selected = null;
    setStatus('Выбери следующий узел');
  } else {
    setHint('Не соседи — выбери другой');
  }
});

function handleReroll(hit) {
  if (hit !== -1) {
    const n      = state.nodes[hit];
    const cur    = n.color;
    const target = state.queue[0];
    const pool   = BASE.filter(c => c !== target);
    n.color      = rnd(pool.length ? pool : BASE);
    n.spawnLife  = 1.0;
    state.timeLeft = Math.max(0, state.timeLeft - 3);
    setHint(`Сменён ${COLORS[cur].name} → ${COLORS[n.color].name} (−3с)`);
    updateHUD();
  }
  state.rerollMode = false;
  state.selected   = null;
  setStatus('Выбери узел');
}

document.getElementById('btn-reroll').addEventListener('click', () => {
  if (!state.alive) return;
  state.rerollMode = true;
  state.selected   = null;
  setStatus('Кликни на узел чтобы сменить цвет (−3с)');
  setHint('');
});

document.getElementById('btn-deselect').addEventListener('click', () => {
  state.selected   = null;
  state.rerollMode = false;
  setHint('');
});

document.getElementById('btn-restart').addEventListener('click',    initGame);
document.getElementById('btn-ov-restart').addEventListener('click', initGame);
