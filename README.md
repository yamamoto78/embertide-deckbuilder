# Embertide

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/yamamoto78/embertide-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/yamamoto78/embertide-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600)

You are the last lantern-keeper, ferrying ember-souls across a drowned
underworld sea. Your deck is memories and tides; the drowned spirits want to
snuff your light. Chart a course over 15 waypoints, build your deck battle by
battle, and face the Drowned Sun at the top of the chart.

A complete roguelike deckbuilder in plain HTML, CSS and JavaScript — no
libraries, no assets, no network requests. Every spirit, card and sound is
drawn or synthesised in code.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Add `?seed=anything` to the
address for a reproducible crossing — the same seed always deals the same
chart, encounters, rewards and shuffles.

## Controls

- **Mouse** — click a waypoint to travel; click a card to play it, then click
  a spirit to aim targeted cards. Click the deck pile to view your deck.
- **1–9** — play the card in that hand slot.
- **E** or **Space** — end turn.
- **D** — view deck. **Esc** — cancel aiming / close the deck view.

## What's in the crossing

- **Branching chart** — 15 rows of battles, elites, rest eddies, the Sunken
  Market, unknown meetings and keeper's caches, ending at the boss. Your
  traveled road stays lit; reachable waypoints pulse.
- **Intent-driven combat** — 3 Energy, draw 5, a fanned hand, Ward that fades,
  draw/discard piles with reshuffles, and an intent badge over every spirit
  showing exactly what it will do next (attack damage and hits, Ward, buffs,
  afflictions, summons).
- **43 cards** across common, uncommon and rare, with upgrades at rest sites
  and real archetypes: Burn stacking into Funeral Pyre, Ward-and-Thorns
  reef walls, draw/discard cycling, exhaust-for-energy, Powers that bend
  the turn (Oath of Embers, Salt Armor, Deep Current, Smoldering Heart...).
- **15 spirits** — 12 drowned regulars with distinct intent patterns, 2
  elites (the Sunken Admiral summons his crew; the Mother of Moths chills
  and exposes), and the Drowned Sun, which eclipses at half health, calls
  its court and strikes in volleys.
- **12 relics**, a gold economy, shops that sell cards and relics and forget
  memories, events with consequences, and run summaries for victory and
  defeat alike.
- **Statuses** — Burn (damage over time through Ward), Chill, Exposed,
  Might, Regen, Thorns — all shown as icon chips with stack counts.
- **Feel** — floating damage numbers, hit flash and screen shake, card hover
  and aim states, dying spirits dissolving into freed souls, rising
  ember-and-bubble ambience, and a fully synthesised WebAudio soundscape
  (mute in the top bar).

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/ to /output,
                   writes dossier.json via the vendored make.fun library
serve.ts           tiny static server for local play
vendor/            makefun-game.ts, the kit's dossier library (unchanged)
game/
  index.html       page shell
  style.css        deep-sea night, lantern light
  src/
    rng.js         seeded random (mulberry32) — reproducible crossings
    cards.js       all 43 card definitions and reward pools
    enemies.js     spirit definitions, intent move sets, encounter tables
    relics.js      the 12 relics
    events.js      unknown-meeting events and their consequences
    map.js         branching chart generation
    state.js       run state, deck operations, rewards
    combat.js      the combat engine: turns, energy, statuses, intents
    audio.js       WebAudio synthesis — no audio files
    render.js      every screen, card and spirit as HTML/SVG
    shots.js       staged scenes behind ?shot= for the screenshots
    main.js        boot, input wiring, run flow between screens
screenshots/       1-combat (cover), 2-map, 3-reward, 4-boss
```

Screenshots are real renders of the game's own code, staged through
`?shot=combat|map|reward|boss&seed=embertide-7` (see `shots.json`).

## License

MIT — see `LICENSE`. Copyright (c) 2026 yamamoto78.
