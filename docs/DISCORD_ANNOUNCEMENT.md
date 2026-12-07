# Discord Announcement & Thread Update Kit: Inner Entity

> **Note on Discord Markdown:** Discord uses a simplified Markdown engine. It does not support tables, HTML tags, or complex styling. The copy below uses Discord-safe formatting (headers, bold, bullet points `•`, backticks, code blocks, and blockquotes). Every post is verified to be under Discord's 2,000-character limit.

---

## Part 1: Thread Reply (Post This as a New Reply in Your Existing Thread)

```markdown
🎭 **Inner Entity v3.0.0-IE Release: Pure Modular Minds, `SysConfig` Auto-Respawn & Bundled Getopt**

A major **v3.0.0-IE** update is live for **Inner Entity**, combining LewdLeah's Inner Self NPC cognition with XloSky's prompt caching and CSCP v1.2 multi-slot coordination!

### 🌟 What's New in v3.0.0-IE:
• **Pure Modular Architecture (`187 KB`):** Inner Entity now ships cleanly as a focused Character Minds script (`Ver.3_0_0-IE [minds]`). Want world lore too? Pair it cleanly in Script Manager with **Entity Cards (`v3.0.0`)** (including Classic Auto-Cards mode via `/ec -m classic`)—zero double-engine collisions!
• **Zero Extra Slots Needed (`AID-Getopt` Bundled):** `aid-getopt` `v1.2.0` (`ungetopt`) is now bundled right inside Inner Entity! Run Solo in **1 slot**, or stack **AID-Modules (`Slot 1`)** + **Entity Cards** + **Inner Entity** (`Slots 2 & 3` in any order)—no `AID-Getopt` slot required!
• **Clean `SysConfig` & `SysTask` Categories:** Keeps `Inner Entity [ON|OFF]` (`SysConfig`) and `Inner Entity Task — do not edit` (`SysTask`) separate from your `Brain` & story lore tabs, and removes accidental UI duplicates.
• **`6B` NPC List Auto-Respawn:** Accidentally delete your config card mid-game? It respawns automatically on the next turn with all your settings and NPC list preserved!
• **CSCP v1.2 Arbitration & `[Disabled]` Badges:** Suppresses thoughts cleanly during `/ec` card turns and shows `[Disabled]` on the card when switched off in Script Manager alongside `AID-Modules`.

🔗 **GitHub:** https://github.com/viosca/Inner-Entity
```

---

## Part 2: Improved Original Post (OP) for the Thread

```markdown
🎭 **[RELEASE] Inner Entity v3.0.0 — Pure Modular Autonomous NPC Minds**
*Originally created as Inner Self by LewdLeah ❤️ | Optimized Context patch by XloSky | Modularized & maintained by Randy Viosca (@Random_Variable)*

Bring deep character psychology to AI Dungeon! **Inner Entity (`v3.0.0-IE`)** lets NPCs build private thoughts, secrets, shifting opinions, and `🎭` reflections in real time—with zero Story Card clutter.

🌟 **Key Capabilities:**
• **Segmented Character Minds:** Simulated NPCs track private motives, secrets, opinions, and reflections independently per character.
• **Clean `SysConfig` & `SysTask` Tabs:** `Inner Entity [ON|OFF]` (`SysConfig`) keeps config out of `Brain` & lore tabs, shows `[Disabled]` cleanly when toggled off alongside `AID-Modules`, and **auto-respawns with your NPC list intact** if deleted mid-adventure.
• **Optimized Context Native:** Prompt-cache friendly dynamic `SysTask` card + `3:1` narration-vs-dialogue mention weighting.
• **Solo OR Full Stack (No `AID-Getopt` Slot Needed):** `aid-getopt` (`v1.2.0`) is built right in! Run **Solo (1 slot)** for pure NPC minds, or pair with **AID-Modules (`Slot 1`)** + **Entity Cards (`v3.0.0`)** in **Slots 2 & 3** (either order) for living minds + YAML/Classic lore cards.

🎮 **Quick Commands:**
• `/ie -s` — Status of active simulated NPC minds & recent thoughts
• `/ie -c` — List configured scenario NPCs
• `/ie -i` — Cognitive engine diagnostics & Entity-Cards link status
• `/ie -v` / `/ie -h` — Build version & command help

🔗 **Add to your Scenario (Script Loader):**
https://play.aidungeon.com/script/bL_qS9DsI5wI

📖 **GitHub:** https://github.com/viosca/Inner-Entity
```

---

## Part 3: Unified Ecosystem Announcement (Overarching Post)

```markdown
🚀 **AI Dungeon Modular Ecosystem v3.0.0 + CSCP v1.2 Is Live!** 📦📇🎭

Major updates are now live across **AID-Modules (`v1.2.0`)**, **Entity Cards (`v3.0.0`)**, and **Inner Entity (`v3.0.0`)**!

### ⚡ Simpler Setup — No `AID-Getopt` Slot Needed!
`aid-getopt` (`v1.2.0`) is now bundled inside **Entity Cards** and **Inner Entity** (`AID-Getopt` on AID is now dev-library only). You can run either script **Solo (1 slot)**, or stack all three cleanly in Script Manager:
• **Slot 1:** `AID-Modules` (`v1.2.0`) — *only needed when stacking multiple scripts*
• **Slots 2 & 3 (either order):** `Entity Cards` (`v3.0.0`) + `Inner Entity (Minds)` (`v3.0.0`)

### 🌟 What's New?
📦 **AID-Modules (`v1.2.0`):** CSCP v1.2 Turn Arbitration across isolated VMs, `System Modules [ON]` (`SysConfig`), and `[Disabled]` slot reconciliation.
📇 **Entity Cards (`v3.0.0`):** Clean `SysConfig` (`Auto-Cards [OFF|ON]`, `Entity Cards [OFF|ON]`) & `SysTask` card tabs, persistent settings, `6B` auto-respawn if deleted, and **Manual Mode** (`/ec --manual`, `/ec --scan`, `/ec --next`)!
🎭 **Inner Entity (`v3.0.0`):** Pure Modular Minds engine (`Inner Entity [ON|OFF]` in `SysConfig`), `6B` NPC list auto-respawn, duplicate/lore collision guards, and bundled `aid-getopt` `v1.2.0`.

🔗 **Repositories:**
• https://github.com/viosca/aid-modules
• https://github.com/viosca/Entity-Cards
• https://github.com/viosca/Inner-Entity
```

---

## Part 4: Latest Release Update (`/ie --add`, `--think`, `--cancel`)

```markdown
🎭 **Inner Entity (`Ver.3_0_0-IE [minds]`) — Quick-Add & Thought Queuing Update**

A new update is live on AI Dungeon and GitHub!

### 🌟 What's New:
• **Register NPCs In-Game (`/ie -a`, `--add`):** Run `/ie -a "Charlie"` (or `/is`) to add an existing Story Card character straight to `Inner Entity [ON]` without editing the config card manually (requires an existing Story Card for that character).
• **Cue Immediate Thinking (`-t`, `--think`):** Run `/ie -a "Charlie" --think` or `/ie --think "Charlie"` to initialize their `Brain` card right away and queue a forced thought on the very next turn (bypassing mention lookback and chance rolls).
• **Cancel Queued Thoughts (`--cancel`, `--abort`):** Run `/ie --cancel` (or `--abort`) if you change your mind before the next turn.
• **Clean Story Context & `stop` Fix:** Fixed `stop is not defined` on `/ie` command turns in `context`, and `/ie` commands/outputs are now automatically scrubbed from `Recent Story:` so the story LLM never reacts to them.

🔗 **GitHub:** https://github.com/viosca/Inner-Entity
```
