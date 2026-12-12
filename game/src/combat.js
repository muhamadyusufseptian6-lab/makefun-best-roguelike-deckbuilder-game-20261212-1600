// Turn engine: energy, the Kindling Chain, Ember and Soak, and enemies acting on their intents.
// DOM-free on purpose, so a headless autopilot can play whole runs through the same code.
import { cardStats, makeCard } from './cards.js';
import { encounterFor, intentOf, spawnEnemy } from './enemies.js';
import { addFx, heal, pushLog } from './run.js';

export function startCombat(run, kind) {
  const ids = encounterFor(run.rng, run.floor, kind);
  run.combat = {
    kind, turn: 0, energy: 0, maxEnergy: 3, block: 0, weak: 0,
    enemies: ids.map((id) => spawnEnemy(id, run.rng, run.floor)),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    chain: 0, lastKind: null, emberPower: 0, over: false, won: false,
  };
  run.screen = 'combat';
  run.stats.fights++;
  beginTurn(run);
  pushLog(run, kind === 'boss' ? 'The bell tolls under the water.' : 'River-things block the ferry!');
  return run.combat;
}

export function beginTurn(run) {
  const c = run.combat;
  c.turn++;
  c.block = 0;
  c.chain = 0;
  c.lastKind = null;
  c.maxEnergy = 3 + (c.turn === 1 && run.relics.includes('oilcan') ? 1 : 0);
  c.energy = c.maxEnergy;
  drawCards(run, 5 + (c.turn === 1 && run.relics.includes('compass') ? 1 : 0));
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

// Surge: every point of chain past 1 adds +1 to damage and block. Alternating is the whole game.
export function surgeBonus(combat) {
  return Math.max(0, combat.chain - 1);
}

function damageEnemy(run, enemy, amount, label) {
  const c = run.combat;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  run.stats.damage += dealt;
  addFx(run, { target: enemy, text: dealt > 0 ? `-${dealt}` : 'BLOCKED', color: dealt > 0 ? '#ffd166' : '#9fd8ef', label });
  if (enemy.hp <= 0) pushLog(run, `${enemy.name} goes under.`);
  return dealt;
}

export function playCard(run, handIndex, targetIndex = 0) {
  const c = run.combat;
  const card = c.hand[handIndex];
  if (!card || c.over) return false;
  const s = cardStats(card);
  if (s.cost > c.energy) { pushLog(run, 'Not enough energy for ' + s.name + '.'); return false; }
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = c.enemies[targetIndex];
  if (!target || target.hp <= 0) target = alive[0];
  c.energy -= s.cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;

  // The Kindling Chain: Flame after Wave (or Wave after Flame) stokes it, Gear holds it,
  // repeating a kind lets it gutter out.
  if (s.kind === 'gear') { /* chain holds */ }
  else if (c.lastKind && c.lastKind !== s.kind && c.lastKind !== 'gear') c.chain++;
  else if (c.lastKind === s.kind) c.chain = 0;
  else c.chain = Math.max(c.chain, 1);
  if (s.kind !== 'gear') c.lastKind = s.kind;
  if (s.chainBonus) c.chain += s.chainBonus;
  run.stats.bestChain = Math.max(run.stats.bestChain, c.chain);
  const surge = surgeBonus(c);

  const targets = s.all ? alive : (target ? [target] : []);
  for (const enemy of targets) {
    if (s.burst) {
      const burstDmg = enemy.ember * s.burst + surge;
      if (enemy.ember > 0) pushLog(run, `Ember bursts on ${enemy.name} for ${burstDmg}!`);
      enemy.ember = 0;
      damageEnemy(run, enemy, Math.max(burstDmg, 2), 'burst');
    }
    if (s.dmg) {
      let dmg = s.dmg + surge;
      if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (s.kind === 'flame' && enemy.soak > 0) { dmg += enemy.soak * 2; enemy.soak = 0; pushLog(run, 'Soak flashes to steam!'); }
      damageEnemy(run, enemy, dmg, s.kind);
    }
    if (s.ember) enemy.ember += s.ember + (run.relics.includes('eel') ? 1 : 0);
    if (s.soak) enemy.soak += s.soak;
    if (s.weak) enemy.weak += s.weak;
  }
  if (s.block) { c.block += s.block + surge; addFx(run, { target: 'player', text: `+${s.block + surge} BLOCK`, color: '#9fd8ef' }); }
  if (s.draw) drawCards(run, s.draw);
  if (s.energy) c.energy += s.energy;
  if (s.heal) { heal(run, s.heal); addFx(run, { target: 'player', text: `+${s.heal} HP`, color: '#7be495' }); }
  if (s.power === 'ember') { c.emberPower++; pushLog(run, 'Ember Heart lit: Ember burns harder.'); }
  (s.exhaust ? c.exhaust : c.discard).push(card);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  // Ember burns before the river-things move.
  for (const enemy of c.enemies) {
    if (enemy.hp > 0 && enemy.ember > 0) {
      damageEnemy(run, enemy, enemy.ember + c.emberPower, 'ember');
      enemy.ember = Math.max(0, enemy.ember - 1);
    }
  }
  if (checkCombatEnd(run)) return;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.lunge = 1;
    actOnIntent(run, enemy);
    enemy.moveIndex++;
    if (run.hp <= 0) { c.over = true; c.won = false; run.screen = 'dead'; return; }
  }
  if (c.weak > 0) c.weak--;
  beginTurn(run);
}

function actOnIntent(run, enemy) {
  const c = run.combat;
  const { move } = intentOf(enemy);
  const hit = (raw) => {
    let dmg = raw + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.7);
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked;
    run.hp -= dmg - blocked;
    addFx(run, { target: 'player', text: dmg - blocked > 0 ? `-${dmg - blocked}` : 'BLOCKED', color: '#ff8fa3' });
  };
  if (move[0] === 'attack') hit(move[1]);
  else if (move[0] === 'multi') for (let i = 0; i < move[2]; i++) hit(move[1]);
  else if (move[0] === 'block') enemy.block += move[1];
  else if (move[0] === 'buff') { enemy.strength += move[1]; pushLog(run, `${enemy.name} swells with river-might.`); }
  else if (move[0] === 'weak') { c.weak += move[1]; pushLog(run, `${enemy.name} dims your lantern (Weak).`); }
  else if (move[0] === 'steal') {
    const taken = Math.min(run.gold, move[1]);
    run.gold -= taken;
    pushLog(run, `${enemy.name} steals ${taken} gold!`);
  }
  if (enemy.weak > 0) enemy.weak--;
}

export function incomingDamage(run) {
  let total = 0;
  for (const enemy of run.combat.enemies) {
    if (enemy.hp <= 0) continue;
    const { move } = intentOf(enemy);
    if (move[0] === 'attack') total += move[1] + enemy.strength;
    if (move[0] === 'multi') total += (move[1] + enemy.strength) * move[2];
  }
  return total;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    c.won = true;
    return true;
  }
  return false;
}

export { makeCard };
