# Product

<!-- impeccable:product-schema 1 -->

> Written from Ian's brief without an interview round (he was working asynchronously). Facts marked *(inferred)* need confirmation.

## Platform

web

## Stack

delegated: Vite + React + TypeScript, deployed as a static site. Maps are rendered as SVG from TopoJSON (us-atlas, world-atlas / Natural Earth) with d3-geo, so every game runs fully client-side with no backend.

## Users

People who want to learn world geography by recall: name every US state, every country in a continent or region, every flag. *(inferred)* Mostly self-learners and quiz fans who found the genre through YouTube geography channels, playing in short sessions on a laptop or phone and replaying until they can complete a set from memory.

## Product Purpose

MemTrainer (formerly GeoTrainer) is a collection of recall games, shelved by genre: Geography, History, Science, Human body and Pop culture. Each game gives a fixed set (the 50 states, the countries of Africa, the periodic table) and the player proves they know all of it. Success is the player going from partial recall to a clean, fast, complete run.

## Positioning

Inspired by BradyYourTutor's geography videos: complete-the-set challenges where the map fills in as you go. The mechanism is the map itself filling in under your typing, so progress is visible and spatial rather than a score on a quiz card.

## Operating Context

Type-to-reveal is the core loop: the player types a name, a correct answer locks in instantly (no Enter), and its shape fills on the map. Other modes (click the named place on the map, name the flag) reuse the same sets. Sessions are short and repeated; timing and best results matter. *(inferred)*

## Capabilities and Constraints

- Sets planned: US states, countries by continent/region (Africa, Asia, Europe, North America, South America, Oceania, world), flags.
- Answer matching must accept common alternate names (e.g. "Ivory Coast" / "Côte d'Ivoire", "Czechia" / "Czech Republic") and ignore case, accents, and punctuation.
- Fully client-side; no accounts. Best times stored locally.
- Undecided: scoring/leaderboards, accounts, sharing.

## Evidence on Hand

No real users, testimonials, or stats exist. Do not fabricate player counts or records.

## Product Principles

1. The map is the scoreboard: progress is always shown spatially.
2. Zero friction between knowing and answering: no Enter key, forgiving spelling of names, instant feedback.
3. Every game is a complete set with a clear finish line.
4. Replay is the product: restart is one keystroke away and personal bests are remembered.

## Accessibility & Inclusion

Keyboard-first play is the core loop. Map fills must not rely on color alone to show state where it matters (e.g. missed vs found at game end).
