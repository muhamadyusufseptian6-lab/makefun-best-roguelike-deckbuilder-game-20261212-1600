// One crossing of the Ashwater: Sella, her deck, her relics, and the road of 9 landings.
import { makeRng } from './random.js';
import { STARTER_DECK, REWARD_POOL, makeCard } from './cards.js';
import { generateMap } from './map.js';

export const RELICS = {
  compass: { name: 'Brass Compass', text: 'Draw +1 card on turn 1 of each fight.' },
  oilcan:  { name: 'Oil Can',       text: '+1 Energy on turn 1 of each fight.' },
  salt:    { name: 'Salt Charm',    text: 'Heal 8 HP after an elite or the boss.' },
  eel:     { name: 'Glass Eel',     text: 'Your Ember applies +1 more.' },
  coin:    { name: 'Dawn Coin',     text: 'Gain 40% more gold from fights.' },
};

export const EVENTS = [
  { title: 'A lantern floats upstream', body: 'It burns blue and whispers your name backwards.',
    choices: [
      { label: 'Take the blue flame (gain a relic)', act: 'relic' },
      { label: 'Snuff it out (heal 12)', act: 'heal12' },
      { label: 'Row past (gain 30 gold)', act: 'gold30' },
    ] },
  { title: 'The toll-keeper is asleep', body: 'His ledger is open. Your name is already written, twice.',
    choices: [
      { label: 'Cross out a name (remove a card)', act: 'remove' },
      { label: 'Pay double (lose 40 gold, upgrade a card)', act: 'upgrade' },
      { label: 'Wake him (fight for 60 gold)', act: 'fight60' },
    ] },
  { title: 'A drowned wedding party', body: 'They dance on the water and offer you the first dance.',
    choices: [
      { label: 'Dance (lose 8 HP, gain a rare card)', act: 'rarecard' },
      { label: 'Toast them (heal 10)', act: 'heal10' },
      { label: 'Keep rowing', act: 'nothing' },
    ] },
];

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'map', started: false,
    hp: 72, maxHp: 72, gold: 55,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], map: generateMap(rng), current: null, floor: 0,
    combat: null, reward: null, event: null, shop: null, message: 'Choose the first landing.',
    stats: { fights: 0, damage: 0, cardsPlayed: 0, goldEarned: 0, bestChain: 0 },
    fx: [], log: [],
  };
}

export function gainRelic(run) {
  const missing = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!missing.length) { run.gold += 50; return 'Dawn Coin purse (+50 gold)'; }
  const id = run.rng.pick(missing);
  run.relics.push(id);
  return RELICS[id].name;
}

export function cardRewardChoices(run, count = 3) {
  return run.rng.shuffle(REWARD_POOL).slice(0, count).map((id) => makeCard(id));
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function pushLog(run, line) {
  run.log.unshift(line);
  run.log = run.log.slice(0, 4);
}

export function addFx(run, fx) {
  run.fx.push({ age: 0, life: 1.1, ...fx });
}
