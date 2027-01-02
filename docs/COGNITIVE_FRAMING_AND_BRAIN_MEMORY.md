# Cognitive Metaphor Framing & Brain Memory Management in Inner-Entity

`Inner-Entity` (`v3.3.0`) introduces two complementary upgrades for long-running character minds:
1. **Configurable Brain Memory Caps (`maxBrainChars`) with recency-preserving FIFO eviction**, preventing `Brain` cards from bloating on 16K–128K contexts.
2. **A Pluggable Cognitive Framing Engine (`ie.frames` / `ie.senses`)** that **draws on and tries to implement practical ideas from the science of cognitive linguistic metaphor**—giving NPCs compact, consistent ways to perceive scenes, distill memories, and hold competing beliefs without stealing extra `Continue` turns.

> **Honest Scope Note:** `Inner-Entity` does not claim to be a formal cognitive-science simulation. It adapts practical concepts from cognitive linguistics into lightweight, toggleable prompt hints and data-driven `SysDict` packs that work reliably inside AI Dungeon's token and 16 MB sandbox budgets.

---

## 1. Cognitive Linguistics Foundation & References

Human thought rarely stores raw chronological transcripts. Instead, we compress experience through **embodied sensory anchors**, **conceptual metaphors** (mapping familiar physical domains onto abstract situations), and **parables** (projecting a memorable episode onto new events).

`Inner-Entity`'s framing engine draws on four foundational works:

* **George Lakoff & Mark Johnson — [*Metaphors We Live By*](https://press.uchicago.edu/ucp/books/book/chicago/M/bo3637992.html)** (1980, University of Chicago Press)  
  Conceptual metaphors aren't mere literary decoration—they are *source-domain → target-domain mappings* whose inferential structure guides perception and reasoning (e.g., framing trust as a `ledger` brings debts, tallies, margins, and default into scope all at once).
* **George Lakoff & Mark Turner — [*More than Cool Reason: A Field Guide to Poetic Metaphor*](https://press.uchicago.edu/ucp/books/book/chicago/M/bo3646028.html)** (1989, University of Chicago Press)  
  Demonstrates how poetic metaphors build on everyday conceptual mappings—extending, elaborating, questioning, and composing them into vivid, emotionally resonant models of character and world.
* **George Lakoff — [*Moral Politics*](https://press.uchicago.edu/ucp/books/book/chicago/M/bo24937739.html)** (University of Chicago Press)  
  Source of the **`strict_father`** (discipline, self-reliance, clear rules, firm consequences) and **`nurturant_parent`** (empathy, care, mutual responsibility, healing harm) moral models—including how individuals can be *biconceptual*, holding both in tension depending on context.
* **Mark Turner — [*The Literary Mind*](https://en.wikipedia.org/wiki/The_Literary_Mind)** (1996, Oxford University Press)  
  Frames **parable**—the projection of one small, embodied narrative schema onto another—as a fundamental tool of everyday thought and memory compression.

### Foundational ("Granddaddy") Metaphors: Container & Conduit
Beneath the richer narrative frames sit two foundational image schemas that shape both everyday speech and software engineering:

* **The Container Metaphor** (Lakoff & Johnson — *in–out* image schema: interior, boundary, exterior)  
  We instinctively treat abstract states, categories, and organizations as physical vessels with an inside, a wall, and an outside (*"in trouble," "bottled up," "out of bounds," "inside the circle"*). That same schema maps directly onto core programming syntax and our Story Card architecture:
  - **`{}`** — lexical scopes, code blocks, and objects/maps that *hold* bindings or properties behind a visible boundary.
  - **`[]`** — ordered containers (arrays/lists) with capacity, bounds, `push`/`pop`, and overflow.
  - **`struct.member`** — container-access / part–whole projection: reaching *into* a bounded composite record to retrieve a named piece inside it.
  - **Story Cards** — `Brain` cards (bounded containers of NPC memory) and `SysDict` packs (modular containers of rules and frames).
* **The Conduit Metaphor** (Michael Reddy, 1979 — highlighted in *Metaphors We Live By*)  
  Frames communication as a physical pipeline: *ideas are objects*, *words/packets are containers*, and speaking means *sending* those containers down a channel to be *unpacked* on the other end (*"put it into words," "get the idea across," "unpack that thought"*). It is the exact intuition behind function parameters/returns, message buses, pipes, and **`AID-Stdio` FD redirections** (`>toast`, `>card`).

Crucially, these structures are not optional ornaments — they are **inherent in our language**, forming the scaffolding that human thought is built upon. They are **inescapable**: humans carry them through embodied experience and language, and LLMs — trained across the breadth of human language — absorb them as an equally deep, ingrained foundation. Without this metaphorical **"chunking,"** neither humans nor LLMs could reason at all; we would be lost in a universe of raw data and information overload. Compressing experience into structured metaphorical chunks is what makes reasoning possible in the first place.

### Why Conceptual Metaphor Works as LLM Compression
- **Dry summary (~180 chars):** *"Marcus cheated me twice on supply deliveries at the harbor. He was polite about it, so I no longer trust him and will refuse to give him credit in the future."*
- **Anchored metaphor (~105 chars):** `marcus_debt: "A gilded scale still cheats the buyer—Marcus shorted me twice at the docks; never front him coin again."`

Because LLMs already know the full entailment structure of the source domain (*gilded scale*, *ledger*, *triage*, *seamanship*), **one concise anchored metaphor unpacks into dozens of consistent micro-behaviors** across dialogue, caution, and body language—while the **anchor guardrail** (*"Keep concrete names/facts intact"*) prevents metaphor drift from erasing who did what.

---

## 2. Brain Memory Management & 128K Safety

### Why Percentage Caps Alone Overflow
Originally, `Inner-Entity` (inherited from Inner Self's 2K–4K era) only considered a `Brain` card `constrained` when it exceeded `30%` of the active context length:

| Context Length | Approx. Prompt Chars | `30%` Cap (per NPC) |
| :--- | ---: | ---: |
| **4K** | ~16,000 chars | ~4,800 chars |
| **8K** | ~32,000 chars | ~9,600 chars |
| **16K** | ~64,000 chars | ~19,200 chars |
| **32K** | ~128,000 chars | ~38,400 chars |
| **128K** | ~512,000 chars | **~153,600 chars** |

Because AI Dungeon enforces a **16 MB V8 `isolated-vm` heap cap per script hook** and loads the entire `storyCards` array into every hook, uncompressed `Brain` cards across 10–20 NPCs can silently consume megabytes on long 32K–128K adventures.

### How `maxBrainChars` + Hard FIFO Eviction Solves It (Zero Stolen Turns)
1. **Effective soft cap:** `effectiveCap = (maxCap > 0) ? Math.min(percentBudget, maxCap) : percentBudget` (default global `MAX_BRAIN_CHARS: 4000`, `0` = percent-only, valid range `800..30000`).
2. **Incremental in-turn maintenance:** Below `effectiveCap`, untouched memories stay exact. Once above `effectiveCap`, `IE` marks the brain `constrained` on normal thought turns—nudging the LLM to overwrite/consolidate a related key or emit `(delete key_name_to_forget)` with **no extra `Continue` turns**.
3. **Recency-preserving hard FIFO ceiling:** When `IE` itself commits an AI operation:
   - Overwritten keys move to the end of insertion order so actively maintained or distilled frames stay protected.
   - If the LLM ignores `(delete ...)` and serialized `description.length` exceeds `hardCap = Math.max(maxCap + 500, Math.round(maxCap * 1.25))`, oldest untouched keys are evicted until the card fits.
   - **Manual edits are never clobbered:** FIFO eviction never runs on `editHold` turns or turns with 0 AI operations.

*(Why not rewrite the entire brain on every thought turn? Regenerating the whole brain each turn eats hundreds of output tokens and causes "telephone game" drift where sharp facts degrade into vague mush. Incremental consolidation once over cap keeps memories sharp and bounded.)*

---

## 3. Pluggable Cognitive Framing Engine

### Zero-Setup Auto-Seeding
On Turn 1, `Inner-Entity` automatically seeds **`Dict: IE Cognitive Frames`** (`type: "SysDict"`, `keys: ""`, `priority: 15`, `mode: merge`) from `frames-core.md` (embedded at build time). No copy-pasting required!
- Toggle `[OFF]` in the card title to disable it (never duplicated).
- Delete it and run **`/ie --packs`** to restore it anytime.
- **0 tokens when off:** Global default `Cognitive framing: off` injects nothing into `<SYSTEM>`.

### Built-In Channels (Auto-Seeded)
- **8 Embodied Sensory Channels (`ie.senses`):**  
  `visual`, `auditory`, `tactile`, `olfactory`, `gustatory`, `kinesthetic`, `somatic`, `spatial`
- **23 Universal Conceptual Metaphor Frames (`ie.frames`):**
  - *Structural & Everyday:* `ledger`, `hearth`, `hunt`, `war`, `weather`, `garden`, `theater`, `game`, `journey`, `architecture`, `music`, `law`, `trade`, `river`, `fire`, `clockwork`
  - *Moral Models (Lakoff):* `strict_father`, `nurturant_parent`
  - *Orientation (Benevolence ↔ Malevolence):* `stewardship`, `mercy`, `dominion`, `spite`, `opportunism`

### Stacking Optional Domain & Genre Packs (`priority: 40–50`)
Add any optional `SysDict` packs from [`aid-stdio/examples/dict-packs/`](https://github.com/viosca/aid-stdio/tree/main/examples/dict-packs) (69 total frames across all 9 starter packs):
- `frames-medical.md` (`anatomy`, `triage`, `contagion`, `surgery`, `convalescence`, `toxin`)
- `genre-fantasy.md` (`alchemy`, `covenant`, `loom`, `forge`, `omen`, `wilds`)
- `genre-historical.md` (`anatomy`, `seamanship`, `court`, `forge`, `lineage`, `harvest`)
- `genre-horror-noir.md` (`decay`, `labyrinth`, `casefile`, `shadow`, `parasite`, `undertow`)
- `genre-modern.md` (`market`, `network`, `litigation`, `traffic`, `headline`, `contract`)
- `genre-scifi.md` (`signal`, `machinery`, `orbit`, `telemetry`, `firewall`, `ecosystem`)
- `genre-wasteland.md` (`scavenge`, `frontier`, `rust`, `water`, `caravan`, `bunker`)
- `genre-isekai-litrpg.md` (`system`, `raid`, `craft`, `aggro`, `economy`, `boss`)

### Composition, Precedence & Cognitive Dissonance
Characters rarely think through a single lens. `Inner-Entity` supports an **ordered precedence list** (up to 3 frames + 3 senses), formatted tightly as:
```text
- Framing — Primary: anatomy (…); Secondary: hearth (…). Senses: auditory (…) > somatic (…). Keep concrete names/facts intact.
```
- **Frame × Orientation:** The same domain flips by orientation (`dominion, ledger` = predatory usurer; `stewardship, strict_father` = demanding protector; `mercy, triage` = compassionate doctor forced into hard cuts).
- **Natural Cognitive Dissonance:** Pairing opposing frames (`strict_father, nurturant_parent`, `ledger, covenant`, `war, garden`)—or pairing a rationalizing frame with `somatic` perception—gives the LLM room to hold tension and rationalize across turns instead of flipping personality instantaneously.

---

## 4. Configuration (3-Tier Inheritance)

Settings resolve from lowest to highest priority, keeping unedited `Brain.keys` completely clean:

1. **Global Default** on `Inner Entity [ON]` (`SysConfig`):
   - `> Max brain size (characters, 0 = off): 4000`
   - `> Cognitive framing (off, constrained, always): off`
2. **Character's Normal Story Card** (`Notes` takes precedence over `Entry` — no JSON editing required):
   ```yaml
   frames: anatomy, hearth
   senses: auditory, somatic, visual
   max_brain: 6000
   ```
3. **Explicit `Brain` Card `keys` JSON / Slash Commands:**
   ```json
   { "agent": "Dr. Elena", "percent": 30, "maxChars": 6000, "frames": ["anatomy", "hearth"], "senses": ["auditory", "somatic"] }
   ```

### Related `/ie` Commands
| Command | Purpose |
| :--- | :--- |
| `/ie --framing [off\|constrained\|always]` | Toggle global framing mode (`off` = 0 tokens; `constrained` = only when brain is full; `always` = every thought) |
| `/ie --max-brain [name] <chars>` | Set global or per-NPC max brain size (`0` = percent-only; `800–30000`) |
| `/ie --frame "<name>" <list\|auto\|off>` | Set per-NPC ordered metaphor frames (saved to `Brain.keys`) |
| `/ie --sense "<name>" <list\|auto\|off>` | Set per-NPC ordered sensory priority (saved to `Brain.keys`) |
| `/ie --packs` | Re-seed `Dict: IE Cognitive Frames` if deleted |
| `/ie -i` | Show `Max Brain Chars`, `Cognitive Framing`, and loaded frame/sense/pack counts |

---

## Related Documentation
- [Entity Ecosystem Guide — How the Modules Play Together](https://github.com/viosca/aid-modules/blob/main/docs/ENTITY_ECOSYSTEM_GUIDE.md)
- [Dynamic Slot Management & Graceful Degradation Guide](DYNAMIC_SLOT_MANAGEMENT_GUIDE.md)
- [Cross-Slot Protocol (CSCP) Guide](CROSS_SLOT_PROTOCOL.md)
