# Modular Ecosystem Execution Flow & Lifecycle Guide 🔄

This document details the turn lifecycle, state transitions, and execution waterfall across the **3-Slot Pure Modular CSCP v1.2** architecture in AI Dungeon:

```text
Slot 1: AID-Modules   (jHwEbn7_bYGC, v1.2.0 — CSCP Bus & Slot Reconciler)
  ↓
Slot 2: Entity-Cards  (05_w3s9zrrvt, v3.0.0 — NER/Classic Cards + Built-in aid-getopt)
  ↓
Slot 3: Inner-Entity  (bL_qS9DsI5wI, v3.0.0 — Pure Minds + Built-in aid-getopt)
```

> Each Script Manager slot runs in its own **isolated QuickJS VM** per hook (`onInput`, `onModelContext`, `onOutput`). Slots 2 & 3 can sit in either order, and both work standalone in 1-slot Solo mode with `aid-getopt` `v1.2.0` built in—no `AID-Getopt` slot is needed.

---

## 1. High-Level Turn Lifecycle

AI Dungeon executes scripts sequentially across slots in four phases per turn:

```mermaid
stateDiagram-v2
    [*] --> Idle : Adventure Initialized

    state "Phase 1: Input Hook" as InputPhase {
        Idle --> InputRouting : Player Action (Do / Say / Story / Author)
        InputRouting --> CommandHandled : [Slash command matched & CSCP claimCommand()]
        InputRouting --> StoryInputAccepted : [Standard story prose]
    }

    state "Phase 2: Context Hook" as ContextPhase {
        CommandHandled --> PromptReady : [Short-circuit via stop/message if applicable]
        StoryInputAccepted --> CheckLocks : Inspect CSCP Turn Arbitration (claimTask)
        CheckLocks --> EntityTaskPrimed : [EC claims card-generation]
        CheckLocks --> ThoughtTaskPrimed : [IE claims npc-thought, no foreign lock]
        EntityTaskPrimed --> PromptReady
        ThoughtTaskPrimed --> PromptReady
        CheckLocks --> PromptReady : [No tasks active]
    }

    state "Phase 3: Model Inference" as InferencePhase {
        PromptReady --> LLM_Inference : Send context to story model
        LLM_Inference --> RawOutputReceived : Completion returned
    }

    state "Phase 4: Output Hook" as OutputPhase {
        RawOutputReceived --> LoreCardParsing : [EC processes YAML/AC if active & unlocked]
        LoreCardParsing --> BrainCardParsing : [IE processes NPC thought if unlocked]
        BrainCardParsing --> StoryRendered : Narration & badges prepared
    }

    StoryRendered --> Idle : Output displayed to player
```

---

## 2. Phase 1: Input Hook & Bundled Getopt Routing

In Phase 1, each slot inspects the raw player input in its own VM:
- **Slot 1 (`AID-Modules`):** Hydrates CSCP v1.2 into `System Modules [ON]` (`SysConfig`), runs `[Disabled]` slot reconciliation on Turn 1 / slot toggles, and handles `/aid-modules` commands (`cscp.claimCommand("/aid-modules")`).
- **Slot 2 (`Entity-Cards`):** Uses bundled `aid-getopt` `v1.2.0` (`ungetopt`) to unwrap 3rd-person quotes (`> You say, "/ec -vh"`) and parse `/ec` / `/ac` commands (`cscp.claimCommand("/ec")`). Sets `state.message` and passes banner text downstream.
- **Slot 3 (`Inner-Entity`):** Uses bundled `aid-getopt` `v1.2.0` to unwrap quotes and parse `/ie` / `/is` commands (`cscp.claimCommand("/ie")`), ignoring upstream `/ec` or `/aid-modules` banners safely.

*(No script claims bare `/help`, avoiding collisions with third-party scenario commands.)*

---

## 3. Phase 2: Context Hook & CSCP v1.2 Turn Arbitration

When normal story input enters `onModelContext(text, stop)`:
1. If an upstream third-party script already set `stop === true`, downstream slots respect `stop` and defer background generation.
2. **Entity-Cards** scans for pending card continuations/manual `/ec` requests (priority `20`) or cooldown `0` candidates (priority `10` in `auto` mode; skipped in `manual` mode until `/ec --next`). It claims the turn lock with `cscp.claimTask("card-generation", { slotUid, moduleName: "entity-cards", priority })`.
3. **Inner-Entity** checks `cscp.isForeignCommand(myUid)` and `cscp.isForeignTask(myUid)` (plus fallback `[AC_EVENT_ACTIVE]` / task-card checks when `AID-Modules` isn't loaded). If another slot holds the turn lock, Inner-Entity suppresses NPC thought generation for that turn cleanly so background monologues never corrupt a card workpiece.
4. Otherwise, Inner-Entity scores NPC mentions (`3:1` narration-to-dialogue weight), claims `cscp.claimTask("npc-thought", { priority: 10 })`, and primes its `SysTask` card (`Inner Entity Task — do not edit`) when Optimized Context prompt caching is active.

---

## 4. Phase 4: Output Hook & `SysConfig`/`SysTask` Persistence

In `onOutput(text)`:
- If another slot claimed the command or task lock on the current `turnKey` (`cscp.isForeignCommand` / `cscp.isForeignTask`), or if an upstream slash-command banner is present, the yielded slot returns `text` untouched.
- Otherwise, `Entity-Cards` extracts generated YAML (`Person`, `Location`, `Organization`, `Thing`, `Event`) and updates Story Cards, while `Inner-Entity` parses generated NPC reflections into Brain cards and formats `🎭` thought badges.
- Any `SysConfig` card accidentally deleted mid-adventure is automatically respawned on the next turn from saved state (including templates/triggers and Inner-Entity's configured NPC list).

---

## 5. Cross-Slot Shared Surfaces (Isolated VMs)

| Surface / Channel | Scope | Managed By | Purpose |
| :--- | :---: | :--- | :--- |
| **`System Modules [ON]` (`SysConfig`)** | Persistent (`storyCards`) | Slot 1 (`aid-modules`) | Hosts CSCP v1.2 DLL frame + shared slot registry, turn locks, and `[Disabled]` reconciler state. |
| **CSCP Turn Arbitration (`packet.cmd` / `packet.task`)** | Turn-scoped (`turnKey`) | CSCP v1.2 clients | Prevents concurrent VMs from fighting over `/commands`, card generation, or NPC thoughts on the same turn. |
| **`storyCards` (`SysConfig` & `SysTask`)** | Persistent (`storyCards`) | Slots 1, 2, 3 | Keeps settings (`[ON]`/`[OFF]`/`[Disabled]`) and transient prompt-cache tasks clean and isolated from lore tabs. |
| **`text` & `stop` Waterfall** | Per-hook (`input`/`context`/`output`) | AI Dungeon Host | Passes command banners and upstream `stop` signals sequentially across isolated VMs. |
