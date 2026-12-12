// Boot: one canvas, one run, a requestAnimationFrame loop. No network, no assets, no build step.
import { seedFromUrl } from './random.js';
import { newRun } from './run.js';
import { drawGame, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
let seed = seedFromUrl(location.search);
const game = {
  run: newRun(seed),
  ui: { regions: [], hoverCard: null, selected: null, playerFlash: 0 },
  restart() {
    seed += 1;
    game.run = newRun(seed);
    game.ui.selected = null;
  },
};

if (params.get('shot')) applyShot(game.run, params.get('shot'));
attachInput(canvas, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const run = game.run;
  run.fx = run.fx.filter((fx) => (fx.age += dt) < fx.life);
  if (run.combat) {
    for (const enemy of run.combat.enemies) {
      enemy.flash = Math.max(0, enemy.flash - dt * 3);
      enemy.lunge = Math.max(0, enemy.lunge - dt * 2.2);
    }
  }
  game.ui.playerFlash = Math.max(0, game.ui.playerFlash - dt * 3);
  drawGame(ctx, run, game.ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
