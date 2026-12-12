// Relics: keepsakes of earlier keepers, washed up from failed crossings.
// Each relic is data plus the hooks the engine checks by id:
//   onCombatStart / onTurnStart / onBattleEnd are read in combat.js and state.js,
//   goldMult and shopDiscount are read wherever gold changes hands.

export const RELICS = {
  emberwickCharm: {
    name: 'Emberwick Charm', icon: 'lantern', hue: 36,
    text: 'Start each battle with 6 Ward.',
  },
  tideglassLens: {
    name: 'Tideglass Lens', icon: 'eye', hue: 196,
    text: 'Draw 2 extra cards on the first turn of each battle.',
  },
  saltboundLedger: {
    name: 'Saltbound Ledger', icon: 'book', hue: 44,
    text: 'Gain 25% more gold from battles.',
  },
  cinderBell: {
    name: 'Cinder Bell', icon: 'bell', hue: 18,
    text: 'At the start of each battle, apply 2 Burn to ALL enemies.',
  },
  drownedCompass: {
    name: 'Drowned Compass', icon: 'compass', hue: 170,
    text: 'Heal 4 HP after each battle.',
  },
  glassEelSkin: {
    name: 'Glass Eel Skin', icon: 'eel', hue: 130,
    text: 'Start each battle with 1 Might.',
  },
  secondWick: {
    name: 'The Second Wick', icon: 'flame', hue: 30,
    text: 'Gain 1 max Energy.',
  },
  pearlOfTheDeep: {
    name: 'Pearl of the Deep', icon: 'pearl', hue: 210,
    text: '+12 Max HP. Heal 12 HP when found.',
  },
  thornCoral: {
    name: 'Thorn Coral', icon: 'coral', hue: 340,
    text: 'Start each battle with 2 Thorns.',
  },
  ferrymansCoin: {
    name: "Ferryman's Coin", icon: 'coin', hue: 48,
    text: 'Shop prices are 20% lower.',
  },
  widowsVeil: {
    name: "Widow's Veil", icon: 'veil', hue: 290,
    text: 'The first time you would take damage each battle, prevent it.',
  },
  stormLantern: {
    name: 'Storm Lantern', icon: 'lantern', hue: 52,
    text: 'Every 3rd Attack you play deals 6 extra damage.',
  },
};

export const RELIC_IDS = Object.keys(RELICS);
