import { COLORS } from './constants.js';
import { state } from './state.js';

const $score  = document.getElementById('score-val');
const $combo  = document.getElementById('combo-val');
const $time   = document.getElementById('time-num');
const $bar    = document.getElementById('timer-bar');
const $hint   = document.getElementById('hint');
const $status = document.getElementById('status');
const $balls  = document.getElementById('queue-balls');

export function renderQueue() {
  $balls.innerHTML = '';
  state.queue.forEach((c, i) => {
    const d = document.createElement('div');
    d.className        = `qball${i === 0 ? ' active' : ''}`;
    d.style.background = COLORS[c]?.hex ?? '#ccc';
    d.title            = COLORS[c]?.name ?? c;
    $balls.appendChild(d);
  });
}

export function updateHUD() {
  $score.textContent = Math.round(state.score);
  $combo.textContent = 'x' + state.combo;
  $time.textContent  = Math.ceil(state.timeLeft);
  const pct = state.timeLeft / state.maxTime;
  $bar.style.width      = `${pct * 100}%`;
  $bar.style.background = pct > 0.5 ? '#639922' : pct > 0.25 ? '#EF9F27' : '#E24B4A';
}

export const setHint   = t => { $hint.textContent   = t; };
export const setStatus = t => { $status.textContent = t; };
