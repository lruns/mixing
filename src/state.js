/** Единый изменяемый стейт игры. Все модули читают и пишут сюда. */
export const state = {
  nodes:       [],
  selected:    null,
  queue:       [],
  combo:       1,
  score:       0,
  timeLeft:    30,
  maxTime:     30,
  alive:       false,
  rafId:       null,
  lastTime:    0,
  particles:   [],
  flyingBlobs: [],
  rerollMode:  false,
};

/** Сброс перед новой игрой. Отменяет rAF если был запущен. */
export function resetState() {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  state.nodes       = [];
  state.selected    = null;
  state.queue       = [];
  state.combo       = 1;
  state.score       = 0;
  state.timeLeft    = 30;
  state.maxTime     = 30;
  state.alive       = false;
  state.lastTime    = 0;
  state.particles   = [];
  state.flyingBlobs = [];
  state.rerollMode  = false;
}
