// The 18 lantern-cards of the Ashwater ferry.
// Kinds feed the Kindling Chain: Flame and Wave alternate to build Surge, Gear holds the chain.
// Ember burns at end of turn and Wave cards can burst it; Soak makes the next Flame hit harder.
export const CARD_KINDS = {
  flame: { label: 'FLAME', color: '#e4572e', dark: '#7c2410' },
  wave: { label: 'WAVE', color: '#2e86ab', dark: '#14425c' },
  gear: { label: 'GEAR', color: '#c9a227', dark: '#6b5510' },
};

export const CARDS = {
  jab:       { name: 'Lantern Jab',   kind: 'flame', cost: 1, dmg: 6,  text: 'Deal 6 damage.' },
  guard:     { name: 'Oar Guard',     kind: 'wave',  cost: 1, block: 6, text: 'Gain 6 Block.' },
  spark:     { name: 'Spark Toss',    kind: 'flame', cost: 0, dmg: 3, ember: 2, text: 'Deal 3. Apply 2 Ember.' },
  splash:    { name: 'Bucket Splash', kind: 'wave',  cost: 1, dmg: 4, soak: 2, text: 'Deal 4. Apply 2 Soak.' },
  fan:       { name: 'Cinder Fan',    kind: 'flame', cost: 1, dmg: 4, ember: 3, text: 'Deal 4. Apply 3 Ember.' },
  riptide:   { name: 'Riptide',       kind: 'wave',  cost: 1, burst: 3, text: 'Burst all Ember: +3 damage per Ember.' },
  toll:      { name: 'Bell Toll',     kind: 'gear',  cost: 2, dmg: 11, all: true, text: 'Deal 11 to ALL enemies.' },
  oilskin:   { name: 'Oilskin Coat',  kind: 'gear',  cost: 1, block: 9, text: 'Gain 9 Block.' },
  wind:      { name: 'Second Wind',   kind: 'wave',  cost: 0, draw: 2, text: 'Draw 2 cards.' },
  heart:     { name: 'Ember Heart',   kind: 'flame', cost: 1, power: 'ember', text: 'Power: your Ember burns +1 harder.' },
  flood:     { name: 'Floodgate',     kind: 'wave',  cost: 2, dmg: 8, block: 8, text: 'Deal 8. Gain 8 Block.' },
  hook:      { name: 'Hook & Line',   kind: 'gear',  cost: 1, dmg: 5, draw: 1, text: 'Deal 5. Draw 1 card.' },
  buoy:      { name: 'Glass Buoy',    kind: 'gear',  cost: 1, block: 5, draw: 1, text: 'Gain 5 Block. Draw 1.' },
  veil:      { name: 'Ash Veil',      kind: 'wave',  cost: 1, weak: 2, block: 4, text: 'Enemy Weak 2. Gain 4 Block.' },
  drown:     { name: 'Drown Lantern', kind: 'flame', cost: 2, dmg: 18, exhaust: true, text: 'Deal 18. Exhaust.' },
  current:   { name: 'Crosscurrent',  kind: 'wave',  cost: 0, energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  song:      { name: 'Kindling Song', kind: 'gear',  cost: 1, chainBonus: 2, draw: 1, text: '+2 Chain. Draw 1 card.' },
  kettle:    { name: 'Storm Kettle',  kind: 'flame', cost: 2, dmg: 7, all: true, ember: 2, text: 'Deal 7 to ALL. 2 Ember each.' },
  anchor:    { name: 'Anchor Drop',   kind: 'gear',  cost: 2, dmg: 14, soak: 2, text: 'Deal 14. Apply 2 Soak.' },
  prayer:    { name: 'Dawn Prayer',   kind: 'gear',  cost: 1, heal: 7, exhaust: true, text: 'Heal 7 HP. Exhaust.' },
};

export const STARTER_DECK = ['jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'spark', 'splash', 'hook'];
export const REWARD_POOL = ['fan', 'riptide', 'toll', 'oilskin', 'wind', 'heart', 'flood', 'buoy',
  'veil', 'drown', 'current', 'song', 'kettle', 'anchor', 'prayer', 'spark', 'splash'];

let cardSerial = 0;
export function makeCard(id, upgraded = false) {
  return { id, upgraded, uid: 'c' + (++cardSerial) };
}

// Upgraded copies read with a + and hit half again as hard, rounded up.
export function cardStats(card) {
  const base = CARDS[card.id];
  if (!card.upgraded) return base;
  const up = { ...base, name: base.name + '+' };
  for (const k of ['dmg', 'block', 'ember', 'soak', 'heal', 'burst']) {
    if (up[k]) up[k] = Math.ceil(up[k] * 1.5);
  }
  up.text = base.text.replace(/\d+/g, (m) => String(Math.ceil(Number(m) * 1.5)));
  return up;
}

export function needsTarget(card) {
  const s = cardStats(card);
  return Boolean(s.dmg || s.ember || s.soak || s.weak || s.burst) && !s.all;
}
