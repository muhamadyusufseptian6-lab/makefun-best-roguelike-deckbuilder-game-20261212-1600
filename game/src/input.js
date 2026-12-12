// Mouse and keyboard: click a card (then an enemy, if it needs one), 1-9 to play, Space to end.
import { cardStats, needsTarget } from './cards.js';
import { endTurn, playCard } from './combat.js';
import { afterCombatWon, chooseEvent, chooseReward, enterRoom, restAction, shopAction } from './flow.js';
import { ensureAudio, sfx } from './audio.js';

export function attachInput(canvas, game) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * canvas.width,
      y: (event.clientY - rect.top) / rect.height * canvas.height,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toGame(event);
    const hit = hitRegion(game.ui, x, y);
    game.ui.hoverCard = hit && hit.action === 'card' ? hit.index : null;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const { x, y } = toGame(event);
    const hit = hitRegion(game.ui, x, y);
    if (hit) activate(game, hit);
  });
  window.addEventListener('keydown', (event) => {
    ensureAudio();
    const run = game.run;
    if (event.key === 'Escape') { game.ui.selected = null; return; }
    if (event.key === 'r' || event.key === 'R') { game.restart(); return; }
    if (run.screen === 'combat' && (event.key === ' ' || event.key === 'e' || event.key === 'E')) {
      event.preventDefault();
      activate(game, { action: 'endTurn' });
      return;
    }
    const n = Number(event.key);
    if (!Number.isInteger(n) || n < 1 || n > 9) return;
    if (run.screen === 'combat') activate(game, { action: 'card', index: n - 1 });
    else if (run.screen === 'reward') activate(game, { action: 'rewardCard', index: n - 1 });
    else if (run.screen === 'event') activate(game, { action: 'eventChoice', index: n - 1 });
  });
}

function hitRegion(ui, x, y) {
  for (let i = ui.regions.length - 1; i >= 0; i--) {
    const r = ui.regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

function settleCombat(game) {
  const run = game.run;
  if (run.screen === 'combat' && run.combat && run.combat.over && run.combat.won) {
    sfx.coin();
    afterCombatWon(run);
    game.ui.selected = null;
  }
  if (run.screen === 'win') sfx.win();
  if (run.screen === 'dead') sfx.lose();
}

export function activate(game, hit) {
  const run = game.run;
  const ui = game.ui;
  if (hit.action === 'restart') { game.restart(); return; }
  if (hit.action === 'room') { sfx.bell(); enterRoom(run, hit.node); return; }
  if (hit.action === 'rewardCard') { sfx.play(); chooseReward(run, hit.index); return; }
  if (hit.action === 'rewardSkip') { chooseReward(run, -1); return; }
  if (hit.action === 'eventChoice') { sfx.play(); chooseEvent(run, hit.index); return; }
  if (hit.action === 'leaveRoom' || hit.action.startsWith('shop')) { sfx.coin(); shopAction(run, hit.action, hit.index); return; }
  if (hit.action.startsWith('rest')) { sfx.play(); restAction(run, hit.action); return; }
  if (run.screen !== 'combat' || !run.combat) return;
  const c = run.combat;
  if (hit.action === 'endTurn') {
    const hpBefore = run.hp;
    ui.selected = null;
    endTurn(run);
    if (run.hp < hpBefore) { ui.playerFlash = 1; sfx.hurt(); }
    else sfx.block();
    settleCombat(game);
    return;
  }
  if (hit.action === 'card') {
    const card = c.hand[hit.index];
    if (!card) return;
    if (cardStats(card).cost > c.energy) { sfx.hurt(); return; }
    const alive = c.enemies.filter((e) => e.hp > 0);
    if (needsTarget(card) && alive.length > 1) {
      ui.selected = ui.selected === hit.index ? null : hit.index;
      sfx.play();
      return;
    }
    playAndSound(game, hit.index, c.enemies.indexOf(alive[0]));
    return;
  }
  if (hit.action === 'enemy' && ui.selected !== null && ui.selected !== undefined) {
    playAndSound(game, ui.selected, hit.index);
  }
}

function playAndSound(game, handIndex, targetIndex) {
  const run = game.run;
  const chainBefore = run.combat.chain;
  if (playCard(run, handIndex, targetIndex)) {
    sfx.hit();
    if (run.combat.chain > chainBefore && run.combat.chain > 1) sfx.chain(run.combat.chain);
    game.ui.selected = null;
    settleCombat(game);
  }
}
