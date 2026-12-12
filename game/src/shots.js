// Screenshot states (?shot=cover|map|reward|boss): real runs driven to a readable moment
// through the same flow and combat code a player uses, then frozen mid-action for the camera.
import { makeCard } from './cards.js';
import { playCard, startCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';
import { afterCombatWon, enterRoom } from './flow.js';
import { addFx, pushLog } from './run.js';

export function applyShot(run, shot) {
  if (shot === 'map') return shotMap(run);
  if (shot === 'reward') return shotReward(run);
  if (shot === 'boss') return shotBoss(run);
  return shotCover(run);
}

function advanceTo(run, row) {
  for (let r = 0; r < row; r++) run.map[r][0].done = true;
  run.current = run.map[row][0];
  run.current.done = true;
  run.floor = row;
  run.started = true;
}

// Cover: mid-elite-fight, chain lit, Ember stacked, intents up, road on the left.
function shotCover(run) {
  advanceTo(run, 4);
  run.hp = 54; run.gold = 118;
  run.relics = ['compass', 'eel'];
  run.deck.push(makeCard('fan'), makeCard('riptide'), makeCard('buoy', true), makeCard('veil'));
  startCombat(run, 'fight');
  const c = run.combat;
  c.enemies = [spawnEnemy('widow', run.rng, 4), spawnEnemy('imp', run.rng, 4)];
  c.enemies[0].hp = 47; c.enemies[0].ember = 4; c.enemies[0].soak = 2;
  c.enemies[0].moveIndex = 0; // ATK 11
  c.enemies[1].hp = 15; c.enemies[1].ember = 2; c.enemies[1].moveIndex = 2; // BLOCK 7
  c.hand = [makeCard('riptide'), makeCard('guard'), makeCard('fan'), makeCard('wind'), makeCard('toll')];
  c.discard = [makeCard('jab'), makeCard('splash')];
  c.energy = 2; c.maxEnergy = 3; c.block = 6; c.chain = 3; c.lastKind = 'wave'; c.turn = 3;
  run.stats.bestChain = 3;
  pushLog(run, 'Ember bursts on Widow of Reeds for 13!');
  addFx(run, { target: c.enemies[0], text: '-13', color: '#ffd166' });
  c.enemies[0]._x = 800; c.enemies[0]._y = 492;
  return run;
}

function shotMap(run) {
  advanceTo(run, 2);
  run.hp = 61; run.gold = 94;
  run.relics = ['compass'];
  run.deck.push(makeCard('fan'), makeCard('oilskin'));
  run.screen = 'map';
  run.message = 'Three landings relit. The Widow\u2019s Bend glitters — elite, but relics wait there.';
  return run;
}

function shotReward(run) {
  advanceTo(run, 5);
  run.hp = 48; run.gold = 132;
  run.relics = ['compass', 'salt'];
  startCombat(run, 'elite');
  run.combat.enemies.forEach((e) => { e.hp = 0; });
  run.combat.over = true; run.combat.won = true;
  afterCombatWon(run);
  run.reward.choices = [makeCard('kettle'), makeCard('song'), makeCard('drown')];
  return run;
}

function shotBoss(run) {
  advanceTo(run, 8);
  run.hp = 39; run.gold = 176;
  run.relics = ['compass', 'eel', 'salt'];
  run.deck.push(makeCard('fan'), makeCard('riptide'), makeCard('toll'), makeCard('flood'), makeCard('song'));
  enterRoom(run, run.map[8][0]);
  const c = run.combat;
  c.enemies[0].hp = 74; c.enemies[0].ember = 5; c.enemies[0].block = 9;
  c.enemies[0].moveIndex = 2; // ATK 5 x3
  c.hand = [makeCard('riptide'), makeCard('flood'), makeCard('spark'), makeCard('guard'), makeCard('drown')];
  c.discard = [makeCard('jab'), makeCard('guard'), makeCard('hook')];
  c.exhaust = [makeCard('current')];
  c.energy = 3; c.block = 8; c.chain = 2; c.lastKind = 'flame'; c.turn = 6;
  pushLog(run, 'The bell tolls under the water — block the third toll!');
  addFx(run, { target: c.enemies[0], text: '-18', color: '#ffd166' });
  c.enemies[0]._x = 930; c.enemies[0]._y = 492;
  return run;
}

export { playCard };
