// The combat engine: turns, energy, cards, intents and statuses.
// Rendering and input live elsewhere; this module owns the rules and calls
// back through `ui` (wired up in main.js) whenever the picture should change:
//   ui.render()                 redraw the current screen
//   ui.floater(key, text, cls)  floating combat text over 'player' or an enemy uid
//   ui.shake(big)               screen shake on heavy hits
//   ui.onCombatEnd(won)         hand control back to the run flow
//
// Statuses, shared by keeper and spirits:
//   Burn    damage at the start of the owner's turn, ignores Ward, then -1
//   Chill   deal that much less damage; -1 at the end of the owner's turn
//   Exposed take +50% damage; -1 once the other side's turn has passed
//   Might   deal that much more damage, permanently
//   Regen   heal at the start of the owner's turn, then -1
// Ward absorbs damage and fades at the start of the owner's next turn.

import { G, nextUid, makeCard, hasRelic, heal } from './state.js';
import { cardDef } from './cards.js';
import { ENEMIES } from './enemies.js';
import { sfx } from './audio.js';

export const ui = {
  render() {},
  floater() {},
  shake() {},
  onCombatEnd() {},
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, G.shot ? 0 : ms));

function freshStatus() {
  return { burn: 0, chill: 0, exposed: 0, might: 0, regen: 0 };
}

export function spawnEnemy(defId, row = 0) {
  const def = ENEMIES[defId];
  const rolled = G.rng.int(def.hp[0], def.hp[1]);
  const scale = def.tier === 'normal' ? 1 + row * 0.015 : 1;
  const hp = Math.round(rolled * scale);
  const enemy = {
    uid: nextUid(),
    defId,
    name: def.name,
    shape: def.shape,
    hue: def.hue,
    tier: def.tier,
    hp,
    maxHp: hp,
    ward: 0,
    status: freshStatus(),
    intent: null,
    lastMove: null,
    sameMoveCount: 0,
    usedOnce: new Set(),
    enraged: false,
    dead: false,
    justHit: 0,
  };
  chooseIntent(enemy);
  return enemy;
}

export function startCombat(nodeType, row, enemyIds) {
  const run = G.run;
  const combat = {
    nodeType,
    row,
    enemies: enemyIds.map((id) => spawnEnemy(id, row)),
    drawPile: G.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3 + (hasRelic('secondWick') ? 1 : 0),
    ward: 0,
    thorns: 0,
    status: freshStatus(),
    powers: { burnAura: 0, wardRetain: 0, drawPlus: 0, burnOnAttack: 0, mightPerTurn: 0, energyPlus: 0 },
    turn: 1,
    selected: null,
    busy: false,
    over: false,
    attacksPlayed: 0,
    veilUsed: false,
    pendingBonus: 0,
  };
  G.combat = combat;
  run.stats.battles += 1;
  if (nodeType === 'elite') run.stats.elites += 1;

  // Relics that speak at the start of a battle.
  if (hasRelic('emberwickCharm')) combat.ward += 6;
  if (hasRelic('thornCoral')) combat.thorns += 2;
  if (hasRelic('glassEelSkin')) combat.status.might += 1;
  if (hasRelic('cinderBell')) {
    for (const e of combat.enemies) e.status.burn += 2;
  }
  combat.energy = combat.maxEnergy;
  drawCards(5 + (hasRelic('tideglassLens') ? 2 : 0));
  return combat;
}

export function livingEnemies() {
  return G.combat.enemies.filter((e) => !e.dead);
}

/** Damage after Might, Chill and Exposed have had their say. */
export function calcDamage(base, attacker, defender) {
  const raw = Math.max(0, base + attacker.might - attacker.chill);
  return defender.exposed > 0 ? Math.floor(raw * 1.5) : raw;
}

/** What an enemy's intent badge should say right now. */
export function intentInfo(enemy) {
  const move = enemy.intent;
  if (!move) return { kind: 'none', text: '' };
  switch (move.kind) {
    case 'attack':
    case 'attackDebuff': {
      const per = calcDamage(move.dmg, enemy.status, G.combat.status);
      return { kind: move.kind, dmg: per, hits: move.hits ?? 1, debuff: move.debuff, amount: move.amount, text: move.hits > 1 ? `${per}×${move.hits}` : `${per}` };
    }
    case 'defend':
      return { kind: move.kind, text: `${move.ward}` };
    case 'buff':
      return { kind: move.kind, text: `+${move.might ?? move.regen ?? 0}`, all: !!move.all };
    case 'debuff':
      return { kind: move.kind, debuff: move.debuff, amount: move.amount, text: `${move.amount}` };
    case 'summon':
      return { kind: move.kind, text: '!' };
    default:
      return { kind: move.kind, text: '' };
  }
}

function chooseIntent(enemy) {
  const def = ENEMIES[enemy.defId];
  const moves = enemy.enraged && def.enrage ? def.enrage.moves : def.moves;
  let pool = moves.filter((m) => !(m.once && enemy.usedOnce.has(m)));
  if (enemy.sameMoveCount >= 2 && pool.length > 1) {
    pool = pool.filter((m) => m !== enemy.lastMove);
  }
  const move = G.rng.weighted(pool.map((m) => [m, m.weight ?? 1]));
  if (move === enemy.lastMove) enemy.sameMoveCount += 1;
  else {
    enemy.lastMove = move;
    enemy.sameMoveCount = 1;
  }
  if (move.once) enemy.usedOnce.add(move);
  enemy.intent = move;
}

export function drawCards(n) {
  const combat = G.combat;
  for (let i = 0; i < n; i += 1) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = G.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      ui.floater('deck', 'Reshuffled', 'info');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function discardRandom(n) {
  const combat = G.combat;
  for (let i = 0; i < n && combat.hand.length; i += 1) {
    const idx = G.rng.int(0, combat.hand.length - 1);
    const [card] = combat.hand.splice(idx, 1);
    combat.discardPile.push(card);
    ui.floater('player', `Discarded ${cardDef(card).name}`, 'info');
  }
}

/** Deal damage to an enemy; returns HP actually lost. Handles Ward, death, enrage. */
export function damageEnemy(enemy, amount, { ignoreWard = false } = {}) {
  const combat = G.combat;
  if (enemy.dead || amount <= 0) {
    if (!enemy.dead && amount === 0) ui.floater(enemy.uid, '0', 'blocked');
    return 0;
  }
  let remaining = amount;
  if (!ignoreWard && enemy.ward > 0) {
    const absorbed = Math.min(enemy.ward, remaining);
    enemy.ward -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) ui.floater(enemy.uid, `Ward −${absorbed}`, 'ward');
  }
  enemy.hp -= remaining;
  enemy.justHit = Date.now();
  G.run.stats.damageDealt += remaining;
  if (remaining > 0) ui.floater(enemy.uid, `−${remaining}`, remaining >= 15 ? 'dmg big' : 'dmg');
  if (amount >= 18) ui.shake(true);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    killEnemy(enemy);
  } else {
    maybeEnrage(enemy);
  }
  return remaining;
}

function killEnemy(enemy) {
  enemy.dead = true;
  enemy.intent = null;
  sfx.death();
  ui.floater(enemy.uid, 'Soul freed', 'soul');
  scheduleCleanup();
}

let cleanupTimer = null;
function scheduleCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setTimeout(() => {
    cleanupTimer = null;
    const combat = G.combat;
    if (!combat) return;
    combat.enemies = combat.enemies.filter((e) => !e.dead);
    ui.render();
    checkVictory();
  }, G.shot ? 0 : 680);
}

function maybeEnrage(enemy) {
  const def = ENEMIES[enemy.defId];
  if (!def.enrage || enemy.enraged || enemy.hp > enemy.maxHp * def.enrage.at) return;
  enemy.enraged = true;
  enemy.status.might += def.enrage.might;
  ui.floater(enemy.uid, 'THE SUN ECLIPSES', 'big soul');
  ui.shake(true);
  sfx.bigHit();
  for (let i = 0; i < (def.enrage.summonCount ?? 0); i += 1) {
    if (G.combat.enemies.filter((e) => !e.dead).length < 4) {
      G.combat.enemies.push(spawnEnemy(def.enrage.summon, G.combat.row));
    }
  }
  chooseIntent(enemy);
}

/** Deal damage to the keeper; returns HP actually lost. */
export function damagePlayer(amount, { ignoreWard = false, fromAttack = false } = {}) {
  const combat = G.combat;
  const run = G.run;
  if (amount <= 0 || combat.over) return 0;
  if (fromAttack && hasRelic('widowsVeil') && !combat.veilUsed) {
    combat.veilUsed = true;
    ui.floater('player', "Widow's Veil", 'soul');
    sfx.block();
    return 0;
  }
  let remaining = amount;
  if (!ignoreWard && combat.ward > 0) {
    const absorbed = Math.min(combat.ward, remaining);
    combat.ward -= absorbed;
    remaining -= absorbed;
    ui.floater('player', `Ward −${absorbed}`, 'ward');
    sfx.block();
  }
  if (remaining > 0) {
    run.hp -= remaining;
    ui.floater('player', `−${remaining}`, remaining >= 12 ? 'dmg big' : 'dmg');
    sfx.hurt();
    if (remaining >= 12) ui.shake(true);
  }
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    setTimeout(() => ui.onCombatEnd(false), G.shot ? 0 : 900);
  }
  return remaining;
}

function checkVictory() {
  const combat = G.combat;
  if (!combat || combat.over) return;
  if (combat.enemies.every((e) => e.dead) || combat.enemies.length === 0) {
    combat.over = true;
    combat.selected = null;
    setTimeout(() => ui.onCombatEnd(true), G.shot ? 0 : 650);
  }
}

function applyStatusToEnemy(enemy, status, amount) {
  enemy.status[status] += amount;
  const label = { burn: 'Burn', chill: 'Chill', exposed: 'Exposed' }[status] ?? status;
  ui.floater(enemy.uid, `+${amount} ${label}`, `status-${status}`);
  if (status === 'burn') sfx.burn();
}

function applyStatusToPlayer(status, amount) {
  const combat = G.combat;
  if (status === 'silt') {
    combat.discardPile.push(makeCard('drownedMemory'));
    ui.floater('player', 'Drowned Memory!', 'status-silt');
    return;
  }
  combat.status[status] += amount;
  const label = { burn: 'Burn', chill: 'Chill', exposed: 'Exposed' }[status] ?? status;
  ui.floater('player', `+${amount} ${label}`, `status-${status}`);
}

/** Resolve one card's effect list. `target` is the clicked enemy, if any. */
function applyEffects(effects, target, def) {
  const combat = G.combat;
  for (const fx of effects) {
    const targets = fx.target === 'all' ? livingEnemies() : target && !target.dead ? [target] : [];
    switch (fx.op) {
      case 'damage': {
        const hits = fx.hits ?? 1;
        for (const enemy of targets) {
          for (let h = 0; h < hits && !enemy.dead; h += 1) {
            let base = fx.amount;
            if (combat.pendingBonus > 0) {
              base += combat.pendingBonus;
              ui.floater(enemy.uid, `Storm +${combat.pendingBonus}`, 'soul');
              combat.pendingBonus = 0;
            }
            const dealt = calcDamage(base, combat.status, enemy.status);
            damageEnemy(enemy, dealt);
            sfx.hit();
          }
        }
        break;
      }
      case 'damagePerBurn': {
        for (const enemy of targets) {
          const base = fx.mult * enemy.status.burn;
          enemy.status.burn = 0;
          ui.floater(enemy.uid, 'Funeral pyre!', 'soul');
          damageEnemy(enemy, calcDamage(base, combat.status, enemy.status));
          sfx.bigHit();
        }
        break;
      }
      case 'damagePerWard': {
        for (const enemy of livingEnemies()) {
          damageEnemy(enemy, calcDamage(combat.ward, combat.status, enemy.status));
        }
        sfx.hit();
        break;
      }
      case 'ward':
        combat.ward += fx.amount;
        ui.floater('player', `+${fx.amount} Ward`, 'ward');
        sfx.block();
        break;
      case 'wardDrawIfWarded': {
        const hadWard = combat.ward > 0;
        combat.ward += fx.amount;
        ui.floater('player', `+${fx.amount} Ward`, 'ward');
        sfx.block();
        if (hadWard) drawCards(1);
        break;
      }
      case 'wardPerBurn': {
        const gained = target ? target.status.burn : 0;
        combat.ward += gained;
        ui.floater('player', `+${gained} Ward`, 'ward');
        sfx.block();
        break;
      }
      case 'draw':
        drawCards(fx.amount);
        sfx.draw();
        break;
      case 'energy':
        combat.energy += fx.amount;
        ui.floater('player', `+${fx.amount} Energy`, 'energy');
        break;
      case 'heal': {
        const healed = heal(fx.amount);
        ui.floater('player', `+${healed} HP`, 'heal');
        sfx.heal();
        break;
      }
      case 'regen':
        combat.status.regen += fx.amount;
        ui.floater('player', `+${fx.amount} Regen`, 'heal');
        break;
      case 'might':
        combat.status.might += fx.amount;
        ui.floater('player', `+${fx.amount} Might`, 'buff');
        break;
      case 'thorns':
        combat.thorns += fx.amount;
        ui.floater('player', `+${fx.amount} Thorns`, 'buff');
        break;
      case 'burn':
      case 'chill':
      case 'exposed':
        for (const enemy of targets) applyStatusToEnemy(enemy, fx.op, fx.amount);
        break;
      case 'doubleBurn':
        for (const enemy of targets) {
          enemy.status.burn *= 2;
          ui.floater(enemy.uid, `Burn ${enemy.status.burn}!`, 'status-burn');
          sfx.burn();
        }
        break;
      case 'discardDraw':
        discardRandom(fx.discard);
        drawCards(fx.draw);
        break;
      case 'drawDiscard':
        drawCards(fx.draw);
        discardRandom(fx.discard);
        break;
      case 'exhaustForEnergy': {
        if (combat.hand.length) {
          const idx = G.rng.int(0, combat.hand.length - 1);
          const [card] = combat.hand.splice(idx, 1);
          combat.exhaustPile.push(card);
          ui.floater('player', `Exhausted ${cardDef(card).name}`, 'info');
        }
        combat.energy += fx.amount;
        ui.floater('player', `+${fx.amount} Energy`, 'energy');
        break;
      }
      case 'power': {
        combat.powers[fx.id] += fx.amount;
        if (fx.id === 'energyPlus') {
          combat.maxEnergy += fx.amount;
          combat.energy += fx.amount;
        }
        ui.floater('player', def.name, 'soul');
        break;
      }
      default:
        break;
    }
  }
}

/**
 * Play a card from hand. Returns true when the card was played.
 * Cards that target an enemy need targetUid; the caller handles selection.
 */
export function playCard(handUid, targetUid = null) {
  const combat = G.combat;
  if (!combat || combat.busy || combat.over) return false;
  const idx = combat.hand.findIndex((c) => c.uid === handUid);
  if (idx < 0) return false;
  const inst = combat.hand[idx];
  const def = cardDef(inst);
  if (def.unplayable || combat.energy < def.cost) return false;
  const target = targetUid ? combat.enemies.find((e) => e.uid === targetUid && !e.dead) : null;
  if (def.target === 'enemy' && !target) return false;

  combat.energy -= def.cost;
  combat.hand.splice(idx, 1);
  combat.selected = null;
  G.run.stats.cardsPlayed += 1;
  sfx.card();

  if (def.type === 'Attack') {
    combat.attacksPlayed += 1;
    if (hasRelic('stormLantern') && combat.attacksPlayed % 3 === 0) combat.pendingBonus = 6;
  }
  applyEffects(def.effects, target, def);
  combat.pendingBonus = 0;

  if (def.type === 'Attack' && combat.powers.burnOnAttack > 0) {
    const alive = livingEnemies();
    if (alive.length) applyStatusToEnemy(G.rng.pick(alive), 'burn', combat.powers.burnOnAttack);
  }

  if (def.exhaust || def.type === 'Power') combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);

  ui.render();
  checkVictory();
  return true;
}

async function enemyAct(enemy) {
  const combat = G.combat;
  const move = enemy.intent;
  if (!move || enemy.dead) return;
  switch (move.kind) {
    case 'attack':
    case 'attackDebuff': {
      const hits = move.hits ?? 1;
      for (let h = 0; h < hits && !enemy.dead && !combat.over; h += 1) {
        const dealt = calcDamage(move.dmg, enemy.status, combat.status);
        damagePlayer(dealt, { fromAttack: true });
        sfx.hit();
        ui.render();
        if (combat.thorns > 0 && !enemy.dead && !combat.over) {
          damageEnemy(enemy, combat.thorns);
          ui.render();
        }
        await sleep(340);
      }
      if (move.kind === 'attackDebuff' && !combat.over) {
        applyStatusToPlayer(move.debuff, move.amount);
        ui.render();
        await sleep(260);
      }
      break;
    }
    case 'defend':
      enemy.ward += move.ward;
      ui.floater(enemy.uid, `+${move.ward} Ward`, 'ward');
      sfx.block();
      ui.render();
      await sleep(380);
      break;
    case 'buff': {
      const allies = move.all ? livingEnemies() : [enemy];
      for (const ally of allies) {
        if (move.might) {
          ally.status.might += move.might;
          ui.floater(ally.uid, `+${move.might} Might`, 'buff');
        }
        if (move.regen) {
          ally.status.regen += move.regen;
          ui.floater(ally.uid, `+${move.regen} Regen`, 'heal');
        }
      }
      ui.render();
      await sleep(380);
      break;
    }
    case 'debuff':
      applyStatusToPlayer(move.debuff, move.amount);
      ui.render();
      await sleep(380);
      break;
    case 'summon': {
      if (livingEnemies().length < 4) {
        const summoned = spawnEnemy(move.summon, combat.row);
        combat.enemies.push(summoned);
        ui.floater(summoned.uid, 'It rises!', 'soul');
      } else {
        enemy.status.might += 2;
        ui.floater(enemy.uid, '+2 Might', 'buff');
      }
      ui.render();
      await sleep(420);
      break;
    }
    default:
      break;
  }
}

/** Burn and Regen at the start of a spirit's turn. Returns false if it died. */
function tickEnemyStart(enemy) {
  enemy.ward = 0;
  if (enemy.status.regen > 0) {
    const healed = Math.min(enemy.maxHp - enemy.hp, enemy.status.regen);
    enemy.hp += healed;
    enemy.status.regen -= 1;
    if (healed > 0) ui.floater(enemy.uid, `+${healed} HP`, 'heal');
  }
  if (enemy.status.burn > 0) {
    const burn = enemy.status.burn;
    enemy.status.burn -= 1;
    ui.floater(enemy.uid, 'Burn', 'status-burn');
    damageEnemy(enemy, burn, { ignoreWard: true });
    sfx.burn();
  }
  return !enemy.dead;
}

function startPlayerTurn() {
  const combat = G.combat;
  combat.turn += 1;
  G.run.stats.turns += 1;
  // Exposed ticks down here, after the spirits have acted: decrementing it
  // at end of turn would erase a 1-turn Exposed before any enemy attacks.
  if (combat.status.exposed > 0) combat.status.exposed -= 1;
  if (!combat.powers.wardRetain) combat.ward = 0;
  if (combat.status.regen > 0) {
    const healed = heal(combat.status.regen);
    combat.status.regen -= 1;
    if (healed > 0) ui.floater('player', `+${healed} HP`, 'heal');
  }
  if (combat.status.burn > 0) {
    const burn = combat.status.burn;
    combat.status.burn -= 1;
    damagePlayer(burn, { ignoreWard: true });
    if (combat.over) return;
  }
  if (combat.powers.burnAura > 0) {
    for (const enemy of livingEnemies()) applyStatusToEnemy(enemy, 'burn', combat.powers.burnAura);
  }
  if (combat.powers.mightPerTurn > 0) {
    combat.status.might += combat.powers.mightPerTurn;
    ui.floater('player', `+${combat.powers.mightPerTurn} Might`, 'buff');
  }
  combat.energy = combat.maxEnergy;
  drawCards(5 + combat.powers.drawPlus);
  combat.busy = false;
  sfx.turn();
  ui.render();
  checkVictory();
}

/** End the keeper's turn: spirits act on their intents, then a new turn begins. */
export async function endTurn() {
  const combat = G.combat;
  if (!combat || combat.busy || combat.over) return;
  combat.busy = true;
  combat.selected = null;

  for (const card of combat.hand) {
    if (cardDef(card).unplayable) combat.exhaustPile.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = [];
  if (combat.status.chill > 0) combat.status.chill -= 1;
  ui.render();
  await sleep(420);

  for (const enemy of [...combat.enemies]) {
    if (combat.over) return;
    if (enemy.dead) continue;
    const alive = tickEnemyStart(enemy);
    ui.render();
    await sleep(300);
    if (alive && !combat.over) {
      await enemyAct(enemy);
      if (enemy.status.chill > 0) enemy.status.chill -= 1;
      if (enemy.status.exposed > 0) enemy.status.exposed -= 1;
      if (!enemy.dead) chooseIntent(enemy);
      ui.render();
      await sleep(220);
    }
    if (combat.enemies.every((e) => e.dead)) {
      checkVictory();
      return;
    }
  }
  if (!combat.over) startPlayerTurn();
}
