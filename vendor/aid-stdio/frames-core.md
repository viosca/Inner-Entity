# Starter SysDict Story Card: Core Cognitive Frames & Senses Pack

Copy the fields below into a Story Card in AI Dungeon:
- **Title:** `Dict Pack: frames-core [ON]`
- **Type:** `SysDict`
- **Keys:** *(leave empty)*
- **Entry:**
```text
# Change [ON] to [OFF] in the Title above to disable this pack without deleting it.
# id: unique pack slug (lowercase, letters/digits/hyphens)
id: frames-core
# version: semver string for tracking updates
version: 1.0.0
# lang: "*" = always active; ISO code (e.g., es, de) = active only for that language
lang: *
# priority: higher wins when packs overlap (core ~15, locales ~20, genres ~50)
priority: 40
# mode: "merge" combines with lower-priority packs; "replace" overwrites whole sections
mode: merge
# Per-character Story Card override (put in Notes or Entry):
#   frames: ledger, hearth
#   senses: auditory, somatic, visual
#   max_brain: 6000
```
- **Description:**
```yaml
# Syntax: "key: value" sets/overrides a map entry; "+ item" adds, "- item" removes
# from a lower-priority list. Lines starting with "#" are ignored (and stripped at build time).

# Universal embodied sensory channels (8) for Inner-Entity (referenced by Notes "senses:")
ie.senses:
  visual: "light, shadow, posture, gaze, color, and small visual tells"
  auditory: "tone of voice, cadence, silence, footsteps, and ambient sound"
  tactile: "texture, pressure, temperature, grit, sharpness, and contact"
  olfactory: "scent, smoke, iron, rain, perfume, rot, and stale air"
  gustatory: "taste, bitterness, salt, metallic tang, hunger, and thirst"
  kinesthetic: "weight, balance, momentum, reach, stillness, and recoil"
  somatic: "pulse, gut knot, chest tightness, dread, chill, and adrenaline"
  spatial: "exits, sightlines, high ground, crowding, and personal thresholds"

# Universal Lakoff/Turner conceptual metaphor source domains (23) for IE thought framing ("frames:")
ie.frames:
  ledger: "trust and favors as bookkeeping: debts, tallies, margins, owing, and default"
  hearth: "safety and belonging as shelter: warmth, embers, drafts, and locked doors"
  hunt: "conflict and desire as pursuit: predator, prey, tracks, patience, and ambush"
  war: "rivalry as battle: front lines, flanks, truces, sieges, terrain, and attrition"
  weather: "mood and tension as climate: pressure drops, calm before storms, frost, and thaw"
  garden: "growth and bonds as tending: seeds, roots, pruning, weeds, seasons, and rot"
  theater: "social life as performance: masks, scripts, cues, rehearsals, and stagecraft"
  game: "strategy as play: gambits, bluffs, tells, stakes, odds, and leverage"
  journey: "choices as travel: crossroads, burdens, footing, detours, and milestones"
  architecture: "character and institutions as structure: foundations, cracks, pillars, and facades"
  music: "interaction as rhythm: harmony, dissonance, tempo, silence, and resonance"
  law: "conduct as judgment: precedent, oaths, evidence, verdicts, and reparation"
  trade: "relationships as exchange: bargains, collateral, goodwill, and fair value"
  river: "time and emotion as water: currents, eddies, shallows, flooding, and drift"
  fire: "passion and danger as flame: sparks, kindling, heat, smoke, and ash"
  clockwork: "plans as mechanism: gears, tension, tolerances, springs, and timing"
  strict_father: "order through discipline and authority: self-reliance, clear rules, earned reward, strength, and firm consequences"
  nurturant_parent: "order through empathy and care: protection, mutual responsibility, growth, fairness, and healing harm"
  stewardship: "benevolence as caretaking: lifting others, protecting the vulnerable, and shared flourishing"
  mercy: "grace over strictness: second chances, easing suffering, and refusing needless cruelty"
  dominion: "malevolence as ownership: subjugation, hierarchy as control, breaking wills, and zero-sum power"
  spite: "malice as grievance: cruelty, humiliation, settling scores, and delighting in another's fall"
  opportunism: "self-interest as advantage: shifting loyalties, extracting leverage, and cutting losses"
```
