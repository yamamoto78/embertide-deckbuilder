// Run state for one crossing: the keeper, their deck of memories, gold,
// relics and place on the chart. Screens and combat read and mutate `G`;
// this module owns creating a run and the operations every screen shares
// (gaining cards and relics, healing, rewards, event consequences).

import { Rng } from './rng.js';
import { CARDS, POOLS, STARTER_DECK, cardDef } from './cards.js';
import { RELICS, RELIC_IDS } from './relics.js';
import { generateMap } from './map.js';
import { EVENTS } from './events.js';

export const G = {
  screen: 'title',
  seed: 'embertide',
  rng: new Rng('embertide'),
  run: null, // created by newRun
  combat: null,
  overlay: null, // { kind: 'deck' | 'upgrade' | 'remove', ... }
  reward: null, // pending reward screen data
  shop: null,
  event: null,
  rest: null,
  treasure: null,
  summary: null,
  muted: false,
  shot: false,
};

let uidCounter = 1;
export function nextUid() {
  uidCounter += 1;
  return uidCounter;
}

export function makeCard(id, upgraded = false) {
  return { uid: nextUid(), id, upgraded };
}

export function newRun(seed) {
  G.seed = seed;
  G.rng = new Rng(seed);
  G.run = {
    hp: 72,
    maxHp: 72,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(G.rng),
    pos: null,
    path: [],
    floor: 0,
    removeCount: 0,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, turns: 0, goldEarned: 0, damageDealt: 0, cardsTaken: 0 },
  };
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.overlay = null;
  return G.run;
}

export function hasRelic(id) {
  return G.run.relics.includes(id);
}

export function heal(amount) {
  const run = G.run;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

/** Gold from battle: the Saltbound Ledger takes its cut of the sea's bounty. */
export function gainBattleGold(amount) {
  const total = hasRelic('saltboundLedger') ? Math.round(amount * 1.25) : amount;
  G.run.gold += total;
  G.run.stats.goldEarned += total;
  return total;
}

export function gainGold(amount) {
  G.run.gold += amount;
  if (amount > 0) G.run.stats.goldEarned += amount;
  return amount;
}

export function addCardToDeck(id, upgraded = false) {
  const inst = makeCard(id, upgraded);
  G.run.deck.push(inst);
  G.run.stats.cardsTaken += 1;
  return inst;
}

export function removeCardFromDeck(uid) {
  const run = G.run;
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i >= 0) run.deck.splice(i, 1);
}

export function upgradeCardInDeck(uid) {
  const card = G.run.deck.find((c) => c.uid === uid);
  if (card && !card.upgraded && CARDS[card.id].rarity !== 'status') {
    card.upgraded = true;
    return true;
  }
  return false;
}

/** Grant a relic (applying its immediate effect). Returns the relic id or null. */
export function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  G.run.relics.push(id);
  if (id === 'pearlOfTheDeep') {
    G.run.maxHp += 12;
    heal(12);
  }
  return id;
}

/** A relic the keeper does not already carry, or null when they own them all. */
export function randomRelicId() {
  const owned = new Set(G.run.relics);
  const pool = RELIC_IDS.filter((id) => !owned.has(id));
  return pool.length ? G.rng.pick(pool) : null;
}

/** Roll one reward card id. Elite fights tilt the odds toward rarer memories. */
export function rollRewardCard(elite = false) {
  const rarity = G.rng.weighted(elite
    ? [['common', 38], ['uncommon', 40], ['rare', 22]]
    : [['common', 58], ['uncommon', 32], ['rare', 10]]);
  return G.rng.pick(POOLS[rarity]);
}

/** Three distinct card choices for the reward screen. */
export function rollRewardChoices(elite = false) {
  const chosen = new Set();
  const out = [];
  while (out.length < 3) {
    const id = rollRewardCard(elite);
    if (!chosen.has(id)) {
      chosen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function pickEvent() {
  return G.rng.pick(EVENTS);
}

/**
 * Apply an event choice's consequences. Returns { lines, needsPick } where
 * needsPick is 'remove' when the keeper must choose a card to lose; the caller
 * opens the deck overlay and finishes the rest afterwards.
 */
export function applyEventEffects(effects) {
  const lines = [];
  let needsPick = null;
  for (const fx of effects) {
    switch (fx.op) {
      case 'gold':
        gainGold(fx.amount);
        lines.push(`Gained ${fx.amount} gold.`);
        break;
      case 'hp':
        G.run.hp = Math.max(1, G.run.hp + fx.amount);
        lines.push(fx.amount < 0 ? `Lost ${-fx.amount} HP.` : `Gained ${fx.amount} HP.`);
        break;
      case 'heal': {
        const healed = heal(fx.amount);
        lines.push(`Healed ${healed} HP.`);
        break;
      }
      case 'maxHp':
        G.run.maxHp += fx.amount;
        heal(fx.amount);
        lines.push(`Max HP +${fx.amount}.`);
        break;
      case 'card': {
        const id = fx.id ?? G.rng.pick(POOLS[fx.rarity ?? 'common']);
        addCardToDeck(id);
        lines.push(`Added ${cardDef({ id, upgraded: false }).name} to your deck.`);
        break;
      }
      case 'relic': {
        const id = gainRelic(randomRelicId());
        lines.push(id ? `Gained the relic ${RELICS[id].name}.` : 'The sea had no relic left to give.');
        break;
      }
      case 'upgradeRandom': {
        const candidates = G.run.deck.filter((c) => !c.upgraded && CARDS[c.id].rarity !== 'status');
        if (candidates.length) {
          const card = G.rng.pick(candidates);
          card.upgraded = true;
          lines.push(`Upgraded ${cardDef(card).name}.`);
        } else {
          lines.push('Every memory already burns as bright as it can.');
        }
        break;
      }
      case 'remove':
        needsPick = 'remove';
        break;
      default:
        break;
    }
  }
  return { lines, needsPick };
}

/** End-of-run summary for the defeat and victory screens. */
export function buildSummary(won) {
  const run = G.run;
  return {
    won,
    seed: G.seed,
    floor: run.floor,
    hp: Math.max(0, run.hp),
    maxHp: run.maxHp,
    gold: run.gold,
    deckSize: run.deck.length,
    relics: [...run.relics],
    stats: { ...run.stats },
  };
}
