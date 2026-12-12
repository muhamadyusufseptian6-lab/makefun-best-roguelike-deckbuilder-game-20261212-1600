// Procedural art: Sella the lantern-ferrywoman, the river-things, and the Ashwater at night.
// Everything is drawn with canvas paths at draw time; the game ships no image files.
export function drawRiver(ctx, w, h, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#10182e'); sky.addColorStop(0.55, '#1d2b47'); sky.addColorStop(1, '#0d2436');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  // Moon and its broken reflection.
  ctx.fillStyle = '#f4e9c8';
  ctx.beginPath(); ctx.arc(w - 210, 108, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,24,46,0.85)';
  ctx.beginPath(); ctx.arc(w - 228, 96, 38, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % w, y = (i * 67) % 240;
    ctx.fillStyle = `rgba(255,244,214,${0.25 + ((i * 37) % 60) / 100})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Far bank: drowned chapel, bell tower, reed beds.
  ctx.fillStyle = '#16233c';
  ctx.beginPath(); ctx.moveTo(0, 392);
  for (let x = 0; x <= w; x += 80) ctx.lineTo(x, 392 - 26 - 30 * Math.abs(Math.sin(x * 0.011)));
  ctx.lineTo(w, 430); ctx.lineTo(0, 430); ctx.closePath(); ctx.fill();
  drawTower(ctx, 905, 392); drawTower(ctx, 1120, 398);
  // Water with lantern-light ripples.
  const water = ctx.createLinearGradient(0, 420, 0, h);
  water.addColorStop(0, '#14344d'); water.addColorStop(1, '#081a29');
  ctx.fillStyle = water; ctx.fillRect(0, 420, w, h - 420);
  for (let i = 0; i < 46; i++) {
    const y = 436 + (i * 29) % 150;
    const x = ((i * 211 + Math.sin(t * 0.7 + i) * 14) % w + w) % w;
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(255,183,71,0.5)' : 'rgba(159,216,239,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 4) * 12, y); ctx.stroke();
  }
  drawReeds(ctx, 168, 470, t); drawReeds(ctx, w - 70, 486, t + 2);
  // A string of ferry lanterns sagging across the dark, one per landing already relit.
  ctx.strokeStyle = 'rgba(244,233,200,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(160, 128);
  ctx.quadraticCurveTo(w / 2, 216, w - 40, 118); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const lx = (1 - u) * (1 - u) * 160 + 2 * (1 - u) * u * (w / 2) + u * u * (w - 40);
    const ly = (1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 216 + u * u * 118;
    const flicker = 0.75 + Math.sin(t * 7 + i * 2.3) * 0.25;
    const glow = ctx.createRadialGradient(lx, ly + 14, 2, lx, ly + 14, 30);
    glow.addColorStop(0, `rgba(255,197,66,${0.55 * flicker})`); glow.addColorStop(1, 'rgba(255,197,66,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly + 14, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; ctx.strokeRect(lx - 6, ly + 4, 12, 19);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(lx - 4, ly + 7, 8, 13);
  }
  // Ferry deck planks under the fight.
  ctx.fillStyle = '#4a3220'; ctx.fillRect(150, 492, w - 150, 16);
  ctx.fillStyle = '#5d4028';
  for (let x = 156; x < w; x += 64) ctx.fillRect(x, 492, 56, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(150, 508, w - 150, 6);
}

function drawTower(ctx, x, baseY) {
  ctx.fillStyle = '#0e1930';
  ctx.fillRect(x, baseY - 150, 54, 150);
  ctx.beginPath(); ctx.moveTo(x - 8, baseY - 150); ctx.lineTo(x + 27, baseY - 196); ctx.lineTo(x + 62, baseY - 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb747';
  ctx.fillRect(x + 20, baseY - 128, 14, 22);
}

function drawReeds(ctx, x, y, t) {
  ctx.strokeStyle = '#2c5f4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const sway = Math.sin(t * 1.3 + i * 1.7) * 7;
    ctx.beginPath(); ctx.moveTo(x + i * 11, y);
    ctx.quadraticCurveTo(x + i * 11 + sway, y - 52, x + i * 11 + sway * 1.6, y - 96 - (i % 3) * 18);
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

// Sella: yellow oilskin coat, red scarf, and the lantern every card is lit from.
export function drawSella(ctx, x, y, t, flash) {
  const bob = Math.sin(t * 2.1) * 3;
  ellipse(ctx, x, y + 6, 52, 10, 'rgba(0,0,0,0.4)');
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = flash > 0 ? '#ffffff' : '#e8a71c';
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-34, -78, -12, -104);
  ctx.lineTo(16, -104); ctx.quadraticCurveTo(36, -72, 30, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b97d10'; ctx.fillRect(-30, -34, 60, 9);
  ellipse(ctx, 2, -122, 21, 24, flash > 0 ? '#fff' : '#e8b48c');
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(2, -134, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-24, -138, 52, 8);
  ctx.fillStyle = '#b83a5e'; ctx.fillRect(-16, -102, 36, 12);
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(10, -122, 3, 0, Math.PI * 2); ctx.fill();
  // Arm out to the lantern, glow first.
  ctx.strokeStyle = '#e8a71c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, -84); ctx.lineTo(58, -64); ctx.stroke();
  const glow = ctx.createRadialGradient(72, -52, 4, 72, -52, 86);
  glow.addColorStop(0, 'rgba(255,197,66,0.85)'); glow.addColorStop(1, 'rgba(255,197,66,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(72, -52, 86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 4; ctx.strokeRect(60, -72, 24, 38);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(64, -66, 16, 26);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(72, -52, 5, 9 + Math.sin(t * 9) * 2, 0, 0, Math.PI * 2); ctx.fill();
  // Oar across the back.
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-26, -96); ctx.lineTo(-58, -6); ctx.stroke();
  ctx.restore();
}

const SHAPES = {
  imp(ctx, s, f) {
    ellipse(ctx, 0, -34 * s, 34 * s, 36 * s, f || '#6a994e');
    ellipse(ctx, 0, -82 * s, 26 * s, 24 * s, f || '#7fb069');
    ctx.fillStyle = f || '#386641';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 22 * s, -92 * s); ctx.lineTo(d * 52 * s, -116 * s); ctx.lineTo(d * 30 * s, -70 * s); ctx.closePath(); ctx.fill(); }
    eyes(ctx, s, -86, 11); teeth(ctx, s, -66);
  },
  hag(ctx, s, f) {
    ctx.fillStyle = f || '#4a3b63';
    ctx.beginPath(); ctx.moveTo(-36 * s, 0); ctx.quadraticCurveTo(-30 * s, -110 * s, 0, -128 * s);
    ctx.quadraticCurveTo(34 * s, -106 * s, 36 * s, 0); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, -118 * s, 20 * s, 24 * s, f || '#c9b8a3');
    ctx.strokeStyle = f || '#2c5f4a'; ctx.lineWidth = 5 * s;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 12 * s, -140 * s); ctx.lineTo(i * 16 * s, -186 * s); ctx.stroke(); }
    eyes(ctx, s, -122, 9);
  },
  diver(ctx, s, f) {
    ellipse(ctx, 0, -52 * s, 36 * s, 54 * s, f || '#8d6e3f');
    ellipse(ctx, 0, -122 * s, 30 * s, 30 * s, f || '#c9a227');
    ellipse(ctx, 0, -122 * s, 17 * s, 17 * s, f || '#14425c');
    ellipse(ctx, -5 * s, -128 * s, 6 * s, 6 * s, 'rgba(255,255,255,0.75)');
    ctx.strokeStyle = f || '#6b5510'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34 * s, -70 * s); ctx.lineTo(-58 * s, -26 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34 * s, -70 * s); ctx.lineTo(58 * s, -26 * s); ctx.stroke();
  },
  eel(ctx, s, f) {
    ctx.strokeStyle = f || '#2e86ab'; ctx.lineWidth = 30 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-58 * s, -14 * s);
    ctx.bezierCurveTo(-20 * s, -86 * s, 26 * s, -6 * s, 34 * s, -74 * s); ctx.stroke();
    ellipse(ctx, 38 * s, -82 * s, 24 * s, 19 * s, f || '#3fa7c4');
    ctx.fillStyle = f || '#e4572e';
    ctx.beginPath(); ctx.moveTo(14 * s, -96 * s); ctx.lineTo(34 * s, -126 * s); ctx.lineTo(48 * s, -94 * s); ctx.closePath(); ctx.fill();
    eyes(ctx, s, -88, 8, 42); teeth(ctx, s, -70, 44);
  },
  golem(ctx, s, f) {
    ctx.fillStyle = f || '#7a5230'; ctx.fillRect(-44 * s, -118 * s, 88 * s, 118 * s);
    ctx.strokeStyle = f || '#4a3220'; ctx.lineWidth = 5 * s;
    ctx.strokeRect(-44 * s, -118 * s, 88 * s, 118 * s);
    ctx.beginPath(); ctx.moveTo(-44 * s, -78 * s); ctx.lineTo(44 * s, -78 * s);
    ctx.moveTo(0, -118 * s); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = f || '#a9743f'; ctx.fillRect(-58 * s, -104 * s, 18 * s, 74 * s); ctx.fillRect(40 * s, -104 * s, 18 * s, 74 * s);
    eyes(ctx, s, -96, 15);
    ctx.fillStyle = '#ffd166'; ctx.font = `bold ${15 * s}px Georgia`; ctx.textAlign = 'center';
    ctx.fillText('FRAGILE', 0, -42 * s);
  },
  thief(ctx, s, f) {
    ctx.fillStyle = f || '#33334d';
    ctx.beginPath(); ctx.moveTo(-28 * s, 0); ctx.quadraticCurveTo(-30 * s, -96 * s, 0, -112 * s);
    ctx.quadraticCurveTo(30 * s, -96 * s, 28 * s, 0); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, -116 * s, 19 * s, 21 * s, f || '#e8b48c');
    ctx.fillStyle = f || '#1d1d2e'; ctx.fillRect(-20 * s, -126 * s, 40 * s, 13 * s);
    eyes(ctx, s, -118, 8);
    const glow = ctx.createRadialGradient(46 * s, -52 * s, 3, 46 * s, -52 * s, 44 * s);
    glow.addColorStop(0, 'rgba(255,197,66,0.8)'); glow.addColorStop(1, 'rgba(255,197,66,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(46 * s, -52 * s, 44 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3 * s; ctx.strokeRect(38 * s, -66 * s, 16 * s, 26 * s);
  },
  widow(ctx, s, f) {
    ctx.fillStyle = f || '#241a2e';
    ctx.beginPath(); ctx.moveTo(-52 * s, 0); ctx.quadraticCurveTo(-40 * s, -150 * s, 0, -168 * s);
    ctx.quadraticCurveTo(40 * s, -150 * s, 52 * s, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = f || '#241a2e'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(d * 30 * s, (-90 + i * 26) * s);
      ctx.quadraticCurveTo(d * 86 * s, (-120 + i * 34) * s, d * 92 * s, (-40 + i * 20) * s); ctx.stroke();
    }
    ellipse(ctx, 0, -152 * s, 19 * s, 23 * s, f || '#e8e3d8');
    ctx.fillStyle = f || '#b83a5e'; ctx.fillRect(-19 * s, -140 * s, 38 * s, 7 * s);
    eyes(ctx, s, -156, 8);
  },
  bell(ctx, s, f) {
    const grad = ctx.createLinearGradient(-70 * s, 0, 70 * s, 0);
    grad.addColorStop(0, f || '#6b5510'); grad.addColorStop(0.5, f || '#c9a227'); grad.addColorStop(1, f || '#6b5510');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(-30 * s, -196 * s);
    ctx.quadraticCurveTo(-74 * s, -150 * s, -80 * s, -44 * s); ctx.lineTo(80 * s, -44 * s);
    ctx.quadraticCurveTo(74 * s, -150 * s, 30 * s, -196 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = f || '#8a6d14'; ctx.fillRect(-88 * s, -52 * s, 176 * s, 16 * s);
    ellipse(ctx, 0, -26 * s, 17 * s, 17 * s, f || '#4a3a08');
    ctx.strokeStyle = 'rgba(20,40,60,0.55)'; ctx.lineWidth = 6 * s;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo((-58 + i * 12) * s, (-150 + i * 8) * s); ctx.lineTo((-40 + i * 16) * s, -60 * s); ctx.stroke(); }
    eyes(ctx, s, -128, 24);
    ctx.fillStyle = '#e8e3d8'; ctx.font = `bold ${17 * s}px Georgia`; ctx.textAlign = 'center';
    ctx.fillText('~ 1649 ~', 0, -84 * s);
  },
};

function eyes(ctx, s, y, spread, cx = 0) {
  ctx.fillStyle = '#fff';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc((cx + d * spread) * s, y * s, 7 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#16161f';
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc((cx + d * spread - 2) * s, y * s, 3.4 * s, 0, Math.PI * 2); ctx.fill(); }
}

function teeth(ctx, s, y, cx = 0) {
  ctx.fillStyle = '#fff';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo((cx + i * 9 - 4) * s, y * s);
    ctx.lineTo((cx + i * 9 + 4) * s, y * s); ctx.lineTo((cx + i * 9) * s, (y + 11) * s); ctx.closePath(); ctx.fill();
  }
}

export function drawEnemy(ctx, enemy, x, y, t) {
  const scale = enemy.boss ? 1.25 : enemy.elite ? 1.12 : 1;
  const bob = Math.sin(t * 2.4 + x * 0.01) * 4;
  const lunge = enemy.lunge > 0 ? -Math.sin(enemy.lunge * Math.PI) * 34 : 0;
  ellipse(ctx, x, y + 8, 58 * scale, 11, 'rgba(0,0,0,0.42)');
  ctx.save();
  ctx.translate(x + lunge, y + bob);
  SHAPES[enemy.shape](ctx, scale, enemy.flash > 0.4 ? '#ffffff' : null);
  ctx.restore();
}
