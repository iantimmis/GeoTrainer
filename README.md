# MemTrainer

Recall games in the spirit of BradyYourTutor's videos: name every US state, every country, every element, every bone. Type a name and it locks in the moment it's right, the board fills in, and the clock stops when the set is complete. (Formerly GeoTrainer.)

## Games

- **Geography:** the 50 US states; countries, capitals and flags of the world or any continent (pick the region in the game); US state capitals; world languages by country; seas; mountain ranges
- **History:** US presidents in order
- **Science:** the periodic table, planets and moons, famous and all 88 constellations
- **Human body:** bones, muscles
- **Pop culture:** the original 151 Pokémon

Every game can be played Type, Click or Drag (flags add multiple choice, countries add Outline) at three difficulties (Easy: untimed, 3 tries a place; Normal: 8 s a place, 3 tries; Hard: 4 s a place, 1 try, no borders). Bests are kept per mode and difficulty, ranked by correct answers, then time.

Answers are forgiving: case, accents, punctuation, a leading "the", `&`/and and St./Saint don't matter, and common alternate names count (Ivory Coast, Czech Republic, DRC, UK…). Personal bests are stored in your browser.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # vitest
pnpm lint       # oxlint
pnpm build      # static site in dist/
```

The country list in `src/data/countries.ts` is generated; edit `scripts/gen-countries.mjs` and run `node scripts/gen-countries.mjs`.

Map data: [us-atlas](https://github.com/topojson/us-atlas) and [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth). Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT). Stars: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3-Clause, © 2015 Olaf Frohn), from the HYG database.

## Design

UI work uses the [impeccable](https://impeccable.style) skill installed in `.claude/skills/impeccable`. Product context lives in `PRODUCT.md` and the visual system in `DESIGN.md`.
