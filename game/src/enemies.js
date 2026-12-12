// Six river-things, one elite widow, and the Drowned Bell that ends every run.
// Each enemy telegraphs its next move as an intent before it acts, so a turn is a plan, not a guess.
export const ENEMIES = {
  imp:    { name: 'Mud Imp',        hp: 22, shape: 'imp',    moves: [['attack', 6], ['attack', 7], ['block', 7]] },
  hag:    { name: 'Reed Hag',       hp: 28, shape: 'hag',    moves: [['weak', 1], ['attack', 8], ['attack', 6]] },
  diver:  { name: 'Bell Diver',     hp: 34, shape: 'diver',  moves: [['block', 10], ['buff', 2], ['attack', 9]] },
  eel:    { name: 'Ash Eel',        hp: 26, shape: 'eel',    moves: [['multi', 3, 3], ['attack', 8], ['multi', 2, 4]] },
  golem:  { name: 'Crate Golem',    hp: 46, shape: 'golem',  moves: [['attack', 12], ['block', 12], ['attack', 10]] },
  thief:  { name: 'Lantern Thief',  hp: 24, shape: 'thief',  moves: [['steal', 12], ['attack', 7], ['attack', 9]] },
  widow:  { name: 'Widow of Reeds', hp: 74, shape: 'widow',  elite: true,
            moves: [['attack', 11], ['weak', 2], ['multi', 4, 3], ['buff', 2]] },
  bell:   { name: 'THE DROWNED BELL', hp: 128, shape: 'bell', boss: true,
            moves: [['attack', 13], ['block', 14], ['multi', 5, 3], ['buff', 2], ['attack', 17]] },
};

export const INTENT_LABEL = {
  attack: (m) => `ATK ${m[1]}`,
  multi: (m) => `ATK ${m[1]} x${m[2]}`,
  block: (m) => `BLOCK ${m[1]}`,
  buff: (m) => `+${m[1]} STR`,
  weak: () => 'WEAKEN',
  steal: (m) => `STEAL ${m[1]}g`,
};

export function spawnEnemy(id, rng, floor) {
  const base = ENEMIES[id];
  const hp = Math.round(base.hp * (1 + floor * 0.045) * rng.int(92, 108) / 100);
  return {
    id, name: base.name, shape: base.shape, elite: Boolean(base.elite), boss: Boolean(base.boss),
    hp, maxHp: hp, block: 0, ember: 0, soak: 0, weak: 0, strength: 0,
    moveIndex: rng.int(0, base.moves.length - 1), moves: base.moves, flash: 0, lunge: 0,
  };
}

export function intentOf(enemy) {
  const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
  const bonus = (move[0] === 'attack' || move[0] === 'multi') ? enemy.strength : 0;
  const shown = bonus ? [move[0], move[1] + bonus, move[2]] : move;
  return { move, label: INTENT_LABEL[move[0]](shown), kind: move[0] };
}

// Who shows up where: pairs early, mixed crews mid-river, the widow guards the elite landings.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['bell'];
  if (kind === 'elite') return floor >= 6 ? ['widow', 'imp'] : ['widow'];
  const early = [['imp'], ['imp', 'imp'], ['hag'], ['eel'], ['thief']];
  const mid = [['diver'], ['hag', 'imp'], ['eel', 'eel'], ['golem'], ['thief', 'hag'], ['diver', 'imp']];
  const late = [['golem', 'eel'], ['diver', 'hag'], ['eel', 'hag', 'imp'], ['golem', 'thief'], ['diver', 'eel']];
  return rng.pick(floor <= 2 ? early : floor <= 5 ? mid : late).slice();
}
