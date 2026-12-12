// All drawing: HUD, the Ashwater road rail, combat, cards, intents, map, reward, shop, rest.
// The cover frame carries the whole game at once: deck, hand, energy, intents and the road.
import { CARD_KINDS, cardStats } from './cards.js';
import { intentOf } from './enemies.js';
import { LANDINGS, ROOM_TYPES, reachableRooms } from './map.js';
import { RELICS } from './run.js';
import { drawEnemy, drawRiver, drawSella } from './art.js';

export const W = 1280;
export const H = 720;
const RAIL = 152;
const FONT = 'Georgia, "Times New Roman", serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = 'rgba(13,20,38,0.88)', stroke = '#c9a227') {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size, color = '#f4e9c8', align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color, lineH = size + 4) {
  ctx.font = `${size}px ${FONT}`;
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      text(ctx, line.trim(), x, yy, size, color, 'center', false);
      line = ''; yy += lineH;
    }
    line += word + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, 'center', false);
  return yy;
}

export function drawGame(ctx, run, ui, t) {
  ui.regions = [];
  drawRiver(ctx, W, H, t);
  drawRoadRail(ctx, run, ui, t);
  drawTopBar(ctx, run);
  if (run.screen === 'combat') drawCombat(ctx, run, ui, t);
  else if (run.screen === 'map') drawMapScreen(ctx, run, ui, t);
  else if (run.screen === 'reward') drawReward(ctx, run, ui, t);
  else if (run.screen === 'event') drawEvent(ctx, run, ui);
  else if (run.screen === 'shop') drawShop(ctx, run, ui);
  else if (run.screen === 'rest') drawRest(ctx, run, ui);
  else if (run.screen === 'win' || run.screen === 'dead') drawEnding(ctx, run, ui, t);
  drawFx(ctx, run, ui);
}

function drawTopBar(ctx, run) {
  ctx.fillStyle = 'rgba(8,12,24,0.92)'; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = '#c9a227'; ctx.fillRect(0, 54, W, 3);
  text(ctx, 'EMBERLINE', 166, 27, 27, '#ffd166');
  text(ctx, '9 landings · 18 cards · 6 river-things · 5 relics · 1 drowned bell', 166, 47, 12.5, '#9fd8ef', 'left', false);
  // HP bar
  rr(ctx, 560, 12, 210, 20, 9); ctx.fillStyle = '#3a1620'; ctx.fill();
  rr(ctx, 560, 12, 210 * Math.max(0, run.hp) / run.maxHp, 20, 9); ctx.fillStyle = '#d7263d'; ctx.fill();
  text(ctx, `HP ${Math.max(0, run.hp)}/${run.maxHp}`, 665, 22, 15, '#fff', 'center');
  text(ctx, `${run.gold} gold`, 800, 22, 17, '#ffd166', 'center');
  text(ctx, `Landing ${Math.min(run.floor + 1, 9)}/9`, 905, 22, 16, '#f4e9c8', 'center');
  const c = run.combat;
  const piles = run.screen === 'combat' && c
    ? `Deck ${c.drawPile.length} · Discard ${c.discard.length} · Exhaust ${c.exhaust.length}`
    : `Deck ${run.deck.length} cards`;
  text(ctx, piles, 1264, 18, 15.5, '#f4e9c8', 'right');
  const relicLine = run.relics.length ? run.relics.map((id) => RELICS[id].name).join(' · ') : 'no relics yet — elites carry them';
  text(ctx, relicLine, 1264, 40, 12.5, '#c9a227', 'right', false);
  text(ctx, `seed ${run.seed}`, 560, 44, 12, '#7d8aa5', 'left', false);
}

// The road is always on screen, even mid-fight: rooms done, current room, boss at the top.
function drawRoadRail(ctx, run, ui, t) {
  ctx.fillStyle = 'rgba(8,12,24,0.9)'; ctx.fillRect(0, 54, RAIL, H - 54);
  ctx.fillStyle = '#c9a227'; ctx.fillRect(RAIL, 54, 3, H - 54);
  text(ctx, 'ASHWATER', RAIL / 2, 78, 17, '#ffd166', 'center');
  text(ctx, 'ROAD', RAIL / 2, 98, 17, '#ffd166', 'center');
  const top = 140, bottom = 676;
  const yFor = (row) => bottom - (row / 8) * (bottom - top);
  ctx.strokeStyle = 'rgba(201,162,39,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(RAIL / 2, bottom); ctx.lineTo(RAIL / 2, top); ctx.stroke();
  for (let row = 8; row >= 0; row--) {
    const y = yFor(row);
    const types = [...new Set(run.map[row].map((n) => n.type))];
    const isCurrent = run.current && run.current.row === row;
    const done = run.current ? row < run.current.row : false;
    const node = run.current && run.current.row === row ? run.current : run.map[row][0];
    const meta = ROOM_TYPES[node.type];
    if (isCurrent) {
      ctx.fillStyle = `rgba(255,209,102,${0.35 + Math.sin(t * 5) * 0.18})`;
      ctx.beginPath(); ctx.arc(RAIL / 2, y, 25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(RAIL / 2, y, row === 8 ? 21 : 17, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#2c5f4a' : meta.color; ctx.fill();
    ctx.strokeStyle = '#f4e9c8'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, done ? '✓' : meta.icon, RAIL / 2, y + 1, row === 8 ? 19 : 16, '#fff', 'center');
    text(ctx, LANDINGS[row], RAIL / 2, y + 30, 11.5, isCurrent ? '#ffd166' : '#b8c4d8', 'center', isCurrent);
  }
}

export function enemyPositions(count) {
  if (count === 1) return [{ x: 930, y: 492 }];
  if (count === 2) return [{ x: 800, y: 492 }, { x: 1060, y: 492 }];
  return [{ x: 720, y: 492 }, { x: 920, y: 492 }, { x: 1120, y: 492 }];
}

function drawCombat(ctx, run, ui, t) {
  const c = run.combat;
  // Sella and her block.
  drawSella(ctx, 330, 492, t, ui.playerFlash || 0);
  text(ctx, 'SELLA, lantern-ferrywoman', 330, 522, 15, '#ffd166', 'center');
  if (c.block > 0) badge(ctx, 330, 372, `BLOCK ${c.block}`, '#2e86ab');
  if (c.weak > 0) badge(ctx, 330, 342, `WEAK ${c.weak}`, '#8a6fd6');
  // Enemies with intent bubbles, HP bars and status pips.
  const pos = enemyPositions(c.enemies.length);
  c.enemies.forEach((enemy, i) => {
    const { x, y } = pos[i];
    enemy._x = x; enemy._y = y;
    if (enemy.hp <= 0) {
      text(ctx, '~ gone under ~', x, y - 40, 16, '#7d8aa5', 'center', false);
      return;
    }
    drawEnemy(ctx, enemy, x, y, t);
    const intent = intentOf(enemy);
    const iy = y - (enemy.boss ? 300 : enemy.elite ? 238 : 196);
    const iw = Math.max(118, intent.label.length * 13 + 44);
    panel(ctx, x - iw / 2, iy - 21, iw, 42, intent.kind === 'attack' || intent.kind === 'multi' ? 'rgba(90,16,28,0.94)' : 'rgba(20,42,72,0.94)', '#f4e9c8');
    text(ctx, intent.label, x, iy + 1, 21, '#fff', 'center');
    text(ctx, enemy.name, x, y + 26, 17, '#f4e9c8', 'center');
    rr(ctx, x - 78, y + 38, 156, 17, 8); ctx.fillStyle = '#3a1620'; ctx.fill();
    rr(ctx, x - 78, y + 38, 156 * Math.max(0, enemy.hp) / enemy.maxHp, 17, 8); ctx.fillStyle = '#d7263d'; ctx.fill();
    text(ctx, `${Math.max(0, enemy.hp)}/${enemy.maxHp}`, x, y + 47, 13.5, '#fff', 'center');
    const pips = [];
    if (enemy.block > 0) pips.push([`BLOCK ${enemy.block}`, '#2e86ab']);
    if (enemy.ember > 0) pips.push([`EMBER ${enemy.ember}`, '#e4572e']);
    if (enemy.soak > 0) pips.push([`SOAK ${enemy.soak}`, '#3fa7c4']);
    if (enemy.weak > 0) pips.push([`WEAK ${enemy.weak}`, '#8a6fd6']);
    if (enemy.strength > 0) pips.push([`STR +${enemy.strength}`, '#b83a5e']);
    pips.forEach(([label, color], j) => badge(ctx, x, iy - 42 - j * 29, label, color));
    ui.regions.push({ x: x - 90, y: iy - 24, w: 180, h: 330, action: 'enemy', index: i });
    if (ui.selected !== null && ui.selected !== undefined) {
      ctx.strokeStyle = `rgba(255,209,102,${0.6 + Math.sin(t * 6) * 0.4})`;
      ctx.lineWidth = 4; rr(ctx, x - 92, iy - 26, 184, 150, 14); ctx.stroke();
    }
  });
  drawHand(ctx, run, ui, t);
  if (run.log[0]) {
    const lw = Math.min(760, run.log[0].length * 9.5 + 44);
    panel(ctx, 716 - lw / 2, 66, lw, 34, 'rgba(8,12,24,0.82)', 'rgba(201,162,39,0.6)');
    text(ctx, run.log[0], 716, 84, 16.5, '#ffe9b8', 'center', false);
  }
}

function badge(ctx, x, y, label, color) {
  const w = label.length * 10 + 26;
  rr(ctx, x - w / 2, y - 13, w, 26, 13); ctx.fillStyle = color; ctx.fill();
  text(ctx, label, x, y + 1, 14.5, '#fff', 'center');
}

export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const s = cardStats(card);
  const kind = CARD_KINDS[s.kind];
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h); x = 0; y = 0; }
  if (opts.dim) ctx.globalAlpha = 0.55;
  rr(ctx, x, y, w, h, 14);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#f7ecd2'); grad.addColorStop(1, '#e3d0a4');
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = opts.selected ? '#ffd166' : kind.dark;
  ctx.lineWidth = opts.selected ? 6 : 4; ctx.stroke();
  ctx.fillStyle = kind.color; rr(ctx, x + 6, y + 34, w - 12, h * 0.34, 9); ctx.fill();
  drawCardArt(ctx, s.kind, x + w / 2, y + 34 + h * 0.17, w * 0.3);
  text(ctx, s.name, x + w / 2 + 10, y + 19, s.name.length > 12 ? 13.5 : (w > 150 ? 17.5 : 16), '#2b2118', 'center');
  // Cost orb.
  ctx.beginPath(); ctx.arc(x + 21, y + 21, 17, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#8a8a8a' : '#14425c'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(s.cost), x + 21, y + 22, 19, '#fff', 'center');
  text(ctx, kind.label + (s.exhaust ? ' · EXHAUST' : ''), x + w / 2, y + 44 + h * 0.34, 12.5, kind.dark, 'center');
  wrap(ctx, s.text, x + w / 2, y + 64 + h * 0.34, w - 36, w > 150 ? 14.5 : 13.5, '#3a2c1c', 17);
  if (opts.key) badge(ctx, x + w / 2, y + h - 15, opts.key, '#14425c');
  ctx.restore();
}

function drawCardArt(ctx, kind, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'flame') {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.55, r * 0.75);
    ctx.quadraticCurveTo(0, r * 1.05, -r * 0.55, r * 0.75);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r); ctx.fill();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.ellipse(0, r * 0.45, r * 0.34, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'wave') {
    ctx.strokeStyle = '#eaf6fb'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = -10; i <= 10; i++) {
        const px = i * r * 0.11, py = row * r * 0.42 + Math.sin(i * 0.9 + row) * r * 0.16;
        i === -10 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHand(ctx, run, ui, t) {
  const c = run.combat;
  // Energy orbs, big enough to read shrunk.
  text(ctx, 'ENERGY', 226, 592, 15, '#9fd8ef', 'center');
  for (let i = 0; i < c.maxEnergy; i++) {
    const x = 196 + i * 44, y = 632;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fillStyle = i < c.energy ? '#ffb747' : '#24344d'; ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    if (i < c.energy) text(ctx, '◆', x, y + 1, 16, '#7c2410', 'center');
  }
  text(ctx, `${c.energy}/${c.maxEnergy}`, 226, 676, 19, '#ffd166', 'center');
  // Kindling Chain meter.
  text(ctx, c.chain > 1 ? `CHAIN x${c.chain}` : 'CHAIN —', 226, 692, 17, c.chain > 1 ? '#ffd166' : '#9fd8ef', 'center');
  text(ctx, c.chain > 1 ? `SURGE +${c.chain - 1} dmg/block` : 'alternate Flame/Wave', 226, 711, 11.5, '#9fd8ef', 'center', false);
  // Cards fan across the bottom.
  const n = c.hand.length;
  const cw = 148, ch = 178;
  const totalW = n * (cw - 18);
  const startX = 716 - totalW / 2;
  c.hand.forEach((card, i) => {
    const s = cardStats(card);
    const hovered = ui.hoverCard === i;
    const x = startX + i * (cw - 18);
    const y = H - ch + 4 - (hovered || ui.selected === i ? 40 : 0);
    drawCard(ctx, x, y, cw, ch, card, {
      affordable: s.cost <= c.energy, dim: s.cost > c.energy,
      selected: ui.selected === i, key: String(i + 1),
      angle: (i - (n - 1) / 2) * 0.035,
    });
    ui.regions.push({ x, y: y - 10, w: cw, h: ch, action: 'card', index: i });
  });
  if (n === 0) text(ctx, 'Hand empty — end the turn.', 716, 640, 20, '#f4e9c8', 'center');
  else if (c.hand.every((card) => cardStats(card).cost > c.energy)) {
    text(ctx, 'Nothing affordable — END TURN (Space)', 716, 512, 16, '#ff8fa3', 'center');
  }
  // End turn, deliberate and obvious.
  const bx = 1108, by = 586, bw = 158, bh = 74;
  rr(ctx, bx, by, bw, bh, 16); ctx.fillStyle = '#b83a5e'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, 'END TURN', bx + bw / 2, by + 28, 23, '#fff', 'center');
  text(ctx, 'Space / E', bx + bw / 2, by + 54, 14, '#ffd9e2', 'center', false);
  ui.regions.push({ x: bx, y: by, w: bw, h: bh, action: 'endTurn' });
  text(ctx, `Turn ${c.turn}`, bx + bw / 2, by - 18, 16, '#9fd8ef', 'center');
  if (ui.selected !== null && ui.selected !== undefined) {
    text(ctx, 'Click an enemy to play it · Esc cancels', 716, 92, 19, '#ffd166', 'center');
  }
}

function drawMapScreen(ctx, run, ui, t) {
  text(ctx, run.started ? 'Choose the next landing' : 'EMBERLINE — relight the 9 landings before the dawn bell',
    716, 92, run.started ? 30 : 27, '#ffd166', 'center');
  text(ctx, 'Sella rows the Ashwater. Flame and Wave alternate to build the Kindling Chain; Ember bursts, Soak steams.',
    716, 122, 16.5, '#dbe7f5', 'center', false);
  const reachable = reachableRooms(run.map, run.current);
  const xFor = (node) => 716 + (node.col - (run.map[node.row].length - 1) / 2) * 300;
  const yFor = (row) => 648 - row * 55;
  ctx.strokeStyle = 'rgba(244,233,200,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([7, 7]);
  for (let r = 0; r < 8; r++) for (const node of run.map[r]) {
    for (const col of node.next) {
      const above = run.map[r + 1][col];
      ctx.beginPath(); ctx.moveTo(xFor(node), yFor(r)); ctx.lineTo(xFor(above), yFor(r + 1)); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for (let r = 8; r >= 0; r--) for (const node of run.map[r]) {
    const x = xFor(node), y = yFor(r);
    const meta = ROOM_TYPES[node.type];
    const canGo = reachable.includes(node);
    const isCurrent = run.current === node;
    if (canGo) {
      ctx.fillStyle = `rgba(255,209,102,${0.3 + Math.sin(t * 5) * 0.16})`;
      ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(x, y, node.type === 'boss' ? 34 : 27, 0, Math.PI * 2);
    ctx.fillStyle = node.done ? '#2c5f4a' : meta.color; ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffd166' : '#f4e9c8'; ctx.lineWidth = isCurrent ? 5 : 2.5; ctx.stroke();
    text(ctx, node.done ? '✓' : meta.icon, x, y + 1, node.type === 'boss' ? 26 : 21, '#fff', 'center');
    if (node.type === 'boss') text(ctx, meta.label, x, y - 46, 14, '#ffd166', 'center');
    else if (canGo) badge(ctx, x + 72, y, meta.label, meta.color);
    if (canGo) ui.regions.push({ x: x - 42, y: y - 42, w: 84, h: 96, action: 'room', node });
  }
  for (let r = 0; r < 9; r++) text(ctx, LANDINGS[r], 1256, yFor(r), 14, '#9fd8ef', 'right', false);
  drawSella(ctx, 262, 692, t, 0);
  text(ctx, run.message, 716, 692, 16, '#ffe9b8', 'center', false);
}

function choicePanel(ctx, ui, title, subtitle) {
  panel(ctx, 330, 96, 800, 560);
  text(ctx, title, 730, 142, 32, '#ffd166', 'center');
  if (subtitle) wrap(ctx, subtitle, 730, 182, 700, 17, '#dbe7f5', 22);
}

function button(ctx, ui, x, y, w, h, label, action, extra = {}, color = '#14425c') {
  rr(ctx, x, y, w, h, 13); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2.5; ctx.stroke();
  wrap(ctx, label, x + w / 2, y + h / 2 - 8, w - 24, 17, '#f4e9c8', 21);
  ui.regions.push({ x, y, w, h, action, ...extra });
}

function drawReward(ctx, run, ui, t) {
  const r = run.reward;
  choicePanel(ctx, ui, r.title, r.subtitle);
  r.choices.forEach((card, i) => {
    const x = 420 + i * 215, y = 250;
    drawCard(ctx, x, y, 180, 240, card, { key: String(i + 1) });
    ui.regions.push({ x, y, w: 180, h: 240, action: 'rewardCard', index: i });
  });
  button(ctx, ui, 590, 540, 280, 58, r.skipLabel || 'Skip — take 15 gold', 'rewardSkip', {}, '#3a4a63');
  text(ctx, `Deck ${run.deck.length} cards · HP ${run.hp}/${run.maxHp} · ${run.gold} gold`, 730, 632, 16, '#9fd8ef', 'center', false);
}

function drawEvent(ctx, run, ui) {
  const ev = run.event;
  choicePanel(ctx, ui, ev.title, ev.body);
  ev.choices.forEach((choice, i) => {
    button(ctx, ui, 460, 260 + i * 96, 540, 76, `${i + 1}.  ${choice.label}`, 'eventChoice', { index: i });
  });
}

function drawShop(ctx, run, ui) {
  const shop = run.shop;
  choicePanel(ctx, ui, 'Oilskin Row — the chandler\u2019s barge', `You have ${run.gold} gold. Cards 45g · heal 20 HP for 40g · remove a card 60g.`);
  shop.cards.forEach((card, i) => {
    const x = 420 + i * 215, y = 232;
    drawCard(ctx, x, y, 180, 240, card, { dim: shop.bought[i] || run.gold < 45 });
    text(ctx, shop.bought[i] ? 'SOLD' : '45 gold', x + 90, y + 262, 17, '#ffd166', 'center');
    if (!shop.bought[i]) ui.regions.push({ x, y, w: 180, h: 240, action: 'shopCard', index: i });
  });
  button(ctx, ui, 400, 540, 200, 58, 'Heal 20 (40g)', 'shopHeal');
  button(ctx, ui, 630, 540, 220, 58, 'Remove a card (60g)', 'shopRemove');
  button(ctx, ui, 880, 540, 180, 58, 'Leave →', 'leaveRoom', {}, '#b83a5e');
}

function drawRest(ctx, run, ui) {
  choicePanel(ctx, ui, 'A quiet landing', 'The ferry lanterns burn low and kind. Rest, or hone one card by the fire.');
  drawSella(ctx, 730, 420, 1, 0);
  button(ctx, ui, 420, 500, 280, 70, `Rest — heal ${Math.round(run.maxHp * 0.3)} HP`, 'restHeal', {}, '#2c5f4a');
  button(ctx, ui, 740, 500, 280, 70, 'Hone — upgrade a card', 'restUpgrade', {}, '#6b5510');
}

function drawEnding(ctx, run, ui, t) {
  const won = run.screen === 'win';
  panel(ctx, 380, 110, 700, 500);
  text(ctx, won ? 'DAWN OVER THE ASHWATER' : 'THE LANTERN GOES UNDER', 730, 172, 34, won ? '#ffd166' : '#ff8fa3', 'center');
  wrap(ctx, won
    ? 'The Drowned Bell cracks, the river gives back its dead, and all 9 landings burn bright.'
    : `Sella's ferry drifts empty past ${LANDINGS[Math.min(run.floor, 8)]}. The river keeps the fare.`,
    730, 222, 600, 18, '#dbe7f5', 24);
  const s = run.stats;
  const lines = [
    `Landings reached: ${Math.min(run.floor + 1, 9)} / 9`,
    `Fights: ${s.fights}   Cards played: ${s.cardsPlayed}`,
    `Damage dealt: ${s.damage}   Best Kindling Chain: x${s.bestChain}`,
    `Deck: ${run.deck.length} cards   Relics: ${run.relics.length}   Gold: ${run.gold}`,
    `Seed ${run.seed} — press R for a new crossing`,
  ];
  lines.forEach((line, i) => text(ctx, line, 730, 310 + i * 42, 20, '#f4e9c8', 'center', false));
  button(ctx, ui, 560, 540, 340, 60, 'Row again — new seed (R)', 'restart', {}, '#b83a5e');
  if (won) drawSella(ctx, 730, 500, t, 0);
}

function drawFx(ctx, run, ui) {
  for (const fx of run.fx) {
    let x = 330, y = 360;
    if (fx.target && fx.target !== 'player') { x = (fx.target._x || 930) + 76; y = (fx.target._y || 492) - 186; }
    const rise = fx.age * 64;
    ctx.globalAlpha = Math.max(0, 1 - fx.age / fx.life);
    text(ctx, fx.text, x, y - rise, 30, fx.color, 'center');
    ctx.globalAlpha = 1;
  }
}
