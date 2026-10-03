---
name: GeoTrainer
description: Complete-the-set geography runs, shown as a speedrun broadcast overlay.
colors:
  ground: "#080e1c"
  sea: "#0e1830"
  panel: "#0b1325"
  rule: "#1c2943"
  rule-strong: "#2a3b5e"
  land: "#33425f"
  context-land: "#18233d"
  border-line: "#0a1122"
  text: "#e7edf8"
  text-strong: "#ffffff"
  text-dim: "#9aa9c4"
  text-faint: "#7e8eac"
  ahead: "#3ad47c"
  ahead-deep: "#1f8f50"
  behind: "#ff5b61"
  behind-deep: "#a8323a"
  gold: "#f6c544"
  focus: "#8fb6ff"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 5.5rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.02em"
  clock:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.01em"
  title:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.02em"
  figure:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.45
    fontFeature: "tnum"
  body-large:
    fontFamily: "Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.45
  body:
    fontFamily: "Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Barlow Condensed, Barlow Semi Condensed, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.06em"
rounded:
  hairline: "2px"
  control: "3px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  "8": "4.5rem"
components:
  run-input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.body-large}"
    rounded: "{rounded.control}"
    padding: "0.75rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-dim}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  button-ghost-hover:
    textColor: "{colors.text}"
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  split-row:
    textColor: "{colors.text}"
    typography: "{typography.body}"
    padding: "0.5rem 1.5rem"
  split-row-latest:
    textColor: "{colors.ahead}"
  shelf-row:
    textColor: "{colors.text}"
    padding: "0.75rem 0.5rem"
  shelf-row-hover:
    backgroundColor: "{colors.panel}"
  back-link:
    textColor: "{colors.text-dim}"
    rounded: "{rounded.hairline}"
    padding: "0.25rem"
  flag-image:
    rounded: "{rounded.hairline}"
---

# Design System: GeoTrainer

## Overview

**Creative North Star: "The Speedrun Broadcast Overlay"**

Every game is a run, and the interface dresses it the way a speedrun stream does: a dark tinted-navy ground, a monumental clock, a ruled column of splits ticking newest-first, and the board itself (map or flag wall) as the playfield. Progress is spatial. The map floods green under your typing; nothing is counted on a card.

The system is flat, dense, and ruled. Hierarchy comes from scale and condensation in one type family, from hairline rules between rows, and from three state colors that each do exactly one job. Terrain is a fixed cool slate that never changes hue; only the state layer on top of it does. Motion is short and purposeful: a shape floods when found, a split name lands letter by letter like a flap board settling, a new personal best sweeps gold once.

What it refuses, from the direction contract and visible in the build: the quiz-app default of a question card, a progress bar, and a score badge. There are no cards anywhere; rows sit between rules.

**Key Characteristics:**
- Tinted-navy ground with the sea one tonal step lighter; the run panel sits on the darker ground.
- One family, two widths: Barlow Condensed for clock, figures, and headings; Barlow Semi Condensed for UI and names.
- Tabular numerals on every time and count.
- Green, red, and gold are reserved for run state; everything else is navy, slate, and off-white.
- Hairline-ruled rows instead of containers.
- Short ease-out motion tied to state changes only.

## Colors

A cold broadcast-navy neutral field carrying three saturated state signals and one cool focus blue.

### Primary
- **Ahead Green** (ahead): a found answer. The latest split name, the clock on a completed run, the completion verdict, the found flag's ring and label, and the starting color of the map's flood animation.
- **Ahead Deep** (ahead-deep): the settled fill of a found shape on the map. Darker than Ahead so a filled map stays readable rather than glowing.

### Secondary
- **Behind Red** (behind): what was missed. The clock after giving up, the missed list, missed flag labels, and the hatch lines over missed shapes.
- **Behind Deep** (behind-deep): the ground of the missed-shape hatch pattern.

### Tertiary
- **Personal-Best Gold** (gold): the stored best time, in the hub's best column and the run panel's best readout, plus the one-shot glow when a new best is set.

### Neutral
- **Ground** (ground): page background and the run panel. The darkest step.
- **Panel** (panel): input fill and row hover, one step above ground.
- **Sea** (sea): the board's background, the water on maps. The lightest of the three ground steps, so the playfield reads as a lit stage beside the panel.
- **Land Slate** (land): an unfound place. Fixed hue, never animated.
- **Context Land** (context-land): neighbouring land outside the set, darker than playable land so it recedes.
- **Border Line** (border-line): strokes between shapes, near-ground so borders read as cuts.
- **Rule** (rule): hairlines between rows.
- **Rule Strong** (rule-strong): section dividers, the panel's left edge, control strokes, and the hairline ring around every flag image.
- **Text** (text): primary text and the primary button fill.
- **Text Strong** (text-strong): hover emphasis only (hub row names, the primary button). Never a resting color.
- **Text Dim** (text-dim): secondary text, ghost button labels, section labels, split times. 7.4:1 or better on every ground.
- **Text Faint** (text-faint): placeholders, empty states, the clock before the first keystroke. 5.3:1 or better on every ground.
- **Focus Blue** (focus): the keyboard focus outline, the focused input border, text selection, and native accent color. Never a state color.

### Named Rules
**The One Color, One Job Rule.** Green means found, red means missed, gold means personal best. They never decorate, never mark hover or selection, and never appear on terrain, chrome, or links.

**The Fixed Terrain Rule.** Unfound land is always Land Slate and context land is always Context Land. Only the state layer changes a shape's color, so the map works as a fixed legend.

## Typography

**Display Font:** Barlow Condensed (with Barlow Semi Condensed, system-ui)
**Body Font:** Barlow Semi Condensed (with system-ui)

**Character:** A single grotesque in two widths, the narrower one doing the shouting. It reads as a stream overlay's lower third: tall, compressed, numeric, legible at a glance mid-run.

### Hierarchy
- **Display** (700, clamp(3rem, 9vw, 5.5rem), 0.9, uppercase): the hub wordmark only.
- **Clock** (700, 5rem, 1; 3.25rem under 52rem wide, tabular): the run clock. The largest thing in the run panel by a wide margin.
- **Headline** (600, 2rem, 1.05, uppercase; 1.6rem on phones): the game title in the run panel and the asked-flag caption.
- **Title** (600, 1.5rem, 1.05, uppercase): hub shelf headings, and the found count beside "/ total".
- **Figure** (600, 1.25rem, tabular): best times in the hub. Split times use the same face at 500 and 1.15rem.
- **Body Large** (500, 1.25rem): the answer input and hub game names.
- **Body** (500, 1.1rem, 1.45): split names, missed names, verdicts. Running text (the hub lede) is 400 at 1.125rem, capped at 44ch.
- **Label** (600, 1rem, 0.06em tracking, uppercase): the list headings over splits and missed names. Buttons use the semi-condensed face at 600, 1rem, uppercase, 0.04em.

### Named Rules
**The Tabular Clock Rule.** Every time, count, and best uses tabular numerals, so digits never jitter while the clock runs.

**The Condensed-For-Numbers Rule.** Times, counts, and headings take the condensed face; names, inputs, and prose take the semi-condensed face.

## Layout

The game screen is a two-column stage: the board fills the left with `minmax(0, 1fr)` at full viewport height, and the run panel is a fixed 24rem column on the right, divided by a single strong rule. The panel stacks top to bottom: back link and title, the live block (clock, found / total and best, the answer row), then the splits list, which takes the remaining height and scrolls. After giving up, the missed list takes the flexible space and the splits fold to a short tail (30% max).

Under 52rem the panel dissolves into the page grid: title, then the live block as a sticky band pinned to the top, then the board, then missed, then splits. The board's padding drops from 2rem to 1rem.

The hub is a single centred column (max 64rem) of shelves, each a ruled list with a three-column row (name, set size, best). Under 30rem the set size column is dropped.

Spacing runs on an eight-step rem scale (0.25 to 4.5rem). Row padding is tight (0.5 to 0.75rem vertical); panel gutters are 1.5rem on desktop and 1rem on phones. Scrolling lists fade out over their last 2.5rem instead of cutting a row in half, and maps fade out over their outer 3% where land meets the frame.

## Elevation & Depth

Flat. Depth comes from three tonal grounds (ground, panel, sea) and from hairline rules, not from shadows. Box-shadow is used as a border: a 1px Rule Strong ring around every flag image, a 2px state-colored ring on found flags, and a double ring (3px ground gap, then 2px text) to mark the flag being asked.

The one lifted object is the large asked flag at the head of the flag wall, which carries a soft drop shadow to sit above the wall scrolling beneath it. Treat it as specific to that element, not as a shadow token.

### Named Rules
**The Rules-Not-Cards Rule.** Separate content with 1px rules and tonal steps. No elevated containers, no card shells.

## Shapes

Nearly square. Controls and the asked flag take a 3px radius; flags and the back link take 2px; rows, panels, and the board have no radius at all. Map shapes keep round line joins with a non-scaling 0.75px border stroke; city-state markers are circles with a 1.5px stroke that takes the state color. Missed shapes are filled with a 45° hatch (Behind Deep ground, Behind lines), so missed reads by pattern as well as hue.

## Components

### Buttons
Quiet, outlined, uppercase.
- **Shape:** 3px radius, 1px Rule Strong stroke.
- **Ghost (default):** transparent, Text Dim label, semi-condensed 600 uppercase at 0.04em, 0.5rem by 1rem padding. Used for Skip and Give up beside the input.
- **Hover:** label to Text, stroke to Text Dim, 180ms ease-out.
- **Disabled:** 45% opacity, not-allowed cursor.
- **Primary:** solid Text fill with a Ground label. Appears only once a run ends, as Play again.

### Inputs / Fields
- **Style:** Panel fill, 1px Rule Strong stroke, 3px radius, 0.75rem padding, Body Large type. The answer locks in without Enter.
- **Focus:** stroke shifts to Focus Blue (the global 2px focus outline is suppressed here in favour of the border).
- **Placeholder:** Text Faint, phrased as the task ("Type a state", "Name this flag").

### Navigation
- **Back link:** Text Dim, 0.95rem, inline 16px chevron drawn as SVG, 2px radius hit area; hover to Text.
- **Hub shelf row:** a full-width link row between Rule hairlines. Hover fills Panel and brightens the name. The best column is Gold when a best exists and Text Faint ("no run yet") when not.

### Splits Column (signature)
The run's ledger. Rows of name and time separated by Rule hairlines, newest first. The newest name is Ahead Green; while the run is live it lands with a per-character cascade (320ms per glyph, 18ms stagger, a short drop and unblur). Times are condensed tabular in Text Dim. An empty column says what will appear there.

### Run Clock (signature)
Clock type in Text while running, Text Faint before the first keystroke, Ahead on completion, Behind after giving up, transitioning color over 300ms. Under it, the found count in Title type over "/ total", and the best readout in Gold, which sweeps (gold glow and tracking settling over 1200ms) when a new best is set.

### Map Board (signature)
SVG shapes on Sea. Open shapes are Land Slate; found shapes flood from Ahead to Ahead Deep over 900ms; missed shapes take the red hatch. Hover titles name only places already revealed.

### Flag Wall (signature)
A grid of 4:3 flags (min 7.5rem, 6rem on phones), each with a 2px top rule over its label. The asked flag shows large and sticky at the head of the board, and its tile carries the double ring. Found: Ahead ring and label with a 700ms ring-and-scale pop. Missed: image at 55% opacity, Behind label.

## Do's and Don'ts

### Do:
- **Do** keep green, red, and gold for found, missed, and personal best only.
- **Do** set every time and count in the condensed face with tabular numerals.
- **Do** separate rows with Rule hairlines and sections with Rule Strong; leave containers unboxed.
- **Do** show missed places by pattern or position as well as color (the hatch on maps, the Missed list in the panel).
- **Do** keep motion under a second, ease-out, and tied to a state change: flood on find, cascade on landing, sweep on new best.
- **Do** use Focus Blue for every keyboard focus indication.

### Don't:
- **Don't** put a question card, a progress bar, or a score badge in a game; the board and the clock carry progress.
- **Don't** wrap content in cards or raised panels; the asked flag is the only lifted object.
- **Don't** change the hue of terrain or context land for hover, selection, or emphasis.
- **Don't** use a state color for hover, links, chrome, or decoration.
- **Don't** round corners past 3px.
