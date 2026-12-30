# Inner Entity 🎭

![Inner Entity Hero Banner](assets/hero-banner.png)

### *Autonomous Character Minds for AI Dungeon (Pure Modular v3.3.0)*

[![Based on Inner Self](https://img.shields.io/badge/minds-Inner%20Self%20by%20LewdLeah-ff69b4.svg)](https://github.com/LewdLeah/Inner-Self)
[![Companion: Entity Cards](https://img.shields.io/badge/lore-Entity%20Cards%20v3.3.0-ff69b4.svg)](https://github.com/viosca/Entity-Cards)
[![Specification: CSCP v1.2.0](https://img.shields.io/badge/spec-CSCP%20v1.2.0-purple.svg)](https://github.com/viosca/aid-modules/blob/main/SPECIFICATION.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

* **Cognitive Minds:** Originally created as **Inner Self** by **LewdLeah** ❤️  
* **Prompt Caching:** Optimized Context patch by **XloSky**  
* **Maintainer:** Modularized with **CSCP v1.2** and maintained by **Randy Viosca** ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable))  

---

## Overview

**Inner Entity (`v3.3.0`)** is a **pure modular** character-cognition script built on LewdLeah's **Inner Self** and XloSky's **Optimized Context** compatibility patch. Starting in v3.0.0, Inner Entity ships cleanly as a single Minds engine (`src/library.js`) and pairs effortlessly with standalone [**Entity Cards (`v3.3.0`)**](https://github.com/viosca/Entity-Cards) and [**AID-Modules (`v1.3.2`)**](https://github.com/viosca/aid-modules) in AI Dungeon's Script Manager.

Simulated NPCs build, reflect upon, and maintain their own private mental state (goals, secrets, opinions, private plans) while optional companion scripts generate structured lore in parallel with zero cross-slot collisions.

---

## Key Features

| Feature | Description |
|:---|:---|
| **Segmented Character Minds** | Each NPC maintains their own private mental state, separate from other characters |
| **Optimized Context Support** | Fully compatible with AI Dungeon's *Optimized Context* prompt caching via dynamic task cards |
| **Smart Trigger Scoring** | Narration mentions outweigh dialogue mentions (3:1), preventing absent characters from thinking |
| **Clean `SysConfig` / `SysTask` Cards** | Persistent `"Inner Entity [ON\|OFF]"` (`SysConfig`) and `"Inner Entity Task — do not edit"` (`SysTask`) cards stay isolated from `Brain` & story lore tabs, clean up UI duplicates automatically, and auto-respawn with your NPC list intact if accidentally deleted |
| **CSCP Multi-Slot Coordination** | Coordinates seamlessly with standalone **Entity-Cards** and **AID-Modules** via CSCP v1.2, pausing NPC thoughts during `/ec` card generation and reconciling `[Disabled]` badges cleanly if disabled in Script Manager |
| **Brain Memory Cap (`maxBrainChars`)** | Configurable global cap (`4000` default; `0` = percent-only) with per-NPC overrides and recency-preserving FIFO eviction to prevent `Brain` card bloat on 16K–128K contexts (respects manual `editHold`) |
| **Cognitive Metaphor Framing (`ie.frames` / `ie.senses`)** | Toggleable plugin engine (`off` \| `constrained` \| `always`) that draws on the science of cognitive linguistic metaphor (Lakoff, Johnson & Turner). Auto-seeds `Dict: IE Cognitive Frames` (8 embodied senses, 23 universal frames) on Turn 1 (`/ie --packs` to restore), with per-NPC Story Card inheritance (`frames:`, `senses:`, `max_brain:`) |
| **100% Backward Compatible** | Works with legacy `InnerSelf()` hooks, `MainSettings.InnerSelf` / `MainSettings.InnerEntity`, and `/is` command aliases |

> 🧭 **Architecture & Documentation:**
> * [Cognitive Framing & Brain Memory Management](docs/COGNITIVE_FRAMING_AND_BRAIN_MEMORY.md): How `Inner-Entity` adapts cognitive linguistic metaphor (Lakoff, Johnson & Turner) plus `maxBrainChars` FIFO protection for 16K–128K adventures.
> * [Entity Ecosystem Guide](https://github.com/viosca/aid-modules/blob/main/docs/ENTITY_ECOSYSTEM_GUIDE.md): How `AID-Modules`, `Entity-Cards`, `Inner-Entity`, `BONDS`/`Neme.sys`, and `Loca-LoLa` play together in a waterfall.
> * [Dynamic Slot Management & Graceful Degradation Guide](docs/DYNAMIC_SLOT_MANAGEMENT_GUIDE.md): What happens when slots are toggled on/off, reordered, or removed mid-adventure.
> * [Cross-Slot Protocol (CSCP) Guide](docs/CROSS_SLOT_PROTOCOL.md): Multi-slot arbitration between AID-Modules, Entity-Cards, and Inner-Entity.
> * [Execution Flow & Lifecycle Guide](docs/EXECUTION_FLOW.md): Step-by-step state diagrams and edge conditionals across each turn phase.

---

## Script Manager Setup (Solo or Multi-Slot — No `AID-Getopt` Needed)

* **Solo (Character Minds only):** Load **Inner Entity (`bL_qS9DsI5wI`)** by itself. `aid-getopt` (`v1.2.1`) and `loadCSCP()` are bundled directly inside [`src/library.js`](src/library.js), so zero companion slots are required.
* **Multi-Slot Stack (with Entity Cards or other CSCP scripts):**
  * **Slot 1:** `AID-Modules` (`jHwEbn7_bYGC`, `v1.3.2`)
  * **Slots 2 & 3 (either order):** `Entity Cards` (`05_w3s9zrrvt`, `v3.3.0`) + `Inner Entity (Minds)` (`bL_qS9DsI5wI`, `v3.3.0`)
  * **Slot 4 (Last, optional):** `Loca-LoLa` (`v1.1.0`) — for multilingual adventures & auto-seeded regional locale packs
* **No `AID-Getopt` slot required:** `AID-Getopt` is now a developer library only and does not need to be added to your adventure or scenario Script Manager.

---

## Scenario Script Installation Guide

<details>
<summary>Manual Installation (For Scenario Creators — Copy-Paste Script Tabs)</summary>

1. Open the [AI Dungeon website](https://aidungeon.com/) on desktop.
2. Edit an existing scenario or create a new one.
3. Open the **DETAILS** tab at the top.
4. Scroll down to **Scripting** and toggle **ON → Scripts Enabled**.
5. Select **EDIT SCRIPTS**.

### 1. Library Tab
Open [`src/library.js`](src/library.js), copy the entire file, and paste it into your empty **Library** tab.

### 2. Input Tab
Paste the following into your empty **Input** tab:
```javascript
// Your "Input" tab should look like this
InnerEntity("input");
const modifier = (text) => {
  // Any other input modifier scripts can go here
  return { text };
};
modifier(text);
```

### 3. Context Tab
Paste the following into your empty **Context** tab:
```javascript
// Your "Context" tab should look like this
InnerEntity("context");
const modifier = (text) => {
  // Any other context modifier scripts can go here
  return { text, stop };
};
modifier(text);
```

### 4. Output Tab
Paste the following into your empty **Output** tab:
```javascript
// Your "Output" tab should look like this
InnerEntity("output");
const modifier = (text) => {
  // Any other output modifier scripts can go here
  return { text };
};
modifier(text);
```

5. Click the yellow **SAVE** button in the top right.

*Note: Existing scenarios referencing `InnerSelf("input")`, `InnerSelf("context")`, and `InnerSelf("output")` remain fully supported via backward-compatibility aliases.*

</details>

---

## Gameplay & Configuration

### In-Game Story Cards

When your adventure begins, Inner Entity creates:
1. **`Inner Entity [ON|OFF]` (`type: "SysConfig"`):**
   - Controls NPC mind simulation, thought frequency, trigger distance, and character list.
   - At the bottom of the card notes, list your intelligent NPCs on separate lines (e.g. `Leah\nLily\nLydia`).
   - Deleting this card mid-adventure automatically respawns it with all settings and your configured NPC list preserved.
2. **`Inner Entity Task — do not edit` (`type: "SysTask"`):**
   - Transient task card used automatically when AI Dungeon's **Optimized Context** prompt caching is enabled.

*(For automated story card generation alongside Inner Entity, pair with standalone **Entity-Cards** and **AID-Modules** in AI Dungeon's Script Manager.)*

### Slash Commands (`/ie` or `/is`)
- `/ie -a "<name>" [-t] [-f]`, `/ie --add "<name>" [--think] [--force]`: Add an NPC to Inner Entity (requires an existing Story Card or mention/definition in Plot Essentials, unless `-f` / `--force` is passed). With `-t` / `--think`, also initializes their Brain card immediately and cues thought formation on the next turn.
- `/ie -t "<name>"`, `/ie --think "<name>"`: Cue immediate thought formation for an already-configured NPC on the next turn (bypassing mention lookback and chance roll).
- `/ie --cancel`, `/ie --abort`: Cancel a queued `--think` request before the next turn.
- `/ie -s`, `/ie --status`, `/ie --list`: Display all simulated character minds, recent thoughts, and cognitive state.
- `/ie -i`, `/ie --info`, `/ie --diag`: Output complete cognitive engine diagnostics (active NPCs, thought chance, trigger lookback distance, visual indicator, prompt caching tier, Entity-Cards link status).
- `/ie -c`, `/ie --characters`: List configured scenario NPCs registered to develop minds.
- `/ie -v`, `/ie --version`: Display script build version (`Ver.3_2_1 [minds]`) and git commit hash.
- `/ie -h`, `/ie --help`: Display the in-game command help listing.

*(Prior `/ie` / `/is` commands and `/IE ->` responses are automatically scrubbed from `Recent Story:` in `context` so the story LLM never reacts to them. All `/ie` and `/is` commands also support shell FD redirections such as `0>null`, `>toast`, `>llm`, `>-toast`, and `>+action`.)*

---

## For Scenario Creators

At the top of [`src/library.js`](src/library.js), creators can customize scenario defaults via `globalThis.MainSettings`:

```javascript
globalThis.MainSettings = (class MainSettings {
    static InnerEntity = {
        IMPORTANT_SCENARIO_CHARACTERS: "Leah, Lily, Lydia",
        IS_INNER_SELF_ENABLED_BY_DEFAULT: true,
        FIRST_SECOND_OR_THIRD_PERSON_POV: 2,
        PERCENTAGE_OF_RECENT_STORY_USED_FOR_BRAINS: 30,
        NUMBER_OF_ACTIONS_TO_LOOK_BACK_FOR_TRIGGERS: 5,
        ACTIVE_CHARACTERS_VISUAL_INDICATOR_SYMBOL: "🎭",
        THOUGHT_FORMATION_CHANCE_PER_TURN: 60,
    };
});
```

---

## Pure Modular Architecture & Build

Inner Entity v3.0.0 builds a single offline, deterministic Pure Modular artifact ([`src/library.js`](src/library.js), ~187 KB) bundling only the Minds cognition engine (`src/core.js`) and `aid-getopt` (`submodules/aid-getopt`).

### Local Development & Build Commands
```bash
# Clone with aid-getopt submodule
git clone --recurse-submodules https://github.com/viosca/Inner-Entity.git

# Build Pure Modular artifact (src/library.js)
npm run build

# Run lifecycle, CSCP v1.2, and 16-case + dynamic waterfall matrix test suites
npm test
```

### Unit & Live Testing
* `unittest/test_lifecycle.js` — Lifecycle hooks, `SysConfig`/`SysTask` categories, duplicate cleanup, lore collision guard, `6B` NPC backup respawn, `MainSettings`, scene-presence filtering, `Name (Alias)` parsing, output sanitization, and `hookErrors`.
* `unittest/test_cscp_inner_entity.js` — Multi-VM CSCP v1.2 coordination, duplicate Minds yielding, `[Disabled]` badge reconciler, and 4-slot ecosystem integration.
* `unittest/test_waterfall_matrix.js` — 16-permutation waterfall matrix (`AM` / `EC` / `IE` x `OC=true/false`) + dynamic slot enable/disable/reorder tests.
* See **[TEST_RESULTS.md](TEST_RESULTS.md)** for the latest verified unit and live draft regression report.

---

## Credits & Attributions

- **LewdLeah:** Creator of the original **Inner Self** (January 3, 2026) and **Auto-Cards** (May 21, 2025). The architecture of segmented memories, autonomous reflection, and card synchronization is LewdLeah's foundational work.
- **XloSky:** Creator of the **Optimized Context** patch (build 2.8.0), solving server-side prompt cache discard via dynamic task cards, dialogue-vs-narration trigger weighting, and self-referential thought filtering.
- **@a_yapper:** Author of the `BONDS`, `Neme.sys`, `STATS`, `Mundus`, and `Return by Death` ecosystem; inspired the `Hand-over`/`Hand-out` interop seam, `NFD` accent folding, routine filler-input skip, `[Sealed]` guard, and flexible `[-*>]` / `-Name` config parsing.
- **Randy Viosca ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable)):** Creator of **Entity Cards**, contributing Named Entity Recognition (NER), token-density calibration for AID's 100-token slider, two-card architecture, model-aware presets, fence cleaners, and maintainer of **Inner Entity**.
- **Community:** Pull requests and benchmark contributions by dirtymined13, -Vinny-, and testers across the AI Dungeon community.

---

## Open Source & Readable Code ([MIT License](LICENSE))

In the same open-source spirit as **LewdLeah**'s original releases, all source files and built artifacts in this repository (`src/core.js`, `src/library.js`, and hook scripts) are **purposefully kept unminified and unobfuscated**. Everyone is welcome to read, inspect, fork, copy, or reuse the code and ideas freely under the [MIT License](LICENSE).
