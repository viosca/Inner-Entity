---
title: "Inner Entity (Minds)"
short_description: "Pure modular autonomous character minds, scene-presence filtering, alias parsing, output sanitization, IE::<OP> toasts, shell FD redirections, and CSCP v1.2 InteropPort (v3.2.0)"
tags: ["utility", "script", "npc", "minds", "cognition", "inner-self", "cscp"]
version: "3.2.0-IE"
---

# Inner Entity 🎭
### Autonomous Character Minds & Dynamic Cognition for AI Dungeon
**Originally created as Inner Self by LewdLeah ❤️**  
**Optimized Context prompt cache engine by XloSky**  
**Modernized and maintained by Randy Viosca ([@Random_Variable](https://play.aidungeon.com/profile/Random_Variable))**

Inner Entity brings autonomous memory, private goals, secrets, and self-reflection to story NPCs. Characters dynamically form and maintain their own thoughts, adapting their behavior naturally over long adventures.

---

### Key Capabilities
* **Segmented Character Minds:** Simulated NPCs build, reflect upon, and update their own mental models (opinions, secrets, private plans).
* **Autonomous Thought Badges (`🎭`):** Active NPCs reflect on scene events in real time, indicated by the `🎭` visual indicator.
* **Optimized Context Support:** Fully compatible with AI Dungeon's prompt caching via dynamic task cards for fast generation and token efficiency.
* **Smart Trigger Scoring:** Dialogue and narration mentions are intelligently weighted so off-scene characters do not think out of turn.
* **Cross-Slot Coordination Protocol (CSCP):** Coordinates seamlessly with upstream **Entity Cards** and **AID-Modules** in multi-slot setups. Dynamically yields card generation capabilities to avoid double-engine collisions.
* **Cross-VM Thought Suppression:** Inhibits background NPC thoughts while standalone Entity-Cards is conducting multi-turn card generation, preventing corrupted story cards.
* **Clean `SysConfig` & `SysTask` Categories:** Uses `"Inner Entity [ON|OFF]"` (`type: "SysConfig"`) and `"Inner Entity Task — do not edit"` (`type: "SysTask"`), auto-cleans UI duplicate copies, and restores your configured NPC list if accidentally deleted mid-adventure.

---

### In-Game Commands
* `/ie -a "<name>" [-t]`, `--add "<name>" [--think]` — Adds an NPC to Inner Entity (requires an existing Story Card); `-t`/`--think` initializes their Brain card and cues a thought on the next turn.
* `/ie -t "<name>"`, `--think "<name>"` — Cues immediate thought formation for a configured NPC on the next turn.
* `/ie --cancel`, `--abort` — Cancels a queued `--think` request.
* `/ie -s`, `--status`, `--list` — Lists active simulated character minds and current reflections.
* `/ie -c`, `--characters` — Lists configured scenario NPCs.
* `/ie -i`, `--info`, `--diag` — Displays cognitive engine diagnostics and cache status.
* `/ie -v`, `--version` — Displays script build version (`Ver.3_0_0-IE [minds]`) and git hash.
* `/ie -h`, `--help` — Displays command help and usage syntax.

---

### Recommended Slot Setup (Pure Modular)
* **Solo (Character Minds only):** Add **Inner Entity (Minds)** by itself — runs 100% standalone with zero extra scripts required.
* **Multi-Script Stack (with Entity Cards or other CSCP scripts):** Place **AID-Modules (`v1.2.1`)** in **Slot 1**, and place **Entity Cards (`v3.1.0`)** and **Inner Entity (Minds `v3.2.0`)** in **Slots 2 & 3** (in either order). No separate `AID-Getopt` slot is needed.

---

### Configuration Cards (`SysConfig`)
* **`Inner Entity [ON|OFF]` Card:** Add character first names (e.g. `Molly` or `Joe`) to give them minds, configure thought frequency, and adjust simulation thresholds. Automatically displays `[Disabled]` if deactivated in Script Manager alongside `AID-Modules`.

---

### Documentation & Source Code
* **GitHub Repository:** [github.com/viosca/Inner-Entity](https://github.com/viosca/Inner-Entity)
* **Cross-Slot Protocol (CSCP):** [CROSS_SLOT_PROTOCOL.md](https://github.com/viosca/Inner-Entity/blob/main/docs/CROSS_SLOT_PROTOCOL.md)
* **Dynamic Slot Management Guide:** [DYNAMIC_SLOT_MANAGEMENT_GUIDE.md](https://github.com/viosca/Inner-Entity/blob/main/docs/DYNAMIC_SLOT_MANAGEMENT_GUIDE.md)
* **Original Inner Self by LewdLeah:** [play.aidungeon.com/profile/LewdLeah](https://play.aidungeon.com/profile/LewdLeah)
