# Changelog

All notable changes to **Inner-Entity** are documented in this file.

## [Unreleased]
### Added
- **Shell FD Redirections & `AIDStdio`:** Synced `aid-getopt` (`453fe4d`), migrated to shared `AIDStdio` (`library-aid-stdio.js`), and wired FD redirections (`0>null`, `>toast`, `>toast(actor)`, `>llm`, `>-toast`, `>+action`, `2>null`, `>>card`, `4>card`) on `/ie` and `/is`, with dedicated unit, multi-VM, and live tests (`76d6c89`, `51ddd26`).
- **Multiplayer Player Exclusion & Scoped Toasts (`AIDMp`):** Added 4-point `isPlayerCharacter` exclusion (config/interop/triggers/commands) and actor-scoped `/ie` toast routing.
- **Generic CSCP Interop Port & Dec 20 Ecosystem Guards:** Added `InteropPort` (`HandoverAdapter` + `cscp-interop`) for `turnHold` and `foreignPatterns` coordination (`c788173`), Dec 20 mind-engine `standDown` (`Inner Self v4` / `Animus v2`) and protected card regexes (`Neme.sys v2`, `Mundus`, `Stats`, `Return by Death`), plus live `@a_yapper` card-gen regression (`run_yapper_cardgen.js`).
- **Config, Matching & Safety Enhancements:**
  - Added flexible `[-*>]` config prefixes and `-Name` exclusion in `parseAgentEntries()`.
  - Added `NFD` accent folding (`foldAccent`) across trigger scoring, scene presence, and `/ie --think` resolution (`Élodie` ↔ `Elodie`).
  - Added routine filler-input skip (`isRoutineFillerInput`, bypassed by `/ie --think`).
  - Added generic `[Sealed]` line and `[Sealed]`-card entry stripping in `onModelContext` / trigger scanning.

### Fixed
- **Scrubber, `allowAiTurn` & Live Regression Alignment:** Fixed `onModelContext` scrubber regex order (multi-line `/IE ... ->` before single-line `/ie`), prevented `Inner-Entity` from treating its own `allowAiTurn` as a foreign lock, aligned `run_cascade.js` `holdTurn` (`t2Turn + 2`), and isolated `run.js` Optimized Context Brain-card and FD checks onto clean draft adventures (`256f39a`).

## [3.2.0] — 2026-12-13
### Added
- **Scene-Presence Trigger Filtering (`SCENE_PRESENCE_FILTER`, `/ie --scene [on|off]`):**
  - Added clean-room `evaluateScenePresence()` and `classifySentenceForAliases()` to skip hearsay, written-note mentions, negated presence, and departed NPCs during lookback scoring (bypassed for `/ie --think` forced thoughts).
  - Added decoupled `#5` interop extension seams (`shouldHoldTurn`, `getSuppressedAgents`, `preserveMatchers`).
- **`Name (Alias1, Alias2)` Parsing (`ALIAS_PARSING`, `/ie --aliases [on|off]`):**
  - Added balanced-parenthesis `parseAgentEntries()` / `formatAgentEntry()`, player-name collision exclusion, non-inflating span-deduped alias scoring, `/ie --think <alias>` resolution, and full `IS.configBackup` `6B` respawn parity.
- **Output & Split-Thought Cleanup (`SANITIZE_OUTPUT`, `/ie --sanitize [on|off]`):**
  - Added pre-`BLOCK PARSER` `mendSplitThoughts()`, leaked `<SYSTEM>` / `THOUGHT FOR` / `# ...'s brain and inner self:` header stripping in output sanitization, and `IS.storyless` tracking.
- **Hook Error Ring Buffer (`DIAGNOSTIC_ERROR_LIMIT`, `/ie -i`):**
  - Added `recordHookError()` keeping the last 5 hook errors in `state.InnerSelf.hookErrors`, surfaced in `/ie -i` alongside `Scene Presence`, `Output Sanitize`, `Alias Parsing`, and `Scene Filtered` reasons.
- **Docs & Testing:** Added [TEST_RESULTS.md](TEST_RESULTS.md) and an explicit unminified/unobfuscated MIT open-source section in [README.md](README.md).

## [3.1.0] — 2026-12-13
### Added
- **Structured Brain-Op Toast Protocol (`IE::<OP>::<char>`):**
  - Added `TOAST_BRAIN_OPERATIONS`, `/ie --toast [ops]`, `aidFormatToast`/`aidEmitToast`, and shared `state._aid_toast_turn` protocol (`docs/TOAST_AND_LOGGING_PROTOCOL.md`) with short 4-char tags (`THGT`, `RENM`, `FRGT`) (`c2d7bdb`, `771a2d9`, `9ffce79`, `9357afc`).
- **In-Game NPC & Thought Controls:**
  - Added `/ie --add`, `--think`, `--cancel`/`--abort`, and Story-mode context command scrubbing (`4b4809b`, `a0bcfed`, `862bbae`, `2a3b1e8`).
- **Live Regression Harness:** Migrated unit tests to `aid-testlib/unit` and added `unittest/live/run.js` (`ead44ed`).

### Fixed
- **Say-Mode Trailing Quotes:** Restored Say-mode merged trailing quotes and updated `aid-getopt` submodule (`5136fda`).

## [3.0.0] — 2026-12-02
### Added
- **Pure Modular Minds v3.0.0 (`ff95b2f`, `a780aae`):**
  - Pure modular `Inner Entity` Minds build with persistent **SysConfig** / **SysTask** cards, 6B NPC respawn, and **CSCP v1.2** turn arbitration.
  - Bumped `aid-getopt` submodule to `v1.2.0` (`c7b1e21`).
- **Docs & Assets:** Added `AID_DESCRIPTION.md`, `DISCORD_ANNOUNCEMENT.md`, Dynamic Slot Management & Graceful Degradation guide, and hero banner (`5e2f9ac`, `dcd17c5`, `16f54e7`, `54089a9`).

## [2.8.0] — 2026-11-21
### Added
- **Output-Hook CLI & CSCP Multi-VM Coordination:**
  - Delivered `/ie` commands via output hook while preserving the input prompt (`13f6a82`).
  - Implemented **CSCP v1.1.0** capability yielding, StoryCard DLL loader, and multi-VM test suite (`fc56011`, `437f5e5`, `5581344`).
  - Added double-engine collision guard, mid-adventure self-healing, `[all-in-one]` flavor labeling, and cross-VM thought suppression during card generation (`d4f2931`, `6e2f0c1`, `3a868fa`, `c860ff0`).
