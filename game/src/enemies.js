// The drowned spirits of the underworld sea, and how each one fights.
// Every enemy declares a set of moves; the combat engine picks the next move
// (weighted, never the same move three times running) and shows it as the
// intent badge above the enemy, so the keeper can always plan around it.
//
// Move kinds:
//   attack       { dmg, hits }            strike the keeper
//   attackDebuff { dmg, hits, debuff, amount }  strike and afflict
//   defend       { ward }                 raise Ward
//   buff         { might?, regen?, all? } grow stronger (all = every ally)
//   debuff       { debuff, amount }       chill / exposed / burn / silt on the keeper
//   summon       { summon: enemyId }      call a lesser spirit
// `first` moves only open the fight; `once` moves fire a single time.

export const ENEMIES = {
  wisp: {
    name: 'Drowned Wisp', hp: [14, 18], shape: 'wisp', hue: 190, tier: 'normal',
    flavor: 'A soul that forgot the way up.',
    moves: [
      { kind: 'attack', dmg: 5, weight: 3 },
      { kind: 'attack', dmg: 7, weight: 2 },
      { kind: 'buff', might: 1, weight: 1 },
    ],
  },
  siltHound: {
    name: 'Silt Hound', hp: [22, 27], shape: 'hound', hue: 210, tier: 'normal',
    flavor: 'It hunts by the smell of warm memories.',
    moves: [
      { kind: 'attack', dmg: 3, hits: 2, weight: 3 },
      { kind: 'attack', dmg: 8, weight: 2 },
      { kind: 'attackDebuff', dmg: 5, debuff: 'chill', amount: 1, weight: 1 },
    ],
  },
  lanternMoth: {
    name: 'Lantern Moth', hp: [18, 23], shape: 'moth', hue: 280, tier: 'normal',
    flavor: 'Drawn to your light. It means to eat it.',
    moves: [
      { kind: 'attackDebuff', dmg: 6, debuff: 'chill', amount: 1, weight: 3 },
      { kind: 'attack', dmg: 9, weight: 2 },
      { kind: 'defend', ward: 6, weight: 1 },
    ],
  },
  reefBrute: {
    name: 'Reef Brute', hp: [38, 46], shape: 'brute', hue: 160, tier: 'normal',
    flavor: 'A drowned giant, still wearing the reef it died on.',
    moves: [
      { kind: 'attack', dmg: 12, weight: 3 },
      { kind: 'defend', ward: 10, weight: 2 },
      { kind: 'attack', dmg: 7, hits: 2, weight: 1 },
    ],
  },
  deepChoir: {
    name: 'Voice of the Deep Choir', hp: [24, 29], shape: 'choir', hue: 258, tier: 'normal',
    flavor: 'Its song teaches the drowned to hate the light.',
    moves: [
      { kind: 'buff', might: 1, all: true, weight: 3 },
      { kind: 'attack', dmg: 6, weight: 2 },
      { kind: 'debuff', debuff: 'exposed', amount: 1, weight: 2 },
    ],
  },
  barnacleKnight: {
    name: 'Barnacle Knight', hp: [34, 40], shape: 'knight', hue: 140, tier: 'normal',
    flavor: 'Sworn to a king whose kingdom is silt.',
    moves: [
      { kind: 'defend', ward: 12, weight: 2 },
      { kind: 'attack', dmg: 10, weight: 3 },
      { kind: 'buff', might: 2, weight: 1 },
    ],
  },
  eelShepherd: {
    name: 'Eel Shepherd', hp: [27, 33], shape: 'eel', hue: 120, tier: 'normal',
    flavor: 'It herds electric eels and stolen fire.',
    moves: [
      { kind: 'debuff', debuff: 'burn', amount: 3, weight: 2 },
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'attackDebuff', dmg: 6, debuff: 'burn', amount: 2, weight: 2 },
    ],
  },
  hollowFerryman: {
    name: 'Hollow Ferryman', hp: [30, 36], shape: 'ferryman', hue: 230, tier: 'normal',
    flavor: 'He rows the other way, and resents the competition.',
    moves: [
      { kind: 'debuff', debuff: 'silt', amount: 1, weight: 2 },
      { kind: 'attack', dmg: 9, weight: 3 },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2 },
    ],
  },
  leviathanPup: {
    name: 'Glass Leviathan Pup', hp: [32, 39], shape: 'leviathan', hue: 196, tier: 'normal',
    flavor: 'Small, for now. It is learning to be vast.',
    moves: [
      { kind: 'buff', might: 1, weight: 2 },
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'attack', dmg: 11, weight: 1 },
    ],
  },
  widowJelly: {
    name: 'Widow Jelly', hp: [25, 30], shape: 'jelly', hue: 318, tier: 'normal',
    flavor: 'Her veil is made of every wedding that sank.',
    moves: [
      { kind: 'attackDebuff', dmg: 7, debuff: 'exposed', amount: 2, weight: 3 },
      { kind: 'attack', dmg: 4, hits: 3, weight: 2 },
      { kind: 'defend', ward: 8, weight: 1 },
    ],
  },
  anchorGolem: {
    name: 'Anchor Golem', hp: [44, 52], shape: 'golem', hue: 220, tier: 'normal',
    flavor: 'It drops. Everything near it drops too.',
    moves: [
      { kind: 'defend', ward: 14, weight: 2 },
      { kind: 'attack', dmg: 16, weight: 3 },
      { kind: 'attack', dmg: 9, weight: 1 },
    ],
  },
  saltRevenant: {
    name: 'Salt Revenant', hp: [36, 43], shape: 'revenant', hue: 96, tier: 'normal',
    flavor: 'Salt preserves. It has been preserved very angrily.',
    moves: [
      { kind: 'buff', regen: 4, weight: 2 },
      { kind: 'attack', dmg: 10, weight: 3 },
      { kind: 'attackDebuff', dmg: 8, debuff: 'chill', amount: 2, weight: 2 },
    ],
  },

  // ---- elites ---------------------------------------------------------------
  sunkenAdmiral: {
    name: 'The Sunken Admiral', hp: [96, 104], shape: 'admiral', hue: 222, tier: 'elite',
    flavor: 'His fleet is on the seabed. His orders still stand.',
    moves: [
      { kind: 'summon', summon: 'wisp', once: true, weight: 4 },
      { kind: 'attack', dmg: 14, weight: 3 },
      { kind: 'attack', dmg: 6, hits: 3, weight: 2 },
      { kind: 'buff', might: 2, all: true, weight: 2 },
      { kind: 'defend', ward: 16, weight: 1 },
    ],
  },
  motherOfMoths: {
    name: 'Mother of Moths', hp: [88, 96], shape: 'mother', hue: 292, tier: 'elite',
    flavor: 'Every lantern she has eaten still glows inside her.',
    moves: [
      { kind: 'attackDebuff', dmg: 5, hits: 3, debuff: 'chill', amount: 1, weight: 3 },
      { kind: 'attack', dmg: 16, weight: 2 },
      { kind: 'debuff', debuff: 'exposed', amount: 2, weight: 2 },
      { kind: 'buff', might: 2, weight: 1 },
    ],
  },

  // ---- boss -----------------------------------------------------------------
  drownedSun: {
    name: 'The Drowned Sun', hp: [215, 215], shape: 'sun', hue: 36, tier: 'boss',
    flavor: 'It set into the sea a thousand years ago and never forgave the dark.',
    moves: [
      { kind: 'attack', dmg: 15, weight: 3 },
      { kind: 'debuff', debuff: 'burn', amount: 4, weight: 2 },
      { kind: 'defend', ward: 18, weight: 2 },
      { kind: 'attackDebuff', dmg: 11, debuff: 'exposed', amount: 2, weight: 2 },
    ],
    // At half health the Sun eclipses: it calls its court and strikes in volleys.
    enrage: {
      at: 0.5, might: 3, summon: 'wisp', summonCount: 2,
      moves: [
        { kind: 'attack', dmg: 7, hits: 3, weight: 3 },
        { kind: 'attack', dmg: 19, weight: 2 },
        { kind: 'debuff', debuff: 'burn', amount: 5, weight: 2 },
        { kind: 'buff', might: 2, weight: 1 },
      ],
    },
  },
};

/** Encounter tables by depth: each entry is a list of enemy ids. */
export const ENCOUNTERS = {
  early: [
    ['wisp', 'wisp'],
    ['siltHound'],
    ['lanternMoth', 'wisp'],
    ['wisp', 'siltHound'],
    ['lanternMoth'],
  ],
  mid: [
    ['reefBrute'],
    ['deepChoir', 'siltHound'],
    ['eelShepherd', 'wisp'],
    ['barnacleKnight'],
    ['widowJelly', 'lanternMoth'],
    ['hollowFerryman', 'wisp'],
    ['leviathanPup'],
    ['siltHound', 'siltHound', 'wisp'],
  ],
  late: [
    ['anchorGolem'],
    ['saltRevenant', 'deepChoir'],
    ['reefBrute', 'widowJelly'],
    ['leviathanPup', 'eelShepherd'],
    ['barnacleKnight', 'hollowFerryman'],
    ['widowJelly', 'widowJelly', 'lanternMoth'],
    ['saltRevenant', 'siltHound'],
  ],
  elite: [['sunkenAdmiral'], ['motherOfMoths']],
  boss: [['drownedSun']],
};

/** Pick the encounter for a node, scaled by how deep into the crossing it sits. */
export function encounterFor(rng, nodeType, row) {
  if (nodeType === 'boss') return [...ENCOUNTERS.boss[0]];
  if (nodeType === 'elite') return [...rng.pick(ENCOUNTERS.elite)];
  const band = row <= 4 ? 'early' : row <= 9 ? 'mid' : 'late';
  return [...rng.pick(ENCOUNTERS[band])];
}
