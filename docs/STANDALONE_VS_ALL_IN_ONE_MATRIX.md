# Pure Modular Combinations Matrix 🧩

In **v3.0.0**, both **Entity-Cards (`EC`)** and **Inner-Entity (`IE`)** bundle `aid-getopt` (`v1.2.0`) directly and retire the monolithic All-in-One bundle in favor of **Pure Modular** Script Manager composition.

Because `aid-getopt` is embedded rather than loaded in a slot, players only ever choose from **$2^3 = 8$** combinations of:

* **M** = **AID-Modules (`v1.2.0`)** — CSCP v1.2 Turn Arbitration, `[Disabled]` badge reconciler & `/aid-modules` (`jHwEbn7_bYGC`)
* **E** = **Entity-Cards (`v3.0.0`)** — NER + Classic Auto-Cards + bundled `aid-getopt` (`05_w3s9zrrvt`)
* **I** = **Inner-Entity (`v3.0.0`)** — Pure Minds cognition + bundled `aid-getopt` (`bL_qS9DsI5wI`)

*(Note: `AID-Getopt` `Ka2D5sBoDFnn` is a developer-only library and is never needed as a gameplay Script Manager slot.)*

---

## 1. The 8-Combination Matrix

| # | Mask `[M E I]` | Active Slots | Slot Run Order | Tier | Notes & Behavior |
| :-: | :-: | :--- | :--- | :-: | :--- |
| **0** | `[ - - - ]` | *None* | Vanilla AI Dungeon | Baseline | No automated cards or NPC minds. |
| **1** | `[ M - - ]` | `AID-Modules` only | Slot 1: `AM` | Utility | Diagnostic inspector only (`System Modules [ON]`); nothing downstream to coordinate. |
| **2** | `[ - E - ]` | **Entity-Cards Solo** | Slot 1: `EC` | **Solo Core** | **The Worldbuilder.** 5-type NER YAML cards, Classic mode (`/ec -m classic`), `--manual`/`--scan`/`--next`, and bundled `aid-getopt`. Zero NPC minds overhead. |
| **3** | `[ - - I ]` | **Inner-Entity Solo** | Slot 1: `IE` | **Solo Core** | **The Pure Thinker.** Autonomous NPC minds, private goals/secrets, `🎭` badges, and bundled `aid-getopt`. Story Cards stay 100% manual lore. |
| **4** | `[ M E - ]` | `AID-Modules` + `Entity-Cards` | Slot 1: `AM`, Slot 2: `EC` | Modular + CSCP | Adds `[Disabled]` reconciler & `/aid-modules -v` tracking alongside Solo EC + other third-party CSCP scripts. |
| **5** | `[ M - I ]` | `AID-Modules` + `Inner-Entity` | Slot 1: `AM`, Slot 2: `IE` | Modular + CSCP | Adds `[Disabled]` reconciler & `/aid-modules -v` tracking alongside Solo IE + other third-party CSCP scripts. |
| **6** | `[ - E I ]` | **Entity-Cards + Inner-Entity** | Slots 1–2: `EC` + `IE` *(either order)* | **2-Slot Pair** | Full Cards + Minds via bundled `aid-getopt` and `storyCards`/`stop` fallback guards (no `[Disabled]` card reconciler). |
| **7** | `[ M E I ]` | **Full 3-Slot CSCP Suite** | Slot 1: `AM`, Slots 2–3: `EC` + `IE` *(either order)* | **Recommended Full Stack** | Complete modular setup: CSCP v1.2 Turn Arbitration across isolated VMs, `SysConfig` `[Disabled]` reconciler, NER/Classic cards, and NPC minds—with **zero** extra `AID-Getopt` slot needed. |

---

## 2. How to Choose Your Setup

```text
Do you want automated Lore / Story Cards (Entity Cards)?
 ├── NO  ──> Do you want simulated NPC Minds (Inner Entity)?
 │            ├── NO  ──> Vanilla AI Dungeon (0 slots)
 │            └── YES ──> Inner Entity Solo (1 slot: bL_qS9DsI5wI)
 │
 └── YES ──> Do you want simulated NPC Minds (Inner Entity)?
              ├── NO  ──> Entity Cards Solo (1 slot: 05_w3s9zrrvt)
              └── YES ──> Full Stack (recommended):
                           Slot 1: AID-Modules (jHwEbn7_bYGC)
                           Slots 2 & 3: Entity Cards + Inner Entity (either order)
                           *(Or 2-Slot Pair: EC + IE without AID-Modules)*
```

---

## 3. Multilingual 4-Slot Setup (`+ Loca-LoLa`) & `SysDict` Packs

When adding **`Loca-LoLa`** (our modular CSCP + Optimized Context fork of LewdLeah's *Localized Languages*) to play in another language:

- **Recommended Run Order:** **`AM → EC / IE *(either order)* → Loca-LoLa`** (putting `Loca-LoLa` **last** so `EC` and `IE` run against canonical English context headers before `Loca-LoLa` localizes them and injects `<SYSTEM lang="...">`).
- **Locale Broadcasting (`AIDDict`):** `Loca-LoLa` broadcasts its active ISO code (`es`, `de`, `ja`, etc.) via CSCP and its `Loca-LoLa [ON]` `SysConfig` card so `EC` and `IE` automatically activate matching `type: "SysDict"` locale/genre packs (`keys: ""` = zero LLM leakage). Starter packs live in `aid-stdio/examples/dict-packs/`.
