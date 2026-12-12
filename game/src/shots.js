// Staged scenes for the entry screenshots (?shot=combat|map|reward|boss).
// Each scene builds a genuine mid-run state through the game's own functions —
// a real run, real relics, a real combat — then arranges the details a judge
// should see (a burning brute, an aimed card, a traveled chart). Nothing is
// composited; the frame is exactly what the game renders.

import { G, makeCard } from './state.js';
import { ENEMIES } from './enemies.js';
import { spawnEnemy } from './combat.js';
import { reachableIds } from './map.js';

function forceIntent(enemy, kind, match = () => true) {
  const def = ENEMIES[enemy.defId];
  const moves = enemy.enraged && def.enrage ? def.enrage.moves : def.moves;
  const move = moves.find((m) => m.kind === kind && match(m));
  if (move) enemy.intent = move;
}

function setPiles(combat, handIds, drawCount, discardCount) {
  combat.hand = handIds.map((id) => makeCard(id));
  const filler = ['emberLash', 'tideGuard', 'kindle', 'mistVeil', 'sparkJab', 'cinderArc'];
  combat.drawPile = Array.from({ length: drawCount }, (_, i) => makeCard(filler[i % filler.length]));
  combat.discardPile = Array.from({ length: discardCount }, (_, i) => makeCard(filler[(i + 2) % filler.length]));
  combat.exhaustPile = [makeCard('kindling')];
}

function midRun(helpers, { hp, maxHp, gold, floor, relics, extraCards }) {
  helpers.newRun(G.seed);
  const run = G.run;
  run.hp = hp;
  run.maxHp = maxHp;
  run.gold = gold;
  run.floor = floor;
  run.pos = run.map.rows[Math.min(floor - 1, 13)][0];
  for (const id of relics) helpers.gainRelic(id);
  for (const id of extraCards) helpers.addCardToDeck(id);
  return run;
}

function combatScene(helpers) {
  const run = midRun(helpers, {
    hp: 54, maxHp: 72, gold: 137, floor: 8,
    relics: ['emberwickCharm', 'cinderBell', 'thornCoral', 'stormLantern'],
    extraCards: ['pyreStoker', 'funeralPyre', 'breakwater', 'twinFlames', 'stokeTheFlame', 'coralSpines', 'dredge'],
  });
  helpers.startCombat('battle', 7, ['deepChoir', 'reefBrute', 'widowJelly']);
  const combat = G.combat;
  const [choir, brute, jelly] = combat.enemies;
  choir.hp = 21; choir.maxHp = 27;
  brute.hp = 29; brute.maxHp = 44; brute.status.burn = 6; brute.ward = 0;
  jelly.hp = 17; jelly.maxHp = 28; jelly.status.exposed = 2; jelly.status.chill = 1;
  forceIntent(choir, 'buff');
  forceIntent(brute, 'attack', (m) => m.dmg === 12);
  forceIntent(jelly, 'attackDebuff');
  combat.turn = 3;
  combat.ward = 9;
  combat.thorns = 2;
  combat.status.might = 1;
  combat.energy = 3;
  combat.maxEnergy = 3;
  setPiles(combat, ['twinFlames', 'breakwater', 'pyreStoker', 'stokeTheFlame', 'funeralPyre'], 13, 6);
  combat.selected = combat.hand[2].uid; // Pyre Stoker, aimed and ready
  G.screen = 'combat';
  helpers.render();
  helpers.floater('player', '+9 Ward', 'ward');
}

function mapScene(helpers) {
  const run = midRun(helpers, {
    hp: 48, maxHp: 72, gold: 96, floor: 8,
    relics: ['emberwickCharm', 'saltboundLedger', 'drownedCompass'],
    extraCards: ['pyreStoker', 'breakwater', 'dredge', 'coralSpines'],
  });
  // Walk a plausible road seven rows deep, preferring interesting nodes.
  let pos = null;
  let col = 3;
  const preference = ['elite', 'treasure', 'event', 'shop', 'battle', 'rest'];
  for (let step = 0; step < 7; step += 1) {
    const options = reachableIds(run.map, pos).map((id) => run.map.nodes.get(id));
    // A believable road: mostly straight ahead, detouring for interesting nodes.
    options.sort((a, b) =>
      (Math.abs(a.col - col) * 2 + preference.indexOf(a.type) * 0.4)
      - (Math.abs(b.col - col) * 2 + preference.indexOf(b.type) * 0.4));
    const node = options[0];
    col = node.col;
    node.visited = true;
    run.path.push(node.id);
    pos = node.id;
  }
  run.pos = pos;
  run.floor = run.map.nodes.get(pos).row + 1;
  G.screen = 'map';
  helpers.render();
}

function rewardScene(helpers) {
  midRun(helpers, {
    hp: 51, maxHp: 72, gold: 184, floor: 10,
    relics: ['emberwickCharm', 'cinderBell', 'thornCoral'],
    extraCards: ['pyreStoker', 'breakwater', 'dredge'],
  });
  helpers.gainRelic('stormLantern');
  G.reward = {
    gold: 47,
    relic: 'stormLantern',
    healed: 0,
    choices: ['theLastLight', 'smolderingHeart', 'needleOfLight'],
  };
  G.screen = 'reward';
  helpers.render();
}

function bossScene(helpers) {
  const run = midRun(helpers, {
    hp: 63, maxHp: 84, gold: 212, floor: 15,
    relics: ['emberwickCharm', 'cinderBell', 'secondWick', 'pearlOfTheDeep', 'stormLantern'],
    extraCards: ['theLastLight', 'funeralPyre', 'emberRebirth', 'glassShards', 'breakwater', 'oathOfEmbers'],
  });
  run.hp = 63;
  helpers.startCombat('boss', 14, ['drownedSun']);
  const combat = G.combat;
  const sun = combat.enemies[0];
  sun.hp = 96;
  sun.enraged = true;
  sun.status.might = 3;
  sun.status.burn = 8;
  sun.ward = 10;
  forceIntent(sun, 'attack', (m) => m.hits === 3);
  const wispA = spawnEnemy('wisp', 14);
  const wispB = spawnEnemy('wisp', 14);
  wispA.hp = 11; wispB.hp = 16;
  wispA.status.burn = 2;
  forceIntent(wispA, 'attack', (m) => m.dmg === 7);
  forceIntent(wispB, 'buff');
  combat.enemies.push(wispA, wispB);
  combat.turn = 6;
  combat.ward = 14;
  combat.status.might = 2;
  combat.status.regen = 2;
  combat.powers.burnAura = 2;
  combat.energy = 4;
  combat.maxEnergy = 4;
  setPiles(combat, ['glassShards', 'breakwater', 'theLastLight', 'emberRebirth', 'funeralPyre'], 11, 9);
  combat.selected = combat.hand[4].uid; // Funeral Pyre, aimed at the Sun
  G.screen = 'combat';
  helpers.render();
  helpers.floater('player', '+2 Might', 'buff');
}

export function stageShot(name, helpers) {
  switch (name) {
    case 'map': mapScene(helpers); break;
    case 'reward': rewardScene(helpers); break;
    case 'boss': bossScene(helpers); break;
    case 'combat':
    default: combatScene(helpers); break;
  }
}
