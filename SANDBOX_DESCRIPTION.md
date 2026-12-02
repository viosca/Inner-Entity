# Inner Entity Testing Sandbox 🎭📇

An interactive live testbed for **Inner Entity** — giving characters minds of their own while dynamically building living world lore.

Originally created as **Inner Self** by **LewdLeah** ❤️  
Optimized Context prompt cache engine by **XloSky**  
Extended with **Entity Cards (NER)** and maintained by **Randy Viosca** ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable))

---

## What is Inner Entity?

Inner Entity unifies two powerful AI Dungeon systems into a single seamless experience:

* **Inner Self (Character Cognition):** Simulated NPCs maintain private thoughts, secrets, goals, and shifting opinions about you and the world. When present in the scene, they autonomously reflect on what just happened, indicated by a `🎭` thought badge.
* **Entity Cards (World-Building NER):** The engine dynamically detects plot-significant people, places, factions, relics, and events, compiling them into token-dense YAML story cards with 4-letter **MBTI** profiles and character archetypes.
* **Optimized Context Ready:** Fully compatible with AI Dungeon's prompt caching via dynamic task cards.

---

## How to Play in This Sandbox

### 1. Give an NPC a Mind
Open the **`"Inner Entity [ON]"`** story card (in the `SysConfig` category). At the bottom of Notes, add the first name of any character in your story (e.g. `Molly` or `Joe`). Whenever they are mentioned in narration or dialogue, they will begin forming their own private mental reflections! *(Even if deleted mid-adventure, it auto-respawns with your NPC list intact.)*

### 2. Stack With Entity Cards & AID-Modules (No `AID-Getopt` Slot Needed)
In **v3.0.0**, Inner Entity is **Pure Modular** — load **AID-Modules** (`Slot 1`), **Entity Cards** (`Slot 2`), and **Inner Entity** (`Slot 3`) in Script Manager (`aid-getopt` is built into EC and IE directly) to type `/ec` commands alongside NPC minds:
* `/ec Molly Millions -p` *(or `/ec -p Molly Millions`)*
* `/ec Neo-Tokyo -loc`
* `/ec -org Arasaka Corporation`
* `/ec Excalibur -item`

### 3. Roleplay and Watch Them React
Interact naturally in Do, Say, or Story mode. NPCs will remember past interactions, act on their secret motivations, and adapt their behavior over time.

---

## Testing Different Modes in This Sandbox

You can toggle or test individual subsystems directly from **Script Manager** or `SysConfig` story cards (`Auto-Cards [OFF|ON]`, `Inner Entity [ON|OFF]`, `System Modules [ON]`):

* **Full Modular Stack (Default):** `AID-Modules` (`Slot 1`) + `Entity Cards` + `Inner Entity`. NPC brains and Entity Cards coordinate cleanly via CSCP v1.2.
* **Minds Only:** Toggle `Entity Cards` OFF in Script Manager (or run `Inner Entity` Solo). `AID-Modules` flips `Auto-Cards` / `Entity Cards` badges to `[Disabled]` while preserving settings.
* **Entity Cards Only:** In the `Inner Entity [ON]` card, set `> Is Inner Self enabled by default: false` (or toggle `Inner Entity` OFF in Script Manager).
* **Classic Auto-Cards:** In `Auto-Cards [OFF|ON]`, switch `> Operating Mode: Classic Auto-Cards` (or run `/ec -m classic`).
* **Manual Lore Trigger:** Run `/ec --manual` to pause automatic card creation while scoring candidates for `/ec --scan` and `/ec --next`.

---

## Tips for Testers & Creators

* **Response Length Slider:** Setting your **Response Length** slider to **250+ tokens** (in Gameplay Settings) allows entity cards to finish generating in a single turn.
* **Director Mode:** Open the flame menu (Gameplay Settings) and change your character name to "Author" to freely direct the scene without locking yourself into an in-game avatar.
* **Instant Type Pruning:** Adding `-<type>` (like `-p` for Person or `-loc` for Location) reduces prompt overhead by ~80% and eliminates schema confusion.
* **Instant System Diagnostics:** Type `/ec -i` (or `/ec --info`) at any time to output a full diagnostic report of your story model, prompt cache status, script versions, and card counts.
* **Name Protection:** Any card title can be safely generated without colliding with command names (e.g. `/ec Info`, `/ec Mode`, or quoted `/ec "Info" -org`).

---

## Full Documentation & Source Code

For the complete creator guide, scenario installation instructions, and technical documentation:
* **Inner Entity GitHub:** [github.com/viosca/Inner-Entity](https://github.com/viosca/Inner-Entity)
* **Entity Cards GitHub:** [github.com/viosca/Entity-Cards](https://github.com/viosca/Entity-Cards)
* **Original Inner Self & Auto-Cards by LewdLeah:** [play.aidungeon.com/profile/LewdLeah](https://play.aidungeon.com/profile/LewdLeah)

*Note: Prompts and cognitive models in this sandbox are actively being benchmarked and refined. Feel free to tweak configuration cards, experiment, and enjoy!*
