# MemTrainer

Speed-recall quiz games: how many can you name, and how fast? Pick a set, then name every one of them against the clock. A name locks in the moment you get it right, the board fills in as you go, and the clock stops when the set is complete.

Play it at [iantimmis.github.io/GeoTrainer](https://iantimmis.github.io/GeoTrainer/).

## How it plays

Games sit on shelves for geography, history, science, the human body and pop culture. You name things on maps, globes, diagrams, tables, walls of flags and picture galleries. Some sets come as a family, such as a whole world and its continents, and you pick the part you want on the game page.

You can type names, click places, drag names onto the board or pick from four. Some games add their own modes, like naming outlines or filling in a blank map. There are three difficulties:

- **Easy** has no clock and gives three tries at each name.
- **Normal** gives you a few seconds for each name.
- **Hard** is quicker still, gives one try, and drops the borders.

Each difficulty you finish wins a medal: bronze for Easy, silver for Normal and gold for Hard. Finishing with no wrong picks wins a star. Medals add up along a trophy road on the home page, and your best score and time are kept for every game, mode and difficulty.

Answers are forgiving. Case, accents, punctuation and a leading "the" don't matter, and common alternate names count. Everything is saved in your browser.

## Development

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # vitest
pnpm lint       # oxlint
pnpm build      # static site in dist/
```

Each game lives in its own folder under `src/games` and is registered in `src/games/index.ts`. The home page reads a light list of games, `src/games/catalog.json`, so the games' places and drawings load only when one is opened: after adding or changing a game, run `pnpm catalog` to rewrite it (a test fails until you do). The site's name is set in `src/app/brand.ts`.

The sea creature photos in `src/data/sea-creatures.json` come from `node scripts/gen-sea-creatures.mjs`.

The country list in `src/data/countries.ts` is generated: edit `scripts/gen-countries.mjs`, then run `node scripts/gen-countries.mjs`.

## Credits

- Map data: [us-atlas](https://github.com/topojson/us-atlas) and [world-atlas](https://github.com/topojson/world-atlas), from Natural Earth.
- Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- Sea creature photos: the lead pictures of their [Wikipedia](https://en.wikipedia.org) articles, from Wikimedia Commons under each photo's own free licence.
- Stars: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3-Clause, © 2015 Olaf Frohn), from the HYG database.

## Design

UI work uses the [impeccable](https://impeccable.style) skill, installed in `.claude/skills/impeccable`. Product context lives in `PRODUCT.md`, and the visual system lives in `DESIGN.md`.
