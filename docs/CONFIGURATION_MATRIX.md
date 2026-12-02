# Inner Entity Ecosystem: Configuration Matrix & Architecture Guide 🧭

This document describes the **Pure Modular v3.0.0** builds, deployment topologies, and cross-slot mechanics across **Inner Entity (IE)**, **Entity Cards (EC)**, **AID-Modules (AM)**, and **AID-Getopt**.

---

## 1. Component Glossary

* **IE (Inner Entity / Inner Self):** Pure modular NPC cognition engine (`v3.0.0`). Simulates autonomous character minds, personal goals, secrets, internal monologues, and `🎭` reflection badges with clean `SysConfig`/`SysTask` cards and `6B` NPC list auto-respawn.
* **EC (Entity Cards):** Automated Named Entity Recognition (NER) + Classic Auto-Cards lore engine (`v3.0.0`). Generates token-calibrated YAML cards (`Person` with MBTI, `Location`, `Organization`, `Thing`, `Event`), supports `--manual`/`--scan`/`--next`, and switches to Classic prose mode via `/ec -m classic`.
* **AM (`AID-Modules`):** Cross-slot coordination kernel (`v1.2.0`) providing the CSCP v1.2 data bus (`System Modules [ON]` in `SysConfig`), cross-VM Turn Arbitration (`claimCommand` / `claimTask`), UI duplicate cleanup, `[Disabled]` badge reconciliation, and `/aid-modules`.
* **AID-Getopt:** POSIX/GNU CLI parser (`v1.2.0`, powered by `ungetopt`) with 3rd-person & author-mode unwrapping. **Bundled directly inside both IE and EC** — no separate runtime Script Manager slot is needed (`Ka2D5sBoDFnn` is a developer library only).

---

## 2. Active Artifacts Matrix

| Build / Artifact | Role & Contents | Runtime Slot? | Notes |
| :--- | :--- | :---: | :--- |
| **`AID-Modules/library-aid-modules.js`** (`jHwEbn7_bYGC`, `v1.2.0`) | CSCP v1.2 Bus, Turn Arbitration, `[Disabled]` Reconciler, `/aid-modules` | **Slot 1** *(when stacking)* | Recommended at the top whenever running 2+ CSCP scripts. |
| **`Entity-Cards/src/library.js`** (`05_w3s9zrrvt`, `v3.0.0`) | EC (NER + Classic AC) + bundled `aid-getopt` `v1.2.0` + `loadCSCP()` | **Solo** *or* **Slot 2/3** | 100% standalone; zero external dependencies. |
| **`Inner-Entity/src/library.js`** (`bL_qS9DsI5wI`, `v3.0.0`) | Pure Modular Minds engine + bundled `aid-getopt` `v1.2.0` + `loadCSCP()` | **Solo** *or* **Slot 2/3** | 100% standalone (~187 KB); legacy All-in-One/Classic bundles retired in v3.0.0 in favor of pairing with EC cleanly. |
| **`aid-getopt/library-aid-getopt.js`** (`Ka2D5sBoDFnn`, `v1.2.0`) | Standalone POSIX/GNU Option Parser Library | **No (Dev Library Only)** | Bundled inside EC and IE; only needed by scenario authors building custom slash commands. |

---

## 3. Recommended Topologies

### Topology A: The 3-Slot CSCP Modular Stack *(Full Experience)*
Recommended when running both character minds and world lore together:

```mermaid
flowchart LR
    S1["Slot 1: AID-Modules v1.2.0<br/>(CSCP v1.2 Bus)"] --> S2["Slot 2: Entity Cards v3.0.0<br/>(NER + Classic AC + Getopt)"]
    S2 --> S3["Slot 3: Inner Entity v3.0.0<br/>(Character Minds + Getopt)"]
```

* **Slot 1:** `AID-Modules` (`jHwEbn7_bYGC`)
* **Slots 2 & 3 (in either order):** `Entity Cards` (`05_w3s9zrrvt`) + `Inner Entity (Minds)` (`bL_qS9DsI5wI`)
* **No `AID-Getopt` slot required.**
* **Benefits:** Cross-VM CSCP Turn Arbitration prevents NPC thoughts and card generations from colliding during the same turn; `[Disabled]` card badges update automatically if either slot is switched off in Script Manager; EC and IE update independently on separate release cycles.

### Topology B: The 2-Slot Pair (`Entity Cards` + `Inner Entity`)
* **Slot 1 & 2 (either order):** `Entity Cards` + `Inner Entity (Minds)`.
* **When to use:** Players who want minds + cards with minimal slots and don't need `/aid-modules` diagnostics or `[Disabled]` badge updates when toggling scripts. Both scripts fall back safely on `storyCards` / `stop` guards without crashing.

### Topology C: Solo Thinkers (`Inner Entity` Only)
* **1 Slot:** `Inner Entity` (`bL_qS9DsI5wI` / `Inner-Entity/src/library.js`).
* NPC minds, private goals, secrets, and `🎭` badges while keeping Story Cards free of automated lore cards. Full `/ie` command parsing runs via bundled `aid-getopt`.

### Topology D: Solo Worldbuilder (`Entity Cards` Only)
* **1 Slot:** `Entity Cards` (`05_w3s9zrrvt` / `Entity-Cards/src/library.js`).
* Full 5-type NER schemas (with MBTI), `--manual` / `--scan` / `--next` mode, and Classic Auto-Cards fallback via `/ec -m classic`. Full `/ec` command parsing runs via bundled `aid-getopt`.

---

## 4. Isolated QuickJS VMs & Cross-Slot Waterfall Mechanics

In AI Dungeon, each Script Manager slot executes in its own **isolated QuickJS VM instance** per hook phase (`onInput`, `onModelContext`, `onOutput`). Globals set inside Slot 1's `globalThis` and keys inside Slot 1's `state` are **not** visible to Slot 2's VM.

Instead, Pure Modular v3.0.0 slots coordinate safely across isolated VMs using two shared channels:
1. **`storyCards` (`SysConfig` & `SysTask`):** `AID-Modules` publishes CSCP v1.2 into `System Modules [ON]` (`SysConfig`), hydrated on demand by downstream slots via Variation-Selector steganography (`loadCSCP()`), and coordinates active turn/task locks cleanly.
2. **`text` & `stop` Waterfall:** Each hook pipes `[text, stop]` sequentially from Slot 1 $\to$ Slot 2 $\to$ Slot 3. Downstream slots yield gracefully when an upstream command banner or `stop === true` signal arrives.

---

> 🔄 **Related Guides:**
> * [Modular Combinations Matrix](STANDALONE_VS_ALL_IN_ONE_MATRIX.md): Comparison of all Pure Modular slot combinations.
> * [Dynamic Slot Management Guide](DYNAMIC_SLOT_MANAGEMENT_GUIDE.md): Behavior when slots are toggled on/off or reordered mid-adventure.
> * [Execution Flow & Lifecycle Guide](EXECUTION_FLOW.md): Step-by-step diagrams across Input, Context, Inference, and Output hooks.
