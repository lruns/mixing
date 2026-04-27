import { COLORS, EDGES, NODE_R, BLOB_MS, W, H } from './constants.js';
import { state } from './state.js';
import { mixKey, areNeighbors } from './mix.js';
import { lerp } from './utils.js';

const canvas = document.getElementById('c');
export const ctx = canvas.getContext('2d');

export function draw() {
  ctx.clearRect(0, 0, W, H);

  drawEdges();
  drawSelectedEdges();
  drawNodes();
  drawBlobs();
  drawParticles();
}

function drawEdges() {
  EDGES.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(state.nodes[a].x, state.nodes[a].y);
    ctx.lineTo(state.nodes[b].x, state.nodes[b].y);
    ctx.strokeStyle = 'rgba(140,140,140,0.18)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();
  });
}

function drawSelectedEdges() {
  if (state.selected === null) return;
  EDGES.forEach(([a, b]) => {
    if (a !== state.selected && b !== state.selected) return;
    const o = a === state.selected ? b : a;
    ctx.beginPath();
    ctx.moveTo(state.nodes[state.selected].x, state.nodes[state.selected].y);
    ctx.lineTo(state.nodes[o].x, state.nodes[o].y);
    ctx.strokeStyle = 'rgba(140,140,140,0.5)';
    ctx.lineWidth   = 2;
    ctx.stroke();
  });
}

function drawNodes() {
  state.nodes.forEach((n, i) => {
    const isSel      = state.selected === i;
    const isNeighbor = state.selected !== null && state.selected !== i && areNeighbors(state.selected, i);
    const mixed      = isNeighbor ? mixKey(state.nodes[state.selected].color, n.color) : null;
    const isTarget   = mixed != null && mixed === state.queue[0];

    drawMixPreview(n, mixed, isTarget);
    drawRerollRing(n);
    drawSpawnPulse(n);
    drawNodeBody(n, isSel, isNeighbor);
    drawFlash(n, isSel);
    drawLabel(n);
  });
}

function drawMixPreview(n, mixed, isTarget) {
  if (!mixed) return;
  ctx.beginPath();
  ctx.arc(n.x, n.y, NODE_R + 12, 0, Math.PI * 2);
  ctx.strokeStyle = isTarget ? COLORS[mixed].hex : 'rgba(180,180,180,0.4)';
  ctx.lineWidth   = isTarget ? 3 : 1.5;
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawRerollRing(n) {
  if (!state.rerollMode) return;
  ctx.beginPath();
  ctx.arc(n.x, n.y, NODE_R + 14, 0, Math.PI * 2);
  ctx.strokeStyle = '#EF9F27';
  ctx.lineWidth   = 2;
  ctx.setLineDash([3, 3]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawSpawnPulse(n) {
  if (n.spawnLife <= 0) return;
  const pulse = Math.sin(n.spawnLife * Math.PI); // 0→1→0
  ctx.beginPath();
  ctx.arc(n.x, n.y, NODE_R + 18 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS[n.color].hex;
  ctx.lineWidth   = 2;
  ctx.globalAlpha = n.spawnLife * 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawNodeBody(n, isSel, isNeighbor) {
  ctx.globalAlpha = n.draining ? 0.35 : 1;
  ctx.beginPath();
  ctx.arc(n.x, n.y, NODE_R + (isSel ? 5 : 0), 0, Math.PI * 2);
  ctx.fillStyle   = COLORS[n.color].hex;
  ctx.fill();
  ctx.lineWidth   = isSel ? 3 : isNeighbor ? 2 : 1;
  ctx.strokeStyle = isSel
    ? 'rgba(0,0,0,0.5)'
    : isNeighbor
      ? 'rgba(0,0,0,0.25)'
      : 'rgba(0,0,0,0.12)';
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawFlash(n, isSel) {
  if (n.flashLife <= 0 || !n.flashColor) return;
  ctx.beginPath();
  ctx.arc(n.x, n.y, NODE_R + (isSel ? 5 : 0), 0, Math.PI * 2);
  ctx.fillStyle   = n.flashColor;
  ctx.globalAlpha = n.flashLife * 0.7;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawLabel(n) {
  ctx.globalAlpha  = n.draining ? 0.35 : 1;
  ctx.fillStyle    = 'rgba(0,0,0,0.5)';
  ctx.font         = '10px var(--font-sans)';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(COLORS[n.color].name, n.x, n.y);
  ctx.globalAlpha  = 1;
}

function drawBlobs() {
  state.flyingBlobs.forEach(b => {
    const progress = Math.min(b.elapsed / BLOB_MS, 1);
    const radius   = lerp(NODE_R * 0.7, NODE_R * 0.25, progress);
    // Хвост
    ctx.beginPath();
    ctx.arc(b.x, b.y, radius * 1.5, 0, Math.PI * 2);
    ctx.fillStyle   = b.color;
    ctx.globalAlpha = lerp(0.3, 0, progress);
    ctx.fill();
    // Тело
    ctx.beginPath();
    ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
    ctx.fillStyle   = b.color;
    ctx.globalAlpha = lerp(0.95, 0.6, progress);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function drawParticles() {
  state.particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2);
    const alpha   = Math.round(p.life * 220).toString(16).padStart(2, '0');
    ctx.fillStyle = p.color + alpha;
    ctx.fill();
  });
}
