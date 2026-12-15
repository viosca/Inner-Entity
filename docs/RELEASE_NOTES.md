# Release Kit — Inner Entity (Minds) (`v3.2.0`)

> Scenario ID: [`bL_qS9DsI5wI`](https://play.aidungeon.com/scenario/bL_qS9DsI5wI)  
> Every field below is placed in a fenced code block for one-click copying.

---

## 1. Scenario Title
```text
Inner Entity (Minds)
```

## 2. Scenario Description
```text
Pure modular autonomous character minds, scene-presence filtering, alias parsing, output sanitization, IE::<OP> toasts, shell FD redirections, and CSCP v1.2 InteropPort (v3.2.0)
```

---

## 3. AI Dungeon Publish Modal (`updateTier: STANDARD`)

### Update Title
```text
v3.2.0 — Scene-Presence Filtering, Alias Parsing, FD Redirections & CSCP InteropPort
```

### Update Body
```markdown
• Scene-Presence Trigger Filtering (`/ie --scene [on|off]`): skips hearsay, written notes, negated presence, and departed NPCs during lookback scoring.
• `Name (Alias1, Alias2)` Parsing (`/ie --aliases [on|off]`): balanced-parenthesis alias matching, span-deduped scoring, and `/ie --think <alias>`.
• Output Sanitization (`/ie --sanitize [on|off]`): repairs split thoughts and strips leaked prompt headers.
• Shell FD Redirections (`0>null`, `>toast`, `>llm`, `>-toast`, `>+action`, `2>null`) on `/ie` and `/is`.
• Structured `IE::<OP>::<char>` toasts and generic CSCP `InteropPort` (`HandoverAdapter` + `cscp-interop`) for 3rd-party script coexistence.
```

---

## 4. Discord Announcement (< 2,000 chars)
```markdown
🎭 **Inner Entity (Minds) v3.2.0 Released**

**What's New:**
• **Scene-Presence Filtering (`/ie --scene [on|off]`):** Skips hearsay, written notes, negated presence, and departed NPCs during lookback scoring.
• **`Name (Alias1, Alias2)` Parsing (`/ie --aliases [on|off]`):** Span-deduped alias scoring and `/ie --think <alias>`.
• **Output Sanitization (`/ie --sanitize [on|off]`):** Repairs split thoughts and strips leaked prompt/system headers.
• **Shell FD Redirections (`0>`, `>`, `2>`):** Route `/ie` and `/is` commands with `0>null`, `>toast`, `>llm`, `>-toast`, `>+action`, or `2>null` (`AID-Getopt v1.2.1` bundled).
• **Structured `IE::<OP>::<char>` Toasts & Generic CSCP `InteropPort`:** Coexists cleanly with `Entity Cards` and 3rd-party modules (`NEMESIS`, `STATS`, etc.).

🔗 **GitHub:** https://github.com/viosca/Inner-Entity
```

---

## 5. Reddit Post

### Reddit Title
```text
[Release] Inner Entity (Minds) v3.2.0 — Scene-Presence Filtering, Alias Parsing, Shell FD Redirections & CSCP InteropPort
```

### Reddit Body
```markdown
**Inner Entity (Minds) v3.2.0** is now live!

### What's New
* **Scene-Presence Trigger Filtering (`/ie --scene [on|off]`):** Skips hearsay, written notes, negated presence, and departed NPCs during mention lookback scoring (bypassed for `/ie --think`).
* **`Name (Alias1, Alias2)` Parsing (`/ie --aliases [on|off]`):** Balanced-parenthesis alias matching, non-inflating span-deduped scoring, `/ie --think <alias>`, and `6B` config respawn parity.
* **Output & Split-Thought Sanitization (`/ie --sanitize [on|off]`):** Mends split thoughts and strips leaked `<SYSTEM>` / `THOUGHT FOR` headers.
* **Shell FD Redirections (`aid-getopt v1.2.1` bundled):** Supports `0>null`, `>toast`, `>llm`, `>-toast`, `>+action`, and `2>null` on `/ie` and `/is`.
* **Structured `IE::<OP>::<char>` Toasts & Generic CSCP `InteropPort`:** Shared `state._aid_toast_turn` toast emission and `HandoverAdapter` + `cscp-interop` for 3rd-party script coexistence (`NEMESIS`, `STATS`, etc.).

🔗 **GitHub (MIT, unminified):** https://github.com/viosca/Inner-Entity
```
