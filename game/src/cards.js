// Every card in Embertide: the memories and tides the lantern-keeper carries.
// A card definition is pure data. `effects` is a small list of verbs the combat
// engine interprets (damage, ward, burn, draw, ...); `up` overrides fields when
// the card is upgraded at a rest site. Numbers in `text` are written by hand to
// match the effects, and `upText` replaces it after an upgrade.
//
// target: 'enemy' needs a clicked enemy, 'all' hits every enemy, 'self' is
// played on the keeper. Rarity drives the frame colour and reward odds.

export const RARITY = {
  starter: { label: 'Memory', frame: '#7d8aa0' },
  common: { label: 'Common', frame: '#5f8f8b' },
  uncommon: { label: 'Uncommon', frame: '#6fa8d8' },
  rare: { label: 'Rare', frame: '#e8b34b' },
  status: { label: 'Drowned', frame: '#4a4a63' },
};

const C = (def) => def;

export const CARDS = {
  // ---- starting deck -------------------------------------------------------
  emberLash: C({
    name: 'Ember Lash', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'flame', hue: 24,
    text: 'Deal 6 damage.', effects: [{ op: 'damage', amount: 6 }],
    up: { text: 'Deal 9 damage.', effects: [{ op: 'damage', amount: 9 }] },
  }),
  tideGuard: C({
    name: 'Tide Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', art: 'wave', hue: 196,
    text: 'Gain 5 Ward.', effects: [{ op: 'ward', amount: 5 }],
    up: { text: 'Gain 8 Ward.', effects: [{ op: 'ward', amount: 8 }] },
  }),
  kindle: C({
    name: 'Kindle', cost: 1, type: 'Skill', rarity: 'starter', target: 'enemy', art: 'ember', hue: 32,
    text: 'Apply 3 Burn.', effects: [{ op: 'burn', amount: 3 }],
    up: { text: 'Apply 5 Burn.', effects: [{ op: 'burn', amount: 5 }] },
  }),

  // ---- common --------------------------------------------------------------
  sparkJab: C({
    name: 'Spark Jab', cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', art: 'spark', hue: 42,
    text: 'Deal 4 damage.', effects: [{ op: 'damage', amount: 4 }],
    up: { text: 'Deal 6 damage.', effects: [{ op: 'damage', amount: 6 }] },
  }),
  cinderArc: C({
    name: 'Cinder Arc', cost: 1, type: 'Attack', rarity: 'common', target: 'all', art: 'arc', hue: 18,
    text: 'Deal 4 damage to ALL enemies.', effects: [{ op: 'damage', amount: 4, target: 'all' }],
    up: { text: 'Deal 6 damage to ALL enemies.', effects: [{ op: 'damage', amount: 6, target: 'all' }] },
  }),
  twinFlames: C({
    name: 'Twin Flames', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'flame', hue: 14,
    text: 'Deal 4 damage twice.', effects: [{ op: 'damage', amount: 4, hits: 2 }],
    up: { text: 'Deal 5 damage twice.', effects: [{ op: 'damage', amount: 5, hits: 2 }] },
  }),
  tideSlam: C({
    name: 'Tide Slam', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', art: 'wave', hue: 210,
    text: 'Deal 12 damage.', effects: [{ op: 'damage', amount: 12 }],
    up: { text: 'Deal 16 damage.', effects: [{ op: 'damage', amount: 16 }] },
  }),
  hookAndHaul: C({
    name: 'Hook and Haul', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'hook', hue: 174,
    text: 'Deal 7 damage. Draw 1 card.', effects: [{ op: 'damage', amount: 7 }, { op: 'draw', amount: 1 }],
    up: { text: 'Deal 9 damage. Draw 1 card.', effects: [{ op: 'damage', amount: 9 }, { op: 'draw', amount: 1 }] },
  }),
  saltbite: C({
    name: 'Saltbite', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'fang', hue: 160,
    text: 'Deal 5 damage. Apply 2 Burn.', effects: [{ op: 'damage', amount: 5 }, { op: 'burn', amount: 2 }],
    up: { text: 'Deal 7 damage. Apply 3 Burn.', effects: [{ op: 'damage', amount: 7 }, { op: 'burn', amount: 3 }] },
  }),
  mistVeil: C({
    name: 'Mist Veil', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'mist', hue: 205,
    text: 'Gain 4 Ward. Draw 1 card.', effects: [{ op: 'ward', amount: 4 }, { op: 'draw', amount: 1 }],
    up: { text: 'Gain 6 Ward. Draw 1 card.', effects: [{ op: 'ward', amount: 6 }, { op: 'draw', amount: 1 }] },
  }),
  kindling: C({
    name: 'Kindling', cost: 0, type: 'Skill', rarity: 'common', target: 'self', art: 'ember', hue: 36, exhaust: true,
    text: 'Gain 1 Energy. Exhaust.', effects: [{ op: 'energy', amount: 1 }],
    up: { text: 'Gain 1 Energy. Draw 1 card. Exhaust.', effects: [{ op: 'energy', amount: 1 }, { op: 'draw', amount: 1 }] },
  }),
  riptide: C({
    name: 'Riptide', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'swirl', hue: 190,
    text: 'Discard 1 card at random. Draw 2 cards.', effects: [{ op: 'discardDraw', discard: 1, draw: 2 }],
    up: { text: 'Discard 1 card at random. Draw 3 cards.', effects: [{ op: 'discardDraw', discard: 1, draw: 3 }] },
  }),
  braceTheHull: C({
    name: 'Brace the Hull', cost: 2, type: 'Skill', rarity: 'common', target: 'self', art: 'shield', hue: 222,
    text: 'Gain 12 Ward.', effects: [{ op: 'ward', amount: 12 }],
    up: { text: 'Gain 16 Ward.', effects: [{ op: 'ward', amount: 16 }] },
  }),
  chillwater: C({
    name: 'Chillwater', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', art: 'snow', hue: 200,
    text: 'Apply 2 Chill. (Chilled foes deal less damage.)', effects: [{ op: 'chill', amount: 2 }],
    up: { text: 'Apply 3 Chill. (Chilled foes deal less damage.)', effects: [{ op: 'chill', amount: 3 }] },
  }),
  exposeTheDeep: C({
    name: 'Expose the Deep', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', art: 'eye', hue: 268,
    text: 'Apply 2 Exposed. (Exposed foes take +50% damage.)', effects: [{ op: 'exposed', amount: 2 }],
    up: { text: 'Apply 3 Exposed. (Exposed foes take +50% damage.)', effects: [{ op: 'exposed', amount: 3 }] },
  }),
  keepersResolve: C({
    name: "Keeper's Resolve", cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'lantern', hue: 44,
    text: 'Gain 2 Might.', effects: [{ op: 'might', amount: 2 }],
    up: { text: 'Gain 3 Might.', effects: [{ op: 'might', amount: 3 }] },
  }),
  secondWind: C({
    name: 'Second Wind', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'swirl', hue: 150,
    text: 'Draw 2 cards.', effects: [{ op: 'draw', amount: 2 }],
    up: { text: 'Draw 3 cards.', effects: [{ op: 'draw', amount: 3 }] },
  }),

  // ---- uncommon ------------------------------------------------------------
  pyreStoker: C({
    name: 'Pyre Stoker', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'flame', hue: 8,
    text: 'Deal 5 damage. Apply 5 Burn.', effects: [{ op: 'damage', amount: 5 }, { op: 'burn', amount: 5 }],
    up: { text: 'Deal 7 damage. Apply 7 Burn.', effects: [{ op: 'damage', amount: 7 }, { op: 'burn', amount: 7 }] },
  }),
  backdraft: C({
    name: 'Backdraft', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', art: 'arc', hue: 12,
    text: 'Deal 8 damage to ALL enemies. Apply 2 Burn to ALL.', effects: [{ op: 'damage', amount: 8, target: 'all' }, { op: 'burn', amount: 2, target: 'all' }],
    up: { text: 'Deal 11 damage to ALL enemies. Apply 3 Burn to ALL.', effects: [{ op: 'damage', amount: 11, target: 'all' }, { op: 'burn', amount: 3, target: 'all' }] },
  }),
  emberFeast: C({
    name: 'Ember Feast', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy', art: 'ember', hue: 28,
    text: "Gain Ward equal to the target's Burn.", effects: [{ op: 'wardPerBurn' }],
    up: { text: "Gain Ward equal to the target's Burn. Draw 1 card.", effects: [{ op: 'wardPerBurn' }, { op: 'draw', amount: 1 }] },
  }),
  stokeTheFlame: C({
    name: 'Stoke the Flame', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy', art: 'bellows', hue: 20,
    text: "Double the target's Burn.", effects: [{ op: 'doubleBurn' }],
    up: { cost: 0, text: "Double the target's Burn.", effects: [{ op: 'doubleBurn' }] },
  }),
  coralSpines: C({
    name: 'Coral Spines', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'coral', hue: 340,
    text: 'Gain 3 Thorns. (Attackers take damage back.)', effects: [{ op: 'thorns', amount: 3 }],
    up: { text: 'Gain 5 Thorns. (Attackers take damage back.)', effects: [{ op: 'thorns', amount: 5 }] },
  }),
  breakwater: C({
    name: 'Breakwater', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'shield', hue: 196,
    text: 'Gain 7 Ward. If you already had Ward, draw 1 card.', effects: [{ op: 'wardDrawIfWarded', amount: 7 }],
    up: { text: 'Gain 10 Ward. If you already had Ward, draw 1 card.', effects: [{ op: 'wardDrawIfWarded', amount: 10 }] },
  }),
  undertow: C({
    name: 'Undertow', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'swirl', hue: 214,
    text: 'Deal 9 damage. Apply 1 Chill.', effects: [{ op: 'damage', amount: 9 }, { op: 'chill', amount: 1 }],
    up: { text: 'Deal 12 damage. Apply 2 Chill.', effects: [{ op: 'damage', amount: 12 }, { op: 'chill', amount: 2 }] },
  }),
  oathOfEmbers: C({
    name: 'Oath of Embers', cost: 2, type: 'Power', rarity: 'uncommon', target: 'self', art: 'lantern', hue: 30,
    text: 'At the start of your turn, apply 2 Burn to ALL enemies.', effects: [{ op: 'power', id: 'burnAura', amount: 2 }],
    up: { text: 'At the start of your turn, apply 3 Burn to ALL enemies.', effects: [{ op: 'power', id: 'burnAura', amount: 3 }] },
  }),
  saltArmor: C({
    name: 'Salt Armor', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'shield', hue: 180,
    text: 'Your Ward no longer fades at the start of your turn.', effects: [{ op: 'power', id: 'wardRetain', amount: 1 }],
    up: { text: 'Gain 6 Ward. Your Ward no longer fades at the start of your turn.', effects: [{ op: 'ward', amount: 6 }, { op: 'power', id: 'wardRetain', amount: 1 }] },
  }),
  deepCurrent: C({
    name: 'Deep Current', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'wave', hue: 204,
    text: 'Draw 1 extra card each turn.', effects: [{ op: 'power', id: 'drawPlus', amount: 1 }],
    up: { cost: 0, text: 'Draw 1 extra card each turn.', effects: [{ op: 'power', id: 'drawPlus', amount: 1 }] },
  }),
  smolderingHeart: C({
    name: 'Smoldering Heart', cost: 2, type: 'Power', rarity: 'uncommon', target: 'self', art: 'heart', hue: 352,
    text: 'Whenever you play an Attack, apply 1 Burn to a random enemy.', effects: [{ op: 'power', id: 'burnOnAttack', amount: 1 }],
    up: { text: 'Whenever you play an Attack, apply 2 Burn to a random enemy.', effects: [{ op: 'power', id: 'burnOnAttack', amount: 2 }] },
  }),
  surge: C({
    name: 'Surge', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'spark', hue: 52, exhaust: true,
    text: 'Gain 2 Energy. Exhaust.', effects: [{ op: 'energy', amount: 2 }],
    up: { text: 'Gain 2 Energy. Draw 1 card. Exhaust.', effects: [{ op: 'energy', amount: 2 }, { op: 'draw', amount: 1 }] },
  }),
  dredge: C({
    name: 'Dredge', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'hook', hue: 230,
    text: 'Draw 3 cards. Discard 2 at random.', effects: [{ op: 'drawDiscard', draw: 3, discard: 2 }],
    up: { text: 'Draw 4 cards. Discard 2 at random.', effects: [{ op: 'drawDiscard', draw: 4, discard: 2 }] },
  }),
  glassShards: C({
    name: 'Glass Shards', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'shard', hue: 188,
    text: 'Deal 3 damage 3 times.', effects: [{ op: 'damage', amount: 3, hits: 3 }],
    up: { text: 'Deal 4 damage 3 times.', effects: [{ op: 'damage', amount: 4, hits: 3 }] },
  }),
  reefWall: C({
    name: 'Reef Wall', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'coral', hue: 168,
    text: 'Gain 9 Ward and 2 Thorns.', effects: [{ op: 'ward', amount: 9 }, { op: 'thorns', amount: 2 }],
    up: { text: 'Gain 13 Ward and 3 Thorns.', effects: [{ op: 'ward', amount: 13 }, { op: 'thorns', amount: 3 }] },
  }),
  ashesToAshes: C({
    name: 'Ashes to Ashes', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'ember', hue: 0,
    text: 'Exhaust a random card in your hand. Gain 2 Energy.', effects: [{ op: 'exhaustForEnergy', amount: 2 }],
    up: { text: 'Exhaust a random card in your hand. Gain 2 Energy. Draw 1 card.', effects: [{ op: 'exhaustForEnergy', amount: 2 }, { op: 'draw', amount: 1 }] },
  }),
  lanternMend: C({
    name: 'Lantern Mend', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'lantern', hue: 46, exhaust: true,
    text: 'Heal 6 HP. Gain 2 Regen. Exhaust.', effects: [{ op: 'heal', amount: 6 }, { op: 'regen', amount: 2 }],
    up: { text: 'Heal 9 HP. Gain 3 Regen. Exhaust.', effects: [{ op: 'heal', amount: 9 }, { op: 'regen', amount: 3 }] },
  }),

  // ---- rare ----------------------------------------------------------------
  funeralPyre: C({
    name: 'Funeral Pyre', cost: 3, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'flame', hue: 4,
    text: "Deal damage equal to twice the target's Burn, then snuff it out.", effects: [{ op: 'damagePerBurn', mult: 2 }],
    up: { text: "Deal damage equal to 3 times the target's Burn, then snuff it out.", effects: [{ op: 'damagePerBurn', mult: 3 }] },
  }),
  theLastLight: C({
    name: 'The Last Light', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', art: 'sun', hue: 40,
    text: 'Deal 18 damage to ALL enemies. Apply 4 Burn to ALL.', effects: [{ op: 'damage', amount: 18, target: 'all' }, { op: 'burn', amount: 4, target: 'all' }],
    up: { text: 'Deal 24 damage to ALL enemies. Apply 6 Burn to ALL.', effects: [{ op: 'damage', amount: 24, target: 'all' }, { op: 'burn', amount: 6, target: 'all' }] },
  }),
  furnaceHeart: C({
    name: 'Furnace Heart', cost: 2, type: 'Power', rarity: 'rare', target: 'self', art: 'heart', hue: 16,
    text: 'At the start of your turn, gain 1 Might.', effects: [{ op: 'power', id: 'mightPerTurn', amount: 1 }],
    up: { cost: 1, text: 'At the start of your turn, gain 1 Might.', effects: [{ op: 'power', id: 'mightPerTurn', amount: 1 }] },
  }),
  borrowedFlame: C({
    name: 'Borrowed Flame', cost: 2, type: 'Power', rarity: 'rare', target: 'self', art: 'lantern', hue: 38,
    text: 'Gain 1 max Energy.', effects: [{ op: 'power', id: 'energyPlus', amount: 1 }],
    up: { cost: 1, text: 'Gain 1 max Energy.', effects: [{ op: 'power', id: 'energyPlus', amount: 1 }] },
  }),
  drownTheSun: C({
    name: 'Drown the Sun', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'sun', hue: 262,
    text: 'Deal 14 damage. Apply 3 Exposed.', effects: [{ op: 'damage', amount: 14 }, { op: 'exposed', amount: 3 }],
    up: { text: 'Deal 18 damage. Apply 4 Exposed.', effects: [{ op: 'damage', amount: 18 }, { op: 'exposed', amount: 4 }] },
  }),
  emberRebirth: C({
    name: 'Ember Rebirth', cost: 2, type: 'Skill', rarity: 'rare', target: 'self', art: 'heart', hue: 24, exhaust: true,
    text: 'Heal 8 HP. Gain 8 Ward. Exhaust.', effects: [{ op: 'heal', amount: 8 }, { op: 'ward', amount: 8 }],
    up: { text: 'Heal 12 HP. Gain 12 Ward. Exhaust.', effects: [{ op: 'heal', amount: 12 }, { op: 'ward', amount: 12 }] },
  }),
  maelstrom: C({
    name: 'Maelstrom', cost: 2, type: 'Attack', rarity: 'rare', target: 'all', art: 'swirl', hue: 216,
    text: 'Deal 6 damage to ALL enemies twice.', effects: [{ op: 'damage', amount: 6, hits: 2, target: 'all' }],
    up: { text: 'Deal 8 damage to ALL enemies twice.', effects: [{ op: 'damage', amount: 8, hits: 2, target: 'all' }] },
  }),
  needleOfLight: C({
    name: 'Needle of Light', cost: 0, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'spark', hue: 48,
    text: 'Deal 3 damage. Draw 1 card.', effects: [{ op: 'damage', amount: 3 }, { op: 'draw', amount: 1 }],
    up: { text: 'Deal 5 damage. Draw 1 card.', effects: [{ op: 'damage', amount: 5 }, { op: 'draw', amount: 1 }] },
  }),
  wardOfThousandTides: C({
    name: 'Ward of a Thousand Tides', cost: 2, type: 'Skill', rarity: 'rare', target: 'self', art: 'shield', hue: 200,
    text: 'Gain 14 Ward. Deal damage equal to your Ward to ALL enemies.', effects: [{ op: 'ward', amount: 14 }, { op: 'damagePerWard' }],
    up: { text: 'Gain 18 Ward. Deal damage equal to your Ward to ALL enemies.', effects: [{ op: 'ward', amount: 18 }, { op: 'damagePerWard' }] },
  }),

  // ---- drowned (status) ------------------------------------------------------
  drownedMemory: C({
    name: 'Drowned Memory', cost: -1, type: 'Drowned', rarity: 'status', target: 'self', art: 'mist', hue: 250, unplayable: true,
    text: 'Unplayable. It drifts away at the end of your turn.', effects: [],
    up: { text: 'Unplayable. It drifts away at the end of your turn.', effects: [] },
  }),
};

/** The deck every crossing begins with. */
export const STARTER_DECK = [
  'emberLash', 'emberLash', 'emberLash', 'emberLash', 'emberLash',
  'tideGuard', 'tideGuard', 'tideGuard', 'tideGuard',
  'kindle',
];

/** Card ids that can appear as rewards and in shops, grouped by rarity. */
export const POOLS = {
  common: Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'common'),
  uncommon: Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'uncommon'),
  rare: Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare'),
};

/** Resolve a card instance ({id, upgraded}) to its effective definition. */
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.upgraded || !base.up) return { ...base, id: inst.id, upgraded: false };
  return { ...base, ...base.up, id: inst.id, upgraded: true, name: `${base.name}+` };
}

/** Shop price in gold for a card of the given rarity, before jitter/discounts. */
export const CARD_PRICES = { common: 45, uncommon: 72, rare: 115 };
