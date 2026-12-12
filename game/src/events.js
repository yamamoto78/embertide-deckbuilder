// Strange meetings on the drowned road. Each event offers choices; a choice
// carries a list of consequence verbs that state.js applies (gold, hp, heal,
// card, relic, remove, upgrade, maxHp) and a line of aftermath text.

export const EVENTS = [
  {
    id: 'shrine', title: 'The Shrine of Small Hours',
    body: 'A shrine of tide-worn candles bobs on the black water. One candle still burns, though no hand has tended it in a century. It leans toward your lantern, hungry.',
    choices: [
      { label: 'Feed it a memory', detail: 'Remove a card from your deck. Heal 10 HP.', effects: [{ op: 'remove' }, { op: 'heal', amount: 10 }], aftermath: 'The candle steadies. Something in you feels lighter, and harder to name.' },
      { label: 'Take its flame', detail: 'Gain a random relic. Lose 6 HP.', effects: [{ op: 'relic' }, { op: 'hp', amount: -6 }], aftermath: 'The flame comes away in your hand like a held breath. The shrine goes dark behind you.' },
      { label: 'Row on', detail: 'Nothing happens.', effects: [], aftermath: 'Some lights are not yours to tend.' },
    ],
  },
  {
    id: 'wreck', title: 'The Gilded Wreck',
    body: 'A treasure ship rests upside down, its hull crusted with coins the sea has not bothered to pry loose. Something large is asleep in the hold. Its breathing rocks the wreck, gently.',
    choices: [
      { label: 'Pry coins from the hull', detail: 'Gain 70 gold. Lose 5 HP.', effects: [{ op: 'gold', amount: 70 }, { op: 'hp', amount: -5 }], aftermath: 'Barnacles take their toll in skin. The breathing never changes.' },
      { label: 'Slip into the hold', detail: 'Gain a random rare card. Lose 10 HP.', effects: [{ op: 'card', rarity: 'rare' }, { op: 'hp', amount: -10 }], aftermath: 'You surface with a memory that is not yours, and it fits your hand like it always was.' },
      { label: 'Leave it sleeping', detail: 'Heal 6 HP.', effects: [{ op: 'heal', amount: 6 }], aftermath: 'You rest in the wreck\u2019s lee and let the slow breathing rock you.' },
    ],
  },
  {
    id: 'choir', title: 'The Drowned Choir',
    body: 'Voices rise from beneath the hull, harmonising in a key that makes your teeth ache. They are singing your name, slightly wrong, the way the dead remember things.',
    choices: [
      { label: 'Sing the harmony', detail: 'Upgrade a random card. Gain a Drowned Memory.', effects: [{ op: 'upgradeRandom' }, { op: 'card', id: 'drownedMemory' }], aftermath: 'The chord resolves. One of your memories comes back brighter; another comes back wet.' },
      { label: 'Cover your ears', detail: 'Lose 4 HP.', effects: [{ op: 'hp', amount: -4 }], aftermath: 'The song follows you for a mile, then gives up, disappointed.' },
      { label: 'Teach them a new song', detail: 'Gain 40 gold.', effects: [{ op: 'gold', amount: 40 }], aftermath: 'They pay in coins coughed up from the deep. Critics, the lot of them.' },
    ],
  },
  {
    id: 'fisher', title: 'The Fisher of Embers',
    body: 'An old woman sits in a boat with no oars, fishing with a line of braided hair. Her bucket glows. "Trade you," she says. "Something warm for something true."',
    choices: [
      { label: 'Trade warmth', detail: 'Lose 8 HP. Gain a random relic.', effects: [{ op: 'hp', amount: -8 }, { op: 'relic' }], aftermath: 'She weighs your warmth in one palm, nods, and hands over something that hums.' },
      { label: 'Trade truth', detail: 'Remove a card from your deck. Gain 50 gold.', effects: [{ op: 'remove' }, { op: 'gold', amount: 50 }], aftermath: 'She hooks the memory out of you cleanly, like a fish that wanted catching.' },
      { label: 'Ask about the road', detail: 'Heal 8 HP.', effects: [{ op: 'heal', amount: 8 }], aftermath: '"The Sun is drowning," she says. "Mind it doesn\u2019t take you down as a life raft." She shares her tea.' },
    ],
  },
  {
    id: 'garden', title: 'The Coral Garden',
    body: 'Below the surface, a garden of white coral grows in perfect rows, tended by hands that are no longer attached to anyone. The fruit is pale, warm, and faintly ticking.',
    choices: [
      { label: 'Eat the fruit', detail: '+6 Max HP. Gain a Drowned Memory.', effects: [{ op: 'maxHp', amount: 6 }, { op: 'card', id: 'drownedMemory' }], aftermath: 'It tastes of birthdays. You feel stronger, and briefly, someone else.' },
      { label: 'Gather a cutting', detail: 'Gain a random uncommon card.', effects: [{ op: 'card', rarity: 'uncommon' }], aftermath: 'The cutting takes root in your satchel and blooms into a memory of thorns and shelter.' },
      { label: 'Tend the rows', detail: 'Heal 12 HP.', effects: [{ op: 'heal', amount: 12 }], aftermath: 'The hands approve. One pats your wrist, politely, as you leave.' },
    ],
  },
  {
    id: 'mirror', title: 'The Still Mirror',
    body: 'The sea here is flat as glass, and your reflection is a half-second behind you. It mouths something. It is holding a lantern too, but its flame is blue.',
    choices: [
      { label: 'Reach through', detail: 'Upgrade 2 random cards. Lose 7 HP.', effects: [{ op: 'upgradeRandom' }, { op: 'upgradeRandom' }, { op: 'hp', amount: -7 }], aftermath: 'Your reflection hands you your own memories, improved. Its smile is your smile, filed sharper.' },
      { label: 'Break the surface', detail: 'Gain 55 gold.', effects: [{ op: 'gold', amount: 55 }], aftermath: 'The mirror shatters into coins that were only pretending to be water.' },
      { label: 'Look away first', detail: 'Nothing happens.', effects: [], aftermath: 'You win. Probably. You do not check.' },
    ],
  },
];
