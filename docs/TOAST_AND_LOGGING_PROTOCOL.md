# AID Toast & Structured Logging Protocol

This document records the lightweight cross-slot protocol for structured `state.message` toasts across **Inner-Entity (IE)**, **Entity-Cards (EC)**, **AID-Modules (AM)**, and **AID-QoL-Tool**.

---

## 1. Wire Format

```text
<MODULE>::<OP>::<SUBJECT>::<MESSAGE>
```
*(Or `<MODULE>::<OP>::<MESSAGE>` when there is no character/entity subject. Multiple events in a single turn are joined with `\n`.)*

### Examples
- **Inner-Entity (`IE`):**
  - `IE::THGT::Charlie::I saw the red speck when Detective Miller examined the casing.`
  - `IE::RENM::Charlie::old_key -> new_key`
  - `IE::FRGT::Charlie::old_key`
- **Entity-Cards (`EC`):**
  - `EC::PROG::Elena::50%`
  - `EC::COMP::Elena::Compressed memories`
  - `EC::GEN::Elena::Added (Person)`
  - `EC::ERR::Upstream error`
  - `EC::INFO::Generating card for "Molly"`
- **AID-Modules (`AM`):**
  - `AM::CSCP::slot-2::Yielded capability`

### Parsing in `AID-QoL-Tool`
`PopupLogModule` captures native AI Dungeon toasts (`category: 'aid'`) and can match structured lines with:
```js
/^([A-Z0-9_-]+)::([A-Z0-9_-]+)::(?:([^:]+)::)?(.+)$/
```
This allows filtering by module (`IE`, `EC`, `AM`), by operation (`THOUGHT`, `RENAME`, `FORGET`, `GEN`), or rewriting lines for display while hiding raw DOM popups.

---

## 2. Cross-VM `state.message` Coexistence Protocol

In AI Dungeon, `globalThis` is isolated per Script Manager slot and per hook VM, while **`state`** is shared across all slots and hooks. Scripts coordinate `state.message` using two shared keys on `state`:

- `state._aid_toast_turn` — `info.actionCount` of the turn that last wrote `state.message`.
- `state._aid_toast_last` — last `state.message` string written via this protocol.

### Write Rules
1. Determine `turn = Number.isFinite(info?.actionCount) ? info.actionCount : -1`.
2. Check whether `state.message` already has content from another script on this turn:
   - `sameTurn = (turn !== -1) && (state._aid_toast_turn === turn)`
   - `hasForeign = existingMsg.trim() !== "" && (sameTurn || existingMsg !== state._aid_toast_last)`
3. If `hasForeign`: append only lines not already present in `existingMsg` (prevents duplicates on Retry) with `\n`.
4. Otherwise: set `state.message = toastText`.
5. Update `state._aid_toast_turn = turn` (if `turn !== -1`) and `state._aid_toast_last = state.message`.

---

## 3. Architectural Decision: Protocol Over Separate Library

We intentionally kept this as a lightweight shared `state` protocol rather than:
- Putting it in `aid-getopt` (which is strictly a CLI option parser / router), or
- Creating a dedicated `aid-logger` / `aid-common` repository & submodule for ~20 lines of code.

**When to revisit and extract `aid-logger` / `aid-common`:**
If/when we implement `fd0`–`fd3` stream redirection (`--raw` / `--cooked`, `>&2`, `>&3`), unified `Debug Log` card writing, and shared `loadCSCP()` / `SysConfig` helpers together.
