import { BLOB_MS } from './constants.js';
import { state } from './state.js';
import { ease } from './utils.js';

/** Запускает летящий блоб от fromNode к toNode. onArrive() вызывается по прибытии. */
export function spawnBlob(fromNode, toNode, color, onArrive) {
  state.flyingBlobs.push({
    x:       fromNode.x,
    y:       fromNode.y,
    startX:  fromNode.x,
    startY:  fromNode.y,
    tx:      toNode.x,
    ty:      toNode.y,
    elapsed: 0,
    color,
    onArrive,
  });
}

/** Обновляет позиции блобов. Вызывает onArrive() и удаляет блоб по истечении BLOB_MS. */
export function updateFlyingBlobs(dt) {
  state.flyingBlobs = state.flyingBlobs.filter(b => {
    b.elapsed += dt;
    const p = ease(Math.min(b.elapsed / BLOB_MS, 1));
    b.x = b.startX + (b.tx - b.startX) * p;
    b.y = b.startY + (b.ty - b.startY) * p;
    if (b.elapsed >= BLOB_MS) { b.onArrive(); return false; }
    return true;
  });
}

/** Взрывает 14 частиц радиально из точки (x, y). */
export function spawnParticles(x, y, color) {
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 / 14) * i + Math.random() * 0.2;
    const s = 2.5 + Math.random() * 3;
    state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}

/** Обновляет частицы (гравитация, движение, затухание). */
export function updateParticles(dt) {
  const k = dt / 16.67; // нормализация к 60fps
  state.particles = state.particles.filter(p => p.life > 0);
  state.particles.forEach(p => {
    p.x    += p.vx * k;
    p.y    += p.vy * k;
    p.vy   += 0.12 * k;
    p.life -= 0.04 * k;
  });
}

/** Затухание анимаций узлов (flash, spawn pulse). */
export function updateNodeAnimations(dt) {
  const k = dt / 16.67;
  state.nodes.forEach(n => {
    if (n.flashLife > 0) n.flashLife = Math.max(0, n.flashLife - 0.05 * k);
    if (n.spawnLife > 0) n.spawnLife = Math.max(0, n.spawnLife - 0.04 * k);
  });
}
