// Embertide — entry for the make.fun roguelike deckbuilder bounty.
// Revision: the keeper's Exposed now ticks down after the spirits act, not
// before, so a 1-turn Exposed actually amplifies the next enemy attack.
//
// Boot and input for Embertide, plus the run flow that connects screens:
// title -> chart -> (battle -> reward | rest | shop | event | treasure) -> chart
// ... until the Drowned Sun, or the dark. Combat rules live in combat.js;
// this module decides what happens between fights.

import { G, newRun, heal, gainBattleGold, gainGold, addCardToDeck, removeCardFromDeck,
  upgradeCardInDeck, gainRelic, randomRelicId, rollRewardChoices, pickEvent,
  applyEventEffects, buildSummary, hasRelic } from './state.js';
import { cardDef, CARD_PRICES, POOLS } from './cards.js';
import { encounterFor } from './enemies.js';
import { startCombat, playCard, endTurn, ui } from './combat.js';
import { render } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

// ---- floating combat text ----------------------------------------------------

function floater(key, text, cls = '') {
  const layer = document.getElementById('floaters');
  if (!layer) return;
  const anchor = key === 'player'
    ? document.querySelector('.player-sprite')
    : key === 'deck'
      ? document.querySelector('.pile-deck')
      : document.querySelector(`[data-enemy="${key}"] .enemy-sprite`);
  const rect = anchor ? anchor.getBoundingClientRect()
    : { left: window.innerWidth / 2 - 40, top: window.innerHeight / 3, width: 80 };
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  const jitter = G.shot ? 0 : (Math.random() - 0.5) * 46;
  el.style.left = `${rect.left + rect.width / 2 + jitter}px`;
  el.style.top = `${rect.top + 6}px`;
  layer.appendChild(el);
  if (!G.shot) setTimeout(() => el.remove(), 1250);
}

function shake(big) {
  if (G.shot) return;
  const app = document.getElementById('app');
  app.classList.remove('shake', 'shake-big');
  void app.offsetWidth;
  app.classList.add(big ? 'shake-big' : 'shake');
  setTimeout(() => app.classList.remove('shake', 'shake-big'), 460);
}

ui.render = render;
ui.floater = floater;
ui.shake = shake;
ui.onCombatEnd = onCombatEnd;

// ---- run flow ------------------------------------------------------------------

function toMap() {
  G.screen = 'map';
  G.combat = null;
  render();
}

function travel(nodeId) {
  const run = G.run;
  const node = run.map.nodes.get(nodeId);
  if (!node) return;
  run.pos = nodeId;
  run.path.push(nodeId);
  node.visited = true;
  run.floor = node.row + 1;
  sfx.click();
  switch (node.type) {
    case 'battle':
    case 'elite':
    case 'boss':
      startCombat(node.type, node.row, encounterFor(G.rng, node.type, node.row));
      G.screen = 'combat';
      render();
      break;
    case 'rest':
      G.screen = 'rest';
      render();
      break;
    case 'shop':
      G.shop = makeShop();
      G.screen = 'shop';
      render();
      break;
    case 'event':
      G.event = { def: pickEvent(), resolved: false, lines: [], aftermath: '' };
      G.screen = 'event';
      render();
      break;
    case 'treasure': {
      const relic = randomRelicId();
      if (relic) {
        G.treasure = { relic };
        G.screen = 'treasure';
      } else {
        gainGold(60);
        toMap();
        return;
      }
      render();
      break;
    }
    default:
      toMap();
  }
}

function onCombatEnd(won) {
  const run = G.run;
  const combat = G.combat;
  if (!won) {
    G.summary = buildSummary(false);
    G.screen = 'gameover';
    sfx.defeat();
    render();
    return;
  }
  if (combat.nodeType === 'boss') {
    G.summary = buildSummary(true);
    G.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  const elite = combat.nodeType === 'elite';
  const gold = gainBattleGold(elite ? G.rng.int(35, 55) : G.rng.int(12, 28) + combat.row);
  const relic = elite ? gainRelic(randomRelicId()) : null;
  const healed = hasRelic('drownedCompass') ? heal(4) : 0;
  G.reward = { gold, relic, healed, choices: rollRewardChoices(elite) };
  G.screen = 'reward';
  sfx.victory();
  sfx.gold();
  render();
}

function makeShop() {
  const discount = hasRelic('ferrymansCoin') ? 0.8 : 1;
  const price = (base) => Math.max(1, Math.round(base * G.rng.range(0.9, 1.15) * discount));
  const ids = new Set();
  const cards = [];
  while (cards.length < 4) {
    const rarity = G.rng.weighted([['common', 45], ['uncommon', 40], ['rare', 15]]);
    const id = G.rng.pick(POOLS[rarity]);
    if (ids.has(id)) continue;
    ids.add(id);
    cards.push({ id, price: price(CARD_PRICES[rarity]), sold: false });
  }
  const relic = randomRelicId();
  return {
    cards,
    relic,
    relicPrice: price(150),
    removePrice: Math.round((75 + G.run.removeCount * 25) * discount),
  };
}

// ---- actions -------------------------------------------------------------------

const actions = {
  begin() {
    const input = document.getElementById('seed-input');
    const seed = (input && input.value.trim()) || G.seed;
    newRun(seed);
    sfx.click();
    toMap();
  },
  'random-seed'() {
    const words = ['ember', 'tide', 'lantern', 'drowned', 'salt', 'pearl', 'cinder', 'widow', 'anchor', 'choir'];
    G.seed = `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 9000 + 1000)}`;
    render();
  },
  again() {
    const words = ['ember', 'tide', 'lantern', 'drowned', 'salt', 'pearl', 'cinder', 'widow', 'anchor', 'choir'];
    newRun(`${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 9000 + 1000)}`);
    toMap();
  },
  'to-title'() {
    G.screen = 'title';
    G.run = null;
    render();
  },
  travel(el) {
    travel(Number(el.dataset.uid));
  },
  card(el) {
    const combat = G.combat;
    if (!combat || combat.busy || combat.over) return;
    const uid = Number(el.dataset.uid);
    const inst = combat.hand.find((c) => c.uid === uid);
    if (!inst) return;
    const def = cardDef(inst);
    if (def.unplayable || combat.energy < def.cost) {
      shake(false);
      return;
    }
    if (def.target === 'enemy') {
      combat.selected = combat.selected === uid ? null : uid;
      sfx.click();
      render();
    } else {
      playCard(uid);
    }
  },
  target(el) {
    const combat = G.combat;
    if (!combat || combat.selected === null) return;
    playCard(combat.selected, Number(el.dataset.uid));
  },
  'end-turn'() {
    endTurn();
  },
  deck() {
    if (G.run) {
      G.overlay = { kind: 'deck' };
      sfx.click();
      render();
    }
  },
  mute() {
    G.muted = !G.muted;
    render();
  },
  'overlay-close'() {
    G.overlay = null;
    render();
  },
  'overlay-backdrop'(el, event) {
    if (event.target === el && G.overlay && G.overlay.kind === 'deck') {
      G.overlay = null;
      render();
    }
  },
  'overlay-card'(el) {
    const overlay = G.overlay;
    if (!overlay) return;
    const uid = Number(el.dataset.uid);
    if (overlay.kind === 'upgrade') {
      if (upgradeCardInDeck(uid)) sfx.heal();
      G.overlay = null;
      if (overlay.then === 'map') toMap();
      else render();
    } else if (overlay.kind === 'remove') {
      removeCardFromDeck(uid);
      sfx.card();
      G.overlay = null;
      if (overlay.then === 'event') {
        G.event.lines.push('Forgot a memory.');
        render();
      } else if (overlay.then === 'shop') {
        render();
      } else {
        toMap();
      }
    }
  },
  'reward-card'(el) {
    const index = -Number(el.dataset.uid) - 1;
    const id = G.reward.choices[index];
    if (id) {
      addCardToDeck(id);
      sfx.card();
    }
    G.reward = null;
    toMap();
  },
  'reward-skip'() {
    G.reward = null;
    toMap();
  },
  'rest-heal'() {
    heal(Math.floor(G.run.maxHp * 0.3));
    sfx.heal();
    toMap();
  },
  'rest-upgrade'() {
    G.overlay = { kind: 'upgrade', then: 'map' };
    render();
  },
  'shop-card'(el) {
    const index = -Number(el.dataset.uid) - 100;
    const item = G.shop.cards[index];
    if (!item || item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price;
    item.sold = true;
    addCardToDeck(item.id);
    sfx.gold();
    render();
  },
  'shop-relic'() {
    if (!G.shop.relic || G.run.gold < G.shop.relicPrice) return;
    G.run.gold -= G.shop.relicPrice;
    gainRelic(G.shop.relic);
    G.shop.relic = null;
    sfx.gold();
    render();
  },
  'shop-remove'() {
    if (G.run.gold < G.shop.removePrice) return;
    G.run.gold -= G.shop.removePrice;
    G.run.removeCount += 1;
    G.shop.removePrice = Math.round((75 + G.run.removeCount * 25) * (hasRelic('ferrymansCoin') ? 0.8 : 1));
    G.overlay = { kind: 'remove', then: 'shop' };
    render();
  },
  'leave-shop'() {
    G.shop = null;
    toMap();
  },
  'event-choice'(el) {
    const choice = G.event.def.choices[Number(el.dataset.uid)];
    const { lines, needsPick } = applyEventEffects(choice.effects);
    G.event.resolved = true;
    G.event.aftermath = choice.aftermath;
    G.event.lines = lines;
    sfx.click();
    if (needsPick === 'remove') {
      G.overlay = { kind: 'remove', then: 'event' };
    }
    render();
  },
  'event-continue'() {
    G.event = null;
    toMap();
  },
  'treasure-take'() {
    gainRelic(G.treasure.relic);
    G.treasure = null;
    sfx.gold();
    toMap();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.act];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.target && event.target.tagName === 'INPUT') {
    if (event.key === 'Enter' && G.screen === 'title') actions.begin();
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (G.overlay && G.overlay.kind === 'deck') {
      G.overlay = null;
      render();
    } else if (G.combat && G.combat.selected !== null) {
      G.combat.selected = null;
      render();
    }
    return;
  }
  if (key === 'd' && G.run && !G.overlay) {
    actions.deck();
    return;
  }
  if (G.screen !== 'combat' || !G.combat || G.overlay) return;
  if (key === 'e' || key === ' ') {
    event.preventDefault();
    endTurn();
    return;
  }
  const num = Number(key);
  if (num >= 1 && num <= 9) {
    const inst = G.combat.hand[num - 1];
    if (inst) actions.card({ dataset: { uid: String(inst.uid) } });
  }
});

// ---- ambient particles: embers and bubbles rising through the dark ------------

function startParticles() {
  const canvas = document.getElementById('bg-particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  const COUNT = 70;
  for (let i = 0; i < COUNT; i += 1) {
    particles.push({
      x: Math.random(), y: Math.random(),
      r: 0.8 + Math.random() * 2.4,
      speed: 0.008 + Math.random() * 0.03,
      drift: Math.random() * Math.PI * 2,
      ember: Math.random() < 0.45,
    });
  }
  function draw(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      const x = (p.x + Math.sin(t / 2600 + p.drift) * 0.012) * canvas.width;
      const y = p.y * canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.ember ? 'rgba(255, 176, 92, 0.5)' : 'rgba(150, 200, 235, 0.32)';
      ctx.fill();
    }
  }
  if (G.shot) {
    // One still frame for screenshots: seeded positions, no motion.
    let s = 1234567;
    const rand = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    particles = particles.map((p) => ({ ...p, x: rand(), y: rand() }));
    draw(1200);
    return;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    for (const p of particles) {
      p.y -= p.speed * dt;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
    }
    draw(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ---- boot ------------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
G.seed = params.get('seed') || 'embertide-1';
const shot = params.get('shot');
if (shot) {
  G.shot = true;
  document.body.classList.add('shot');
  stageShot(shot, { newRun, startCombat, travel, render, floater, gainRelic, addCardToDeck });
} else {
  G.screen = 'title';
  render();
}
startParticles();
