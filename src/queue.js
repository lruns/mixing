import { MIXED } from './constants.js';
import { state } from './state.js';
import { rnd } from './utils.js';

/** Множество цветов, которые сейчас есть на узлах графа. */
export function colorsOnGraph() {
  return new Set(state.nodes.map(n => n.color));
}

/**
 * Следующий цвет для очереди.
 * Предпочитает смешанные цвета, которых нет на графе.
 * @param {string[]} exclude — цвета которые нельзя использовать (последний добавленный)
 */
export function nextQueueColor(exclude = []) {
  const onGraph    = colorsOnGraph();
  const excludeSet = new Set(exclude);
  const candidates = MIXED.filter(c => !onGraph.has(c) && !excludeSet.has(c));
  if (candidates.length) return rnd(candidates);
  const fallback = MIXED.filter(c => !excludeSet.has(c));
  return rnd(fallback.length ? fallback : MIXED);
}

/** Создаёт начальную очередь из size цветов. */
export function buildQueue(size = 5) {
  const q = [];
  for (let i = 0; i < size; i++) q.push(nextQueueColor(q.slice(-1)));
  return q;
}

/** Пересчитывает голову очереди (после того, как граф изменился). */
export function refreshQueueHead() {
  state.queue[0] = nextQueueColor(state.queue.slice(1, 2));
}
