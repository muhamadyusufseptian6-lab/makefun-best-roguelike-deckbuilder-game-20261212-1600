# EMBERLINE — 9 landings, 18 cards, 6 river-things, 5 relics, 1 drowned bell

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/muhamadyusufseptian6-lab/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/muhamadyusufseptian6-lab/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder on a night river. Sella, lantern-ferrywoman of the Ashwater, rows
9 landings to silence the Drowned Bell before dawn — and her deck is lit from one lantern.

## The Kindling Chain

Every card is Flame, Wave or Gear. Alternate Flame and Wave to stoke the **Kindling Chain**:
each link past the first adds Surge damage and block, Gear holds the chain, repeating a kind
lets it gutter out. Around it, three more plans interlock:

- **Ember** stacks burn at end of turn — and Wave cards like Riptide burst the whole stack at once.
- **Soak** makes the next Flame card flash to steam for bonus damage.
- 0-cost cantrips and Kindling Song feed the chain; exhaust cards trade the deck for one big toll.

## The crossing

- 18 cards, a 10-card starter deck, a 3-card reward choice after every fight
- 6 river-things with telegraphed intents (attack, multi-hit, block, buff, weaken, steal),
  the Widow of Reeds guarding elite landings, and the Drowned Bell ending the run
- A branching map of 9 landings: fight, elite, rest, event, shop barge, treasure, boss
- 5 relics, card upgrades and removals, seeded runs (`?seed=`), win/lose screens with run stats
- Mouse or keyboard (1–9 play a card, click an enemy to target, Space ends the turn)
- Fully offline: static files, procedural canvas art, WebAudio bells, no network request

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: game/, screenshots/, dossier.json
```

Screenshots were taken from the game's own `?shot=cover|map|reward|boss` states.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
Join make.fun with referral `515temp1`.
