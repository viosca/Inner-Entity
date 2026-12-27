# Release Kit — Inner Entity (Minds) (`v3.2.1`)

> Scenario ID: [`bL_qS9DsI5wI`](https://play.aidungeon.com/scenario/bL_qS9DsI5wI)  
> Every field below is placed in a fenced code block for one-click copying.

---

## 1. Scenario Title
```text
Inner Entity (Minds)
```

## 2. Scenario Description
```text
Pure modular autonomous character minds, scene-presence filtering, alias parsing, output sanitization, v4.0.6 hardening, IE::<OP> toasts, shell FD redirections, and CSCP v1.2 InteropPort (v3.2.1)
```

## 2b. Scenario Markdown Description (Full)
```markdown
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
* **Multi-Script Stack (with Entity Cards or other CSCP scripts):** Place **AID-Modules (`v1.3.1`)** in **Slot 1**, and place **Entity Cards (`v3.2.0`)** and **Inner Entity (Minds `v3.2.1`)** in **Slots 2 & 3** (in either order). No separate `AID-Getopt` slot is needed.

---

### Configuration Cards (`SysConfig`)
* **`Inner Entity [ON|OFF]` Card:** Add character first names (e.g. `Molly` or `Joe`) to give them minds, configure thought frequency, and adjust simulation thresholds. Automatically displays `[Disabled]` if deactivated in Script Manager alongside `AID-Modules`.

---

### Documentation & Source Code
* **GitHub Repository:** [github.com/viosca/Inner-Entity](https://github.com/viosca/Inner-Entity)
* **Cross-Slot Protocol (CSCP):** [CROSS_SLOT_PROTOCOL.md](https://github.com/viosca/Inner-Entity/blob/main/docs/CROSS_SLOT_PROTOCOL.md)
* **Dynamic Slot Management Guide:** [DYNAMIC_SLOT_MANAGEMENT_GUIDE.md](https://github.com/viosca/Inner-Entity/blob/main/docs/DYNAMIC_SLOT_MANAGEMENT_GUIDE.md)
* **Original Inner Self by LewdLeah:** [play.aidungeon.com/profile/LewdLeah](https://play.aidungeon.com/profile/LewdLeah)
* **Ecosystem Interop & QoL Inspirations:** `@a_yapper` (`Hand-over` interop seam, accent folding, filler-input skip, `[Sealed]` guard, and `-Name` config syntax)
```

---

## 3. AI Dungeon Publish Modal (`updateTier: STANDARD`)

### Update Title
```text
v3.2.1 — Scene-Presence Filtering, Alias Parsing, v4.0.6 Hardening, FD Redirections & CSCP InteropPort
```

### Update Body
```markdown
• Scene-Presence Trigger Filtering (`/ie --scene [on|off]`): skips hearsay, written notes, negated presence, and departed NPCs during lookback scoring, plus `Person` entity-type filtering, motif-loop guard, short-reply mode, 1-turn edit hold, and `Retry >100` guard.
• `Name (Alias1, Alias2)` Parsing (`/ie --aliases [on|off]`): balanced-parenthesis alias matching, span-deduped scoring, `-Name` exclusion, `[-*>]` config prefixes, and `NFD` accent folding (`Élodie` ↔ `Elodie`).
• Output Sanitization (`/ie --sanitize [on|off]`): repairs split thoughts, strips leaked prompt headers, skips routine filler inputs (overridden by `--think`), and strips `[Sealed]` lines/cards.
• Shared `AIDStdio` & `AIDMp` Integration: `FD 0–4` redirections (`0>null`, `>toast(actor)`, `>llm`, `>-toast`, `>+action`, `2>null`, `>>card`, `4>card`), 4-point multiplayer player exclusion, actor-scoped `/ie` toasts, and `Container` sync.
• Structured `IE::<OP>::<char>` toasts and generic CSCP `InteropPort` (`HandoverAdapter` + `cscp-interop`) with Dec 20 ecosystem guards (`Neme.sys v2`, `Mundus`, `Stats`, `Return by Death`, `Inner Self v4` / `Animus v2`).
```

---

## 4. Discord Announcement (< 2,000 chars)
```markdown
🎭 **Inner Entity (Minds) v3.2.1 Released**

**What's New:**
• **Scene-Presence & Accent Folding (`/ie --scene [on|off]`):** Skips hearsay/departed NPCs and folds `NFD` diacritics (`Élodie` ↔ `Elodie`), plus routine filler-input skip and `[Sealed]` line/card stripping.
• **`Name (Alias1, Alias2)` Parsing (`/ie --aliases [on|off]`):** Span-deduped alias scoring, `-Name` exclusion, flexible `[-*>]` config prefixes, and `/ie --think <alias>`.
• **Output Sanitization (`/ie --sanitize [on|off]`):** Repairs split thoughts and strips leaked prompt/system headers.
• **Shared `AIDStdio` & Multiplayer (`0>`–`4>`, `AIDMp`):** Route `/ie` and `/is` with `0>null`, `>toast(actor)`, `>llm`, `>-toast`, `>>card`, or `4>card`, with 4-point MP player exclusion and actor-scoped toasts.
• **CSCP `InteropPort` & Dec 20 Guards:** Coexists cleanly with `Entity Cards`, `AID-Modules`, and 3rd-party modules (`BONDS`, `Neme.sys v2`, `Mundus`, `STATS`, `Return by Death`).

🔗 **AI Dungeon:** <https://play.aidungeon.com/scenario/bL_qS9DsI5wI>
🔗 **GitHub:** <https://github.com/viosca/Inner-Entity>
```

---

## 5. Reddit Post

### Reddit Title
```text
[Release] Inner Entity (Minds) v3.2.1 — Scene-Presence Filtering, Alias/Accent Matching, v4.0.6 Hardening, FD 0–4 & Multiplayer Support
```

### Reddit Body
```markdown
**Inner Entity (Minds) v3.2.1** is now live!

### What's New
* **Scene-Presence Trigger Filtering (`/ie --scene [on|off]`):** Skips hearsay, written notes, negated presence, and departed NPCs during mention lookback scoring (bypassed for `/ie --think`), plus routine filler-input skip and `[Sealed]` line/card stripping.
* **`Name (Alias1, Alias2)` Parsing & Accent Folding (`/ie --aliases [on|off]`):** Balanced-parenthesis alias matching, `NFD` diacritic folding (`Élodie` ↔ `Elodie`), `-Name` exclusion, `[-*>]` config prefixes, `/ie --think <alias>`, and `6B` config respawn parity.
* **Output & Split-Thought Sanitization (`/ie --sanitize [on|off]`):** Mends split thoughts and strips leaked `<SYSTEM>` / `THOUGHT FOR` headers.
* **Shared `AIDStdio` & `AIDMp` (`FD 0–4` + Multiplayer):** Supports `0>null`, `>toast(actor)`, `>llm`, `>-toast`, `>+action`, `2>null`, `>>card`, and `4>card` on `/ie` and `/is`, plus 4-point MP player exclusion and actor-scoped toasts.
* **Structured `IE::<OP>::<char>` Toasts & Generic CSCP `InteropPort`:** Shared toast emission and `HandoverAdapter` + `cscp-interop` with Dec 20 ecosystem guards (`BONDS`, `Neme.sys v2`, `Mundus`, `STATS`, `Return by Death`, `Inner Self v4` / `Animus v2`).

🔗 **GitHub (MIT, unminified):** https://github.com/viosca/Inner-Entity
```
