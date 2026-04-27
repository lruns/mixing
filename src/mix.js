import { MIX, EDGES } from './constants.js';

/** Возвращает результат смешивания двух цветов или null. */
export const mixKey = (a, b) => MIX[`${a}+${b}`] ?? null;

/** Проверяет, соединены ли два узла ребром. */
export const areNeighbors = (a, b) =>
  EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
