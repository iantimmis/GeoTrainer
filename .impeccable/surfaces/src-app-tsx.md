---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

## Scope

The whole GeoTrainer app shell: the game hub and every complete-the-set game screen (US states first; countries by region and flags reuse it). Visitor mode: Operate.

## Audience and task

Geography-quiz players (YouTube geography challenge audience) typing every name in a set from memory, in short repeated runs, chasing a clean complete run and a faster time.

## Direction contract

THESIS: Every game is a run. The map fills as you type, a splits column ticks beside it, and the clock is the pressure. Refuses the quiz-app default of a question card, a progress bar, and a score badge.

OWN-WORLD: Speedrun broadcast overlay. Deep tinted-navy ground with the sea one step lighter; unfound land a cool slate; found land in "ahead" green, missed land in "behind" red, personal best in gold, and those three colors are reserved for state only (raise from the airport-signage challenger: one color, one job). Condensed sans with tabular numerals for clock and splits, the same family semi-condensed for UI. Rows in a ruled splits column, hairline rules, no cards.

STORY: The player sees the whole set waiting as empty shapes, types, watches each shape flood green and land in the splits column, and either finishes the set or gives up and sees exactly what they missed in red.

FIRST VIEWPORT: Game screen: map fills the left two-thirds edge to edge; right column is the run panel, a monumental clock at top, the answer input directly under it with "found / total", then the splits list newest-first. On phones the clock and input sit in a sticky top band over the map, splits fold below.

FORM: Speedrun splits overlay, grounded candidate 3 of 7, seed 9572aed8. Raise from the split-flap challenger: a found name lands in its split row with a short per-character cascade. Raise from the orienteering challenger: a fixed legend, terrain (unfound) never changes hue, only the state layer does.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

Leaderboards, accounts, and sharing are out of scope until asked.
