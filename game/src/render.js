// All rendering for Embertide: screens, cards, spirits and badges are built
// as HTML strings from game state and swapped into #app. Art is inline SVG —
// card icons, enemy silhouettes and the drowned backdrop — so the game needs
// no image files. Input is handled by delegation in main.js via data-act.

import { G, hasRelic } from './state.js';
import { cardDef, RARITY } from './cards.js';
import { RELICS } from './relics.js';
import { NODE_TYPES, reachableIds, ROWS } from './map.js';
import { intentInfo } from './combat.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- icons (24x24 paths, filled with currentColor) --------------------------
const ICONS = {
  flame: 'M12 1.8c.6 3.4-.9 5.2-2.6 7C7.6 10.6 6 12.4 6 15a6 6 0 0 0 12 0c0-1.9-.8-3.4-1.9-4.9-.3 1.2-1 2.1-2 2.7.4-3.8-.4-7.9-2.1-11z',
  ember: 'M12 3c2.8 3.2 5 6 5 9.4A5 5 0 0 1 7 12.4C7 9 9.2 6.2 12 3zm0 13.6a2.6 2.6 0 0 0 2.6-2.6c0-1.7-1.2-3.1-2.6-4.6-1.4 1.5-2.6 2.9-2.6 4.6A2.6 2.6 0 0 0 12 16.6z',
  spark: 'M13 2 4.5 13.5H11L9.8 22 18.5 10H12L13 2z',
  arc: 'M4 20c1-8 6-14 16-16-1 3-3 5-6 6 2.4.3 4.4 1.4 6 3.4C14.5 13 8.5 16 4 20zM3 21.5c2.5-4.5 6-7.5 10.5-9-3.8 2.6-6.3 5.6-7.6 9H3z',
  wave: 'M2 15c2.7-3.4 5.3-3.4 8 0s5.3 3.4 8 0 3-2.6 4-2v4c-1-.6-1.3.6-4 2s-5.3 3.4-8 0-5.3-3.4-8 0v-4zm0-7c2.7-3.4 5.3-3.4 8 0s5.3 3.4 8 0 3-2.6 4-2v4c-1-.6-1.3.6-4 2s-5.3 3.4-8 0-5.3-3.4-8 0V8z',
  hook: 'M15.5 2a2.5 2.5 0 0 1 2.5 2.5c0 1-.6 1.9-1.5 2.3V15a5.5 5.5 0 1 1-11 0v-1.2l-2.2 1A8.5 8.5 0 1 0 15.5 15V9.6A4.5 4.5 0 1 0 11 5.1V3h2v2.1a2.5 2.5 0 0 1 2.5-3.1z',
  fang: 'M6 3c.4 6 1.6 11 4.5 15C11.6 13.5 12 8 11.6 3H6zm7 0c.3 4.4.8 8.6 2.4 12.4C17.6 11.6 18.4 7.4 18.4 3H13z',
  mist: 'M4 8h13a3 3 0 1 0-3-3.2M2 12h16a3 3 0 1 1-3 3.2M5 16.5h9a2.6 2.6 0 1 1-2.6 2.6',
  swirl: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3h3a6 6 0 0 1-6 6v-3a9 9 0 0 0 9-9h-3a6 6 0 0 0-6-6z',
  shield: 'M12 2l8 3v6c0 5-3.4 9.4-8 11C7.4 20.4 4 16 4 11V5l8-3zm0 4.2L7 8v3c0 3.4 2.1 6.5 5 7.8 2.9-1.3 5-4.4 5-7.8V8l-5-1.8z',
  snow: 'M11 2h2v6.2l3.6-3.6 1.4 1.4L13.8 10H20v2h-6.2l4.2 4-1.4 1.4L13 13.8V20h-2v-6.2l-3.6 3.6L6 16.2 10.2 12H4v-2h6.2L6 6l1.4-1.4L11 8.2V2z',
  eye: 'M12 5c5 0 9.3 3 11 7-1.7 4-6 7-11 7S2.7 16 1 12c1.7-4 6-7 11-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
  lantern: 'M9 2h6v2H9V2zm-1 3h8l1.5 3h-11L8 5zm1 4h6v9H9V9zm3 1.6c1.4 1.6 2.2 2.8 2.2 4A2.2 2.2 0 0 1 9.8 14.6c0-1.2.8-2.4 2.2-4zM7 19h10v2H7v-2z',
  bellows: 'M4 20 14 10l6 6-4.5 1L14 21.5 11.5 17 7 21.5 4 20zm9.6-9.6L9 6l3-3 4.6 4.6-3 2.8zM17 3l4 4-2 2-4-4 2-2z',
  coral: 'M11 22v-6c-3.4-.6-6-3.4-6-7V5h2.4v4c0 2 1.4 3.6 3.6 4V6h2.4v3.2c1.9-.5 3.2-2 3.2-4V3h2.4v2.2c0 3.4-2.4 6.2-5.6 6.8v10H11z',
  heart: 'M12 21S3.5 15.6 3.5 9.6A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 3.2C20.5 15.6 12 21 12 21z',
  shard: 'M12 2l3 8-3 12L9 10l3-8zm-6 6l3.4 3L8 19l-3-8 1-3zm12 0l1 3-3 8-1.4-8L18 8z',
  sun: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0-5 1.8 3.4h-3.6L12 2zm7.8 2.2-.6 3.8-2.6-2.6 3.2-1.2zM22 12l-3.4 1.8v-3.6L22 12zm-2.2 7.8-3.8-.6 2.6-2.6 1.2 3.2zM12 22l-1.8-3.4h3.6L12 22zm-7.8-2.2.6-3.8 2.6 2.6-3.2 1.2zM2 12l3.4-1.8v3.6L2 12zm2.2-7.8 3.8.6-2.6 2.6-1.2-3.2z',
  swords: 'M4 3l9.5 9.5-2 2L2 5V3h2zm16 0v2l-9.5 9.5-2-2L18 3h2zM6.5 14.5l3 3L6 21l-3-3 3.5-3.5zm11 0L21 18l-3 3-3.5-3.5 3-3z',
  skull: 'M12 2a8 8 0 0 1 8 8c0 3-1.6 5.2-4 6.6V20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-3.4C5.6 15.2 4 13 4 10a8 8 0 0 1 8-8zM8.5 13A2.3 2.3 0 1 0 8.5 8.4 2.3 2.3 0 0 0 8.5 13zm7 0A2.3 2.3 0 1 0 15.5 8.4 2.3 2.3 0 0 0 15.5 13zM12 13.4l1.3 2.6h-2.6L12 13.4z',
  camp: 'M12 3 2 20h20L12 3zm0 5.4L17.6 18H6.4L12 8.4zm0 3.2c1.2 1.4 2 2.5 2 3.7a2 2 0 0 1-4 0c0-1.2.8-2.3 2-3.7z',
  coin: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 2.4 1.7 3.4 3.8.6-2.7 2.7.6 3.8L12 16l-3.4 1.9.6-3.8L6.5 9.4l3.8-.6L12 5.4z',
  question: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-.2 15.6a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM12 5a3.6 3.6 0 0 1 3.6 3.6c0 2.5-3.4 3-3.4 5.4h-2.4c0-3.4 3.4-4 3.4-5.4a1.2 1.2 0 1 0-2.4 0H8.4A3.6 3.6 0 0 1 12 5z',
  chest: 'M3 8a9 5 0 0 1 18 0v2H3V8zm0 4h7v3h4v-3h7v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8zm9 1.6a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z',
  book: 'M5 3h13a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5V3zm2 2v12h11V5H7zm2 3h7v2H9V8zm0 4h5v2H9v-2z',
  bell: 'M12 2a1.8 1.8 0 0 1 1.8 1.8c3 .8 5.2 3.6 5.2 7.2 0 4 1.4 5.6 2.6 6.6H2.4C3.6 16.6 5 15 5 11c0-3.6 2.2-6.4 5.2-7.2A1.8 1.8 0 0 1 12 2zm-2.4 17h4.8a2.4 2.4 0 0 1-4.8 0z',
  compass: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm4.2 5.8-2 6.4-6.4 2 2-6.4 6.4-2zM12 10.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z',
  eel: 'M3 18c4-1 5-5 4-8S5 4 8 3c4-1.3 6 2 8 4.4C17.6 9.4 20 10 21 8l1.5 1.2C21 12.4 17.6 12.6 15 10.4 12.8 8.5 11 6 9 6.6 7.4 7.1 8.4 9 9.4 11c1.4 2.8.6 7-3.4 8.6L3 18z',
  pearl: 'M12 21a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zm-3.4-9.6a3.4 3.4 0 0 1 2-3l1 1.8a1.8 1.8 0 0 0-1 1.6l-2-.4zM4 20c2.6-1.2 5.4-1.8 8-1.8s5.4.6 8 1.8l-1.4 2c-2-1-4.2-1.4-6.6-1.4S7.4 21 5.4 22L4 20z',
  veil: 'M12 2c4.4 0 8 3.4 8 8 0 5-3.4 9.4-8 12-4.6-2.6-8-7-8-12 0-4.6 3.6-8 8-8zm-3.4 8.2a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm6.8 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM9 16.4c1 .8 2 1.2 3 1.2s2-.4 3-1.2l1.2 1.6c-1.3 1-2.7 1.6-4.2 1.6s-2.9-.6-4.2-1.6L9 16.4z',
  arrowUp: 'M12 3l7 8h-4.4v10H9.4V11H5l7-8z',
  portal: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 3.4a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2zm0 3.2a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 0 1 0-6.8z',
  deck: 'M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-3 4H3v14a2 2 0 0 0 2 2h1V7H4V5z',
  sound: 'M4 9v6h4l6 5V4L8 9H4zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM15 2.6v2.2a7 7 0 0 1 0 14.4v2.2a9.2 9.2 0 0 0 0-18.8z',
  mute: 'M4 9v6h4l6 5V4L8 9H4zm13.6 3 3-3-1.4-1.4-3 3-3-3L11.8 9l3 3-3 3 1.4 1.4 3-3 3 3 1.4-1.4-3-3z',
};

export function icon(name, cls = '') {
  const path = ICONS[name] ?? ICONS.ember;
  const stroke = name === 'mist';
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" ${stroke ? 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"' : 'fill="currentColor"'}/></svg>`;
}

export const STATUS_META = {
  burn: { icon: 'flame', label: 'Burn', cls: 'st-burn', tip: 'Burn: takes damage at the start of its turn, ignoring Ward.' },
  chill: { icon: 'snow', label: 'Chill', cls: 'st-chill', tip: 'Chill: deals less damage.' },
  exposed: { icon: 'eye', label: 'Exposed', cls: 'st-exposed', tip: 'Exposed: takes +50% damage.' },
  might: { icon: 'arrowUp', label: 'Might', cls: 'st-might', tip: 'Might: deals more damage.' },
  regen: { icon: 'heart', label: 'Regen', cls: 'st-regen', tip: 'Regen: heals at the start of its turn.' },
  thorns: { icon: 'coral', label: 'Thorns', cls: 'st-thorns', tip: 'Thorns: attackers take damage back.' },
  ward: { icon: 'shield', label: 'Ward', cls: 'st-ward', tip: 'Ward: absorbs damage, fades next turn.' },
};

function statusChips(status, extras = {}) {
  const chips = [];
  const all = { ...status, ...extras };
  for (const key of ['ward', 'burn', 'chill', 'exposed', 'might', 'regen', 'thorns']) {
    const value = all[key];
    if (!value) continue;
    const meta = STATUS_META[key];
    chips.push(`<span class="chip ${meta.cls}" title="${esc(meta.tip)}">${icon(meta.icon)}<b>${value}</b></span>`);
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips empty"></div>';
}

// ---- cards ------------------------------------------------------------------

function cardArt(def) {
  const h = def.hue ?? 200;
  return `<div class="card-art" style="background:
      radial-gradient(circle at 50% 78%, hsla(${h}, 95%, 62%, .85), transparent 62%),
      radial-gradient(circle at 24% 22%, hsla(${(h + 40) % 360}, 80%, 55%, .5), transparent 55%),
      linear-gradient(165deg, hsl(${h}, 55%, 26%), hsl(${(h + 30) % 360}, 65%, 12%))">
    ${icon(def.art, 'card-art-icon')}
    <span class="card-art-glow"></span>
  </div>`;
}

/**
 * One card. opts: size ('hand'|'big'|'small'), act (data-act value), keyLabel,
 * playable, selected, dimmed, price (gold tag under the card), uid override.
 */
export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const rarity = RARITY[def.rarity];
  const classes = [
    'card', `size-${opts.size ?? 'hand'}`, `rarity-${def.rarity}`, `type-${def.type.toLowerCase()}`,
    opts.playable === false ? 'unplayable' : '',
    opts.selected ? 'selected' : '',
    opts.dimmed ? 'dimmed' : '',
    def.upgraded ? 'upgraded' : '',
  ].join(' ');
  const cost = def.cost < 0 ? '—' : def.cost;
  return `<div class="${classes}" ${opts.act ? `data-act="${opts.act}" data-uid="${inst.uid}"` : ''}
      style="--frame:${rarity.frame}; --hue:${def.hue ?? 200}" title="${esc(def.name)} — ${esc(def.text)}">
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    ${cardArt(def)}
    <div class="card-type">${esc(def.type)} · ${rarity.label}</div>
    <div class="card-text">${esc(def.text)}</div>
    ${opts.keyLabel ? `<div class="card-key">${opts.keyLabel}</div>` : ''}
    ${opts.price !== undefined ? `<div class="card-price">${icon('coin')} ${opts.price}</div>` : ''}
  </div>`;
}

// ---- spirits (enemy + keeper art) -------------------------------------------
// Stylised silhouettes: dark bodies, rim light in the spirit's hue, ember eyes.

function spiritArt(shape, hue, enraged = false) {
  const body = `hsl(${hue}, 42%, 20%)`;
  const body2 = `hsl(${hue}, 48%, 30%)`;
  const rim = `hsl(${hue}, 85%, 68%)`;
  const eye = enraged ? '#ff5a3c' : '#ffd98a';
  const eyes = (x1, x2, y, r = 4.5) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="${eye}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${eye}"/>`;
  const shapes = {
    wisp: `<path d="M100 18c26 34 44 58 44 92a44 44 0 0 1-88 0c0-34 18-58 44-92z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M100 58c14 20 24 34 24 52a24 24 0 0 1-48 0c0-18 10-32 24-52z" fill="${body2}" opacity=".8"/>${eyes(84, 116, 108)}`,
    hound: `<path d="M28 128c-6-26 6-44 30-50l14-26 12 14c22-8 52-4 66 12l22 6-4 16-20-2c4 14 2 26-6 34l6 34h-16l-8-30c-14 4-30 4-44 0l-8 30H56l4-34c-16-2-28 0-32-4z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M150 84l26 8-24 6z" fill="${body2}"/>${eyes(140, 140, 92, 4)}<circle cx="172" cy="96" r="3.4" fill="${eye}"/>`,
    moth: `<path d="M96 84C60 40 22 34 14 58c-7 22 22 44 62 46-30 8-44 30-34 44 11 15 42 2 54-26z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M104 84c36-44 74-50 82-26 7 22-22 44-62 46 30 8 44 30 34 44-11 15-42 2-54-26z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <ellipse cx="100" cy="112" rx="13" ry="46" fill="${body2}"/><circle cx="100" cy="62" r="13" fill="${body2}"/>
      <path d="M92 52C82 36 70 30 58 30M108 52c10-16 22-22 34-22" stroke="${rim}" stroke-width="3" fill="none" stroke-linecap="round"/>${eyes(95, 105, 60, 3.4)}`,
    brute: `<path d="M58 176l6-52C44 108 40 78 56 56c6-20 24-32 44-32s38 12 44 32c16 22 12 52-8 68l6 52h-26l-6-40H90l-6 40z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M52 66c14-10 30-14 48-14s34 4 48 14l-8 16c-26-8-54-8-80 0z" fill="${body2}"/>${eyes(84, 116, 76, 5)}
      <path d="M78 104h44l-6 10H84z" fill="${rim}" opacity=".55"/>`,
    choir: `<path d="M100 34c22 0 34 16 34 36l10 106H56L66 70c0-20 12-36 34-36z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <ellipse cx="100" cy="72" rx="19" ry="24" fill="#0b1020"/><ellipse cx="100" cy="88" rx="7" ry="10" fill="${eye}" opacity=".9"/>
      <circle cx="100" cy="30" r="17" fill="none" stroke="${rim}" stroke-width="3" opacity=".8"/>${eyes(92, 108, 66, 3)}`,
    knight: `<path d="M64 176l4-58H52l8-44c2-26 18-42 40-42s38 16 40 42l8 44h-16l4 58h-26l-4-44H94l-4 44z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M100 8c8 14 8 26 0 38-8-12-8-24 0-38z" fill="${rim}"/>
      <rect x="76" y="66" width="48" height="9" rx="4.5" fill="#0b1020"/>${eyes(88, 112, 70, 3.6)}
      <path d="M84 118h32M84 132h32" stroke="${rim}" stroke-width="3" opacity=".6"/>`,
    eel: `<path d="M36 168c40-6 26-34 48-48s52-6 62-30c8-19-4-40-26-44-18-3-32 8-34 24" fill="none" stroke="${body}" stroke-width="30" stroke-linecap="round"/>
      <path d="M36 168c40-6 26-34 48-48s52-6 62-30c8-19-4-40-26-44-18-3-32 8-34 24" fill="none" stroke="${rim}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <circle cx="88" cy="74" r="17" fill="${body2}"/>${eyes(82, 95, 70, 3.6)}
      <path d="M76 86l6 8 6-8 6 8 6-8" stroke="${eye}" stroke-width="2.6" fill="none"/>`,
    ferryman: `<path d="M100 30c20 0 32 14 32 34l12 112H56L68 64c0-20 12-34 32-34z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <ellipse cx="100" cy="68" rx="18" ry="22" fill="#0b1020"/>${eyes(92, 108, 66, 3.4)}
      <path d="M150 22v158" stroke="${rim}" stroke-width="5" stroke-linecap="round"/>
      <path d="M150 22l14 20h-14z" fill="${body2}"/>`,
    leviathan: `<path d="M16 116c22-40 62-60 104-52 26 5 46 22 56 44-14 8-30 10-46 6 4 12 2 24-6 34-30 10-76 2-108-32z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M60 74c-4-18 4-32 20-40 2 16-4 30-20 40z" fill="${body2}"/>
      <path d="M96 140c10 14 26 20 44 18-8 10-24 14-38 8-10-5-12-16-6-26z" fill="${body2}"/>${eyes(146, 146, 96, 5)}
      <path d="M128 122c14 6 30 6 44-2" stroke="${rim}" stroke-width="3" fill="none"/>`,
    jelly: `<path d="M100 22a56 50 0 0 1 56 50c0 8-4 14-12 16H56c-8-2-12-8-12-16a56 50 0 0 1 56-50z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M62 92c-6 26 6 40 0 66M86 94c-4 30 6 44 0 72M114 94c4 30-6 44 0 72M138 92c6 26-6 40 0 66" stroke="${rim}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
      <path d="M70 44c8-8 20-12 30-12" stroke="#fff" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>${eyes(84, 116, 62, 4.5)}`,
    golem: `<path d="M88 14h24v22h34l-8 24H112v66l34 34-18 16-28-28-28 28-18-16 34-34V60H62l-8-24h34z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <circle cx="100" cy="25" r="7" fill="#0b1020" stroke="${rim}" stroke-width="3"/>${eyes(88, 112, 92, 4.5)}
      <path d="M78 118h44" stroke="${rim}" stroke-width="3" opacity=".6"/>`,
    revenant: `<path d="M100 28c20 0 32 14 32 34l8 84-16-14-8 30-10-24-12 26-8-28-14 16 4-82c0-24 10-42 24-42z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <ellipse cx="100" cy="66" rx="18" ry="22" fill="#0b1020"/>${eyes(91, 109, 64, 4)}
      <path d="M86 88c8 6 20 6 28 0" stroke="${eye}" stroke-width="3" fill="none"/>`,
    admiral: `<path d="M58 176l6-62H46l10-40c4-22 22-36 44-36s40 14 44 36l10 40h-18l6 62h-28l-4-46H90l-4 46z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M58 52c12-16 28-24 42-24s30 8 42 24c-26-8-58-8-84 0z" fill="${body2}"/>
      <path d="M70 34c8-14 18-20 30-20s22 6 30 20c-18-6-42-6-60 0z" fill="${rim}"/>
      <circle cx="100" cy="30" r="6" fill="${eye}"/>${eyes(86, 114, 68, 4.2)}
      <path d="M82 96l18 14 18-14M82 118h36" stroke="${rim}" stroke-width="3" fill="none" opacity=".7"/>`,
    mother: `<path d="M94 78C52 26 10 20 4 48c-5 26 30 52 72 54-34 8-52 34-40 50 13 17 48 0 58-30z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <path d="M106 78c42-52 84-58 90-30 5 26-30 52-72 54 34 8 52 34 40 50-13 17-48 0-58-30z" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <circle cx="52" cy="62" r="10" fill="${eye}" opacity=".55"/><circle cx="148" cy="62" r="10" fill="${eye}" opacity=".55"/>
      <ellipse cx="100" cy="110" rx="15" ry="52" fill="${body2}"/><circle cx="100" cy="54" r="15" fill="${body2}"/>
      <path d="M90 42C78 24 64 16 48 14M110 42c12-18 26-26 42-28" stroke="${rim}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${eyes(94, 106, 52, 3.8)}`,
    sun: `<g stroke="${rim}" stroke-width="7" stroke-linecap="round" opacity=".9">
        ${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const x1 = 100 + Math.cos(a) * 58; const y1 = 100 + Math.sin(a) * 58;
          const x2 = 100 + Math.cos(a) * (i % 2 ? 76 : 90); const y2 = 100 + Math.sin(a) * (i % 2 ? 76 : 90);
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }).join('')}
      </g>
      <circle cx="100" cy="100" r="56" fill="${body}" stroke="${rim}" stroke-width="3"/>
      <circle cx="100" cy="100" r="44" fill="${body2}" opacity=".75"/>
      ${eyes(82, 118, 92, 6)}
      <path d="M74 126c14 10 38 10 52 0l-8 14H82z" fill="#0b1020"/>
      <path d="M82 128l6 10 6-10 6 10 6-10 6 10 6-10" stroke="${eye}" stroke-width="3" fill="none"/>`,
  };
  return `<svg class="spirit" viewBox="0 0 200 200" aria-hidden="true">${shapes[shape] ?? shapes.wisp}</svg>`;
}

function keeperArt() {
  return `<svg class="spirit keeper" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M84 30c16 0 26 12 26 30l10 116H48L58 60c0-18 10-30 26-30z" fill="#1d2b45" stroke="#7fb2d9" stroke-width="3"/>
    <ellipse cx="84" cy="64" rx="16" ry="20" fill="#0b1020"/>
    <circle cx="78" cy="62" r="3.4" fill="#ffd98a"/><circle cx="90" cy="62" r="3.4" fill="#ffd98a"/>
    <path d="M104 96l34 14" stroke="#7fb2d9" stroke-width="6" stroke-linecap="round"/>
    <g>
      <rect x="128" y="104" width="34" height="44" rx="6" fill="#2a1f10" stroke="#e8b34b" stroke-width="3"/>
      <path d="M145 114c7 8 10 13 10 18a10 10 0 0 1-20 0c0-5 3-10 10-18z" fill="#ffb347"/>
      <circle cx="145" cy="134" r="4.5" fill="#fff3d6"/>
      <path d="M138 104c0-6 14-6 14 0" fill="none" stroke="#e8b34b" stroke-width="3"/>
    </g>
    <path d="M56 176h64" stroke="#7fb2d9" stroke-width="3" opacity=".5"/>
  </svg>`;
}

/** Distant drowned skyline + moon, behind the combatants. */
function backdrop() {
  return `<svg class="backdrop" viewBox="0 0 1280 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="1085" cy="92" r="46" fill="#dfe9f5" opacity=".16"/>
    <circle cx="1085" cy="92" r="34" fill="#eef4fb" opacity=".22"/>
    <g fill="#0d1830">
      <path d="M0 520V360l60-14 8-70 26 10 6 60 54 8v166z"/>
      <path d="M210 520V300l34-40 30 40v220z"/>
      <path d="M330 520V392l70-18 10-56 30 14 4 48 60 12v128z"/>
      <path d="M600 520V340l26-64 24 64v180z"/>
      <path d="M760 520V404l84-22 12-44 26 10 6 42 66 14v116z"/>
      <path d="M1040 520V330l30-52 28 52v190z"/>
      <path d="M1160 520V392l60-16 60 16v128z"/>
    </g>
    <g fill="#ffd98a" opacity=".5">
      <rect x="238" y="330" width="7" height="10"/><rect x="392" y="420" width="7" height="10"/>
      <rect x="622" y="380" width="7" height="10"/><rect x="812" y="436" width="7" height="10"/>
      <rect x="1062" y="372" width="7" height="10"/><rect x="1204" y="428" width="7" height="10"/>
    </g>
    <path d="M0 486c120-16 240 10 360-2s240-14 360-2 240 12 360 0 160-8 200-2v40H0z" fill="#0a1428" opacity=".85"/>
  </svg>`;
}

// ---- chrome (top bar) --------------------------------------------------------

function relicBar() {
  const run = G.run;
  if (!run || !run.relics.length) return '<div class="relic-bar empty">No relics yet</div>';
  return `<div class="relic-bar">${run.relics.map((id) => {
    const relic = RELICS[id];
    return `<span class="relic" style="--hue:${relic.hue}" title="${esc(relic.name)} — ${esc(relic.text)}">${icon(relic.icon)}</span>`;
  }).join('')}</div>`;
}

function topbar() {
  const run = G.run;
  if (!run) return '';
  const hpPct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
  const where = run.pos === null ? 'The Shore' : `Waypoint ${run.floor} of ${ROWS}`;
  return `<header class="topbar">
    <div class="brand">${icon('lantern')} EMBERTIDE</div>
    <div class="top-hp" title="Your light: ${run.hp} of ${run.maxHp} HP">
      ${icon('heart')}
      <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div><span>${run.hp} / ${run.maxHp}</span></div>
    </div>
    <div class="top-gold" title="Gold">${icon('coin')} ${run.gold}</div>
    <div class="top-floor">${where}</div>
    ${relicBar()}
    <div class="top-spacer"></div>
    <div class="top-seed" title="Run seed">seed ${esc(G.seed)}</div>
    <button class="top-btn" data-act="deck" title="View deck (D)">${icon('deck')} ${run.deck.length}</button>
    <button class="top-btn" data-act="mute" title="Sound on/off">${icon(G.muted ? 'mute' : 'sound')}</button>
  </header>`;
}

// ---- title -------------------------------------------------------------------

function titleHtml() {
  return `<main class="screen title-screen">
    ${backdrop()}
    <div class="title-inner">
      <div class="title-lantern">${icon('lantern')}</div>
      <h1 class="game-title">EMBERTIDE</h1>
      <p class="tagline">You are the last lantern-keeper. Ferry the ember-souls across the
        drowned underworld sea, and do not let the dark put you out.</p>
      <button class="btn btn-hero" data-act="begin">Begin the crossing</button>
      <div class="seed-row">
        <span>Crossing seed</span>
        <input id="seed-input" type="text" value="${esc(G.seed)}" maxlength="24" spellcheck="false">
        <button class="btn btn-small" data-act="random-seed">Random</button>
      </div>
      <div class="howto">
        <div class="howto-col">
          <h3>The crossing</h3>
          <p>Chart a course over 15 waypoints to the Drowned Sun. Battles earn gold and new
             memories for your deck; elites guard relics; rest sites mend you or brighten a card.</p>
        </div>
        <div class="howto-col">
          <h3>Battle</h3>
          <p>Each turn you draw 5 cards and hold 3 Energy. Click a card, then a spirit to aim it.
             The badge above each spirit is its intent — plan your Ward around it.</p>
        </div>
        <div class="howto-col">
          <h3>Keys</h3>
          <p><b>1–9</b> play a card &nbsp; <b>E</b> end turn &nbsp; <b>D</b> deck &nbsp; <b>Esc</b> close</p>
          <p class="legend">
            <span class="chip st-burn">${icon('flame')} Burn</span>
            <span class="chip st-chill">${icon('snow')} Chill</span>
            <span class="chip st-exposed">${icon('eye')} Exposed</span>
            <span class="chip st-ward">${icon('shield')} Ward</span>
          </p>
        </div>
      </div>
    </div>
  </main>`;
}

// ---- map ---------------------------------------------------------------------

function mapHtml() {
  const run = G.run;
  const map = run.map;
  const reachable = new Set(reachableIds(map, run.pos));
  const lines = [];
  for (const node of map.nodes.values()) {
    for (const nextId of node.next) {
      const target = map.nodes.get(nextId);
      const traveled = node.visited && target.visited && run.path.includes(node.id) && run.path.includes(target.id)
        && Math.abs(run.path.indexOf(node.id) - run.path.indexOf(target.id)) === 1;
      const open = run.pos === node.id && reachable.has(target.id);
      lines.push(`<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        class="map-line ${traveled ? 'traveled' : ''} ${open ? 'open' : ''}"/>`);
    }
  }
  const nodes = [...map.nodes.values()].map((node) => {
    const meta = NODE_TYPES[node.type];
    const isCurrent = run.pos === node.id;
    const isReachable = reachable.has(node.id);
    const cls = ['map-node', `node-${node.type}`, node.visited ? 'visited' : '', isCurrent ? 'current' : '', isReachable ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${node.x / 10}%; top:${node.y / 7.6}%"
        ${isReachable ? `data-act="travel" data-uid="${node.id}"` : 'disabled'}
        title="${meta.label}${node.type === 'boss' ? '' : ` — waypoint row ${node.row + 1}`}">
      ${icon(meta.icon)}
      ${node.type === 'boss' ? '<span class="boss-label">The Drowned Sun</span>' : ''}
    </button>`;
  }).join('');
  return `<main class="screen map-screen">
    <div class="map-head">
      <h2>Chart your course</h2>
      <p>${run.pos === null ? 'Choose where to push off from the shore.' : 'The glowing waypoints are within reach. Elites guard relics; rest before the Sun.'}</p>
    </div>
    <div class="map-stage">
      <svg class="map-lines" viewBox="0 0 1000 760" preserveAspectRatio="none">${lines.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      ${Object.entries(NODE_TYPES).map(([type, meta]) => `<span class="legend-item node-${type}">${icon(meta.icon)} ${meta.label}</span>`).join('')}
    </div>
  </main>`;
}

// ---- combat ------------------------------------------------------------------

function intentBadge(enemy) {
  const info = intentInfo(enemy);
  if (info.kind === 'none' || enemy.dead) return '<div class="intent none"></div>';
  let iconName = 'swords';
  let label = '';
  if (info.kind === 'defend') { iconName = 'shield'; label = `Will gain ${info.text} Ward`; }
  else if (info.kind === 'buff') { iconName = 'arrowUp'; label = info.all ? 'Strengthening all spirits' : 'Growing stronger'; }
  else if (info.kind === 'debuff') {
    iconName = { chill: 'snow', exposed: 'eye', burn: 'flame', silt: 'mist' }[info.debuff] ?? 'eye';
    label = `Will afflict you (${info.debuff} ${info.amount})`;
  } else if (info.kind === 'summon') { iconName = 'portal'; label = 'Calling a lesser spirit'; }
  else {
    label = `Will attack for ${info.text}${info.debuff ? ` and afflict you (${info.debuff} ${info.amount})` : ''}`;
  }
  const debuffIcon = (info.kind === 'attackDebuff' && info.debuff)
    ? `<span class="intent-debuff">${icon({ chill: 'snow', exposed: 'eye', burn: 'flame', silt: 'mist' }[info.debuff] ?? 'eye')}</span>` : '';
  return `<div class="intent intent-${info.kind}" title="${esc(label)}">${icon(iconName)}<b>${info.text}</b>${debuffIcon}</div>`;
}

function enemyHtml(enemy) {
  const combat = G.combat;
  const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
  const targetable = combat.selected !== null && !enemy.dead && !combat.busy;
  const hit = Date.now() - enemy.justHit < 450;
  return `<div class="enemy tier-${enemy.tier} ${enemy.dead ? 'dying' : ''} ${targetable ? 'targetable' : ''} ${hit ? 'hit' : ''}"
      data-enemy="${enemy.uid}" ${targetable ? `data-act="target" data-uid="${enemy.uid}"` : ''}>
    ${intentBadge(enemy)}
    <div class="enemy-sprite" style="--hue:${enemy.hue}">${spiritArt(enemy.shape, enemy.hue, enemy.enraged)}</div>
    <div class="enemy-name">${esc(enemy.name)}${enemy.enraged ? ' <span class="enraged-tag">ECLIPSED</span>' : ''}</div>
    <div class="hp-track enemy-hp"><div class="hp-fill" style="width:${hpPct}%"></div><span>${enemy.hp} / ${enemy.maxHp}</span></div>
    ${statusChips(enemy.status, { ward: enemy.ward })}
  </div>`;
}

function playerHtml() {
  const run = G.run;
  const combat = G.combat;
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  return `<div class="player" data-enemy="player">
    <div class="player-sprite">${keeperArt()}</div>
    <div class="enemy-name">The Lantern-Keeper</div>
    <div class="hp-track player-hp"><div class="hp-fill" style="width:${hpPct}%"></div><span>${run.hp} / ${run.maxHp}</span></div>
    ${statusChips(combat.status, { ward: combat.ward, thorns: combat.thorns })}
  </div>`;
}

function powersHtml() {
  const combat = G.combat;
  const labels = {
    burnAura: ['flame', 'Oath of Embers: Burn to all each turn'],
    wardRetain: ['shield', 'Salt Armor: Ward does not fade'],
    drawPlus: ['deck', 'Deep Current: draw extra each turn'],
    burnOnAttack: ['ember', 'Smoldering Heart: Attacks apply Burn'],
    mightPerTurn: ['arrowUp', 'Furnace Heart: Might each turn'],
    energyPlus: ['spark', 'Borrowed Flame: +1 max Energy'],
  };
  const active = Object.entries(combat.powers).filter(([, v]) => v > 0);
  if (!active.length) return '';
  return `<div class="powers">${active.map(([id, v]) =>
    `<span class="power-chip" title="${esc(labels[id][1])}">${icon(labels[id][0])}${v > 1 ? `<b>${v}</b>` : ''}</span>`).join('')}</div>`;
}

function combatHtml() {
  const combat = G.combat;
  const run = G.run;
  const hand = combat.hand;
  const mid = (hand.length - 1) / 2;
  const handHtml = hand.map((inst, i) => {
    const def = cardDef(inst);
    const playable = !def.unplayable && combat.energy >= def.cost && !combat.busy && !combat.over;
    const offset = i - mid;
    const style = `--rot:${offset * 3.4}deg; --lift:${Math.abs(offset) * 7}px; z-index:${i + 1}`;
    return `<div class="hand-slot" style="${style}">${cardHtml(inst, {
      size: 'hand', act: 'card', keyLabel: i < 9 ? String(i + 1) : '',
      playable, selected: combat.selected === inst.uid,
    })}</div>`;
  }).join('');
  const orbs = Array.from({ length: combat.maxEnergy }, (_, i) =>
    `<span class="orb ${i < combat.energy ? 'full' : 'empty'}"></span>`).join('');
  const banner = combat.nodeType === 'boss' ? 'The Drowned Sun'
    : combat.nodeType === 'elite' ? 'Elite spirit' : `Waypoint ${run.floor} of ${ROWS}`;
  return `<main class="screen combat-screen">
    ${backdrop()}
    <div class="combat-banner">${banner} · Turn ${combat.turn}</div>
    ${powersHtml()}
    <div class="combat-field">
      ${playerHtml()}
      <div class="enemies">${combat.enemies.map(enemyHtml).join('')}</div>
    </div>
    <div class="energy-box" title="Energy">
      <div class="orbs">${orbs}</div>
      <div class="energy-num">${combat.energy} / ${combat.maxEnergy}</div>
    </div>
    <button class="pile pile-deck" data-act="deck" title="Draw pile — click to view deck (D)">
      <span class="pile-card">${icon('lantern')}</span><b>${combat.drawPile.length}</b><small>Deck</small>
    </button>
    <div class="pile pile-discard" title="Discard pile">
      <span class="pile-card dim">${icon('wave')}</span><b>${combat.discardPile.length}</b><small>Discard</small>
    </div>
    <button class="btn btn-endturn" data-act="end-turn" ${combat.busy || combat.over ? 'disabled' : ''}>
      End Turn <span class="key-hint">E</span>
    </button>
    <div class="hand ${combat.selected !== null ? 'aiming' : ''}">${handHtml}</div>
    ${combat.selected !== null ? '<div class="aim-hint">Choose a spirit to aim at — click the card again to cancel</div>' : ''}
  </main>`;
}

// ---- reward / rest / shop / event / treasure ---------------------------------

function rewardHtml() {
  const reward = G.reward;
  return `<main class="screen panel-screen">
    ${backdrop()}
    <div class="panel reward-panel">
      <h2 class="panel-title victory-title">The spirit lets go</h2>
      <p class="panel-sub">You gather <b class="gold-text">${icon('coin')} ${reward.gold} gold</b> from the wreckage
        ${reward.relic ? `and claim the relic <b>${esc(RELICS[reward.relic].name)}</b>` : ''}.
        ${reward.healed ? `Your compass mends ${reward.healed} HP.` : ''}</p>
      <h3 class="panel-heading">Take one memory into your deck</h3>
      <div class="reward-cards">
        ${reward.choices.map((id, i) => cardHtml({ uid: -(i + 1), id, upgraded: false }, { size: 'big', act: 'reward-card' })).join('')}
      </div>
      <button class="btn" data-act="reward-skip">Leave them all (skip)</button>
    </div>
  </main>`;
}

function restHtml() {
  const run = G.run;
  const healAmount = Math.floor(run.maxHp * 0.3);
  const canUpgrade = run.deck.some((c) => !c.upgraded && cardDef(c).rarity !== 'status');
  return `<main class="screen panel-screen">
    ${backdrop()}
    <div class="panel">
      <div class="panel-icon">${icon('camp')}</div>
      <h2 class="panel-title">A quiet eddy</h2>
      <p class="panel-sub">The current slackens. Ember-souls drift close, warming their hands at your lantern.</p>
      <div class="choice-row">
        <button class="choice-card" data-act="rest-heal">
          ${icon('heart')}<b>Tend the light</b><span>Heal ${healAmount} HP (30% of max)</span>
        </button>
        <button class="choice-card" data-act="rest-upgrade" ${canUpgrade ? '' : 'disabled'}>
          ${icon('flame')}<b>Brighten a memory</b><span>Upgrade a card in your deck</span>
        </button>
      </div>
    </div>
  </main>`;
}

function shopHtml() {
  const shop = G.shop;
  const run = G.run;
  const discount = hasRelic('ferrymansCoin');
  return `<main class="screen panel-screen">
    ${backdrop()}
    <div class="panel shop-panel">
      <h2 class="panel-title">The Sunken Market</h2>
      <p class="panel-sub">A drowned merchant polishes memories that are not hers.
        You carry <b class="gold-text">${icon('coin')} ${run.gold} gold</b>${discount ? ' · Ferryman\u2019s Coin: 20% off' : ''}.</p>
      <div class="shop-cards">
        ${shop.cards.map((item, i) => item.sold
          ? '<div class="shop-sold">Sold</div>'
          : `<div class="shop-item ${run.gold < item.price ? 'cant-afford' : ''}">${cardHtml({ uid: -(100 + i), id: item.id, upgraded: false }, { size: 'big', act: 'shop-card', price: item.price })}</div>`).join('')}
      </div>
      <div class="shop-services">
        ${shop.relic ? `<button class="choice-card wide" data-act="shop-relic" ${run.gold < shop.relicPrice ? 'disabled' : ''}>
            <span class="relic big-relic" style="--hue:${RELICS[shop.relic].hue}">${icon(RELICS[shop.relic].icon)}</span>
            <b>${esc(RELICS[shop.relic].name)}</b><span>${esc(RELICS[shop.relic].text)}</span>
            <span class="price-tag">${icon('coin')} ${shop.relicPrice}</span>
          </button>`
        : '<div class="choice-card wide sold-note">The relic shelf is bare.</div>'}
        <button class="choice-card wide" data-act="shop-remove" ${run.gold < shop.removePrice || run.deck.length <= 5 ? 'disabled' : ''}>
          ${icon('mist')}<b>Forget a memory</b><span>Remove a card from your deck</span>
          <span class="price-tag">${icon('coin')} ${shop.removePrice}</span>
        </button>
      </div>
      <button class="btn btn-hero" data-act="leave-shop">Row on</button>
    </div>
  </main>`;
}

function eventHtml() {
  const event = G.event;
  if (event.resolved) {
    return `<main class="screen panel-screen">${backdrop()}
      <div class="panel">
        <h2 class="panel-title">${esc(event.def.title)}</h2>
        <p class="panel-body">${esc(event.aftermath)}</p>
        ${event.lines.length ? `<ul class="event-lines">${event.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
        <button class="btn btn-hero" data-act="event-continue">Row on</button>
      </div>
    </main>`;
  }
  return `<main class="screen panel-screen">${backdrop()}
    <div class="panel">
      <div class="panel-icon">${icon('question')}</div>
      <h2 class="panel-title">${esc(event.def.title)}</h2>
      <p class="panel-body">${esc(event.def.body)}</p>
      <div class="event-choices">
        ${event.def.choices.map((choice, i) => `
          <button class="choice-card wide" data-act="event-choice" data-uid="${i}">
            <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span>
          </button>`).join('')}
      </div>
    </div>
  </main>`;
}

function treasureHtml() {
  const relic = RELICS[G.treasure.relic];
  return `<main class="screen panel-screen">${backdrop()}
    <div class="panel">
      <div class="panel-icon gold-icon">${icon('chest')}</div>
      <h2 class="panel-title">A keeper's cache</h2>
      <p class="panel-sub">Someone who crossed before you left this behind, wrapped in oilcloth and hope.</p>
      <div class="treasure-relic">
        <span class="relic huge-relic" style="--hue:${relic.hue}">${icon(relic.icon)}</span>
        <b>${esc(relic.name)}</b>
        <span>${esc(relic.text)}</span>
      </div>
      <button class="btn btn-hero" data-act="treasure-take">Take it and row on</button>
    </div>
  </main>`;
}

function endHtml(won) {
  const s = G.summary;
  const rows = [
    ['Waypoints reached', `${s.floor} of ${ROWS}`],
    ['Battles fought', s.stats.battles],
    ['Elites faced', s.stats.elites],
    ['Cards played', s.stats.cardsPlayed],
    ['Damage dealt', s.stats.damageDealt],
    ['Gold gathered', s.stats.goldEarned],
    ['Deck size', s.deckSize],
    ['Relics carried', s.relics.length],
  ];
  return `<main class="screen panel-screen">${backdrop()}
    <div class="panel end-panel">
      <div class="panel-icon ${won ? 'gold-icon' : ''}">${icon(won ? 'sun' : 'mist')}</div>
      <h2 class="panel-title ${won ? 'victory-title' : ''}">${won ? 'Dawn, of a kind' : 'The light goes out'}</h2>
      <p class="panel-body">${won
        ? 'The Drowned Sun breaks apart into a thousand ember-souls, and every one of them knows the way up. You row home behind them, lantern high.'
        : 'The sea closes over the lantern. Somewhere below, a shrine of small hours gains one more candle.'}</p>
      <div class="summary-grid">
        ${rows.map(([label, value]) => `<div class="summary-cell"><span>${label}</span><b>${value}</b></div>`).join('')}
      </div>
      ${s.relics.length ? `<div class="summary-relics">${s.relics.map((id) =>
        `<span class="relic" style="--hue:${RELICS[id].hue}" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${icon(RELICS[id].icon)}</span>`).join('')}</div>` : ''}
      <p class="panel-sub">Crossing seed <b>${esc(s.seed)}</b></p>
      <div class="btn-row">
        <button class="btn btn-hero" data-act="again">New crossing</button>
        <button class="btn" data-act="to-title">Title</button>
      </div>
    </div>
  </main>`;
}

// ---- deck overlay --------------------------------------------------------------

function overlayHtml() {
  const overlay = G.overlay;
  if (!overlay) return '';
  const run = G.run;
  const sorted = [...run.deck].sort((a, b) => {
    const da = cardDef(a); const db = cardDef(b);
    return da.type.localeCompare(db.type) || da.name.localeCompare(db.name);
  });
  const titles = {
    deck: `Your deck — ${run.deck.length} memories`,
    upgrade: 'Choose a memory to brighten',
    remove: 'Choose a memory to forget',
  };
  const cards = sorted.map((inst) => {
    const def = cardDef(inst);
    const eligible = overlay.kind === 'deck'
      || (overlay.kind === 'upgrade' && !inst.upgraded && def.rarity !== 'status')
      || overlay.kind === 'remove';
    return cardHtml(inst, {
      size: 'small',
      act: overlay.kind === 'deck' ? null : 'overlay-card',
      dimmed: !eligible,
      playable: eligible,
    });
  }).join('');
  return `<div class="overlay-backdrop" data-act="overlay-backdrop">
    <div class="overlay-panel">
      <div class="overlay-head">
        <h2>${titles[overlay.kind]}</h2>
        ${overlay.kind === 'deck' ? '<button class="btn btn-small" data-act="overlay-close">Close (Esc)</button>' : ''}
      </div>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

// ---- root render -----------------------------------------------------------------

export function render() {
  const app = document.getElementById('app');
  const overlayRoot = document.getElementById('overlay-root');
  let screen = '';
  switch (G.screen) {
    case 'title': screen = titleHtml(); break;
    case 'map': screen = mapHtml(); break;
    case 'combat': screen = combatHtml(); break;
    case 'reward': screen = rewardHtml(); break;
    case 'rest': screen = restHtml(); break;
    case 'shop': screen = shopHtml(); break;
    case 'event': screen = eventHtml(); break;
    case 'treasure': screen = treasureHtml(); break;
    case 'gameover': screen = endHtml(false); break;
    case 'victory': screen = endHtml(true); break;
    default: screen = titleHtml();
  }
  app.innerHTML = (G.screen === 'title' ? '' : topbar()) + screen;
  overlayRoot.innerHTML = overlayHtml();
}
