# GeoTrainer

Geography recall games in the spirit of BradyYourTutor's videos: name every US state, every country of a continent or the world, and every flag. Type a name and it locks in the moment it's right, the map (or flag wall) fills in, and the clock stops when the set is complete.

## Games

- **United States:** all 50 states
- **Countries:** Africa, Europe, Asia, North America, South America, Oceania, and all 197 countries
- **Capitals:** US state capitals, capitals of each continent, and every capital
- **Flags:** the same sets, one highlighted flag at a time

Every game can be played three ways (Type, Click, Drag) at three difficulties (Easy: untimed; Normal: 8 s a place, 3 tries; Hard: 4 s a place, 1 try, no borders). Bests are kept per mode and difficulty, ranked by correct answers, then time.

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

Map data: [us-atlas](https://github.com/topojson/us-atlas) and [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth). Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT).

## Design

UI work uses the [impeccable](https://impeccable.style) skill installed in `.claude/skills/impeccable`. Product context lives in `PRODUCT.md` and the visual system in `DESIGN.md`.
