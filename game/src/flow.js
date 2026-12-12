// Run flow between rooms: entering landings, rewards, events, the shop barge and quiet rests.
// Shared by the browser game and the headless autopilot, so both play the same crossing.
import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { EVENTS, cardRewardChoices, gainRelic, heal, pushLog } from './run.js';

export function enterRoom(run, node) {
  run.current = node;
  run.floor = node.row;
  run.started = true;
  node.done = true;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.shop = { cards: cardRewardChoices(run), bought: [false, false, false] };
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const relic = gainRelic(run);
    run.reward = {
      mode: 'add', title: 'A sunken strongbox',
      subtitle: `Inside: the ${relic}. And choose a card the river kept dry.`,
      choices: cardRewardChoices(run),
    };
    run.screen = 'reward';
  }
}

export function afterCombatWon(run) {
  const kind = run.combat.kind;
  if (kind === 'boss') {
    if (run.relics.includes('salt')) heal(run, 8);
    run.screen = 'win';
    return;
  }
  let gold = kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(16, 28);
  if (run.bonusGold) { gold += run.bonusGold; run.bonusGold = 0; }
  if (run.relics.includes('coin')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  run.stats.goldEarned += gold;
  let subtitle = `The ferry takes ${gold} gold in fares. Choose a card for the deck.`;
  if (kind === 'elite') {
    const relic = gainRelic(run);
    if (run.relics.includes('salt')) heal(run, 8);
    subtitle = `Elite down: ${gold} gold and the ${relic}. Choose a card for the deck.`;
  }
  run.reward = { mode: 'add', title: 'Landing relit', subtitle, choices: cardRewardChoices(run) };
  run.screen = 'reward';
}

export function chooseReward(run, index) {
  const reward = run.reward;
  if (index >= 0) {
    const card = reward.choices[index];
    if (reward.mode === 'add') run.deck.push(makeCard(card.id, card.upgraded));
    else if (reward.mode === 'upgrade') card.upgraded = true;
    else if (reward.mode === 'remove') run.deck = run.deck.filter((c) => c !== card);
  } else if (reward.mode === 'add') {
    run.gold += 15;
  }
  run.reward = null;
  run.screen = 'map';
  run.message = 'The road forks on the water. Choose the next landing.';
}

function deckPicker(run, mode, title, subtitle) {
  const pool = mode === 'upgrade' ? run.deck.filter((c) => !c.upgraded) : run.deck.slice();
  run.reward = {
    mode, title, subtitle,
    choices: run.rng.shuffle(pool).slice(0, 3),
    skipLabel: 'Leave it be',
  };
  run.screen = 'reward';
}

export function chooseEvent(run, index) {
  const act = run.event.choices[index].act;
  run.event = null;
  run.screen = 'map';
  run.message = 'The river settles. Choose the next landing.';
  if (act === 'relic') pushLog(run, 'Gained ' + gainRelic(run));
  else if (act === 'heal12') heal(run, 12);
  else if (act === 'heal10') heal(run, 10);
  else if (act === 'gold30') run.gold += 30;
  else if (act === 'remove') deckPicker(run, 'remove', 'Cross out a name', 'Remove one card from your deck for good.');
  else if (act === 'upgrade') {
    if (run.gold >= 40) { run.gold -= 40; deckPicker(run, 'upgrade', 'Paid double', 'Upgrade one card: its numbers grow half again.'); }
  } else if (act === 'fight60') { run.bonusGold = 60; startCombat(run, 'fight'); }
  else if (act === 'rarecard') {
    run.hp -= 8;
    if (run.hp <= 0) { run.screen = 'dead'; return; }
    run.reward = {
      mode: 'add', title: 'The first dance',
      subtitle: 'Cold hands, colder music. Choose a rare card.',
      choices: run.rng.shuffle(['drown', 'toll', 'kettle', 'flood']).slice(0, 3).map((id) => makeCard(id)),
    };
    run.screen = 'reward';
  }
}

export function shopAction(run, action, index) {
  if (action === 'shopCard' && run.gold >= 45 && !run.shop.bought[index]) {
    run.gold -= 45;
    run.shop.bought[index] = true;
    run.deck.push(makeCard(run.shop.cards[index].id));
  } else if (action === 'shopHeal' && run.gold >= 40) {
    run.gold -= 40; heal(run, 20);
  } else if (action === 'shopRemove' && run.gold >= 60) {
    run.gold -= 60;
    deckPicker(run, 'remove', 'The chandler burns it', 'Remove one card from your deck for good.');
  } else if (action === 'leaveRoom') {
    run.screen = 'map';
    run.message = 'Back on the water. Choose the next landing.';
  }
}

export function restAction(run, action) {
  if (action === 'restHeal') {
    heal(run, Math.round(run.maxHp * 0.3));
    run.screen = 'map';
    run.message = 'Rested. Choose the next landing.';
  } else if (action === 'restUpgrade') {
    deckPicker(run, 'upgrade', 'Hone by lantern-light', 'Upgrade one card: its numbers grow half again.');
  }
}
