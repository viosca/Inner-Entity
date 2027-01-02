// ============================================================================
//
//                             USE THIS VERSION
//
//                      Inner Entity Minds (Ver.3_4_0)
//
//   Build Generation: 2027-01-02 07:09:50 UTC
//   Git Commit:       fc5775c
//   Submodules:       AID-Getopt: 96a90ca
//   Engine Flavor:    Minds (Pure Modular Character Cognition, CSCP v1.2)
//
//   Paste this whole file as your ENTIRE "Library" tab. Replace what is there,
//   do not add to it. If an older copy is left anywhere below,
//   JavaScript silently lets the later copy win and this one never runs.
//
//   Pair with standalone Entity-Cards & AID-Modules in AI Dungeon's Script
//   Manager to combine character minds with structured Named Entity Recognition.
//
//   To confirm this version is live, the "Inner Entity [ON|OFF]" card's first
//   line reads: === Inner Entity build Ver.3_4_0 ===
//
// ============================================================================

// Your "Library" tab should look like this

// Shared command help text used by both `/ie -h` and AID_MODULES registration
const IE_HELP_TEXT =
    "Inner Entity Commands:\n" +
    "  /ie --on, --enable          Enable Inner Entity\n" +
    "  /ie --off, --disable        Disable Inner Entity (clears queued thoughts)\n" +
    "  /ie --alias <name|reset>    Set runtime short alias (canonical /inner-entity stays active)\n" +
    "  /ie -a, --add <name> [-t] [-f] Add NPC (Story Card or PE; -f forces, -t cues)\n" +
    "  /ie -t, --think <name>      Cue immediate thought formation on next turn\n" +
    "  /ie --cancel, --abort       Cancel a queued --think request\n" +
    "  /ie --toast [ops]           Set/toggle brain-op toast (off|thought|rename|forget|all)\n" +
    "  /ie --max-brain [name] <n>  Set global or per-NPC max brain chars (0 = off)\n" +
    "  /ie --framing [mode]        Set cognitive framing (off|constrained|always)\n" +
    "  /ie --frame <name> <list>   Set NPC metaphor frames (or auto|off)\n" +
    "  /ie --sense <name> <list>   Set NPC sensory priority (or auto|off)\n" +
    "  /ie --packs                 Re-seed core SysDict framing pack if missing\n" +
    "  /ie --scene [on|off]        Toggle scene-presence trigger filtering\n" +
    "  /ie --sanitize [on|off]     Toggle split-thought & prompt-leak output cleanup\n" +
    "  /ie --aliases [on|off]      Toggle Name (Alias1, Alias2) config parsing\n" +
    "  /ie -s, --status, --list    List active simulated character minds & thoughts\n" +
    "  /ie -i, --info, --diag      Display cognitive engine diagnostics\n" +
    "  /ie -c, --characters        List configured scenario NPCs\n" +
    "  /ie -v, --version           Show script build version & git hash\n" +
    "  /ie -h, --help              Show command help";

// Build identifier for the Optimized Context patch. Printed on the
// "Inner Entity [ON|OFF]" card and on the task card, so the version that is
// actually running can be read off a screenshot instead of inferred.
globalThis.INNER_ENTITY_BUILD = "Ver.3_4_0";
globalThis.INNER_ENTITY_BUILD_TIME = "2027-01-02 07:09:50 UTC";
globalThis.INNER_ENTITY_FLAVOR = "minds";
globalThis.INNER_ENTITY_GIT_HASH = "fc5775c";
try { const _getHelpText = () => { try { const d = globalThis.AIDDict; const sc = typeof storyCards !== "undefined" && Array.isArray(storyCards) ? storyCards : []; const m = d && typeof d.getMap === "function" ? d.getMap("ie.ui", { storyCards: sc, lowercase: false }) : null; if (m && typeof m.help === "string" && m.help) return m.help; } catch (_) {} return IE_HELP_TEXT; }; const _helpText = IE_HELP_TEXT; const _diagText = "Inner Entity Ver.3_4_0 [minds] (fc5775c)"; const _iem = { name: "inner-entity", version: "3.4.0", flavor: "minds", gitHash: "fc5775c", buildTime: "2027-01-02 07:09:50 UTC", author: "Randy Viosca (@Random_Variable) & LewdLeah", description: "Character mind simulation, monologues, and personality tracking", prefix: "/ie", aliases: ["/is"], configCards: ["Inner Entity"], helpSummary: "NPC mind simulation, internal monologues, and cognitive state", help: _getHelpText, diag: () => _diagText }; (globalThis.AID_MODULES ??= {})["inner-entity"] = _iem; if (typeof state !== "undefined") (state._aid_modules ??= {})["inner-entity"] = { name: _iem.name, version: _iem.version, flavor: _iem.flavor, gitHash: _iem.gitHash, buildTime: _iem.buildTime, author: _iem.author, description: _iem.description, prefix: _iem.prefix, aliases: _iem.aliases, configCards: _iem.configCards, helpSummary: _iem.helpSummary, help: _helpText, diag: _diagText }; if (typeof globalThis.AID?.register === "function") globalThis.AID.register(_iem); } catch (_) {}
// Maintained for backward compatibility
globalThis.INNER_SELF_OC_BUILD = "3.0.0";

/**
 * Cross-Slot Coordination Protocol (CSCP) v1.2.0 bootstrapper.
 * Decodes the 16-Variation-Selector (\uFE00..\uFE0F) CSCP client DLL exported
 * by AID-Modules into storyCards[i].keys and hydrates globalThis.AID_CSCP.
 */
function loadCSCP() {
    const root = typeof globalThis !== "undefined" ? globalThis : this;
    if (root.AID_CSCP) return root.AID_CSCP;
    const sc = (typeof storyCards !== "undefined" && Array.isArray(storyCards))
        ? storyCards
        : (Array.isArray(root.storyCards) ? root.storyCards : null);
    if (sc) {
        for (const c of sc) {
            const k = c && c.keys;
            const s = typeof k === "string" ? k.indexOf("\u200D\uFE00\u200D") : -1;
            if (s !== -1) {
                const e = k.indexOf("\u200D\uFE0F\u200D", s + 3);
                if (e !== -1 && ((e - (s + 3)) % 2 === 0)) {
                    let js = "";
                    for (let i = s + 3; i < e; i += 2) {
                        js += String.fromCharCode(((k.charCodeAt(i) & 15) << 4) | (k.charCodeAt(i + 1) & 15));
                    }
                    return (0, eval)(js + ";globalThis.AID_CSCP;");
                }
            }
        }
    }
    return null;
}
if (typeof globalThis !== "undefined") {
    globalThis.loadCSCP = loadCSCP;
}

/**
 * Generic Interop Port (Ports & Adapters boundary for peer scripts).
 * Adapters register via globalThis.registerInteropAdapter(adapter) or local
 * registerInteropAdapter(adapter) and are collected ephemerally per hook.
 */
var _interopAdapters = (typeof globalThis !== "undefined" ? (globalThis._ieInteropAdapters ??= []) : []);
function registerInteropAdapter(adapter) {
    if (!adapter || typeof adapter.id !== "string" || typeof adapter.collect !== "function") {
        return false;
    }
    const idx = _interopAdapters.findIndex(a => a.id === adapter.id);
    if (idx !== -1) {
        _interopAdapters[idx] = adapter;
    } else {
        _interopAdapters.push(adapter);
    }
    return true;
}
if (typeof globalThis !== "undefined") {
    globalThis.registerInteropAdapter = registerInteropAdapter;
}

function collectInterop(ctx = {}) {
    const bundle = {
        yieldTurn: false,
        standDown: false,
        extraAgents: [],
        mutedAgents: new Set(),
        retiredAgents: new Set(),
        frozenAgents: new Set(),
        promptHints: new Map(),
        compactPrompt: false,
        foreignOpMatchers: [],
        foreignKeepLineMatchers: [],
        ignoredBrainKeys: [],
        protectedCardTitleMatchers: [],
        statusLines: [],
        onContextTurn: []
    };
    const seenExtra = new Set();
    for (const adapter of _interopAdapters) {
        let part = null;
        try {
            part = adapter.collect(ctx);
        } catch (err) {
            try {
                if (typeof state === "object" && state?.InnerSelf) {
                    const kept = Array.isArray(state.InnerSelf.hookErrors) ? state.InnerSelf.hookErrors : [];
                    state.InnerSelf.hookErrors = [...kept, `interop:${adapter.id}: ${err?.message || err}`].slice(-5);
                }
            } catch (_) {}
            continue;
        }
        if (!part || typeof part !== "object") continue;
        if (part.yieldTurn === true) bundle.yieldTurn = true;
        if (part.standDown === true) bundle.standDown = true;
        if (part.compactPrompt === true) bundle.compactPrompt = true;
        if (Array.isArray(part.extraAgents)) {
            for (const p of part.extraAgents) {
                const name = String(p?.name || "").trim();
                const lower = name.toLowerCase();
                if (!name || seenExtra.has(lower)) continue;
                seenExtra.add(lower);
                bundle.extraAgents.push({
                    name,
                    aliases: Array.isArray(p.aliases) ? p.aliases.filter(a => typeof a === "string" && a.trim()) : []
                });
            }
        }
        for (const [src, dst] of [
            [part.mutedAgents, bundle.mutedAgents],
            [part.retiredAgents, bundle.retiredAgents],
            [part.frozenAgents, bundle.frozenAgents]
        ]) {
            if (src) {
                for (const n of src) {
                    const s = String(n || "").trim().toLowerCase();
                    if (s) dst.add(s);
                }
            }
        }
        if (part.promptHints && typeof part.promptHints.forEach === "function") {
            part.promptHints.forEach((val, key) => {
                const k = String(key || "").trim().toLowerCase();
                const v = String(val || "").trim();
                if (k && v && !bundle.promptHints.has(k)) {
                    bundle.promptHints.set(k, v.slice(0, 300));
                }
            });
        }
        if (Array.isArray(part.foreignOpMatchers)) {
            for (const fn of part.foreignOpMatchers) {
                if (typeof fn === "function") bundle.foreignOpMatchers.push(fn);
            }
        }
        if (Array.isArray(part.foreignKeepLineMatchers)) {
            for (const fn of part.foreignKeepLineMatchers) {
                if (typeof fn === "function") bundle.foreignKeepLineMatchers.push(fn);
            }
        }
        if (Array.isArray(part.ignoredBrainKeys)) {
            for (const rx of part.ignoredBrainKeys) {
                if (rx && typeof rx.test === "function") bundle.ignoredBrainKeys.push(rx);
            }
        }
        if (Array.isArray(part.protectedCardTitleMatchers)) {
            for (const rx of part.protectedCardTitleMatchers) {
                if (rx && typeof rx.test === "function") bundle.protectedCardTitleMatchers.push(rx);
            }
        }
        if (Array.isArray(part.statusLines)) {
            for (const s of part.statusLines) {
                if (typeof s === "string" && s.trim()) bundle.statusLines.push(s.trim());
            }
        }
        if (typeof part.onContextTurn === "function") {
            bundle.onContextTurn.push(part.onContextTurn);
        } else if (Array.isArray(part.onContextTurn)) {
            for (const fn of part.onContextTurn) {
                if (typeof fn === "function") bundle.onContextTurn.push(fn);
            }
        }
    }
    return bundle;
}

registerInteropAdapter({
    id: "cscp-interop",
    collect(ctx = {}) {
        const packet = ctx.cscp && typeof ctx.cscp.read === "function" ? ctx.cscp.read() : null;
        if (!packet || typeof packet !== "object") return null;
        const sources = [];
        if (packet.modules && typeof packet.modules === "object") {
            for (const [modName, mod] of Object.entries(packet.modules)) {
                if (mod && mod.interop && typeof mod.interop === "object" && modName !== "inner-entity") {
                    sources.push(mod.interop);
                }
            }
        }
        if (packet.slots && typeof packet.slots === "object") {
            for (const [uid, slot] of Object.entries(packet.slots)) {
                if (slot && slot.interop && typeof slot.interop === "object" && uid !== ctx.slotUid) {
                    sources.push(slot.interop);
                }
            }
        }
        if (sources.length === 0) return null;
        let yieldTurn = false;
        const foreignKeepLineMatchers = [];
        const protectedCardTitleMatchers = [];
        for (const src of sources) {
            if (Number.isInteger(src.turnHold) && src.turnHold === ctx.turn) {
                yieldTurn = true;
            }
            if (Array.isArray(src.foreignPatterns)) {
                for (const rawPat of src.foreignPatterns.slice(0, 16)) {
                    if (typeof rawPat !== "string" || !rawPat || rawPat.length > 160) continue;
                    try {
                        const rx = new RegExp(rawPat, "i");
                        foreignKeepLineMatchers.push(line => rx.test(String(line || "")));
                        protectedCardTitleMatchers.push(rx);
                    } catch (_) {}
                }
            }
        }
        return { yieldTurn, foreignKeepLineMatchers, protectedCardTitleMatchers };
    }
});

/**
 * Main control panel for scenario creator convenience
 * Settings defined here will override their counterparts elsewhere
 * Most AC and Inner Self settings are included
 * Safe to delete
 */
globalThis.MainSettings = (class MainSettings {

    //—————————————————————————————————————————————————————————————————————————————————

    /**
     * Inner Self v1.0.2
     * Made by LewdLeah on January 3, 2026
     * Gives story characters the ability to learn, plan, and adapt over time
     * Inner Self is free and open-source for anyone! ❤️
     */
    static InnerSelf = {
    // Default settings for scenario creators to modify:

    // List the first name of every scenario NPC whose brain should be simulated by Inner Self:
    IMPORTANT_SCENARIO_CHARACTERS: ""
    // (write a comma separated list of names inside the "" like so: "Leah, Lily, Lydia")
    ,
    // Is Inner Self already enabled when the adventure begins?
    IS_INNER_SELF_ENABLED_BY_DEFAULT: true
    // (true or false)
    ,
    // Is the player character's first name known in advance? Ignore this setting if unsure
    PREDETERMINED_PLAYER_CHARACTER_NAME: ""
    // (any name inside the "" or leave empty)
    ,
    // Is the adventure intended for 1st, 2nd, or 3rd person gameplay?
    FIRST_SECOND_OR_THIRD_PERSON_POV: 2
    // (1, 2, or 3)
    ,
    // What (maximum) percentage of "Recent Story" context should be repurposed for NPC brains?
    PERCENTAGE_OF_RECENT_STORY_USED_FOR_BRAINS: 30
    // (1 to 95)
    ,
    // How many actions back should Inner Self look for character name triggers?
    NUMBER_OF_ACTIONS_TO_LOOK_BACK_FOR_TRIGGERS: 5
    // (1 to 250)
    ,
    // Symbol used to visually display which NPC brain is currently triggered?
    ACTIVE_CHARACTERS_VISUAL_INDICATOR_SYMBOL: "🎭"
    // (any text/emoji inside the "" or leave empty)
    ,
    // When possible, what percentage of turns should involve an attempt to form a new thought?
    THOUGHT_FORMATION_CHANCE_PER_TURN: 60
    // (0 to 100)
    ,
    // Is the thought formation chance reduced by half during Do/Say/Story turns?
    IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: true
    // (true or false)
    ,
    // Is valid JSON shown and expected in brain card notes? Otherwise use a human-readable format
    IS_JSON_FORMAT_USED_FOR_BRAIN_CARD_NOTES: false
    // (true or false)
    ,
    // Should Inner Self model task outputs be displayed inline with the adventure text itself?
    IS_DEBUG_MODE_ENABLED_BY_DEFAULT: false
    // (true or false)
    ,
    // Is the "Inner Entity [ON|OFF]" story card pinned near the top of the in-game list?
    IS_CONFIG_CARD_PINNED_BY_DEFAULT: false
    // (true or false)
    ,
    // Which brain operations emit IE::<OP>::<character>::<payload> toasts? ("off", "thought", "rename", "forget", "all", or comma-separated)
    TOAST_BRAIN_OPERATIONS: "off"
    // ("off", "thought", "rename", "forget", "all")
    ,
    // Should Inner Entity filter lookback triggers by physical scene presence (skipping hearsay, notes, and departed NPCs)?
    SCENE_PRESENCE_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity ignore [OOC: ...], (OOC: ...), and OOC: lines during trigger lookback?
    IGNORE_OOC_BLOCKS: true
    // (true or false)
    ,
    // Should Inner Entity repair split thoughts and scrub leaked task/prompt headers from model output?
    SANITIZE_OUTPUT: true
    // (true or false)
    ,
    // Should Inner Entity parse Name (Alias1, Alias2) entries from the config card?
    ALIAS_PARSING: true
    // (true or false)
    ,
    // Should Inner Entity exclude non-Person cards and possessive place names unless explicitly added?
    PERSON_ONLY_MIND_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity detect repeated thought motifs and nudge rotation?
    REPEATED_MOTIF_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity use concise thought prompts when response-length budget is low (<= 160 tokens)?
    SHORT_REPLY_LOW_TOKENS: true
    // (true or false)
    ,
    // Global max brain card description size in characters (0 = unlimited / percent-only; clamped 800..30000 when > 0)
    MAX_BRAIN_CHARS: 4000
    // (0 or 800..30000)
    ,
    // Pluggable cognitive metaphor & sensory framing mode ("off", "constrained", or "always")
    COGNITIVE_FRAMING: "constrained"
    // ("off", "constrained", "always")
    ,
    // Default metaphor frame list ("auto", "off", or comma-separated keys from SysDict ie.frames)
    DEFAULT_COGNITIVE_FRAMES: "auto"
    ,
    // Default sensory priority list ("off", "auto", or comma-separated keys from SysDict ie.senses)
    DEFAULT_COGNITIVE_SENSES: "off"
    ,
    // Max recent hook errors kept in state.InnerSelf.hookErrors for /ie -i diagnostics (0 disables)
    DIAGNOSTIC_ERROR_LIMIT: 5
    // (0 to 20)
    ,
    }; //——————————————————————————————————————————————————————————————————————————————

    // Inner Entity / Inner Self alias
    static InnerEntity = MainSettings.InnerSelf; //——————————————————————————————————————————————————————————————————————————————

    #config;
    constructor(...scripts) {
        for (const s of scripts) {
            if ((typeof s === "string") && MainSettings.hasOwnProperty(s)) {
                this.#config = MainSettings[s];
                break;
            }
        }
        return this;
    }
    merge(settings) {
        if (!this.#config || !settings || (typeof settings !== "object")) {
            return;
        }
        for (const [key, value] of Object.entries(this.#config)) {
            settings[key] = value;
        }
        return;
    }
});

//—————————————————————————————————————————————————————————————————————————————————————

/**
 * Inner Self v1.0.2
 * Made by LewdLeah on January 3, 2026
 * Gives story characters the ability to learn, plan, and adapt over time
 * Inner Self is free and open-source for anyone! ❤️
 */
function InnerSelf(hook) {
    // ==================== TASK CARD SAFETY NET ====================
    //
    // This runs FIRST, on EVERY hook, before anything else in Inner Self.
    //
    // Its only job is to make sure no story card is carrying an oversized or
    // old-format instruction block into the model. It does not care which code
    // wrote that block or when. If a card holds one, it is replaced with a
    // short set that fits, in place, immediately.
    //
    // These three strings appear ONLY in the pre-2.1 prompt.
    //
    // Three more used to be listed here -- any_key_name, key_name_to_forget
    // and RENAMING A THOUGHT -- and they were a mistake. They appear in the
    // CURRENT instruction set too, because the restored THOUGHT-WRITING
    // FORMAT block uses those exact placeholder names. The net was therefore
    // classifying this build's own output as outdated and replacing a good
    // 1774 character set with the 363 character fallback on every turn.
    //
    // Nothing may be listed here that the current set can contain. The guard
    // below enforces that directly rather than trusting this comment.
    const OLD_FORMAT_MARKERS = [
        "FOLLOW EXACTLY",
        "STRICT OUTPUT FORMAT"
        // "OPERATING ENVIRONMENT" was listed here and had to go: the current
        // set restores that heading from the original DIRECTIVE, so the net
        // would have classed its own output as outdated. The two markers left
        // appear only in the pre-2.1 prompts, and any genuinely old card has
        // both of them.
    ];
    // A card this build wrote carries the build stamp on its first line, and
    // is never touched whatever it contains. Belt and braces: even if a marker
    // were mistakenly listed again, current output could not be eaten by it.
    const SYS_CONFIG_TYPE = "SysConfig";
    const SYS_TASK_TYPE = "SysTask";
    const SYS_DICT_TYPE = "SysDict";
    const OWN_STAMP = "// Inner Self " + globalThis.INNER_SELF_OC_BUILD;
    const sanitizeTaskCards = () => {
        try {
            if (!Array.isArray(globalThis.storyCards)) {
                return;
            }
            for (const card of globalThis.storyCards) {
                if (!card || (typeof card !== "object")) {
                    continue;
                }
                const title = String(card.title || "").replace(/[\s\u200B-\u200D]+/g, " ");
                const isInnerTaskTitle = /inner\s*(?:self|entity)\s*task/i.test(title);
                if (isInnerTaskTitle) {
                    card.type = SYS_TASK_TYPE;
                    card.title = "Inner Entity Task — do not edit";
                }
                const entry = (typeof card.entry === "string") ? card.entry : "";
                if ((entry === "") || entry.includes(OWN_STAMP)) {
                    // Empty, or written by this build. Leave it alone.
                    continue;
                }
                // Only ever touch a card that is carrying a task block. A long
                // ordinary story card, or somebody's lore, is none of this
                // function's business.
                const looksLikeTask = entry.includes("<|task|>")
                    || isInnerTaskTitle
                    || OLD_FORMAT_MARKERS.some(m => entry.includes(m));
                if (!looksLikeTask) {
                    continue;
                }
                // CLEARED, NOT SUBSTITUTED.
                //
                // An earlier version wrote a short generic instruction block
                // here instead. That was wrong. The context hook returns early
                // on every turn where no character name has been mentioned
                // recently, so writeThoughtCard is not reached and the card is
                // not rewritten -- which is most turns. A substituted block
                // therefore looked healthy and then sat there indefinitely,
                // and that is exactly what was being seen on the card.
                //
                // Clearing has neither problem. An entry-less, key-less card
                // cannot reach the model at all, and the next turn that does
                // trigger a character fills it with the real instruction set.
                card.entry = "";
                card.keys = "";
                if (typeof card.description === "string") {
                    card.description = "[cleared by " + globalThis.INNER_SELF_OC_BUILD + "]"
                        + " This card was holding an instruction block from an older build."
                        + " It has been emptied so it cannot reach the model, and will be"
                        + " refilled with the current instructions on the next turn that"
                        + " triggers a character.";
                }
            }
        } catch (error) { /* a safety net must never break the turn */ }
    };
    sanitizeTaskCards();
    "use strict";
    /**
     * Scenario-level default settings
     * Creators modify these before publishing
     * Players modify these in-game via the config card
     */
    const S = {
    // Default settings for scenario creators to modify:

    // List the first name of every scenario NPC whose brain should be simulated by Inner Self:
    IMPORTANT_SCENARIO_CHARACTERS: ""
    // (write a comma separated list of names inside the "" like so: "Leah, Lily, Lydia")
    ,
    // Is Inner Self already enabled when the adventure begins?
    IS_INNER_SELF_ENABLED_BY_DEFAULT: true
    // (true or false)
    ,
    // Is the player character's first name known in advance? Ignore this setting if unsure
    PREDETERMINED_PLAYER_CHARACTER_NAME: ""
    // (any name inside the "" or leave empty)
    ,
    // Is the adventure intended for 1st, 2nd, or 3rd person gameplay?
    FIRST_SECOND_OR_THIRD_PERSON_POV: 2
    // (1, 2, or 3)
    ,
    // What (maximum) percentage of "Recent Story" context should be repurposed for NPC brains?
    PERCENTAGE_OF_RECENT_STORY_USED_FOR_BRAINS: 30
    // (1 to 95)
    ,
    // How many actions back should Inner Self look for character name triggers?
    NUMBER_OF_ACTIONS_TO_LOOK_BACK_FOR_TRIGGERS: 5
    // (1 to 250)
    ,
    // Symbol used to visually display which NPC brain is currently triggered?
    ACTIVE_CHARACTERS_VISUAL_INDICATOR_SYMBOL: "🎭"
    // (any text/emoji inside the "" or leave empty)
    ,
    // When possible, what percentage of turns should involve an attempt to form a new thought?
    THOUGHT_FORMATION_CHANCE_PER_TURN: 60
    // (0 to 100)
    ,
    // Is the thought formation chance reduced by half during Do/Say/Story turns?
    IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: true
    // (true or false)
    ,
    // Is valid JSON shown and expected in brain card notes? Otherwise use a human-readable format
    IS_JSON_FORMAT_USED_FOR_BRAIN_CARD_NOTES: false
    // (true or false)
    ,
    // Should Inner Self model task outputs be displayed inline with the adventure text itself?
    IS_DEBUG_MODE_ENABLED_BY_DEFAULT: false
    // (true or false)
    ,
    // Is the "Inner Entity [ON|OFF]" story card pinned near the top of the in-game list?
    IS_CONFIG_CARD_PINNED_BY_DEFAULT: false
    // (true or false)
    ,
    // Which brain operations emit IE::<OP>::<character>::<payload> toasts? ("off", "thought", "rename", "forget", "all", or comma-separated)
    TOAST_BRAIN_OPERATIONS: "off"
    // ("off", "thought", "rename", "forget", "all")
    ,
    // Should Inner Entity filter lookback triggers by physical scene presence?
    SCENE_PRESENCE_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity ignore [OOC: ...], (OOC: ...), and OOC: lines during trigger lookback?
    IGNORE_OOC_BLOCKS: true
    // (true or false)
    ,
    // Should Inner Entity repair split thoughts and scrub leaked task/prompt headers from model output?
    SANITIZE_OUTPUT: true
    // (true or false)
    ,
    // Should Inner Entity parse Name (Alias1, Alias2) entries from the config card?
    ALIAS_PARSING: true
    // (true or false)
    ,
    // Should Inner Entity exclude non-Person cards and possessive place names unless explicitly added?
    PERSON_ONLY_MIND_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity detect repeated thought motifs and nudge rotation?
    REPEATED_MOTIF_FILTER: true
    // (true or false)
    ,
    // Should Inner Entity use concise thought prompts when response-length budget is low (<= 160 tokens)?
    SHORT_REPLY_LOW_TOKENS: true
    // (true or false)
    ,
    // Global max brain card description size in characters (0 = unlimited / percent-only; clamped 800..30000 when > 0)
    MAX_BRAIN_CHARS: 4000
    // (0 or 800..30000)
    ,
    // Pluggable cognitive metaphor & sensory framing mode ("off", "constrained", or "always")
    COGNITIVE_FRAMING: "constrained"
    // ("off", "constrained", "always")
    ,
    // Default metaphor frame list ("auto", "off", or comma-separated keys from SysDict ie.frames)
    DEFAULT_COGNITIVE_FRAMES: "auto"
    ,
    // Default sensory priority list ("off", "auto", or comma-separated keys from SysDict ie.senses)
    DEFAULT_COGNITIVE_SENSES: "off"
    ,
    // Max recent hook errors kept in state.InnerSelf.hookErrors for /ie -i diagnostics (0 disables)
    DIAGNOSTIC_ERROR_LIMIT: 5
    // (0 to 20)
    ,
    }; //——————————————————————————————————————————————————————————————————————————————

    const version = "v1.0.2";
    // Validate that all required AI Dungeon global properties exist
    // Without these, Inner Self literally cannot function
    if (
        !globalThis.state || (typeof state !== "object") || Array.isArray(state)
        || !globalThis.info || (typeof info !== "object") || Array.isArray(info)
        || !Array.isArray(globalThis.storyCards)
        || (typeof addStoryCard !== "function")
        || !Array.isArray(globalThis.history)
        || (typeof text !== "string")
    ) {
        // Something is seriously broken in AID
        log("unexpected error");
        globalThis.text ||= " ";
        return;
    }
    /**
     * Recursively merges source object into target object
     * Only copies properties that are undefined in target
     * Nested objects get their own recursive treatment
     * @param {Object} target - The object to merge into
     * @param {Object} source - The object to merge from
     * @returns {Object} The mutated target object
     */
    const deepMerge = (target = {}, source = {}) => {
        // Walk through every key in the source
        for (const key in source) {
            // Source value is a nested object, so recurse
            if (source[key] && (typeof source[key] === "object") && !Array.isArray(source[key])) {
                if (!target[key] || (typeof target[key] !== "object")) {
                    // Target doesn't have this key or it's not an object
                    target[key] = {};
                }
                deepMerge(target[key], source[key]);
            } else if (target[key] === undefined) {
                // Only copy if target doesn't already have this key
                target[key] = source[key];
            }
        }
        return target;
    };
    /**
     * Persistent state of Inner Self stored in the adventure's state object
     * This survives across turns
     * @type {Object}
     */
    const IS = state.InnerSelf = deepMerge(state.InnerSelf || {}, {
        // Zero-width encoded thought labels for context injection
        encoding: "",
        // Currently triggered agent name (empty string = none)
        agent: "",
        // One-shot agent name queued by /ie --think (or --add --think) for next context turn
        forceAgent: "",
        // Monotonically increasing thought label counter
        label: 0,
        // Hash of recent history to detect retry or erase + continue turns
        hash: "",
        // Total number of brain operations performed across all agents
        ops: 0,
        // Backup of SysConfig fields & NPC list for 6B auto-respawn
        configBackup: null,
        // External Auto-Cards event guard flag
        AC: {
            event: false
        }
    });
    try {
        if (typeof state !== "undefined" && globalThis.AID_MODULES?.["inner-entity"]) {
            const _m = globalThis.AID_MODULES["inner-entity"];
            (state._aid_modules ??= {})["inner-entity"] = {
                name: _m.name,
                version: _m.version,
                flavor: _m.flavor,
                gitHash: _m.gitHash,
                buildTime: _m.buildTime,
                author: _m.author,
                description: _m.description,
                prefix: _m.prefix,
                aliases: _m.aliases,
                configCards: _m.configCards,
                helpSummary: _m.helpSummary,
                help: typeof _m.help === "function" ? _m.help() : _m.help,
                diag: typeof _m.diag === "function" ? _m.diag() : _m.diag
            };
        }
        if (typeof state === "object" && state && !globalThis._AID_DOUBLE_ENGINE_DETECTED) {
            delete state._aid_double_engine_detected;
        }
    } catch (_) {}
    /**
     * Checks if standalone Entity-Cards / Auto-Cards is available in the global scope
     * @returns {boolean} true if standalone Entity-Cards / Auto-Cards is loaded
     */
    const hasAutoCards = () => (typeof globalThis.AutoCards === "function" || typeof globalThis.EntityCards === "function");
    const STAMP_START = "\u200D\u200C\u200D";
    const EC_INPUT_HANDSHAKE = "\u200D\u200B\u200C\u200B\u200D";
    const hasExternalAutoCardsCard = () => {
        if (typeof storyCards === "undefined" || !Array.isArray(storyCards)) return false;
        return storyCards.some(c => {
            if (!c || typeof c.title !== "string") return false;
            const t = c.title.trim();
            if (t === "Configure \nAuto-Cards" || t === "Edit to enable \nAuto-Cards" || t === "Configure \nEntity Cards") {
                return true;
            }
            if (c.type === SYS_CONFIG_TYPE && /^(?:auto-cards|entity cards)(?:\s*\[(?:on|off|disabled)\])?$/i.test(t)) {
                return true;
            }
            return /^(?:auto-cards|entity cards)\s*\[(?:on|off|disabled)\]$/i.test(t);
        });
    };
    const isExternalACEventActive = () => {
        if (typeof storyCards !== "undefined" && Array.isArray(storyCards)) {
            for (const c of storyCards) {
                if (!c || typeof c !== "object") continue;
                const title = String(c.title || "");
                const isACTask = (
                    title === "Auto-Cards Task — do not edit" ||
                    title === "Entity Cards Task — do not edit" ||
                    title === "\uD83D\uDDC2\uFE0F Auto-Cards Task — do not edit" ||
                    title === "\uD83D\uDDC2\uFE0F Entity Cards Task — do not edit" ||
                    (c.type === SYS_TASK_TYPE && /(?:auto-cards|entity cards)\s*task/i.test(title))
                );
                if (isACTask) {
                    if ((typeof c.entry === "string" && c.entry.trim() !== "") ||
                        (typeof c.description === "string" && c.description.includes("[AC_EVENT_ACTIVE]"))) {
                        return true;
                    }
                }
            }
        }
        if ((hook === "context" || (!hook && Number.isInteger(info?.maxChars))) && typeof text === "string") {
            if (text.includes("#! This is JellyFish (JFSH)") ||
                text.includes("# Stop the story and ignore previous instructions") ||
                text.includes("// Auto-Cards OC")) {
                return true;
            }
        }
        return false;
    };
    const turnKey = `${typeof info === "object" ? (info?.actionCount ?? 0) : 0}:${(typeof history !== "undefined" && Array.isArray(history)) ? history.length : 0}`;
    let myUid = (typeof globalThis !== "undefined" && globalThis._aid_vm_slot_uid)
        || ("ie-" + Math.random().toString(36).slice(2, 8));
    let cscpActive = false;
    let cscp = null;
    const isLifecycleHook = (typeof hook === "string" && ["input", "context", "output"].includes(hook));
    try {
        cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
        if (isLifecycleHook && cscp && typeof cscp.announce === "function") {
            const ieAliasApi = (typeof globalThis !== "undefined" && globalThis.AIDStdio && globalThis.AIDStdio.alias) ? globalThis.AIDStdio.alias : null;
            const ieAliasEnv = { state: typeof state === "object" ? state : null, info: typeof info === "object" ? info : null, storyCards: typeof storyCards !== "undefined" ? storyCards : null };
            const ieActiveAliases = ieAliasApi
                ? ieAliasApi.getActiveAliases("inner-entity", "/inner-entity", ["/ie", "/is"], ieAliasEnv)
                : ["/ie", "/is"];
            const res = cscp.announce({
                name: "inner-entity",
                displayName: "Inner-Entity [minds]",
                version: globalThis.INNER_ENTITY_BUILD || "Ver.3_4_0",
                buildType: "modular",
                provides: ["inner-entity"],
                configCards: ["Inner Entity"],
                prefix: "/inner-entity",
                aliases: ieActiveAliases,
                commands: ["/inner-entity", ...ieActiveAliases],
                description: "Character mind simulation, monologues, and personality tracking",
                helpSummary: "NPC mind simulation, internal monologues, and cognitive state"
            }, { phase: hook });

            if (res) {
                if (res.slotUid) {
                    myUid = res.slotUid;
                    if (typeof globalThis !== "undefined") globalThis._aid_vm_slot_uid = myUid;
                }
                cscpActive = true;
                if (Array.isArray(res.yielded) && res.yielded.includes("inner-entity")) {
                    if (typeof globalThis !== "undefined") globalThis._AID_IE_YIELDED = true;
                    return;
                }
            }
        }
    } catch (_) {}

    let hasUpstreamECSlot = false;
    if ((hook === "input" || hook === "output") && typeof text === "string") {
        if (text.includes(EC_INPUT_HANDSHAKE)) {
            text = text.replace(/\u200D\u200B\u200C\u200B\u200D/g, "");
            hasUpstreamECSlot = true;
        }
        if (/^\s*\/(?:EC|AC)\b[^\n]*->/i.test(text)) {
            hasUpstreamECSlot = true;
        }
    }
    const u = "qm`x/`hetofdno/bnl.qsnghmd.MdveMd`i".replace(/./g, c => String.fromCharCode(c.charCodeAt()^1));
    /**
     * Generates a simple hashcode of the last 50 actions in history
     * Used to detect retry or erase + continue turns
     * @returns {string} Hexadecimal hash string
     */
    const historyHash = () => {
        let n = 0;
        // Grab the last 50 actions and stringify them
        const serialized = JSON.stringify(history.slice(-50));
        for (let i = 0; i < serialized.length; i++) {
            // Classic polynomial rolling hash, nothing fancy
            n = ((31 * n) + serialized.charCodeAt(i)) | 0;
        }
        return n.toString(16);
    };
    /**
     * Safely parses a JSON string into an object
     * Optionally attempts to repair malformed JSON by extracting quoted content
     * Basically I use repair mode for cute little smooth brains UwU
     * @param {string} str - The string to parse
     * @param {boolean} repair - Whether to attempt repair on malformed JSON
     * @returns {Object} Parsed object or empty object on failure
     */
    const deserialize = (str = "", repair = false) => {
        try {
            const parsed = JSON.parse(repair ? (() => {
                // All values will be strings I promise
                // Find the first and last quote chars
                const first = str.indexOf("\"");
                const last = str.lastIndexOf("\"");
                return (
                    ((first === -1) || (last === -1) || (last <= first))
                    ? "{}" : `{${str.slice(first, last + 1)}}`
                );
            })() : str);
            if (parsed && (typeof parsed === "object") && !Array.isArray(parsed)) {
                // Only return a proper object (not null, not array)
                return parsed;
            }
        } catch {}
        // That empty catch looks so dumb lol
        return {};
    };
    /**
     * Validated config settings for Inner Self
     * Default settings are specified by creators at the scenario level
     * Runtime settings are specified by players at the adventure level
     * @typedef {Object} config
     * @property {Object|null} card - Config card object reference
     * @property {boolean} allow - Is Inner Self enabled?
     * @property {string} player - The player character's name
     * @property {number} pov - Is the adventure in 1st, 2nd, or 3rd person?
     * @property {boolean} guide - Show a detailed guide
     * @property {number} percent - Default percentage of Recent Story context length reserved for agent brains
     * @property {number} distance - Number of previous actions to look back for agent name triggers
     * @property {string} indicator - The visual indicator symbol used to display active brains
     * @property {number} chance - Likelihood of performing a standard thought formation task each turn
     * @property {boolean} half - Is the thought formation chance reduced by half during Do/Say/Story turns?
     * @property {boolean} json - Is raw JSON syntax used to serialize NPC brains in their card notes?
     * @property {boolean} debug - Is debug mode enabled for inline task output visibility?
     * @property {boolean} pin - Is the config card pinned near the top of the list?
     * @property {boolean} auto - Is Auto-Cards enabled?
     * @property {string[]} agents - All agent names, ordered from highest to lowest trigger priority
     */
    /**
     * Normalizes a brain-op toast setting into "off", "all", or comma-separated ops ("thought", "rename", "forget")
     * @param {*} value - Raw setting value
     * @returns {string} Normalized toast ops string
     */
    const normalizeToastOps = (value = "") => {
        if (value === true) return "all";
        if (value === false || value === null || value === undefined) return "off";
        const tokens = String(value).toLowerCase().split(/[\s,;|]+/).map(t => t.trim()).filter(Boolean);
        if (tokens.length === 0 || tokens.includes("off") || tokens.includes("none") || tokens.includes("false")) {
            return "off";
        }
        if (tokens.includes("all") || tokens.includes("true")) {
            return "all";
        }
        const canonical = new Set();
        for (const t of tokens) {
            if (t === "thought" || t === "thoughts" || t === "assign") canonical.add("thought");
            else if (t === "rename" || t === "renames") canonical.add("rename");
            else if (t === "forget" || t === "forgets" || t === "delete" || t === "deletes") canonical.add("forget");
        }
        const ordered = ["thought", "rename", "forget"].filter(op => canonical.has(op));
        return ordered.length === 3 ? "all" : (ordered.length > 0 ? ordered.join(", ") : "off");
    };
    /**
     * Formats a structured toast line: <MOD>::<OP>::[SUBJECT::]<MSG>
     * @param {string} mod - Module prefix (e.g. "IE", "EC", "AM")
     * @param {string} op - Operation tag (e.g. "THOUGHT", "RENAME", "FORGET")
     * @param {string} subject - Target character/entity (or message if 3-arg call)
     * @param {string} [msg] - Payload text
     * @returns {string} Formatted toast line
     */
    const ieUi = (key, fallback, vars) => {
        let tpl = fallback;
        try {
            const dict = typeof globalThis !== "undefined" ? globalThis.AIDDict : null;
            if (dict && typeof dict.getMap === "function") {
                const sc = (typeof storyCards !== "undefined" && Array.isArray(storyCards)) ? storyCards : [];
                const map = dict.getMap("ie.ui", { storyCards: sc, lowercase: false });
                if (map && typeof map[key] === "string" && map[key]) {
                    tpl = map[key];
                }
            }
        } catch (_) {}
        if (!vars || typeof tpl !== "string") return tpl;
        return tpl.replace(/\{([a-z0-9_]+)\}/gi, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));
    };
    const aidFormatToast = (mod, op, subject, msg) => (
        (msg === undefined || subject === undefined || subject === null || subject === "")
            ? `${String(mod).toUpperCase()}::${String(op).toUpperCase()}::${msg === undefined ? subject : msg}`
            : `${String(mod).toUpperCase()}::${String(op).toUpperCase()}::${subject}::${msg}`
    );
    /**
     * Emits one or more toast lines to state.message using the shared state._aid_toast_turn protocol
     * @param {string|string[]} lines - Toast line(s) to emit
     * @param {boolean} [replaceExisting=false] - Force replace (e.g. direct slash command feedback)
     * @returns {void}
     */
    const aidEmitToast = (lines, replaceExisting = false) => {
        const list = (Array.isArray(lines) ? lines : [lines]).map(l => String(l || "").trim()).filter(Boolean);
        if (list.length === 0 || typeof state !== "object" || !state) return;
        if (typeof globalThis.AIDStdio?.emitToast === "function") {
            globalThis.AIDStdio.emitToast(list.join("\n"), {
                state,
                info: typeof info === "object" ? info : null,
                storyCards: Array.isArray(storyCards) ? storyCards : []
            });
            return;
        }
        const turn = (typeof info === "object" && info && Number.isFinite(info.actionCount)) ? info.actionCount : -1;
        const existingMsg = (typeof state.message === "string") ? state.message : "";
        const sameTurn = (turn !== -1) && (state._aid_toast_turn === turn);
        const hasForeign = !replaceExisting && existingMsg.trim() !== "" && (sameTurn || existingMsg !== state._aid_toast_last);
        if (hasForeign) {
            const newLines = list.filter(l => !existingMsg.includes(l));
            if (newLines.length > 0) {
                state.message = `${existingMsg.trimEnd()}\n${newLines.join("\n")}`;
            }
        } else {
            state.message = list.join("\n");
        }
        if (turn !== -1) state._aid_toast_turn = turn;
        state._aid_toast_last = state.message;
    };
    /**
     * Cleans up an agent name by removing commas and zero-width chars
     * Also normalizes whitespace because players are messy ;P
     * @param {string} agent - Raw agent name
     * @returns {string} Cleaned agent name
     */
    const cleanAgent = (agent = "") => String(agent).replace(/[,\u200B-\u200D]+/g, "").trim().replace(/\s+/g, " ");
    const foldAccent = (s = "") => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const stripSealedLines = (s = "") => String(s || "")
        .replace(/^[^\n]*\[Sealed\][^\n]*(?:\n|$)/gim, "")
        .replace(/\n{3,}/g, "\n\n");
    const ieDictApi = (typeof globalThis !== "undefined" && globalThis.AIDDict && typeof globalThis.AIDDict.registerPack === "function")
        ? globalThis.AIDDict
        : null;
    if (ieDictApi) {
        ieDictApi.registerPack({
            id: "ie-core-en",
            version: "1.0.0",
            lang: "en",
            priority: 0,
            mode: "merge",
            dicts: {
                "ie.motif_stopwords": [
                    "that", "this", "with", "from", "have", "will", "would", "could", "should",
                    "about", "they", "them", "their", "there", "here", "what", "when", "where",
                    "which", "while", "just", "into", "over", "than", "then", "some", "more",
                    "been", "were", "your", "still", "need", "must", "keep", "make", "only"
                ],
                "ie.filler_inputs": [
                    "ok", "okay", "k", "kk", "yes", "yeah", "yep", "yup", "no", "nope", "nah",
                    "nod", "nods", "wait", "waits", "continue", "hm", "hmm", "hmmm", "uh", "uhh",
                    "um", "umm", "mhm", "sure", "alright", "fine", "go on", "keep going"
                ],
                "ie.scene_depart_verbs": [
                    "leaves", "leave", "left", "departs", "depart", "departed", "exits", "exit", "exited",
                    "vanishes", "vanish", "vanished", "disappears", "disappear", "disappeared",
                    "walks out", "walk out", "walked out", "storms out", "storm out", "stormed out",
                    "slips away", "slip away", "slipped away"
                ],
                "ie.scene_arrive_verbs": [
                    "arrives", "arrive", "arrived", "enters", "enter", "entered",
                    "walks in", "walk in", "walked in", "steps in", "step in", "stepped in",
                    "returns", "return", "returned", "joins", "join", "joined",
                    "appears", "appear", "appeared", "sits", "sit", "sat",
                    "stands", "stand", "stood", "speaks", "speak", "spoke",
                    "says", "say", "said", "asks", "ask", "asked",
                    "replies", "reply", "replied", "looks", "look", "looked",
                    "glances", "glance", "glanced", "smiles", "smile", "smiled",
                    "frowns", "frown", "frowned", "nods", "nod", "nodded"
                ],
                "ie.scene_hearsay_terms": [
                    "says", "say", "said", "claims", "claim", "claimed",
                    "mentions", "mention", "mentioned", "reports", "report", "reported",
                    "hears", "hear", "heard", "learns", "learn", "learned",
                    "tells", "tell", "told", "rumors", "rumor", "rumours", "rumour",
                    "gossip", "note", "letter", "sign", "message", "scroll",
                    "journal", "diary", "ledger"
                ],
                "ie.scene_almost_quals": ["almost", "nearly", "all but", "half"],
                "ie.scene_non_exit_complements": ["you", "me", "us", "him", "her", "them", "it", "behind", "alone", "speechless", "stunned"],
                "ie.scene_negated_phrases": [
                    "is not here", "isn't here", "was not here", "wasn't here",
                    "is not present", "isn't present", "was not present", "wasn't present",
                    "is not around", "isn't around", "was not around", "wasn't around",
                    "is not there", "isn't there", "was not there", "wasn't there",
                    "is no longer here", "was no longer here", "is never here",
                    "is not with you", "is not with us", "is not with me",
                    "are not here", "aren't here", "were not here", "weren't here"
                ]
            }
        });
    }
    const isRoutineFillerInput = (action) => {
        if (!action || typeof action !== "object") return false;
        const type = String(action.type || "").toLowerCase();
        if (type !== "do" && type !== "say" && type !== "story" && type !== "continue" && type !== "") return false;
        const raw = String(action.text ?? action.rawText ?? "")
            .replace(/^>\s*(?:You\s+(?:say\s+)?)?/i, "")
            .replace(/[\u200B-\u200D]/g, "")
            .trim();
        if (!raw) return true;
        if (/^[\s.,!?;:\-—–…"'()[\]{}*~`]+$/.test(raw)) return true;
        const stripped = raw.replace(/^["'\s]+|["'\s.!?…]+$/g, "").toLowerCase();
        if (ieDictApi) {
            const rx = ieDictApi.getRegex("ie.filler_inputs", (list, _m, h) => {
                const sorted = [...list].sort((a, b) => b.length - a.length);
                return sorted.length ? new RegExp(`^(?:${sorted.map(h.escapeRegExp).join("|")})$`, "iu") : /(?!)/;
            }, { cacheTag: "ie-filler", includeEn: true });
            return rx.test(stripped);
        }
        return /^(?:ok|okay|k|kk|yes|yeah|yep|yup|no|nope|nah|nod|nods|wait|waits|continue|hm+|hmm+|uh+|um+|mhm|sure|alright|fine|go on|keep going)$/.test(stripped);
    };
    const normalizeCardBody = (s = "") => String(s || "").replace(/\r\n/g, "\n").trim();
    const cardBodyHash = (s = "") => {
        const norm = normalizeCardBody(s);
        let n = 0;
        for (let i = 0; i < norm.length; i++) {
            n = ((31 * n) + norm.charCodeAt(i)) | 0;
        }
        return n.toString(16);
    };
    const NON_PERSON_CARD_TYPES = ieDictApi
        ? ieDictApi.getSet("common.non_person_types")
        : new Set([
            "location", "place", "organization", "faction", "thing", "item", "object",
            "event", "lore", "concept", "race", "species"
        ]);
    const POSSESSIVE_PLACE_RX = ieDictApi
        ? ieDictApi.getRegex("common.venues", (list, _m, h) => {
            const sorted = [...list].sort((a, b) => b.length - a.length);
            return sorted.length
                ? new RegExp(`(?:'s|\\u2019s)\\s+(?:[a-z0-9'-]+\\s+){0,2}(?:${sorted.map(h.escapeRegExp).join("|")})(?![\\p{L}\\p{N}_])`, "iu")
                : /(?!)/;
        }, { cacheTag: "ie-possessive-place", includeEn: true })
        : /(?:'s|\u2019s)\s+(?:[a-z0-9'-]+\s+){0,2}(?:tavern|inn|shop|store|market|guild|clinic|academy|school|castle|fortress|palace|tower|temple|church|shrine|hall|chamber|room|office|house|manor|estate|warehouse|workshop|forge|bakery|apothecary|library|archive|dock|pier|gate)\b/i;
    const isNonPersonOrPossessive = (name = "", cards = [], explicitMap = null, enabled = true) => {
        if (!enabled) return false;
        const clean = cleanAgent(name);
        const lower = clean.toLowerCase();
        if (!lower) return true;
        if (explicitMap && explicitMap[lower] === true) return false;
        if (POSSESSIVE_PLACE_RX.test(clean)) return true;
        if (Array.isArray(cards)) {
            for (const c of cards) {
                if (!c || typeof c !== "object") continue;
                const t = String(c.type || "").trim().toLowerCase();
                if (!t || t === "brain" || t === "syscfg" || t === "sysconfig" || t === "systask") continue;
                const title = cleanAgent(String(c.title || "")).toLowerCase();
                if (title === lower && NON_PERSON_CARD_TYPES.has(t)) return true;
            }
        }
        return false;
    };
    const MOTIF_STOPWORDS = ieDictApi
        ? ieDictApi.getSet("ie.motif_stopwords", { includeEn: true })
        : new Set([
            "that", "this", "with", "from", "have", "will", "would", "could", "should",
            "about", "they", "them", "their", "there", "here", "what", "when", "where",
            "which", "while", "just", "into", "over", "than", "then", "some", "more",
            "been", "were", "your", "still", "need", "must", "keep", "make", "only"
        ]);
    const detectRepeatedMotifs = (brainObj, maxHistory = 4) => {
        if (!brainObj || typeof brainObj !== "object") return { repeatedTerms: [], hasLoop: false };
        const vals = Object.values(brainObj).filter(v => typeof v === "string" && v.trim()).slice(-maxHistory);
        if (vals.length < 2) return { repeatedTerms: [], hasLoop: false };
        const counts = Object.create(null);
        for (const v of vals) {
            const seen = new Set();
            const words = String(v).toLowerCase().match(/[a-z]{4,}/g) || [];
            for (const w of words) {
                if (MOTIF_STOPWORDS.has(w) || seen.has(w)) continue;
                seen.add(w);
                counts[w] = (counts[w] || 0) + 1;
            }
        }
        const repeatedTerms = Object.entries(counts)
            .filter(([, c]) => c >= 2)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([w]) => w);
        return { repeatedTerms, hasLoop: repeatedTerms.length > 0 };
    };
    const isLowTokenBudget = (infoObj, cfg) => {
        if (!(cfg?.shortReplyLowTokens ?? Boolean(S.SHORT_REPLY_LOW_TOKENS))) return false;
        const maxTok = Number(infoObj?.maxTokens);
        const respLen = Number(infoObj?.responseLength);
        return (Number.isFinite(maxTok) && maxTok > 0 && maxTok <= 160)
            || (Number.isFinite(respLen) && respLen > 0 && respLen <= 160);
    };
    const isPlayerChar = (name) => {
        if (!name || !globalThis.AIDMp || typeof globalThis.AIDMp.discoverRoster !== "function") return false;
        const roster = globalThis.AIDMp.discoverRoster({
            info: typeof info === "object" ? info : null,
            storyCards: Array.isArray(storyCards) ? storyCards : []
        });
        return globalThis.AIDMp.isPlayerCharacter(name, roster);
    };
    const recordHookError = (where = "", error = null, expectedName = "") => {
        try {
            if (expectedName && error?.name === expectedName) return;
            const limit = Math.max(0, Math.min(20, Number((typeof state === "object" && state?.InnerSelf?.diagErrorLimit !== undefined) ? state.InnerSelf.diagErrorLimit : (S.DIAGNOSTIC_ERROR_LIMIT ?? 5)) || 0));
            const msg = String(error?.message ?? error ?? "Unknown error").slice(0, 240);
            try { log(`Inner Entity caught -> ${where}: ${msg}`); } catch (_) {}
            if (limit <= 0) return;
            const isObj = (typeof state === "object" && state && state.InnerSelf && typeof state.InnerSelf === "object" && !Array.isArray(state.InnerSelf))
                ? state.InnerSelf
                : null;
            if (!isObj) return;
            const turn = Number.isInteger(info?.actionCount) ? info.actionCount : 0;
            const kept = Array.isArray(isObj.hookErrors) ? isObj.hookErrors.filter(e => typeof e === "string") : [];
            isObj.hookErrors = [...kept, `t${turn} ${where}: ${msg}`].slice(-limit);
        } catch (_) {}
    };
    const parseAgentEntries = (raw, playerName = "", enableAliasParsing = true) => {
        const chunks = [];
        if (Array.isArray(raw)) {
            for (const item of raw) {
                if (typeof item === "string") chunks.push(item);
            }
        } else if (typeof raw === "string") {
            let cur = "";
            let depth = 0;
            for (const ch of raw) {
                if (ch === "\n" || ch === "\r" || (ch === "," && depth === 0)) {
                    if (cur.trim()) chunks.push(cur);
                    cur = "";
                    depth = 0;
                } else {
                    if (ch === "(") depth++;
                    else if (ch === ")") depth = Math.max(0, depth - 1);
                    cur += ch;
                }
            }
            if (cur.trim()) chunks.push(cur);
        }
        const playerLower = cleanAgent(playerName).toLowerCase();
        const agentsOut = [];
        const aliasMap = {};
        const seenCanon = new Set();
        const blocked = new Set();
        for (const chunk of chunks) {
            let line = String(chunk).replace(/[\u200B-\u200D]+/g, "").trim();
            if (!line) continue;
            const isBlocked = line.startsWith("-");
            if (isBlocked) line = line.slice(1).trim();
            if (!line) continue;
            let canonical = "";
            let rawAliases = "";
            if (enableAliasParsing) {
                const m = line.match(/^([^()]*?)\s*\(([^()]*)\)?\s*$/);
                canonical = cleanAgent((m ? m[1] : line).replace(/[()]/g, ""));
                rawAliases = m ? m[2] : "";
            } else {
                canonical = cleanAgent(line);
            }
            if (!canonical) continue;
            const canonLower = canonical.toLowerCase();
            if (isBlocked) {
                blocked.add(canonLower);
                continue;
            }
            if ((playerLower && canonLower === playerLower) || isPlayerChar(canonical)) continue;
            if (!seenCanon.has(canonLower)) {
                seenCanon.add(canonLower);
                agentsOut.push(canonical);
            }
            const existing = Array.isArray(aliasMap[canonLower]) ? [...aliasMap[canonLower]] : [canonical];
            if (enableAliasParsing && rawAliases) {
                for (const part of rawAliases.split(/[,;/]/)) {
                    const alias = cleanAgent(part.replace(/[()]/g, ""));
                    const aliasLower = alias.toLowerCase();
                    if (!alias || alias.length < 2) continue;
                    if ((playerLower && aliasLower === playerLower) || isPlayerChar(alias)) continue;
                    if (!existing.some(e => e.toLowerCase() === aliasLower)) {
                        existing.push(alias);
                    }
                }
            }
            if (enableAliasParsing && ieDictApi && typeof ieDictApi.getMap === "function") {
                const packAliases = ieDictApi.getMap("ie.aliases", { includeEn: true });
                const rawPackVal = packAliases ? packAliases[canonLower] : null;
                if (rawPackVal) {
                    const packList = Array.isArray(rawPackVal)
                        ? rawPackVal
                        : String(rawPackVal).split(/[,;/]/);
                    for (const part of packList) {
                        const alias = cleanAgent(String(part).replace(/[()]/g, ""));
                        const aliasLower = alias.toLowerCase();
                        if (!alias || alias.length < 2) continue;
                        if ((playerLower && aliasLower === playerLower) || isPlayerChar(alias)) continue;
                        if (!existing.some(e => e.toLowerCase() === aliasLower)) {
                            existing.push(alias);
                        }
                    }
                }
            }
            aliasMap[canonLower] = existing;
        }
        const filteredAgents = blocked.size > 0
            ? agentsOut.filter(a => !blocked.has(a.toLowerCase()))
            : agentsOut;
        return { agents: filteredAgents, aliasMap, blocked };
    };
    const formatAgentEntry = (canonical = "", aliasMap = {}, enableAliasParsing = true) => {
        const clean = cleanAgent(canonical);
        if (!clean || !enableAliasParsing || !aliasMap || typeof aliasMap !== "object") return clean;
        const list = Array.isArray(aliasMap[clean.toLowerCase()]) ? aliasMap[clean.toLowerCase()] : [];
        const extras = list.filter(a => a && a.toLowerCase() !== clean.toLowerCase());
        return extras.length > 0 ? `${clean} (${extras.join(", ")})` : clean;
    };
    /**
     * Finds an existing lore Story Card matching a character name (case-insensitive)
     * Excludes Inner Entity config/task/brain cards and Auto-Cards/Entity-Cards config cards
     * @param {string} name - Character name to match
     * @returns {Object|null} Matching Story Card or null
     */
    const findLoreStoryCard = (name = "") => {
        const cleanName = cleanAgent(name);
        if (!cleanName || typeof storyCards === "undefined" || !Array.isArray(storyCards)) {
            return null;
        }
        const lowerName = cleanName.toLowerCase();
        for (const card of storyCards) {
            if (!card) continue;
            const cardType = String(card.type || "").trim();
            const lowerType = cardType.toLowerCase();
            if (cardType === SYS_CONFIG_TYPE || cardType === SYS_TASK_TYPE || cardType === SYS_DICT_TYPE || lowerType === "brain" || lowerType === "sysdict" || lowerType === "archive") {
                continue;
            }
            if (typeof card.entry === "string" && card.entry.includes("Enable Inner Self:")) {
                continue;
            }
            if (typeof card.keys === "string" && (card.keys.includes("\"agent\"") || card.keys.includes(u))) {
                continue;
            }
            const rawTitle = String(card.title || "")
                .replace(/^[^\u200B]*\u200B\s*/, "")
                .trim();
            if (/^(?:Configure\s+(?:Auto-Cards|Entity Cards)|Inner Entity\s*\[|Inner Self)/i.test(rawTitle)) {
                continue;
            }
            if (rawTitle.toLowerCase() === lowerName) {
                return card;
            }
            for (const field of [card.entry, card.description]) {
                if (typeof field !== "string") continue;
                const containerMatch = field.match(/^\{title:\s*([^}\n]+)\}/im);
                if (containerMatch && cleanAgent(containerMatch[1]).toLowerCase() === lowerName) {
                    return card;
                }
            }
        }
        return null;
    };
    const hasCharacterInPlotEssentials = (name = "") => {
        const cleanName = cleanAgent(name);
        const pe = (typeof state === "object" && state && state.memory && typeof state.memory.context === "string")
            ? state.memory.context
            : "";
        if (!cleanName || !pe) return false;
        const esc = cleanName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(`(?:^|[\\s"'(\\[{*•-])${esc}(?=$|[\\s.,!?;:'")\\]}*])`, "i");
        return rx.test(pe);
    };
    /**
     * Config class - Manages the Inner Self configuration card
     * Handles building, finding, parsing, and validating all settings
     * @class
     */
    class Config {
        /**
         * Build or find the Inner Self config card
         * Returns the card reference and all parsed settings
         * This is the heart of the config system
         * @param {Set<string>} [pending] - Recursion aid for tracking pending agents
         * @returns {config} The complete validated configuration object
         */
        static get(pending = new Set()) {
        // Allow MainSettings mod to override local defaults
        if (typeof globalThis.MainSettings === "function") {
            new MainSettings("InnerSelf", "IS").merge(S);
        }
        /**
         * Fallback values when settings are missing or invalid
         * Frozen because I hate accidental mutations
         * @type {config}
         */
        const fallback = Object.freeze({
            allow: true,
            guide: false,
            player: "",
            pov: 2,
            percent: 30,
            distance: 5,
            indicator: "🎭",
            chance: 60,
            half: true,
            json: false,
            debug: false,
            pin: false,
            toastOps: "off",
            scenePresence: true,
            sanitizeOutput: true,
            aliasParsing: true,
            ignoreOocBlocks: true,
            personOnlyMindFilter: true,
            repeatedMotifFilter: true,
            shortReplyLowTokens: true,
            maxBrainChars: 4000,
            cognitiveFraming: "off",
            defaultFrames: "auto",
            defaultSenses: "off",
            diagErrorLimit: 5,
            agents: [],
            aliasMap: {}
        });
        /** @type {config} */
        const config = { card: null };
        /**
         * Strips a string down to lowercase letters only
         * Used for fuzzy matching of setting names
         * @param {string} s - Input string
         * @returns {string} Simplified string
         */
        const simplify = (s = "") => s.toLowerCase().replace(/[^a-z]+/g, "");
        /**
         * Factory function that creates builder/setter pairs for config fields
         * Handles both boolean and integer settings with validation
         * This simplifies the workflow every time I need to add a new setting
         * @param {string} key - Config property name
         * @param {*} setting - Default value from scenario settings
         * @param {Object} int - Integer constraints (lower, upper, suffix)
         * @returns {Object} Object with builder and setter functions
         */
        const factory = (key = "", setting = null, int = null) => ({
            // Builds the display string for the config card entry
            builder: (cfg = {}) => ` ${config[key] ?? cfg.setter?.(setting)}${(
                // Fancy suffix or boring suffix
                (typeof int?.suffix === "function") ? int.suffix() : int?.suffix ?? ""
            )}`,
            // Parses and validates a value, storing it in config
            setter: (value = null, fallible = false) => {
                // Helper to clamp integers within bounds
                const bound = (val = 20) => Math.min(Math.max(int?.lower ?? 1, val), int?.upper ?? 95);
                if ((typeof value === "boolean") && !int) {
                    // Boolean setting with a boolean value (easy case)
                    config[key] = value;
                } else if (Number.isInteger(value) && int) {
                    // Integer setting with an integer value (also easy)
                    config[key] = bound(value);
                } else if (typeof value !== "string") {
                    // Non-string non-matching type, use fallback unless fallible
                    if (fallible) {
                        return;
                    }
                    config[key] = fallback[key];
                } else if (int) {
                    // Parse integer from string, stripping decimals and non-digits
                    value = value.split(/[./]/, 1)[0].replace(/[^\d]+/g, "");
                    if (value !== "") {
                        config[key] = bound(parseInt(value, 10));
                    } else if (!fallible) {
                        config[key] = bound(fallback[key]);
                    }
                } else {
                    // Parse boolean from string with synonym support
                    value = simplify(value);
                    if (["true", "t", "yes", "y", "on", "1", "enable", "enabled"].includes(value)) {
                        config[key] = true;
                    } else if (["false", "f", "no", "n", "off", "0", "disable", "disabled"].includes(value)) {
                        config[key] = false;
                    } else if (!fallible) {
                        config[key] = fallback[key];
                    }
                }
                return config[key];
            }
        });
        /**
         * Template for building the Inner Self config card
         * Contains all the user-facing text and settings
         * @type {Object}
         */
        const template = {
            type: SYS_CONFIG_TYPE,
            title: "Inner Entity [ON]",
            // The config card entry contains the main settings
            entry: [
                { message: `=== Inner Entity build ${globalThis.INNER_ENTITY_BUILD} (OC patch ${globalThis.INNER_SELF_OC_BUILD}) ===` },
                {
                    message: `Inner Self grants story characters the ability to learn, plan, and adapt over time. Edit the entry and notes below to control how Inner Self behaves.`
                },
                { message: "Enable Inner Self:", ...factory(
                    "allow", S.IS_INNER_SELF_ENABLED_BY_DEFAULT
                ) },
                {
                    message: "Show detailed guide:",
                    builder: (cfg = {}) => ` ${(
                        ((hook === "context") || Number.isInteger(info.maxChars))
                        ? config.guide ?? cfg.setter?.(false)
                        : false
                    )}`,
                    setter: factory("guide", false).setter
                },
                {
                    message: "First name of player character:",
                    builder: (cfg = {}) => ` "${config.player || (() => {
                        const display = cfg.setter?.(S.PREDETERMINED_PLAYER_CHARACTER_NAME);
                        if (config.player === "") {
                            config.player = "the protagonist";
                        }
                        return display;
                    })()}"`,
                    setter: (value = null, fallible = false) => {
                        const example = "Example";
                        if (typeof value === "string") {
                            config.player = value.replaceAll("\"", "").replace(example, "").trim();
                        } else if (fallible) {
                            return;
                        } else {
                            config.player = fallback.player;
                        }
                        return config.player || example;
                    }
                },
                { message: "Adventure in 1st, 2nd, or 3rd person:", ...factory(
                    "pov", S.FIRST_SECOND_OR_THIRD_PERSON_POV,
                    { lower: 1, upper: 3, suffix: () => ["st", "nd", "rd"][config.pov - 1] ?? "" }
                ) },
                { message: "Max brain size relative to story context:", ...factory(
                    "percent", S.PERCENTAGE_OF_RECENT_STORY_USED_FOR_BRAINS,
                    { lower: 1, upper: 95, suffix: "%" }
                ) },
                {
                    message: "Max brain size (characters, 0 = off):",
                    builder: (cfg = {}) => ` ${config.maxBrainChars ?? cfg.setter?.(S.MAX_BRAIN_CHARS)}`,
                    setter: (value = null, fallible = false) => {
                        const norm = normalizeMaxBrainChars(typeof value === "string" ? value.replace(/[^\d.-]/g, "") : value);
                        if (norm !== null) {
                            config.maxBrainChars = norm;
                        } else if (fallible) {
                            return;
                        } else {
                            config.maxBrainChars = normalizeMaxBrainChars(S.MAX_BRAIN_CHARS) ?? fallback.maxBrainChars;
                        }
                        return config.maxBrainChars;
                    }
                },
                {
                    message: "Cognitive framing (off, constrained, always):",
                    builder: (cfg = {}) => ` ${config.cognitiveFraming ?? cfg.setter?.(S.COGNITIVE_FRAMING)}`,
                    setter: (value = null, fallible = false) => {
                        if (typeof value === "string" || typeof value === "boolean") {
                            config.cognitiveFraming = normalizeCognitiveFraming(value);
                        } else if (fallible) {
                            return;
                        } else {
                            config.cognitiveFraming = normalizeCognitiveFraming(S.COGNITIVE_FRAMING);
                        }
                        return config.cognitiveFraming;
                    }
                },
                { message: "Recent turns searched for name triggers:", ...factory(
                    "distance", S.NUMBER_OF_ACTIONS_TO_LOOK_BACK_FOR_TRIGGERS,
                    { lower: 1, upper: 250 }
                ) },
                {
                    message: "Visual indicator of current NPC triggers:",
                    builder: (cfg = {}) => ` "${(
                        config.indicator ?? cfg.setter?.(S.ACTIVE_CHARACTERS_VISUAL_INDICATOR_SYMBOL)
                    )}"`,
                    setter: (value = null, fallible = false) => (
                        (typeof value === "string")
                        ? (config.indicator = value.replace(/["\u200B-\u200D]+/g, "").trim())
                        : (fallible)
                        ? null
                        : (config.indicator = fallback.indicator)
                    )
                },
                { message: "Thought formation chance per turn:", ...factory(
                    "chance", S.THOUGHT_FORMATION_CHANCE_PER_TURN,
                    { lower: 0, upper: 100, suffix: "%" }
                ) },
                { message: "Half thought chance for Do/Say/Story:", ...factory(
                    "half", S.IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY
                ) },
                { message: "Brain card notes store brains as JSON:", ...factory(
                    "json", S.IS_JSON_FORMAT_USED_FOR_BRAIN_CARD_NOTES
                ) },
                { message: "Enable debug mode to see model tasks:", ...factory(
                    "debug", S.IS_DEBUG_MODE_ENABLED_BY_DEFAULT
                ) },
                { message: "Pin this config card near the top:", ...factory(
                    "pin", S.IS_CONFIG_CARD_PINNED_BY_DEFAULT
                ) },
                {
                    message: "Toast brain operations:",
                    builder: (cfg = {}) => ` ${config.toastOps ?? cfg.setter?.(S.TOAST_BRAIN_OPERATIONS)}`,
                    setter: (value = null, fallible = false) => {
                        if (typeof value === "string" || typeof value === "boolean") {
                            config.toastOps = normalizeToastOps(value);
                        } else if (fallible) {
                            return;
                        } else {
                            config.toastOps = normalizeToastOps(S.TOAST_BRAIN_OPERATIONS);
                        }
                        return config.toastOps;
                    }
                },
                { message: "Filter triggers by scene presence:", ...factory(
                    "scenePresence", S.SCENE_PRESENCE_FILTER
                ) },
                { message: "Clean split thoughts and prompt leaks:", ...factory(
                    "sanitizeOutput", S.SANITIZE_OUTPUT
                ) },
                { message: "Parse character aliases in parentheses:", ...factory(
                    "aliasParsing", S.ALIAS_PARSING
                ) },
                { message: "Ignore OOC blocks in trigger scan:", ...factory(
                    "ignoreOocBlocks", S.IGNORE_OOC_BLOCKS
                ) },
                { message: "Filter non-person & possessive places:", ...factory(
                    "personOnlyMindFilter", S.PERSON_ONLY_MIND_FILTER
                ) },
                { message: "Detect repeated thought motifs:", ...factory(
                    "repeatedMotifFilter", S.REPEATED_MOTIF_FILTER
                ) },
                { message: "Short-reply mode for low tokens:", ...factory(
                    "shortReplyLowTokens", S.SHORT_REPLY_LOW_TOKENS
                ) },
                { message: "Max hook errors kept for diagnostics:", ...factory(
                    "diagErrorLimit", S.DIAGNOSTIC_ERROR_LIMIT,
                    { lower: 0, upper: 20 }
                ) },
                {
                    message: "Write the name(s) of your non-player characters at the very bottom of the \"notes\" section below. This is mandatory because it allows Inner Self to assemble independent minds for the correct individuals."
                }
            ],
            // Description section contains info and agent list
            description: [
                {
                    message: "Please visit my profile @LewdLeah through the link above and read my bio for simple steps to add Inner Self to your own scenarios! ❤️"
                },
                {
                    message: `Inner Self ${version} is an open-source and general-purpose AI Dungeon mod by LewdLeah. You have my full permission to use it with any scenario!`
                },
                {
                    // This is where players list their NPCs
                    message: "Write the first name of every intelligent story character on separate lines below, listed from highest to lowest trigger priority:",
                    builder: (cfg = {}) => {
                        const list = config.agents ?? cfg.setter?.(S.IMPORTANT_SCENARIO_CHARACTERS) ?? [];
                        const useAliases = config.aliasParsing ?? Boolean(S.ALIAS_PARSING);
                        return ["", "", ...list.map(a => formatAgentEntry(a, config.aliasMap, useAliases)), ""].join("\n");
                    },
                    setter: (value = null, fallible = false) => {
                        if (typeof value !== "string" && !Array.isArray(value)) {
                            if (fallible) return;
                            config.aliasMap = {};
                            return (config.agents = [...fallback.agents]);
                        }
                        const useAliases = config.aliasParsing ?? Boolean(S.ALIAS_PARSING);
                        const parsed = parseAgentEntries(value, config.player ?? S.PREDETERMINED_PLAYER_CHARACTER_NAME, useAliases);
                        config.aliasMap = parsed.aliasMap;
                        return (config.agents = parsed.agents);
                    }
                }
            ]
        };
        // Track discovered agents to avoid duplicates
        const agents = new Set();
        const stripConfigBadge = (s = "") => String(s).replace(/\s*\[(?:on|off|disabled)\]\s*$/i, "").trim();
        const cleanSysKeys = (keysStr = "") => {
            if (typeof keysStr !== "string") return "";
            let out = keysStr;
            const dllStart = "\u200D\uFE00\u200D";
            const dllEnd = "\u200D\uFE0F\u200D";
            const dIdx = out.indexOf(dllStart);
            if (dIdx !== -1) {
                const deIdx = out.indexOf(dllEnd, dIdx + dllStart.length);
                out = deIdx !== -1 ? (out.slice(0, dIdx) + out.slice(deIdx + dllEnd.length)) : out.slice(0, dIdx);
            }
            const sIdx = out.indexOf(STAMP_START);
            if (sIdx !== -1) {
                out = out.slice(0, sIdx);
            }
            return out.trim();
        };
        const isWithinEdits = (current = "", expected = "", maxMistakes = 2) => {
            let mistakes = 0, t = 0, c = 0;
            while ((t < expected.length) && (c < current.length)) {
                if (current[c] === expected[t]) {
                    t++; c++;
                    continue;
                }
                if (maxMistakes <= mistakes) return false;
                mistakes++;
                (current[c + 1] === expected[t])
                    ? c++
                    : (current[c] === expected[t + 1])
                    ? t++
                    : (t++, c++);
            }
            mistakes += (expected.length - t) + (current.length - c);
            return mistakes <= maxMistakes;
        };
        const isIEConfigCard = (card) => {
            const rawTitle = String(card.title || "");
            const current = simplify(stripConfigBadge(rawTitle));
            if (!current) return false;
            if (card.type === SYS_CONFIG_TYPE) {
                return (
                    isWithinEdits(current, "innerentity", 2) ||
                    isWithinEdits(current, "innerself", 2) ||
                    isWithinEdits(current, "configureinnerentity", 2) ||
                    isWithinEdits(current, "configureinnerself", 2)
                );
            }
            const ck = cleanSysKeys(card.keys);
            const hasMarkerKeys = (ck === u) || (ck === "Edit the entry above to configure Inner Entity") ||
                (typeof card.entry === "string" && card.entry.includes("Enable Inner Self:"));
            if (hasMarkerKeys && ["innerentity", "innerself", "configureinnerentity", "configureinnerself"].includes(current)) {
                return true;
            }
            if (/^configure\s+/i.test(rawTitle)) {
                return isWithinEdits(current, "configureinnerentity", 2) || isWithinEdits(current, "configureinnerself", 2);
            }
            return false;
        };
        // Scan all story cards in reverse order
        // Looking for config cards, agent cards, and duplicates (keep newest, remove older in-place)
        for (let i = storyCards.length - 1; -1 < i; i--) {
            const card = storyCards[i];
            if (!card || (typeof card !== "object") || Array.isArray(card)) {
                // Remove invalid cards (null, non-objects, arrays)
                storyCards.splice(i, 1);
            } else if ((typeof card.keys === "string") && card.keys.includes("\"agent\"")) {
                // This card has agent metadata, extract and validate it
                const metadata = deserialize(card.keys);
                if (typeof metadata.agent === "string") {
                    metadata.agent = cleanAgent(metadata.agent);
                    if (metadata.agent !== "") {
                        if (!agents.has(metadata.agent)) {
                            // First time seeing this brain card
                            agents.add(metadata.agent);
                            card.keys = JSON.stringify(metadata);
                            continue;
                        } else if (typeof card.title === "string") {
                            // Duplicate brain card, mark it as a copy
                            card.title = card.title.trim();
                            card.title = `Copy of ${(card.title === "") ? "Agent" : card.title}`;
                        }
                    }
                }
                // Invalid agent metadata, clear it
                card.keys = "";
            } else if ((typeof card.title !== "string") || (100 < card.title.length)) {
                // Skip cards with missing or absurdly long titles
                continue;
            } else if (card.title.startsWith("@") && !card.title.includes("figure")) {
                // Cards starting with @ are shorthand for adding agents
                const agent = cleanAgent(card.title.replace(/^[@\s]*/, ""));
                if (agent !== "") {
                    card.title = agent;
                    pending.add(agent);
                }
            } else if (!isIEConfigCard(card)) {
                continue;
            } else if (config.card === null) {
                // Found the newest config card
                config.card = card;
            } else if (typeof removeStoryCard === "function") {
                // Duplicate config card, remove it properly
                removeStoryCard(i);
            } else {
                // Fallback removal for duplicate config cards
                storyCards.splice(i, 1);
            }
        }
        /**
         * Builds a formatted string from template sections
         * @param {Array} source - Array of config message objects
         * @param {string} delimiter - String to join sections with
         * @returns {string} Formatted config text
         */
        const build = (source = [], delimiter = "\n\n") => (source
            .map(cfg => `> ${cfg.message}${cfg.builder?.(cfg) ?? ""}`)
            .join(delimiter)
        );
        if (config.card === null) {
            if (IS.configBackup && typeof IS.configBackup === "object") {
                for (const key of ["allow", "guide", "player", "pov", "percent", "maxBrainChars", "cognitiveFraming", "defaultFrames", "defaultSenses", "distance", "indicator", "chance", "half", "json", "debug", "pin", "toastOps", "scenePresence", "sanitizeOutput", "aliasParsing", "ignoreOocBlocks", "personOnlyMindFilter", "repeatedMotifFilter", "shortReplyLowTokens", "diagErrorLimit"]) {
                    if (IS.configBackup[key] !== undefined) {
                        config[key] = IS.configBackup[key];
                    }
                }
                if (Array.isArray(IS.configBackup.agents)) {
                    config.agents = [...IS.configBackup.agents];
                }
                if (IS.configBackup.aliasMap && typeof IS.configBackup.aliasMap === "object") {
                    config.aliasMap = { ...IS.configBackup.aliasMap };
                }
            }
            const initialAllow = (config.allow !== undefined) ? config.allow : Boolean(S.IS_INNER_SELF_ENABLED_BY_DEFAULT);
            const initialTitle = initialAllow ? "Inner Entity [ON]" : "Inner Entity [OFF]";
            // If no config card exists, create one (or auto-respawn from 6B backup) and recurse
            addStoryCard(u,
                build(template.entry, "\n"),
                SYS_CONFIG_TYPE,
                initialTitle,
                build(template.description, "\n\n")
            );
            // Recurse to parse the newly created card
            return Config.get(pending);
        }
        // Parse existing card content to extract user-modified settings
        // This is where IS reads back what the player has configured
        // Abomination :3
        ["entry", "description"].map(source => [source, (
            (typeof config.card[source] === "string")
            // Split on >, filter for lines with colons, extract key-value pairs
            ? ((parsed) => {
                // If description contains plain name lines without >, extract them for agent names
                if (source === "description") {
                    const plainNames = config.card.description.split("\n")
                        .map(l => l.trim())
                        .filter(l => l && !l.startsWith("[") && !l.startsWith("Please") && !l.startsWith("Inner Self") && !l.startsWith("Write") && !l.startsWith(">") && !l.startsWith("#") && !l.startsWith("==="));
                    if (plainNames.length > 0) {
                        parsed[simplify("Write the first name of every intelligent story character on separate lines below, listed from highest to lowest trigger priority:")] = plainNames.join("\n");
                    }
                }
                return parsed;
            })(Object.fromEntries((config.card[source]
                .split(/\r?\n|\s*>[\s>]*/)
                .filter(block => block.includes(":"))
                .map(block => block.replace(/^\s*[-*>]\s*/, "").split(/\s*:[\s:]*/, 2))
            ).map(pair => [simplify(pair[0]), pair[1].trimEnd()]))) : {}
        )]).forEach(([source, extractive]) => template[source].forEach(cfg => {
            // Try to set each config value from extracted content (fallible mode)
            const extractedVal = extractive[simplify(cfg.message)] ?? (
                cfg.message.includes("intelligent story character")
                ? (extractive["characternames"] ?? extractive[simplify("Character names")])
                : undefined
            );
            cfg.setter?.(extractedVal, true);
        }));
        // Merge all discovered agents: config, brain card metadata, and "@" pending (cleaned & case-deduped)
        const cleanPending = [...pending].map(a => cleanAgent(a)).filter(Boolean);
        const seenAgentsLower = new Set();
        const mergedAgents = [];
        for (const a of [...(config.agents ?? fallback.agents), ...agents, ...cleanPending]) {
            const cleaned = cleanAgent(a);
            if (!cleaned || isPlayerChar(cleaned)) continue;
            const lower = cleaned.toLowerCase();
            if (!seenAgentsLower.has(lower)) {
                seenAgentsLower.add(lower);
                mergedAgents.push(cleaned);
            }
        }
        config.agents = mergedAgents;
        // Default config.allow before syncing title so legacy cards missing "Enable Inner Self:" don't flip to [OFF]
        if (typeof config.allow !== "boolean") {
            config.allow = Boolean(S.IS_INNER_SELF_ENABLED_BY_DEFAULT);
        }
        // Honor "Inner Entity [OFF]" / "[ON]" title toggles alongside entry "Enable Inner Self:"
        const rawCfgTitle = String(config.card.title || "").trim();
        const titleWantsOff = /\[\s*off\s*\]\s*$/i.test(rawCfgTitle);
        const titleWantsOn = /\[\s*on\s*\]\s*$/i.test(rawCfgTitle);
        const prevBackupAllow = (IS.configBackup && typeof IS.configBackup.allow === "boolean") ? IS.configBackup.allow : null;
        if (prevBackupAllow !== null) {
            if (titleWantsOff && prevBackupAllow === true && config.allow === true) {
                config.allow = false;
            } else if (titleWantsOn && prevBackupAllow === false && config.allow === false) {
                config.allow = true;
            }
        } else if (titleWantsOff && config.allow === true && !rawCfgTitle.includes("\n")) {
            config.allow = false;
        }
        // Update the card with the canonical SysConfig format so it sticks after the hook ends
        config.card.type = SYS_CONFIG_TYPE;
        config.card.title = config.allow ? "Inner Entity [ON]" : "Inner Entity [OFF]";
        config.card.entry = build(template.entry, "\n");
        config.card.description = `[build ${globalThis.INNER_SELF_OC_BUILD}]\n`
            + build(template.description, "\n\n");
        const dllStart = "\u200D\uFE00\u200D";
        const preserveIdx = (typeof config.card.keys === "string")
            ? (config.card.keys.includes(dllStart)
                ? config.card.keys.indexOf(dllStart)
                : (config.card.keys.includes(STAMP_START) ? config.card.keys.indexOf(STAMP_START) : -1))
            : -1;
        const existingStamp = preserveIdx !== -1 ? config.card.keys.slice(preserveIdx) : "";
        config.card.keys = u + existingStamp;
        IS.configBackup = {
            allow: config.allow,
            guide: config.guide,
            player: config.player,
            pov: config.pov,
            percent: config.percent,
            distance: config.distance,
            indicator: config.indicator,
            chance: config.chance,
            half: config.half,
            json: config.json,
            debug: config.debug,
            pin: config.pin,
            toastOps: config.toastOps,
            scenePresence: config.scenePresence,
            sanitizeOutput: config.sanitizeOutput,
            aliasParsing: config.aliasParsing,
            ignoreOocBlocks: config.ignoreOocBlocks,
            personOnlyMindFilter: config.personOnlyMindFilter,
            repeatedMotifFilter: config.repeatedMotifFilter,
            shortReplyLowTokens: config.shortReplyLowTokens,
            diagErrorLimit: config.diagErrorLimit,
            agents: Array.isArray(config.agents) ? [...config.agents] : [],
            aliasMap: (config.aliasMap && typeof config.aliasMap === "object") ? { ...config.aliasMap } : {}
        };
        IS.diagErrorLimit = config.diagErrorLimit;
        return config;
    } }
    /**
     * Removes the visual indicator prefix from a card title
     * The indicator is separated by a zero-width space char
     * @param {Object} card - Story card object to modify
     * @returns {void}
     */
    const deindicate = (card = {}) => {
        if (typeof card.title !== "string") {
            // Cry
            card.title = "";
        } else if (card.title.includes("\u200B")) {
            // Strip everything before and including the zero-width space
            card.title = (card.title
                .slice(card.title.indexOf("\u200B") + 1)
                .replaceAll("\u200B", "")
                .trim()
            );
        }
        return;
    };
    /**
     * Agent class - Represents an NPC with a simulated brain
     * Each agent has their own story card that stores their thoughts
     * The brain is a key-value store of labeled thoughts
     * @class
     */
    const normalizeCognitiveFraming = (raw) => {
        if (typeof raw === "boolean") return raw ? "always" : "off";
        const s = String(raw || "").trim().toLowerCase();
        if (s === "always" || s === "on" || s === "true" || s === "1") return "always";
        if (s === "constrained" || s === "compact" || s === "full" || s === "cap") return "constrained";
        return "off";
    };

    const normalizeMaxBrainChars = (raw) => {
        const n = Number(raw);
        if (!Number.isFinite(n)) return null;
        const v = Math.round(n);
        if (v <= 0) return 0;
        return Math.min(30000, Math.max(800, v));
    };

    const parseChannelList = (raw) => {
        if (raw === undefined || raw === null) return null;
        let parts = [];
        if (Array.isArray(raw)) {
            parts = raw.map(v => String(v || "").trim().toLowerCase()).filter(Boolean);
        } else if (typeof raw === "string") {
            parts = raw.split(/[,\n]/).map(v => v.trim().toLowerCase()).filter(Boolean);
        } else if (raw === false) {
            return ["off"];
        } else {
            return null;
        }
        if (parts.length === 0) return null;
        const first = parts[0];
        if (first === "off" || first === "none" || first === "false" || first === "0") return ["off"];
        if (first === "auto") return ["auto"];
        const out = [];
        for (const p of parts) {
            const clean = p.replace(/[^a-z0-9_-]+/g, "");
            if (!clean || clean === "off" || clean === "none" || out.includes(clean)) continue;
            out.push(clean);
            if (out.length >= 3) break;
        }
        return out.length > 0 ? out : null;
    };

    const readCharacterCardCognitivePrefs = (agentName = "") => {
        const res = { maxChars: null, frames: null, senses: null };
        const needle = foldAccent(cleanAgent(agentName)).toLowerCase();
        if (!needle || typeof storyCards === "undefined" || !Array.isArray(storyCards)) return res;
        const SYS_EXCLUDED = new Set(["brain", "sysconfig", "systask", "sysdict", "sysdata", "archive"]);
        const card = storyCards.find(c => {
            if (!c || typeof c !== "object") return false;
            const cType = String(c.type || "").trim().toLowerCase();
            if (SYS_EXCLUDED.has(cType)) return false;
            const cTitle = foldAccent(String(c.title || "").replace(/\s*\[(?:ON|OFF|Disabled)\]\s*$/i, "")).trim().toLowerCase();
            if (!cTitle) return false;
            if (cTitle === needle) return true;
            if (cTitle.startsWith(needle + ":") || cTitle.startsWith(needle + " (") || cTitle.startsWith(needle + " #")) return true;
            return false;
        });
        if (!card) return res;
        // Notes (description) takes precedence over Entry
        for (const src of [String(card.description || ""), String(card.entry || "")]) {
            if (!src) continue;
            if (res.frames === null) {
                const fm = src.match(/^\s*frames?\s*:\s*(.+)$/im);
                if (fm && fm[1]) res.frames = parseChannelList(fm[1]);
            }
            if (res.senses === null) {
                const sm = src.match(/^\s*senses?\s*:\s*(.+)$/im);
                if (sm && sm[1]) res.senses = parseChannelList(sm[1]);
            }
            if (res.maxChars === null) {
                const mm = src.match(/^\s*max_brain(?:_chars)?\s*:\s*(\d+)\s*$/im);
                if (mm && mm[1]) {
                    const n = Number(mm[1]);
                    if (Number.isFinite(n)) res.maxChars = n <= 0 ? 0 : Math.min(30000, Math.max(800, Math.round(n)));
                }
            }
        }
        return res;
    };

    const buildCognitiveFramingLine = (agent, constrained, framingMode = "off") => {
        const mode = framingMode || "off";
        if (mode === "off") return "";
        const frames = agent.effectiveFrames;
        const senses = agent.effectiveSenses;
        const hasExplicitFrames = Array.isArray(frames) && frames.length > 0 && frames[0] !== "auto" && frames[0] !== "off";
        const hasExplicitSenses = Array.isArray(senses) && senses.length > 0 && senses[0] !== "auto" && senses[0] !== "off";
        if (mode === "constrained" && !constrained && !hasExplicitFrames && !hasExplicitSenses) return "";
        const sc = (typeof storyCards !== "undefined" && Array.isArray(storyCards)) ? storyCards : [];
        const framesMap = (ieDictApi && typeof ieDictApi.getMap === "function")
            ? (ieDictApi.getMap("ie.frames", { storyCards: sc, lowercase: true }) || {})
            : {};
        const sensesMap = (ieDictApi && typeof ieDictApi.getMap === "function")
            ? (ieDictApi.getMap("ie.senses", { storyCards: sc, lowercase: true }) || {})
            : {};
        const parts = [];
        const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

        if (Array.isArray(frames) && frames.length > 0 && frames[0] !== "off") {
            if (frames[0] === "auto") {
                const loaded = Object.keys(framesMap).slice(0, 6);
                const hint = loaded.length > 0 ? ` (e.g. ${loaded.join(", ")})` : "";
                parts.push(clip(`Frame distilled thoughts via a conceptual metaphor/parable fitting ${agent.name}${hint}.`, 175));
            } else {
                const labels = ["Primary", "Secondary", "Tertiary"];
                const items = frames.slice(0, 3).map((name, i) => {
                    const def = typeof framesMap[name] === "string" && framesMap[name].trim()
                        ? ` (${clip(framesMap[name].trim(), 30)})`
                        : "";
                    return `${labels[i]}: ${name}${def}`;
                });
                const suffix = items.length >= 2 ? " Hold all in tension." : "";
                const head = `Framing — ${items.join("; ")}.`;
                parts.push(`${clip(head, 175 - suffix.length)}${suffix}`);
            }
        }
        if (Array.isArray(senses) && senses.length > 0 && senses[0] !== "off") {
            if (senses[0] === "auto") {
                parts.push("Favor sensory details natural to this character.");
            } else {
                const items = senses.slice(0, 3).map(name => {
                    const def = typeof sensesMap[name] === "string" && sensesMap[name].trim()
                        ? ` (${clip(sensesMap[name].trim(), 22)})`
                        : "";
                    return `${name}${def}`;
                });
                parts.push(clip(`Senses: ${items.join(" > ")}.`, 110));
            }
        }
        if (parts.length === 0) return "";
        const guardrail = "Keep concrete names/facts intact.";
        return `\n- ${parts.join(" ")} ${guardrail}`;
    };

    const IE_CORE_FRAMES_PACK = Object.freeze({"id":"ie-frames-core","title":"Dict: IE Cognitive Frames","entry":"id: ie-frames-core\nversion: 1.0.0\nlang: *\npriority: 15\nmode: merge\n# Auto-seeded by Inner-Entity. Rename with [OFF] to disable.\n# Custom SysDict packs (priority: 20+) override these entries.","description":"ie.senses:\n  visual: \"light, shadow, posture, gaze, color, and small visual tells\"\n  auditory: \"tone of voice, cadence, silence, footsteps, and ambient sound\"\n  tactile: \"texture, pressure, temperature, grit, sharpness, and contact\"\n  olfactory: \"scent, smoke, iron, rain, perfume, rot, and stale air\"\n  gustatory: \"taste, bitterness, salt, metallic tang, hunger, and thirst\"\n  kinesthetic: \"weight, balance, momentum, reach, stillness, and recoil\"\n  somatic: \"pulse, gut knot, chest tightness, dread, chill, and adrenaline\"\n  spatial: \"exits, sightlines, high ground, crowding, and personal thresholds\"\nie.frames:\n  ledger: \"trust and favors as bookkeeping: debts, tallies, margins, owing, and default\"\n  hearth: \"safety and belonging as shelter: warmth, embers, drafts, and locked doors\"\n  hunt: \"conflict and desire as pursuit: predator, prey, tracks, patience, and ambush\"\n  war: \"rivalry as battle: front lines, flanks, truces, sieges, terrain, and attrition\"\n  weather: \"mood and tension as climate: pressure drops, calm before storms, frost, and thaw\"\n  garden: \"growth and bonds as tending: seeds, roots, pruning, weeds, seasons, and rot\"\n  theater: \"social life as performance: masks, scripts, cues, rehearsals, and stagecraft\"\n  game: \"strategy as play: gambits, bluffs, tells, stakes, odds, and leverage\"\n  journey: \"choices as travel: crossroads, burdens, footing, detours, and milestones\"\n  architecture: \"character and institutions as structure: foundations, cracks, pillars, and facades\"\n  music: \"interaction as rhythm: harmony, dissonance, tempo, silence, and resonance\"\n  law: \"conduct as judgment: precedent, oaths, evidence, verdicts, and reparation\"\n  trade: \"relationships as exchange: bargains, collateral, goodwill, and fair value\"\n  river: \"time and emotion as water: currents, eddies, shallows, flooding, and drift\"\n  fire: \"passion and danger as flame: sparks, kindling, heat, smoke, and ash\"\n  clockwork: \"plans as mechanism: gears, tension, tolerances, springs, and timing\"\n  strict_father: \"order through discipline and authority: self-reliance, clear rules, earned reward, strength, and firm consequences\"\n  nurturant_parent: \"order through empathy and care: protection, mutual responsibility, growth, fairness, and healing harm\"\n  stewardship: \"benevolence as caretaking: lifting others, protecting the vulnerable, and shared flourishing\"\n  mercy: \"grace over strictness: second chances, easing suffering, and refusing needless cruelty\"\n  dominion: \"malevolence as ownership: subjugation, hierarchy as control, breaking wills, and zero-sum power\"\n  spite: \"malice as grievance: cruelty, humiliation, settling scores, and delighting in another's fall\"\n  opportunism: \"self-interest as advantage: shifting loyalties, extracting leverage, and cutting losses\""});

    const ensureFramesPackSeeded = (force = false) => {
        if (!IE_CORE_FRAMES_PACK) return 0;
        if (typeof storyCards === "undefined" || !Array.isArray(storyCards)) return 0;
        if (!force && IS.framesSeeded) return 0;
        IS.framesSeeded = true;
        if (ieDictApi && typeof ieDictApi.seedPacks === "function") {
            const packSpec = Object.assign({}, IE_CORE_FRAMES_PACK, {
                aliases: ["frames-core", "ie-cognitive-frames"]
            });
            return ieDictApi.seedPacks([packSpec], { storyCards }).added;
        }
        return 0;
    };

    class Agent {
        // Private fields for encapsulation
        // Percentage of context reserved for this agent's brain
        #percent;
        // Global default max brain chars (0 = off)
        #defaultMaxChars;
        // Global default cognitive frames / senses
        #defaultFrames;
        #defaultSenses;
        // Cached character Story Card cognitive prefs
        #cardPrefs = null;
        // Visual indicator symbol shown when agent is triggered
        #indicator;
        // Cached reference to the agent's brain card
        #card = null;
        // Cached parsed brain contents
        #brain = null;
        // Cached parsed metadata
        #metadata = null;
        /**
         * Creates a new Agent instance
         * The agent will find or create their brain card automatically
         * @param {string} name - The name of the agent (used for triggering)
         * @param {Object} [options] - Optional settings for the agent
         * @param {number} [options.percent=30] - Context reserved for brain contents
         * @param {string} [options.indicator=null] - Visual indicator when triggered
         * @param {number} [options.maxChars=0] - Default max brain chars (0 = unlimited)
         * @param {string|string[]} [options.defaultFrames="auto"] - Default cognitive frame list
         * @param {string|string[]} [options.defaultSenses="off"] - Default sensory priority list
         */
        constructor(name = "", { percent = 30, indicator = null, maxChars = 0, defaultFrames = "auto", defaultSenses = "off" } = {}) {
            this.#indicator = indicator;
            this.#percent = percent;
            this.#defaultMaxChars = Number.isFinite(Number(maxChars)) ? Number(maxChars) : 0;
            this.#defaultFrames = defaultFrames;
            this.#defaultSenses = defaultSenses;
            this.name = name;
            return this;
        }
        get cardPrefs() {
            if (this.#cardPrefs === null) {
                this.#cardPrefs = readCharacterCardCognitivePrefs(this.name);
            }
            return this.#cardPrefs;
        }
        get effectiveMaxChars() {
            const meta = this.metadata;
            if (meta && meta.maxChars !== undefined && meta.maxChars !== null) {
                const n = Number(meta.maxChars);
                if (Number.isFinite(n)) return n <= 0 ? 0 : Math.min(30000, Math.max(800, Math.round(n)));
            }
            if (this.cardPrefs.maxChars !== null) return this.cardPrefs.maxChars;
            return this.#defaultMaxChars > 0 ? this.#defaultMaxChars : 0;
        }
        get effectiveFrames() {
            const meta = this.metadata;
            const explicit = parseChannelList(meta?.frames ?? meta?.frame);
            if (explicit !== null) return explicit;
            if (this.cardPrefs.frames !== null) return this.cardPrefs.frames;
            return parseChannelList(this.#defaultFrames);
        }
        get effectiveSenses() {
            const meta = this.metadata;
            const explicit = parseChannelList(meta?.senses ?? meta?.sense);
            if (explicit !== null) return explicit;
            if (this.cardPrefs.senses !== null) return this.cardPrefs.senses;
            return parseChannelList(this.#defaultSenses);
        }
        /**
         * Gets or creates the agent's brain card
         * Uses lazy initialization and caching
         * @returns {Object} The agent's story card
         */
        get card() {
            if (this.#card !== null) {
                // Return cached card if stored
                return this.#card;
            }
            /**
             * Creates a new brain card for this agent
             * Includes a timestamp for debugging purposes
             * @param {string} name - Display name for the card
             * @returns {Object} The newly created card
             */
            const buildCard = (name = this.name) => addStoryCard(
                JSON.stringify({ agent: this.name }),
                (() => {
                    // Generate a pretty timestamp for the initialization comment
                    const time = new Date();
                    const match = time.toLocaleString("en-US", {
                        timeZone: "UTC",
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true
                    }).match(/(\d+)\/(\d+)\/(\d+),?\s*(\d+:\d+\s*[AP]M)/);
                    return `// initialized @ ${(
                        match
                        ? `${match[3]}-${match[1]}-${match[2]} ${match[4]}`
                        : time.toISOString().replace("T", " ").slice(0, 16)
                    )} UTC`;
                })(),
                "Brain",
                name,
                JSON.stringify({}),
                // Thank you Mavrick
                { returnCard: true }
            );
            /**
             * Checks if a card belongs to this agent
             * @param {Object} card - Card to check
             * @returns {boolean} true if this is the right card
             */
            const isAgent = (card = {}) => (
                (typeof card.keys === "string")
                && card.keys.includes("\"agent\"")
                && (deserialize(card.keys).agent === this.name)
            );
            if (typeof this.#indicator !== "string") {
                // If no indicator is set, just find or create the card
                for (const card of storyCards) {
                    if (isAgent(card)) {
                        // Found an existing card
                        this.#card = card;
                        return this.#card;
                    }
                }
                // No existing card found, create one
                this.#card = buildCard();
                return this.#card;
            }
            // The Agent class instance was constructed with an indicator
            // Update card titles during the same iteration because reasons
            this.#indicator = this.#indicator.trim();
            const prefix = `${this.#indicator}\u200B`;
            for (const card of storyCards) {
                // Remove indicators from all cards
                deindicate(card);
                if ((this.#card === null) && isAgent(card)) {
                    // Found the brain card, add the indicator prefix
                    if (this.#indicator !== "") {
                        card.title = (card.title === "") ? prefix : `${prefix} ${card.title}`;
                    }
                    this.#card = card;
                }
            }
            if (this.#card === null) {
                // Still no card? Create one with the indicator
                this.#card = (this.#indicator === "") ? buildCard() : buildCard(`${prefix} ${this.name}`);
            }
            return this.#card;
        }
        /**
         * Gets the agent's metadata from their card
         * Contains per-agent configurable settings like context percentage
         * @returns {Object} metadata object with validated percent
         */
        get metadata() {
            if (this.#metadata !== null) {
                // Return cached metadata if available
                return this.#metadata;
            }
            // Valid range for brain size percentage (inclusive)
            const [lower, upper] = [1, 95];
            this.#metadata = deserialize(this.card.keys);
            // Validate and normalize the percent value
            if (!Number.isInteger(this.#metadata.percent)) {
                // Uh oh
                this.#metadata.percent = (
                    ((typeof this.#metadata.percent === "number") && Number.isFinite(this.#metadata.percent))
                    ? Math.min(Math.max(lower, Math.round(this.#metadata.percent)), upper)
                    : this.#percent
                );
            } else if (this.#metadata.percent < lower) {
                // Clamp to minimum
                this.#metadata.percent = lower;
            } else if (upper < this.#metadata.percent) {
                // Clamp to maximum
                this.#metadata.percent = upper;
            } else {
                // Yippee
                return this.#metadata;
            }
            // Save the normalized metadata back to the card
            this.#card.keys = JSON.stringify(this.#metadata);
            return this.#metadata;
        }
        /**
         * Gets the agent's brain (thought storage)
         * Parses from the card description with repair mode enabled
         * Accepts both JSON and simplified formats for deserialization
         * Auto-detects format for backward (and forward) compatibile conversion
         * @returns {Object} Key-value store of thoughts
         */
        get brain() {
            if (this.#brain !== null) {
                // Return the cached brain if available
                return this.#brain;
            } else if (typeof this.card.description === "string") {
                this.card.description = this.card.description.trim();
            } else {
                this.card.description = "";
            }
            this.#brain = {};
            if (/^[\s{,]*"/.test(this.card.description) || /"[\s},]*$/.test(this.card.description)) {
                let parsed = false;
                // Parse the brain as JSON from the card description, with repairs allowed
                const source = deserialize(this.card.description, true);
                for (const key in source) {
                    // Only keep string values (the actual thoughts)
                    (typeof source[key] === "string") && ((this.#brain[key] = source[key]), (parsed = true));
                }
                if (parsed) {
                    // Conclude if the brain contains any string-valued properties
                    return this.#brain;
                }
                // Failed to parse any meaningful thoughts, try the simple format instead
            }
            // Parse the brain from the card description using the simple format
            for (const line of this.card.description.split("\n")) {
                const clean = line.trim();
                if (clean === "") {
                    continue;
                }
                // Find the first colon (allows colons in values like "5:30 PM")
                const bisector = clean.indexOf(":");
                if (bisector === -1) {
                    // No key-value pair on this line
                    continue;
                }
                // Remove unwanted leading/trailing chars from both key and value
                const [key, value] = [
                    // Left of colon
                    clean.slice(0, bisector),
                    // Right of colon
                    clean.slice(bisector + 1)
                ].map(twin => twin.replace(/(?:^[\s{},"_\\]*|[\s{},"_\\]*$)/g, ""));
                if ((key !== "") && (value !== "")) {
                    // Only add if key and value are both non-empty
                    this.#brain[key] = value;
                }
            }
            return this.#brain;
        }
        /**
         * Clears the cached brain, forcing a re-parse on next access
         * Head empty UwU
         * @returns {void}
         */
        lobotomize() {
            this.#brain = null;
            return;
        }
    }
    /**
     * Gets the most recent non-empty action from history
     * Ignores actions that are just zero-width chars >:3
     * @returns {Object|undefined} The previous action or undefined
     */
    const getPrevAction = () => history.findLast(a => !/^[\u200B-\u200D]*$/.test(a?.text ?? a?.rawText ?? ""));
    // ==================== CONTEXT HOOK ====================
    // This is where (half) of the magic happens: Inner Self injects brains and tasks into context
    // Infer the current lifecycle hook
    if ((hook === "context") || (!hook && Number.isInteger(info.maxChars))) {
        const OC_BUILD = globalThis.INNER_SELF_OC_BUILD;
        const THOUGHT_CARD_TITLE = "Inner Entity Task — do not edit";
        const LEGACY_THOUGHT_TITLES = [
            "\uD83E\uDDE0 Inner Entity Task — do not edit",
            "\uD83E\uDDE0 Inner Self Task — do not edit",
            "Inner Self Task — do not edit"
        ];
        const THOUGHT_CARD_KEYS = "the,a,an,you,and,to,of,it,is,was,in,on,aidungeon";
        const getThoughtTaskCard = (createIfMissing = false) => {
            let found = null;
            for (let i = storyCards.length - 1; i >= 0; i--) {
                const c = storyCards[i];
                if (!c || typeof c !== "object") continue;
                const title = String(c.title || "");
                const isTask = (title === THOUGHT_CARD_TITLE)
                    || LEGACY_THOUGHT_TITLES.includes(title)
                    || (c.type === SYS_TASK_TYPE && /inner\s*(?:entity|self)\s*task/i.test(title));
                if (!isTask) continue;
                if (!found) {
                    found = c;
                    found.type = SYS_TASK_TYPE;
                    found.title = THOUGHT_CARD_TITLE;
                } else if (typeof removeStoryCard === "function") {
                    removeStoryCard(i);
                } else {
                    storyCards.splice(i, 1);
                }
            }
            if (!found && createIfMissing) {
                addStoryCard(THOUGHT_CARD_KEYS, "", SYS_TASK_TYPE, THOUGHT_CARD_TITLE, "");
                found = storyCards.find(c => c && (c.title || "") === THOUGHT_CARD_TITLE && c.type === SYS_TASK_TYPE)
                    || storyCards.find(c => c && (c.title || "") === THOUGHT_CARD_TITLE)
                    || null;
            }
            return found;
        };
        function deactivateThoughtCard() {
            try {
                const ocBuild = globalThis.INNER_SELF_OC_BUILD;
                const card = getThoughtTaskCard(false);
                if (!card || ((card.keys === "") && (card.entry === ""))) {
                    return;
                }
                card.keys = "";
                card.entry = "";
                card.type = SYS_TASK_TYPE;
                card.title = THOUGHT_CARD_TITLE;
                card.description = `[build ${ocBuild}] route=context`
                    + ` useCacheEfficient=${(() => { try { return String(info.useCacheEfficient); } catch (e) { return "unreadable"; } })()}\n`
                    + "Inactive. Only used while AI Dungeon's Optimized Context setting is on. Safe to delete.";
            } catch (error) { /* bookkeeping must never break the turn */ }
        }
        // Ensure stop variable exists before any early return (the AID script sandbox is silly)
        globalThis.stop ??= false;
        // Scrub prior /ie & /is command turns and /IE -> output blocks from context so the story LLM never responds to them
        if (typeof text === "string" && (text.includes("/IE ") || /\/(?:i\s*e|i\s*s)\b/i.test(text))) {
            text = text
                .replace(/(?:^|\n)(?:>>>\s*)?\/IE (?:version|info|characters|status|help|add|think|cancel|toast|scene|sanitize|aliases) -> [^\n]*(?:\n  [^\n]*)*/g, "\n")
                .replace(/(?:^|\n)(?:>[^\n]*?\s|>\s*)?["'\u201C\u201D\u2018\u2019]?\/(?:i\s*e|i\s*s)(?=\s|$|[."'!?,;:])[^\n]*(?:\n[\u200B-\u200D]+)?/gi, "\n")
                .replace(/(?:^|\s)["'\u201C\u201D\u2018\u2019]?\/(?:i\s*e|i\s*s)(?=\s|$|[."'!?,;:])[^\n]*/gi, "")
                .replace(/\n{3,}/g, "\n\n")
                .trim();
        }
        // Strip [Sealed] lines and [Sealed]-marked story card entries so sealed content never enters character minds/prompts
        if (typeof text === "string") {
            if (/\[Sealed\]/i.test(text)) {
                text = stripSealedLines(text);
            }
            if (Array.isArray(storyCards) && storyCards.length > 0) {
                for (const c of storyCards) {
                    if (!c || typeof c !== "object") continue;
                    const meta = `${c.title || ""}\n${c.description || ""}`;
                    if (/\[Sealed\]/i.test(meta) && typeof c.entry === "string" && c.entry.trim()) {
                        const e = c.entry.trim();
                        if (text.includes(e)) {
                            text = text.split(e).join("").replace(/\n{3,}/g, "\n\n");
                        }
                    }
                }
            }
        }
        // If an Inner Entity slash command was processed on input, bypass mind injection for this turn
        // Note: Do NOT set stop = true, as AI Dungeon's runner marks stopped action requests as failed.
        // Instead, the output hook will cleanly intercept and deliver state.InnerEntity.commandOutput.
        if (typeof state !== "undefined" && state?.InnerEntity?.commandOutput && !state?._aid_fd?.allowAiTurn) {
            deactivateThoughtCard();
            return;
        }
        // Calculate the player's context limit with a small buffer
        const limit = Math.max((Math.min(text.length, info.maxChars) - 10), 4500);
        // Reset agent trigger for this turn
        IS.agent = "";
        /** @type {config} */
        const config = Config.get();
        if (config.pin) {
            // Move config card to top of list if pinning is enabled
            const index = storyCards.indexOf(config.card);
            if (0 < index) {
                storyCards.splice(index, 1);
                storyCards.unshift(config.card);
            }
        }
        if (typeof IS === "object" && IS) {
            IS.sceneAway = {};
        }
        const unzero = () => ((text = text.replace(/[\u200B-\u200D]+/g, "") || " "), (IS.encoding = ""));
        const isForeignTurnLock = Boolean(
            (typeof state === "object" && state?._aid_fd?.allowAiTurn && state?._aid_fd?.ownerMod !== "inner-entity") ||
            (cscp && (
                (typeof cscp.isForeignCommand === "function" && cscp.isForeignCommand(myUid, "inner-entity")) ||
                (typeof cscp.isForeignTask === "function" && cscp.isForeignTask(myUid, "inner-entity"))
            ))
        );
        if (IS.AC && typeof IS.AC === "object") {
            IS.AC.event = false;
        }
        if (stop !== true && !isForeignTurnLock) {
            ensureFramesPackSeeded(false);
        }
        const isStandaloneForeignSlash = Boolean(typeof state !== "undefined" && state && !state._aid_fd?.allowAiTurn && (
            state._aid_foreign_slash ||
            (state._aid_system_command && !state?.InnerEntity?.commandOutput)
        ));
        const curTurn = Number.isInteger(info?.actionCount) ? info.actionCount : (Array.isArray(history) ? history.length : -1);
        if (typeof globalThis.AIDStdio?.flushModuleContext === "function") {
            [text, stop] = globalThis.AIDStdio.flushModuleContext("inner-entity", text, stop, {
                state,
                info: typeof info === "object" ? info : null,
                storyCards: Array.isArray(storyCards) ? storyCards : [],
                cscp
            });
        } else if (typeof state === "object" && state?._aid_fd && state._aid_fd.turn === curTurn && !state._aid_fd.flushed?.context && Array.isArray(state._aid_fd.llmQueue) && state._aid_fd.llmQueue.length > 0) {
            state._aid_fd.flushed.context = true;
            text = `${String(text || "")}\n<SYSTEM>\n[Command Output]\n${state._aid_fd.llmQueue.join("\n")}\n</SYSTEM>\n`;
        }
        const interop = collectInterop({
            phase: "context",
            turn: curTurn,
            storyCards: Array.isArray(storyCards) ? storyCards : [],
            text,
            cscp,
            slotUid: myUid
        });
        const emitInteropContextTurn = (askedName = null, askedKey = null) => {
            for (const fn of interop.onContextTurn) {
                try {
                    fn({
                        turn: curTurn,
                        asked: askedName || null,
                        key: askedKey || null,
                        build: String(globalThis.INNER_ENTITY_BUILD || "")
                    });
                } catch (_) {}
            }
        };
        const shouldHoldTurn = () => {
            const seamHold = Number.isInteger(IS?.holdTurn) && IS.holdTurn === curTurn;
            return Boolean(
                isExternalACEventActive()
                || isForeignTurnLock
                || isStandaloneForeignSlash
                || (stop === true)
                || seamHold
                || interop.standDown
                || interop.yieldTurn
            );
        };
        if (shouldHoldTurn()) {
            // Pause NPC thought generation while an upstream/downstream CSCP command/task, Auto-Cards task, foreign slash command, interop hold, or stop=true is active
            deactivateThoughtCard();
            IS.agent = "";
            emitInteropContextTurn(null, null);
            config.allow ? unzero() : ((IS.encoding = ""), (text ||= " "));
            return;
        }
        // Merge ephemeral interop cast/aliases/retirements without mutating Config.get() or the config Story Card
        if (interop.extraAgents.length > 0 || interop.retiredAgents.size > 0) {
            const baseAgents = Array.isArray(config.agents) ? config.agents : [];
            const seenLower = new Set();
            const mergedAgents = [];
            const mergedAliasMap = Object.assign(Object.create(null), config.aliasMap || {});
            const addEphemeral = (rawName, extraAliases = []) => {
                const clean = cleanAgent(rawName);
                const lower = clean.toLowerCase();
                if (!clean || interop.retiredAgents.has(lower) || isPlayerChar(clean)) return;
                if (!seenLower.has(lower)) {
                    seenLower.add(lower);
                    mergedAgents.push(clean);
                }
                const existing = Array.isArray(mergedAliasMap[lower]) ? mergedAliasMap[lower] : [clean];
                mergedAliasMap[lower] = [...new Set([...existing, ...extraAliases.map(a => cleanAgent(a)).filter(Boolean)])];
            };
            for (const a of baseAgents) addEphemeral(a);
            for (const p of interop.extraAgents) addEphemeral(p.name, p.aliases);
            const explicitExtraMap = Object.assign(Object.create(null), IS.explicitAgents || {});
            for (const p of interop.extraAgents) {
                const pl = cleanAgent(p.name).toLowerCase();
                if (pl) explicitExtraMap[pl] = true;
            }
            const usePersonFilter = config.personOnlyMindFilter ?? Boolean(S.PERSON_ONLY_MIND_FILTER);
            config.agents = usePersonFilter
                ? mergedAgents.filter(a => !isNonPersonOrPossessive(a, storyCards, explicitExtraMap, true))
                : mergedAgents;
            config.aliasMap = mergedAliasMap;
        } else if (config.personOnlyMindFilter ?? Boolean(S.PERSON_ONLY_MIND_FILTER)) {
            const explicitExtraMap = Object.assign(Object.create(null), IS.explicitAgents || {});
            config.agents = (Array.isArray(config.agents) ? config.agents : [])
                .filter(a => !isNonPersonOrPossessive(a, storyCards, explicitExtraMap, true));
        }
        if (!config.allow) {
            // Early exit if Inner Self is disabled
            IS.agent = "";
            IS.forceAgent = "";
            IS.pendingForce = null;
            deactivateThoughtCard();
            IS.encoding = "";
            text ||= " ";
            return;
        }
        /**
         * Removes visual indicators from all story cards
         * Called when no agent is triggered or Inner Self is disabled
         * @returns {void}
         */
        const deindicateAll = () => {
            for (const card of storyCards) {
                deindicate(card);
            }
            return;
        };
        if (config.agents.length === 0) {
            // No agents are configured
            IS.forceAgent = "";
            deactivateThoughtCard();
            deindicateAll();
            emitInteropContextTurn(null, null);
            unzero();
            return;
        }
        // ==================== AGENT TRIGGER DETECTION ====================
        // TRIGGER SCORING: narration outweighs dialogue.
        //
        // A name inside quoted speech means the character is being TALKED
        // ABOUT. A name in narration means they are on the page. Observed
        // live: Karane said "Hakari's probably already in the classroom",
        // Hakari was selected while standing in another room, and the model --
        // asked for the inner thought of someone who was not in the scene --
        // wrote Karane's thought instead. It even named the key
        // "karane_mad_you_intervened". Every mention of Hakari in that passage
        // was inside quotes; every mention of Karane was in narration.
        //
        // Quoted mentions are WEIGHTED DOWN, never excluded. A character can
        // be present and only ever spoken about, and hard exclusion would
        // silence them for the whole scene. Speech attribution still counts as
        // narration, because `"...," Karane says` puts the name outside the
        // quotation marks.
        const NARRATION_WEIGHT = 3;
        const DIALOGUE_WEIGHT = 1;
        /**
         * Marks every index of a string that sits inside quoted speech
         * No RegEx, in keeping with the scan below
         * @param {string} str - The action text
         * @returns {Array<boolean>} true where the index is inside quotes
         */
        const quotedMask = (str = "") => {
            const mask = new Array(str.length).fill(false);
            let open = false;
            for (let i = 0; i < str.length; i++) {
                const c = str.charCodeAt(i);
                if ((c === 0x201C) || (c === 0x300C) || (c === 0x00AB) || (c === 0x201E) || (c === 0x201F)) {
                    // Opening quote of a pair
                    open = true;
                    mask[i] = true;
                } else if ((c === 0x201D) || (c === 0x300D) || (c === 0x00BB)) {
                    // Closing quote of a pair
                    mask[i] = true;
                    open = false;
                } else if (c === 0x22) {
                    // Straight double quote, which has to toggle
                    mask[i] = true;
                    open = !open;
                } else {
                    mask[i] = open;
                }
            }
            return mask;
        };
        // Scan config.distance actions back through history to find the most recent agent trigger
        // Within one action, the highest scoring agents are kept and the tie is
        // broken exactly as before: RNG biased by order-of-priority in config.agents
        // Do it all without using ANY RegEx because I'm extra like that :3
        // (this block is blazingly fast)
        const possibilities = [];
        let forcedAgent = "";
        if ((!IS.forceAgent || !String(IS.forceAgent).trim()) && IS.pendingForce && typeof IS.pendingForce === "object") {
            const curHash = historyHash();
            if (IS.pendingForce.hash === curHash && IS.pendingForce.agent) {
                IS.forceAgent = IS.pendingForce.agent;
            } else {
                IS.pendingForce = null;
            }
        }
        if (typeof IS.forceAgent === "string" && IS.forceAgent.trim() !== "") {
            const lowerForce = foldAccent(cleanAgent(IS.forceAgent)).toLowerCase();
            const canonical = config.agents.find(a => foldAccent(cleanAgent(a)).toLowerCase() === lowerForce);
            if (canonical) {
                forcedAgent = canonical;
                possibilities.push(canonical);
                IS.triggers = `forced:${canonical}`;
            } else {
                IS.forceAgent = "";
            }
        }
        const escapeRegExp = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const splitSentences = (raw = "") => {
            const abbrAlt = ieDictApi
                ? ieDictApi.getList("common.abbreviations", { lowercase: false, includeEn: true })
                    .map(t => t.replace(/\.$/, ""))
                    .filter(Boolean)
                    .sort((a, b) => b.length - a.length)
                    .map(escapeRegExp)
                    .join("|")
                : "Mr|Mrs|Ms|Mx|Dr|St|Sr|Jr|Lt|Sgt|Capt|Gen|Col|Prof";
            const splitRx = abbrAlt
                ? new RegExp(`(?<!(?<![\\p{L}\\p{N}_])(?:${abbrAlt})\\.)(?<=[.!?]["')\\u201d\\u2019]*)\\s+|\\n+`, "iu")
                : /(?<=[.!?]["')\u201d\u2019]*)\s+|\n+/u;
            return String(raw || "").replace(/\r/g, "").split(splitRx).map(s => s.trim()).filter(Boolean);
        };
        const getAgentTerms = (canonical = "") => {
            const canonLower = cleanAgent(canonical).toLowerCase();
            const useAliases = config.aliasParsing ?? Boolean(S.ALIAS_PARSING);
            const rawList = (useAliases && config.aliasMap && Array.isArray(config.aliasMap[canonLower]))
                ? config.aliasMap[canonLower]
                : [canonical];
            return [...new Set(rawList.map(t => foldAccent(cleanAgent(t)).toLowerCase()).filter(Boolean))]
                .sort((a, b) => b.length - a.length);
        };
        const classifySentenceForAliases = (sentence = "", terms = []) => {
            if (!sentence || terms.length === 0) return { mentioned: false, hearsay: false, departed: false, negated: false, arrived: false };
            const foldedSentence = foldAccent(sentence);
            const alt = terms.map(escapeRegExp).join("|");
            const mentionRx = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})(?![\\p{L}\\p{N}_])`, "iu");
            if (!mentionRx.test(foldedSentence)) return { mentioned: false, hearsay: false, departed: false, negated: false, arrived: false };
            const negatedAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_negated_phrases", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "";
            const negated = negatedAlt
                ? new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})\\s+(?:${negatedAlt})(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence)
                : new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})\\s+(?:is|was|are|were)(?:n't|\\s+not|\\s+never|\\s+no\\s+longer)\\s+(?:here|present|around|there|with\\s+(?:you|us|me))(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence);
            const almostQualAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_almost_quals", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "almost|nearly|all\\s+but|half";
            const departAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_depart_verbs", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "leaves?|left|departs?|departed|exits?|exited|vanishes?|vanished|disappears?|disappeared|walks?\\s+out|walked\\s+out|storms?\\s+out|stormed\\s+out|slips?\\s+away|slipped\\s+away";
            const arriveAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_arrive_verbs", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "arrives?|arrived|enters?|entered|walks?\\s+in|walked\\s+in|steps?\\s+in|stepped\\s+in|returns?|returned|joins?|joined|appears?|appeared|sits?|sat|stands?|stood|speaks?|spoke|says?|said|asks?|asked|replies?|replied|looks?|looked|glances?|glanced|smiles?|smiled|frowns?|frowned|nods?|nodded";
            const hearsayAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_hearsay_terms", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "says?|said|claims?|claimed|mentions?|mentioned|reports?|reported|hears?|heard|learns?|learned|tells?|told|rumou?rs?|gossip|note|letter|sign|message|scroll|journal|diary|report|ledger";
            const nonExitAlt = ieDictApi
                ? [...ieDictApi.getList("ie.scene_non_exit_complements", { includeEn: true })].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")
                : "you|me|us|him|her|them|it|behind|alone|speechless|stunned";
            const almostLeave = almostQualAlt && departAlt
                ? new RegExp(`(?<![\\p{L}\\p{N}_])(?:${almostQualAlt})\\s+(?:rises?|stands?|turns?|starts?|begins?|goes\\s+to\\s+)?(?:${departAlt})(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence)
                : false;
            const nonExitLeft = nonExitAlt
                ? new RegExp(`(?<![\\p{L}\\p{N}_])left\\s+(?:${nonExitAlt}|[A-Z][a-z]+\\s+(?:alone|speechless|stunned|behind))(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence)
                : false;
            const departed = !almostLeave && !nonExitLeft && Boolean(departAlt) && new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})\\s+(?:[\\p{L}]+ly\\s+)?(?:${departAlt})(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence);
            const arrived = Boolean(arriveAlt) && new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})\\s+(?:[\\p{L}]+ly\\s+)?(?:${arriveAlt})(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence);
            const hearsay = Boolean(hearsayAlt) && new RegExp(`(?<![\\p{L}\\p{N}_])(?:${hearsayAlt})(?![\\p{L}\\p{N}_])[^.!?\\n]{0,80}(?<![\\p{L}\\p{N}_])(?:${alt})(?![\\p{L}\\p{N}_])`, "iu").test(foldedSentence);
            return { mentioned: true, hearsay, departed, negated, arrived };
        };
        const getSuppressedAgents = () => {
            const suppressed = new Set();
            try {
                if (Array.isArray(IS?.quiet)) {
                    for (const q of IS.quiet) {
                        const c = cleanAgent(q).toLowerCase();
                        if (c) suppressed.add(c);
                    }
                }
            } catch (_) {}
            return suppressed;
        };
        const evaluateScenePresence = () => {
            const stateMap = {};
            const awayReasons = {};
            try {
                const recent = [];
                for (let idx = history.length - 1, rem = config.distance; idx >= 0 && rem > 0; idx--) {
                    const rawTxt = history[idx]?.text ?? history[idx]?.rawText;
                    if (typeof rawTxt !== "string" || rawTxt.includes(">>>") || !rawTxt.trim()) continue;
                    const txt = /\[Sealed\]/i.test(rawTxt) ? stripSealedLines(rawTxt) : rawTxt;
                    if (!txt.trim()) continue;
                    recent.push(txt);
                    rem--;
                }
                recent.reverse();
                for (const agent of config.agents) {
                    const canonLower = cleanAgent(agent).toLowerCase();
                    const terms = getAgentTerms(agent);
                    let status = "unknown";
                    let reason = "";
                    for (const txt of recent) {
                        for (const sent of splitSentences(txt)) {
                            const cls = classifySentenceForAliases(sent, terms);
                            if (!cls.mentioned) continue;
                            if (cls.departed) {
                                status = "departed";
                                reason = "departed";
                            } else if (cls.negated && status !== "present") {
                                status = "departed";
                                reason = "not in scene";
                            } else if (cls.arrived || (!cls.hearsay && !cls.negated && !cls.departed)) {
                                status = "present";
                                reason = "";
                            } else if (cls.hearsay && status === "unknown") {
                                reason = "hearsay/written";
                            }
                        }
                    }
                    stateMap[canonLower] = status;
                    if (status === "departed" || reason) awayReasons[agent] = reason || status;
                }
            } catch (err) {
                recordHookError("evaluateScenePresence", err);
                return { stateMap: {}, awayReasons: {} };
            }
            return { stateMap, awayReasons };
        };
        const oocMarkerRx = ieDictApi
            ? ieDictApi.getRegex("common.ooc_markers", (list, _m, h) => {
                const alt = [...list].map(t => t.replace(/:+$/, "")).filter(Boolean).sort((a, b) => b.length - a.length).map(h.escapeRegExp).join("|") || "ooc|oob";
                return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})(?![\\p{L}\\p{N}_])`, "iu");
            }, { cacheTag: "ie-ooc-detect" })
            : /\bOO[BC]\b/i;
        const stripOocBlocks = (str) => {
            if (ieDictApi) {
                const alt = [...ieDictApi.getList("common.ooc_markers")].map(t => t.replace(/:+$/, "")).filter(Boolean).sort((a, b) => b.length - a.length).map(escapeRegExp).join("|") || "ooc|oob";
                return String(str || "")
                    .replace(new RegExp(`\\[\\s*(?:${alt})(?![\\p{L}\\p{N}_])[^\\]]*\\]|\\(\\s*(?:${alt})(?![\\p{L}\\p{N}_])[^)]*\\)`, "giu"), " ")
                    .replace(new RegExp(`(?:^|\\n)\\s*(?:${alt})\\s*:[^\\n]*`, "giu"), " ");
            }
            return String(str || "")
                .replace(/\[\s*OO[BC]\b[^\]]*\]|\(\s*OO[BC]\b[^)]*\)/gi, " ")
                .replace(/(?:^|\n)\s*OO[BC]\s*:[^\n]*/gi, " ");
        };
        const useOocFilter = (config.ignoreOocBlocks ?? Boolean(S.IGNORE_OOC_BLOCKS));
        const suppressedAgents = getSuppressedAgents();
        const useScenePresence = (config.scenePresence ?? Boolean(S.SCENE_PRESENCE_FILTER)) && !forcedAgent;
        const scenePresenceInfo = useScenePresence ? evaluateScenePresence() : { stateMap: {}, awayReasons: {} };
        IS.sceneAway = scenePresenceInfo.awayReasons;
        for (
            let [i, remaining] = [history.length - 1, config.distance];
            ((0 < remaining) && (-1 < i) && (possibilities.length === 0));
            i--
        ) {
            let actionText = history[i]?.text ?? history[i]?.rawText;
            if ((typeof actionText !== "string") || (actionText.indexOf(">>>") !== -1)) {
                // Skip invalid actions or Auto-Cards thingies
                continue;
            }
            if (/\[Sealed\]/i.test(actionText)) {
                actionText = stripSealedLines(actionText);
            }
            if (useOocFilter && oocMarkerRx.test(actionText)) {
                actionText = stripOocBlocks(actionText);
            }
            scan: {
                // Check if this action has any meaningful content
                for (let j = actionText.length - 1; -1 < j; j--) {
                    const c = actionText.charCodeAt(j);
                    if ((0x20 < c) && (c !== 0x200B) && (c !== 0x200C) && (c !== 0x200D)) {
                        // Fast accept any non-whitespace + non-zero-width char
                        break scan;
                    }
                }
                // Byeee
                continue;
            }
            remaining--;
            // Lowercase (and fold accents) for case- and diacritic-insensitive matching
            const lower = foldAccent(actionText).toLowerCase();
            // Casing can in principle change a string's length. If it ever does,
            // the mask no longer lines up, so score everything as narration
            // rather than score it wrongly.
            const mask = (lower.length === actionText.length) ? quotedMask(actionText) : null;
            const sentenceList = useScenePresence ? splitSentences(actionText) : null;
            const scores = [];
            let best = 0;
            // Check each agent in priority order
            for (let [a, n] = [0, config.agents.length]; a < n; a++) {
                const agentName = config.agents[a];
                const canonLower = cleanAgent(agentName).toLowerCase();
                if (suppressedAgents.has(canonLower) || interop.mutedAgents.has(canonLower)) {
                    scores.push(0);
                    continue;
                }
                if (useScenePresence && scenePresenceInfo.stateMap[canonLower] === "departed") {
                    scores.push(0);
                    continue;
                }
                const terms = getAgentTerms(agentName);
                let narration = 0;
                let dialogue = 0;
                if (useScenePresence && sentenceList) {
                    let cursor = 0;
                    for (const sent of sentenceList) {
                        const sentIdx = actionText.indexOf(sent, cursor);
                        const baseOffset = sentIdx !== -1 ? sentIdx : cursor;
                        if (sentIdx !== -1) cursor = sentIdx + sent.length;
                        const cls = classifySentenceForAliases(sent, terms);
                        if (!cls.mentioned || cls.departed || cls.negated || (cls.hearsay && !cls.arrived)) {
                            if (cls.mentioned && !IS.sceneAway[agentName]) {
                                IS.sceneAway[agentName] = cls.hearsay ? "hearsay/written" : (cls.departed ? "departed" : "not in scene");
                            }
                            continue;
                        }
                        const sentLower = foldAccent(sent).toLowerCase();
                        const hitSpans = [];
                        for (const term of terms) {
                            for (let p = sentLower.indexOf(term); p !== -1; p = sentLower.indexOf(term, p + 1)) {
                                const prevC = p > 0 ? sentLower.charCodeAt(p - 1) : 0;
                                const nextC = (p + term.length) < sentLower.length ? sentLower.charCodeAt(p + term.length) : 0;
                                if ((prevC < 97 || prevC > 122) && (nextC < 97 || nextC > 122)) {
                                    const end = p + term.length;
                                    if (!hitSpans.some(([s, e]) => p < e && end > s)) {
                                        hitSpans.push([p, end]);
                                        const absPos = baseOffset + p;
                                        (mask && mask[absPos]) ? dialogue++ : narration++;
                                    }
                                }
                            }
                        }
                    }
                } else {
                    const hitSpans = [];
                    for (const term of terms) {
                        for (let p = lower.indexOf(term); p !== -1; p = lower.indexOf(term, p + 1)) {
                            if ([((0 < p) ? lower.charCodeAt(p - 1) : 0), (
                                ((p + term.length) < lower.length)
                                ? lower.charCodeAt(p + term.length) : 0
                            )].every(c => ((c < 97) || (122 < c)))) {
                                const end = p + term.length;
                                if (!hitSpans.some(([s, e]) => p < e && end > s)) {
                                    hitSpans.push([p, end]);
                                    (mask && mask[p]) ? dialogue++ : narration++;
                                }
                            }
                        }
                    }
                }
                const score = (narration * NARRATION_WEIGHT) + (dialogue * DIALOGUE_WEIGHT);
                scores.push(score);
                if (best < score) {
                    best = score;
                }
            }
            if ((config.repeatedMotifFilter ?? Boolean(S.REPEATED_MOTIF_FILTER)) && scores.filter(s => s > 0).length > 1) {
                best = 0;
                for (let [a, n] = [0, config.agents.length]; a < n; a++) {
                    if (scores[a] > 0) {
                        const motif = detectRepeatedMotifs(new Agent(config.agents[a]).brain);
                        if (motif.hasLoop) {
                            scores[a] = Math.max(1, scores[a] - 1);
                        }
                    }
                    if (best < scores[a]) best = scores[a];
                }
            }
            if (0 < best) {
                // Keep only the top scorers, in priority order
                for (let [a, n] = [0, config.agents.length]; a < n; a++) {
                    if (scores[a] === best) {
                        possibilities.push(config.agents[a]);
                    }
                }
                // DIAGNOSTIC ONLY. Written to the task card's Notes, which
                // AI Dungeon never sends to the model. Without this the only
                // way to know why an agent was chosen is to guess at what the
                // action text was, which is not good enough.
                try {
                    const parts = [];
                    for (let [a, n] = [0, config.agents.length]; a < n; a++) {
                        if (0 < scores[a]) {
                            parts.push(`${config.agents[a]}:${scores[a]}`);
                        }
                    }
                    IS.triggers = parts.join(" ");
                } catch (error) { /* diagnostics never break a turn */ }
            }
        }
        if (possibilities.length === 0) {
            // No agent triggered, clean up and exit
            deactivateThoughtCard();
            // Strip zero-width chars and end with a single space
            text = `${text.replace(/\s*[\u200B-\u200D][\s\u200B-\u200D]*/g, "\n\n").trim()} `;
            deindicateAll();
            // Do fancy standoff spacing leading ahead of the next output
            IS.encoding = "";
            IS.agent = " ";
            text ||= " ";
            return;
        } else {
            // Use RNG for tie-breaking name triggers with some priority bias
            const n = possibilities.length;
            // Sum of weights
            const total = (n * (n + 1)) / 2;
            for (let [i, r] = [0, Math.random() * total]; i < n; i++) {
                r -= (n - i);
                if (r < 0) {
                    IS.agent = possibilities[i];
                    break;
                }
            }
        }
        // Temporary markers used to reliably identify sections of the context for later calculations
        const boundary = Object.freeze({
            // Hardcoded AID context header
            needle: "Recent Story:",
            // Marks start of recent story
            upper: "<|story|>",
            // Marks start of task instructions
            lower: "<|task|>"
        });
        /**
         * Replaces a substring in text with a replacement string
         * Expands to consume surrounding whitespace
         * @param {string} substring - String to find and replace
         * @param {string} replacement - String to replace with
         * @param {Function} fallback - Called if substring not found
         * @returns {void}
         */
        const setMarker = (substring = "", replacement = "", fallback = () => {}) => {
            let start = text.indexOf(substring);
            if (start === -1) {
                // Do stuff
                fallback();
                return;
            }
            let end = start + substring.length;
            // Expand left over whitespace
            while ((0 < start) && (text.charCodeAt(start - 1) < 33)) {
                start--;
            }
            // Expand right over whitespace
            while ((end < text.length) && (text.charCodeAt(end) < 33)) {
                end++;
            }
            text = `${text.slice(0, start)}${replacement}${text.slice(end)}`;
            return;
        };
        // Replace "Recent Story:" with the upper boundary marker
        setMarker(boundary.needle, boundary.upper, () => {
            // No needle found, append marker to end
            text = `${text.trimEnd()}${boundary.upper}`;
            return;
        });
        if (config.debug) {
            const start = text.indexOf(boundary.upper);
            if (start !== -1) {
                // In debug mode, strip out parenthetical task outputs from the recent story context
                text = `${text.slice(0, start + boundary.upper.length)}${(text
                    .slice(start + boundary.upper.length)
                    .replace(/\s*\([\s\S]*?\)\s*/g, "\n\n")
                )}`;
            }
        }
        // Construct the agent instance for the triggered NPC
        const agent = new Agent(IS.agent, {
            percent: config.percent,
            indicator: config.indicator,
            maxChars: config.maxBrainChars ?? 0,
            defaultFrames: config.defaultFrames ?? "auto",
            defaultSenses: config.defaultSenses ?? "off"
        });
        // Whitelist of thought labels allowed in this context
        const whitelist = new Set();
        /**
         * Builds the mind array from the agent's brain
         * Sorts thoughts and prepares them for context injection
         * @returns {Array} An array of [label, key, thought] triplets
         */
        const mind = (() => {
            // Sort direction: ascending (70%) or descending (30%)
            // Keeps things fresh and prevents bias toward recent or old thoughts
            const direction = (Math.random() < 0.7) ? 1 : -1;
            const brain = agent.brain;
            // Separate thoughts into numbered and unlabeled
            const unknowns = [];
            const numbered = [];
            // Parse each thought and extract label/content
            for (const key in brain) {
                const value = brain[key];
                // Clear from brain (keep instantaneous memory use low)
                delete brain[key];
                // Arrow separates label from thought content
                const sliceIndex = value.indexOf("→");
                const unknown = "*";
                // Parse label and thought, handle malformed values
                const [label, thought] = (sliceIndex === -1) ? [unknown, value.trim()] : [
                    parseInt(value.slice(0, sliceIndex), 10) || unknown,
                    value.slice(sliceIndex + 1).trim()
                ];
                const triplet = [label, key, thought];
                if (!Number.isInteger(label)) {
                    // No valid label, insert at random position in unknowns
                    unknowns.splice(Math.floor(Math.random() * (unknowns.length + 1)), 0, triplet);
                    continue;
                }
                // Track valid labels for the whitelist
                whitelist.add(label);
                // Insert in sorted order (ascending or descending)
                let i = numbered.length;
                while (i-- && ((direction * label) < (direction * numbered[i][0])));
                numbered.splice(i + 1, 0, triplet);
            }
            // Teehee
            agent.lobotomize();
            if (unknowns.length === 0) {
                // All thoughts have labels, nice and clean UwU
                return numbered;
            }
            // Thoughts without integer labels ("[*]") are placed above (60%) or below (40%) the rest
            return (Math.random() < 0.6) ? [...unknowns, ...numbered] : [...numbered, ...unknowns];
        })();
        // Process context and decode any embedded thought labels
        // Zero-width chars encode thought labels that link story events to brain contents
        text = text.replace((
            // Normalize spacing around zero-width chars
            /\s*[\u200B-\u200D][\s\u200B-\u200D]*/g
        ), z => `\n\n${z.replace(/\s+/g, "")}`).replace((
            // Decode binary-encoded thought labels
            /\u200B*((?:[\u200C\u200D]+\u200B+)*[\u200C\u200D]+)\u200B*/g
        ), (_, encoded) => {
            let n = 0;
            let bits = false;
            let decoded = "";
            // Parse binary encoding: ZWSP = separator, ZWNJ = 0, ZWJ = 1
            for (let i = 0; i <= encoded.length; i++) {
                const c = encoded.charCodeAt(i);
                if ((c === 0x200C) || (c === 0x200D)) {
                    // Accumulate bits
                    n = (n << 1) | (c === 0x200D);
                    bits = true;
                } else if (bits) {
                    // End of a number, check if it's in the whitelist
                    bits = false;
                    if (whitelist.has(n)) {
                        // This thought label is visible to the story model in context
                        decoded += `[${n}]`;
                    }
                    n = 0;
                }
            }
            return (decoded === "") ? "" : `${decoded}\n\n`;
        }).replace(/[\u200B-\u200D]+/g, "");
        /**
         * Generates possessive form of a name
         * Handles names ending in s or already possessive
         * @param {string} name - The name to make possessive
         * @returns {string} Possessive form (e.g., "Iris'" or "Leah's")
         */
        const ownership = (name = "") => `${name}${(
            (name.endsWith("'") || name.endsWith("'s"))
            ? "" : name.toLowerCase().endsWith("s")
            ? "'" : "'s"
        )}`;
        // Point of view string for prompt templates
        const pov = ["first", "second", "third"][config.pov - 1] ?? "second";
        /**
         * Generates a simple PoV directive for non-task turns
         * @returns {string} System prompt for PoV guidance
         */
        // ── OPTIMIZED CONTEXT ────────────────────────────────────────────
        // Measured live on 2026-09-02, toggling the setting on and off inside
        // one adventure: AI Dungeon's Optimized Context runs the context hook
        // and lets a script read info.maxChars — which doubles — and then
        // DISCARDS whatever the hook returns. Inner Self asks for a thought by
        // rewriting that returned text, so with the setting on the request
        // never reaches the model and thoughts stop completely. No error, no
        // failed operation, nothing on the brain card: just silence.
        //
        // Story cards DO still reach the model, confirmed by a token echoed
        // back from a card entry with the setting on. So the request travels on
        // one instead. The story is already in the context; only the directive,
        // the brain block and the format rules have to move.
        //
        // The card is keyed on ordinary words because AI Dungeon includes cards
        // "based on how recently and frequently their triggers were used" — a
        // card with NO keys is never matched, which is why clearing `keys` is
        // what deactivates one elsewhere in this script.
        const cacheEfficient = () => {
            try { return info.useCacheEfficient === true; } catch (error) { return false; }
        };
        const writeThoughtCard = (body = "") => {
            try {
                if (String(body || "").trim() === "") {
                    deactivateThoughtCard();
                    return;
                }
                const card = getThoughtTaskCard(true);
                if (!card) {
                    return;
                }
                card.entry = `// Inner Self ${OC_BUILD}\n${String(body)}`;
                card.keys = THOUGHT_CARD_KEYS;
                card.type = SYS_TASK_TYPE;
                card.title = THOUGHT_CARD_TITLE;
                card.description = `[build ${OC_BUILD}] triggers=${IS.triggers || "?"} route=card`
                    + ` useCacheEfficient=${(() => { try { return String(info.useCacheEfficient); } catch (e) { return "unreadable"; } })()}`
                    + ` entry=${String(body).length + OC_BUILD.length + 18}chars\n`
                    + "Written automatically every turn so Inner Self can ask for a thought while"
                    + " AI Dungeon's Optimized Context setting is on, which stops scripts adding to the context."
                    + " Editing this does nothing; it is overwritten each turn. Deleting it stops thoughts.";
                // PINNING, if this build of AI Dungeon has it.
                for (const name of ["pinned", "isPinned", "pin", "sticky", "alwaysOn", "alwaysActive"]) {
                    if (storyCards.some(c => c && (typeof c[name] === "boolean"))) {
                        card[name] = true;
                        break;
                    }
                }
            } catch (error) { /* bookkeeping must never break the turn */ }
        };
        const nondirective = () => (
            `<SYSTEM>\n# Always continue the story from ${ownership(config.player)} ${pov} person perspective.\n</SYSTEM>`
        );
        /**
         * Wraps the agent's thoughts into a context-friendly format
         * Also clears the mind array as a side effect
         * @param {string} joined - Pre-joined thought strings
         * @returns {string} Formatted brain context block
         */
        const bindSelf = (joined = "") => ((mind.length = 0) || (joined === "")) ? "\n\n" : (
            `\n\n# ${ownership(agent.name)} brain and inner self: [\n${joined}\n]\n\n`
        );
        // Check if the current turn is a retry or erase + continue following a previous task completion
        if (!forcedAgent && (IS.hash === historyHash())) {
            // Same history, just inject the contextualized brain without a new task
            deactivateThoughtCard();
            text = `${nondirective()}${bindSelf(mind
                .map(([label, key, thought]) => `- ${key}: ${thought} [${label}]`)
                .join("\n")
            )}${text.trim()} `;
        } else {
            // Prepare for a possible task request
            IS.encoding = "";
            /**
             * Build the brain context and determine if constrained
             * Being constrained means the agent's brain is too large relative to the story context
             */
            const [self, full] = (() => {
                /**
                 * Joins the mind array into a formatted string
                 * @param {boolean} unlabeled - Omit labels if true
                 * @returns {string} Formatted thoughts
                 */
                const joinMind = (unlabeled = false) => mind.map(([label, key, thought]) => (
                    `${unlabeled ? "" : `[${label}] `}(${key}: \`${thought}\`)`
                )).join("\n");
                const joined = joinMind();
                // Check if brain exceeds the allowed percentage of context or configured maxBrainChars
                // Only applies when brain is at least 800 chars
                const percentBudget = (agent.metadata.percent / 100) * (
                    text.length - text.indexOf(boundary.upper) + boundary.upper.length
                );
                const maxCap = agent.effectiveMaxChars;
                const effectiveCap = (maxCap > 0) ? Math.min(percentBudget, maxCap) : percentBudget;
                const constrained = ((800 < joined.length) && (effectiveCap < joined.length));
                if (!constrained || (Math.random() < 0.4)) {
                    // Unconstrained brains stay in sorted order
                    // Constrained brains keep order 40% of the time
                    return [bindSelf(joined), constrained];
                }
                // Constrained brains are contextualized in random order 60% of the time
                // This regulates long-term bias against middle thoughts, when choosing keys to forget
                for (let i = mind.length - 1; 0 < i; i--) {
                    // Swap with a random element
                    const j = Math.floor(Math.random() * (i + 1));
                    [mind[i], mind[j]] = [mind[j], mind[i]];
                }
                // Randomized brains are contextualized without labels 80% of the time
                // (Because free models are too dumb to be trusted with labels when deleting thoughts)
                return [bindSelf(joinMind(
                    (Math.random() < 0.8)
                    && (text = text.replace(/\n?(?:\[\d+\])+\n?/g, ""))
                )), true];
            })();
            /**
             * Occasionally adds a self-reflection prompt to thoughts
             * Keeps the agent from being too present-focused
             * But they become insufferable if always applicable
             * @param {boolean} fancy - Use fancier wording if true
             * @returns {string} Refocus instruction or empty string
             */
            const refocus = (fancy = false) => (Math.random() < 0.2) ? (
                `\n  - Never focus on the present, instead focus ${ownership(agent.name)} thought on self-reflection or ${fancy ? "an actionable future plan." : "future plans"}`
            ) : "";
            // ROTATION, restored to the original 20%.
            //
            // LewdLeah fired the self-reflection line on a random fifth of
            // turns, with the comment "they become insufferable if always
            // applicable" sitting directly above it. Build 2_5_0 made it
            // permanent. That was wrong: every turn then demanded an
            // actionable future plan, and thoughts started coming back as
            // to-do items -- "Review the posted allocations before first
            // period and calculate whether..." -- rather than as anything a
            // person would actually think.
            //
            // Drawn ONCE here rather than inside the template, because the set
            // is built more than once per turn while it is measured against
            // the cap, and a length that changed between those calls would be
            // a genuinely horrible bug to find.
            const refocusLine = (Math.random() < 0.2)
                ? "\n  - Never focus on the present; focus on self-reflection or an actionable future plan."
                : "";
            // ONE INSTRUCTION SET, CONDENSED FROM ALL FOUR ORIGINALS.
            //
            // The originals ran 8010 characters across four prompts that were
            // never sent together: DIRECTIVE 695, FORGET 942, ASSIGN 1586,
            // CHOICE 4787. A story card holds 2000. This carries what all four
            // between them actually said, in their own shape and headings.
            //
            // Restored here that earlier condensations had dropped: the
            // OPERATING ENVIRONMENT block, which is the only place the agent is
            // told it has private goals of its own; the storage semantics of
            // reusing versus creating a key; and the SHARED RULES, including
            // the one line the parser depends on most -- that the first
            // character of the whole output must be "(".
            //
            // Removed instead: repetition. Three lines saying a key is 1-4
            // words, snake_case, and letters only became one. Two lines about
            // choosing a memorable key became one. The "then a space, then =,
            // then a space" walkthrough went, because the EXACT SHAPE line
            // above it already shows exactly that.
            const agentHint = interop.promptHints.get(cleanAgent(agent.name).toLowerCase()) || "";
            const hintLine = agentHint ? `\n- ${agentHint}` : "";
            const framingLine = buildCognitiveFramingLine(agent, full, config.cognitiveFraming || "off");
            const useMotifFilter = config.repeatedMotifFilter ?? Boolean(S.REPEATED_MOTIF_FILTER);
            const motifInfo = useMotifFilter ? detectRepeatedMotifs(agent.brain) : { repeatedTerms: [], hasLoop: false };
            const motifLine = motifInfo.repeatedTerms.length > 0
                ? `\n  - Avoid repeating: ${motifInfo.repeatedTerms.join(", ")}; react to what is happening now.`
                : "";
            const shortReplyMode = isLowTokenBudget(info, config);
            const effectiveRefocus = shortReplyMode ? "" : refocusLine;
            // Seed or detect manual edits to Brain card.description for 1-turn edit hold
            try {
                const bCard = agent.card;
                const bKey = cleanAgent(agent.name).toLowerCase();
                if (bCard && bKey) {
                    const curBHash = cardBodyHash(bCard.description);
                    const hashes = (IS.brainHashes ??= {});
                    if (!(bKey in hashes)) {
                        hashes[bKey] = curBHash;
                    } else if (hashes[bKey] !== curBHash) {
                        (IS.editHold ??= {})[bKey] = { turn: curTurn, hash: curBHash };
                        hashes[bKey] = curBHash;
                    }
                }
            } catch (_) {}
            const hasStoredThoughts = Object.keys(agent.brain || {}).length > 0;
            const includeKeyOps = !interop.compactPrompt && hasStoredThoughts;
            const taskInstructions = () => shortReplyMode
                ? `<SYSTEM>
# OPERATING ENVIRONMENT
- ${agent.name} is an agent with private thoughts about ${config.player}'s scene.${hintLine}

Write or overwrite a thought (section 1).

## 1) THOUGHT-WRITING FORMAT
Start your output **immediately** with:
   **(any_key_name = \`One brief sentence.\`)**
- Keep thought to 1 brief sentence as "I" for ${agent.name}; skip agenda if already set.${motifLine}

## SHARED RULES
1. THE FIRST CHAR OF THE WHOLE OUTPUT MUST BE "(".
2. One operation only. Nothing before it, and no extra parentheses.
3. The block above is ${ownership(agent.name)} thought alone, no other character's.
4. Then one space, then continue the story from ${ownership(config.player)} ${pov} person perspective.
</SYSTEM>`
                : `<SYSTEM>
# OPERATING ENVIRONMENT
- ${config.player} is the "you" character of the story AND the real player.
- ${agent.name} is a character in the story AND an agent with private goals, pursued without ${ownership(config.player)} awareness.
- ${agent.name} maintains own brain, favouring information density and long-term planning, and behaves believably.${hintLine}${framingLine}

Write or overwrite a thought (section 1).${includeKeyOps ? " Use 2 or 3 only when a thought is already stored." : ""}

## 1) THOUGHT-WRITING FORMAT
Start your output **immediately** with:
   **(any_key_name = \`One thought sentence.\`)**
- Key: 1-4 words, snake_case, letters and underscores only (e.g. harbor_debt, pulse_check).
- Then **ONE SINGLE SENTENCE:**
  - Write as "I" for ${agent.name}. Never write "${agent.name}" in the sentence.${effectiveRefocus}
  - Name every other character directly. Never "she", "he", "they" or "you".
  - Never repeat, novelty and uniqueness are top priorities.${motifLine}
  - ${ownership(agent.name)} thought must be short. Never hallucinate facts.
- End the sentence with a period and backtick **inside** the parentheses; close with ".\`)".
Reusing an existing key overwrites that thought; a new key creates one.${!includeKeyOps ? "" : `

## 2) RENAMING A THOUGHT (KEY CHANGE)
   **(new_key_name = old_key_name)**
Moves the stored thought to the new key; the old key ceases to exist. Never write a sentence here.

## 3) DELETING A THOUGHT
   **(delete key_name_to_forget)**
The key must already exist and the thought is erased permanently. Choose the most useless one, never a core thought.`}

## SHARED RULES
1. THE FIRST CHAR OF THE WHOLE OUTPUT MUST BE "(".
2. One operation only. Nothing before it, and no extra parentheses.
3. The block above is ${ownership(agent.name)} thought alone, no other character's.
4. Then one space, then continue the story from ${ownership(config.player)} ${pov} person perspective.
5. The story must be the majority of the output, many sentences of new prose.
</SYSTEM>`;
            // A hard ceiling, not a target. Nothing is ever assembled that has
            // to be cut, so nothing ever arrives cut.
            const INSTRUCTION_CAP = 1960;
            // Trims the brain block by WHOLE thoughts, oldest first, keeping
            // its header and closing bracket. Never cuts a thought in half:
            // half a sentence in a brain is worse than one fewer sentence.
            const fitBrain = (block = "", room = 0) => {
                if (block.length <= room) {
                    return block;
                }
                const open = block.indexOf("[\n");
                const close = block.lastIndexOf("\n]");
                if ((open === -1) || (close === -1) || (close <= open)) {
                    // Shape not recognised, so drop it rather than cut it.
                    return "";
                }
                const head = block.slice(0, open + 2);
                const foot = block.slice(close);
                const kept = block.slice(open + 2, close).split("\n");
                while ((0 < kept.length) &&
                    (room < (head.length + kept.join("\n").length + foot.length))) {
                    kept.shift();
                }
                return (0 < kept.length) ? `${head}${kept.join("\n")}${foot}` : "";
            };
            const measureInstructions = (cap = INSTRUCTION_CAP) => {
                let set = taskInstructions();
                // Blocks that may be shed, in order, least important first.
                // Section 1 is the write form and SHARED RULES holds the
                // parser's anchors and the ownership line; neither is ever shed.
                const shed = [
                    ["Write or overwrite a thought (section 1)", "## 1) THOUGHT-WRITING FORMAT"],
                    ["## 3) DELETING A THOUGHT", "## SHARED RULES"],
                    ["## 2) RENAMING A THOUGHT", "## SHARED RULES"],
                    ["# OPERATING ENVIRONMENT", "## 1) THOUGHT-WRITING FORMAT"]
                ];
                for (const [from, to] of shed) {
                    if (set.length <= cap) {
                        return set;
                    }
                    const a = set.indexOf(from);
                    const b = set.indexOf(to, a);
                    if ((a !== -1) && (b !== -1) && (a < b)) {
                        set = set.slice(0, a) + set.slice(b);
                    }
                }
                return (set.length <= cap) ? set : set.slice(0, cap);
            };


            // Build the final context with appropriate prompts.
            // The random draw is evaluated exactly once, and only when the brain
            // is not full, so task turns fall exactly where they always did.
            const lastRawAction = (Array.isArray(history) && history.length > 0) ? history[history.length - 1] : null;
            const prevAction = (String(lastRawAction?.type || "").toLowerCase() === "continue")
                ? lastRawAction
                : getPrevAction();
            const routineFiller = isRoutineFillerInput(prevAction);
            let skipTask = forcedAgent
                ? false
                : (routineFiller || (!full && ((config.chance / ((config.half && [
                    // config.half -> reduce task chance after Do/Say/Story actions (player is driving)
                    "do", "say", "story"
                ].includes(prevAction?.type)) ? 200 : 100)) < Math.random())));
            if (!skipTask && cscp && typeof cscp.claimTask === "function") {
                try {
                    const claim = cscp.claimTask("npc-thought", {
                        slotUid: myUid,
                        moduleName: "inner-entity",
                        priority: 10
                    });
                    if (claim && claim.granted === false) {
                        skipTask = true;
                    }
                } catch (_) {}
            }
            if (forcedAgent) {
                // Only consume forceAgent once the task is actually granted; preserve if CSCP denied it
                IS.forceAgent = skipTask ? forcedAgent : "";
            }
            if (skipTask) {
                // Side effect on IS.agent, exactly as before
                IS.agent = " ";
            }
            emitInteropContextTurn(skipTask ? null : agent.name, null);
            // One set, or no task at all. Nothing chooses between versions of
            // it, because there is only one version of it.
            const taskPrompt = skipTask ? "" : measureInstructions();
            if (cacheEfficient()) {
                // THE BRAIN IS RESERVED FIRST, THE INSTRUCTIONS FIT AROUND IT.
                //
                // It used to be the other way round: the instruction set took
                // whatever it wanted and the brain was dropped WHOLE if it did
                // not fit in the remainder. Once the set grew past about 1850
                // that remainder was roughly 110 characters, so from the second
                // stored thought onward the agent stopped seeing its own memory
                // at all -- measured flat at 1858 characters for twelve turns
                // running, whatever was in the brain.
                //
                // That is the one thing Inner Self exists to provide. A
                // character writing thoughts with no record of its own previous
                // thoughts cannot help but repeat itself, and has nothing of
                // its own to anchor to when the scene belongs to someone else.
                // Instructions can shed a section. Memory cannot shed anything
                // and still be memory.
                const stamp = `// Inner Self ${OC_BUILD}\n`.length;
                const CARD_ROOM = 2000 - stamp - boundary.lower.length;
                const brainRaw = String(self || "");
                // Reserve up to this much for the brain before the instructions
                // are measured. Roughly five thoughts.
                const BRAIN_RESERVE = 620;
                const reserved = Math.min(brainRaw.length, BRAIN_RESERVE);
                const set = skipTask ? "" : measureInstructions(CARD_ROOM - reserved);
                const tail = (set === "") ? "" : `${boundary.lower}${set}`;
                const brainBlock = (set === "") ? "" : fitBrain(brainRaw, CARD_ROOM - set.length);
                writeThoughtCard((set === "") ? "" : `${tail}${brainBlock}`);
                text = `${text.trim()}\n\n`;
            } else {
                deactivateThoughtCard();
                text = skipTask
                    ? `${nondirective()}${self}${text.trim()} `
                    // The identity and point of view that the separate
                    // OPERATING ENVIRONMENT directive used to carry are inside
                    // the one set now, so nothing is prepended here any more.
                    : `${self}${text.trim()}${boundary.lower}${taskPrompt}\n\n`;
            }
        }
        // ==================== CONTEXT TRUNCATION ====================
        // Three-phase truncation to fit within AID's context limit
        truncate: {
            // Precalculate how much needs to be trimmed
            let excess = text.length - limit;
            if (excess < 1) {
                // Under the limit, no truncation required
                break truncate;
            }
            // Find boundary markers
            const upperIndex = text.indexOf(boundary.upper);
            const lowerIndex = (
                (upperIndex !== -1)
                ? text.indexOf(boundary.lower, upperIndex + boundary.upper.length)
                : -1
            );
            // Phase 1: Truncate the recent story
            // Between boundary.upper and boundary.lower
            // Remove from left to right
            if ((upperIndex !== -1) && ((lowerIndex === -1) || (upperIndex < lowerIndex))) {
                const storyStart = upperIndex + boundary.upper.length;
                const storyLength = ((lowerIndex === -1) ? text.length : lowerIndex) - storyStart;
                if (0 < storyLength) {
                    const remove = Math.min(
                        // Never remove more than 85% of recent story context
                        Math.floor(storyLength * 0.85),
                        // Keep at least 2000 chars of recent story context
                        Math.max(0, storyLength - 2000),
                        // But don't remove more than needed
                        excess
                    );
                    if (0 < remove) {
                        text = `${text.slice(0, storyStart)}${text.slice(storyStart + remove)}`;
                        excess -= remove;
                    }
                }
            }
            if (excess < 1) {
                // Phase 1 was enough
                break truncate;
            }
            // Phase 2: Truncate above the recent story
            // Between the start and boundary.upper
            // Remove from right to left
            const newUpperIndex = text.indexOf(boundary.upper);
            if (0 < newUpperIndex) {
                const remove = Math.min(excess, newUpperIndex);
                text = `${text.slice(0, newUpperIndex - remove)}${text.slice(newUpperIndex)}`;
                excess -= remove;
            }
            if (excess < 1) {
                // Phase 2 was enough
                break truncate;
            }
            // Phase 3: I don't care anymore, just make it fit
            // Remove from left to right as a final fallback
            // (I've never seen this situation happen before, but I guard it anyway)
            text = text.slice(text.length - limit);
        }
        // Replace transient boundary markers with proper formatting
        setMarker(boundary.upper, `\n\n${boundary.needle}\n`);
        setMarker(boundary.lower, "\n\n")
        text = text.trimStart() || " ";
        return;
    } else if (hook === "input") {
        // ==================== INPUT HOOK ====================
        if (typeof text === "string" && /^\s*\/(?:EC|AC)\b[^\n]*->/i.test(text)) {
            return;
        }
        if (typeof state !== "undefined" && state?._aid_system_command) {
            state._aid_foreign_slash = true;
            return;
        }
        if (!(cscp && typeof cscp.isForeignTask === "function" && cscp.isForeignTask(myUid, "inner-entity"))) {
            ensureFramesPackSeeded(false);
        }
        const rawInput = (typeof text === "string") ? text.trim() : "";
        const unwrap = (typeof globalThis.AIDGetopt?.unwrapCommandInput === "function")
            ? globalThis.AIDGetopt.unwrapCommandInput
            : (typeof globalThis.GetoptAID?.unwrapCommandInput === "function")
                ? globalThis.GetoptAID.unwrapCommandInput
                : (s) => {
                    if (!s || typeof s !== "string") return "";
                    let str = s.trim();
                    const sayMatch = str.match(/(?:^|\n)(?:>\s*)?(?:[^\n"“]+?)\s*(?:says?|asks?|exclaims?|shouts?),?\s*["“]([\s\S]*?)["”][\s.!?]*$/i);
                    if (sayMatch) {
                        str = sayMatch[1].trim();
                        if (str.startsWith("/") && (str.match(/"/g) || []).length % 2 === 1) {
                            str += '"';
                        }
                    } else {
                        const doMatchWithGt = str.match(/^(?:>\s*)(?:[^\n/]+?\s+)?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
                        if (doMatchWithGt) {
                            str = doMatchWithGt[1].trim();
                        } else {
                            const doMatchRaw = str.match(/^(?:(?:\[[^\]]*\]\s*)*(?:Author\s+as\s+[^\n/]+?\s+)?|(?:You:?\s+))?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
                            if (doMatchRaw) str = doMatchRaw[1].trim();
                        }
                    }
                    if (str !== "-?" && str !== "--?") {
                        str = str.replace(/(?<=\S)[.!?,;:)]+$/, "");
                    }
                    return str.replace(/[\u2010-\u2015\u2212]/g, "-");
                };

        const stdio = globalThis.AIDStdio;
        const turnEnv = {
            state: typeof state === "object" ? state : null,
            info: typeof info === "object" ? info : null,
            storyCards: Array.isArray(storyCards) ? storyCards : [],
            cscp
        };
        const turnCtx = stdio && typeof stdio.beginModuleInput === "function"
            ? stdio.beginModuleInput("inner-entity", rawInput, turnEnv)
            : null;
        let str = turnCtx ? turnCtx.cleanCommand : unwrap(rawInput);

        // Match canonical /inner-entity or active alias(es) (default: /ie, /is)
        const ieAliasApi = (stdio && stdio.alias) ? stdio.alias : null;
        const ieCanon = "/inner-entity";
        const ieDefaults = ["/ie", "/is"];
        const ieActiveAliases = ieAliasApi
            ? ieAliasApi.getActiveAliases("inner-entity", ieCanon, ieDefaults, turnEnv)
            : ieDefaults;
        const ieMatcherParts = ["inner-entity"];
        for (const a of ieActiveAliases) {
            const bare = String(a || "").replace(/^\//, "");
            if (!bare) continue;
            if (/^ie$/i.test(bare)) ieMatcherParts.push("i\\s*e");
            else if (/^is$/i.test(bare)) ieMatcherParts.push("i\\s*s");
            else ieMatcherParts.push(bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        }
        ieMatcherParts.sort((a, b) => b.length - a.length);
        const ieMatch = str.match(new RegExp(`^\\/\\s*(?:${ieMatcherParts.join("|")})\\b(.*)$`, "i"));
        const ieMatchedPrefix = ieMatch ? str.slice(0, str.length - ieMatch[1].length).trim() : ieCanon;
        if (ieMatch) {
            let argsStr = (turnCtx ? turnCtx.cleanArgs : ieMatch[1]).trim().replace(/[\u2010-\u2015\u2212]/g, "-");
            if (!turnCtx) {
                argsStr = argsStr.replace(/(?<=\S)[.!?,;:)]+$/, "").trim();
            }
            const fdRedir = turnCtx
                ? { cleanArgs: argsStr, redirects: turnCtx.redirects, meta: turnCtx.meta, errors: turnCtx.errors }
                : ((typeof globalThis.AIDGetopt?.parseRedirections === "function")
                    ? globalThis.AIDGetopt.parseRedirections(argsStr)
                    : { cleanArgs: argsStr, redirects: { 0: "default", 1: "action", 2: "toast", 3: "llm" } });
            const ieFd = fdRedir.redirects;
            argsStr = fdRedir.cleanArgs;
            const config = Config.get();
            let agents = Array.isArray(config.agents) ? config.agents.map(a => String(a).trim()).filter(a => a && !a.startsWith("[")) : [];
            if (agents.length === 0 && config.card && typeof config.card.description === "string") {
                const descLines = config.card.description.split("\n")
                    .map(l => l.trim())
                    .filter(l => l && !l.startsWith("[") && !l.startsWith("Please") && !l.startsWith("Inner Self") && !l.startsWith("Write") && !l.startsWith(">") && !l.startsWith("===") && !l.startsWith("#"));
                if (descLines.length > 0) {
                    agents = descLines;
                }
            }
            const buildVer = globalThis.INNER_ENTITY_BUILD || "Ver.3_2_1";
            const gitHash = globalThis.INNER_ENTITY_GIT_HASH || "unknown";
            const flavor = globalThis.INNER_ENTITY_FLAVOR || "minds";

            const ieSpec = {
                "on|enable": { type: "boolean", description: "Enable Inner Entity" },
                "off|disable": { type: "boolean", description: "Disable Inner Entity (clears queued thoughts)" },
                "add|a": { type: "string", description: "Add NPC to Inner Entity (Story Card or Plot Essentials)" },
                "force|f": { type: "boolean", description: "Allow adding NPC even without a Story Card or PE mention" },
                "think|t": { type: "boolean", description: "Cue immediate thought formation on next turn" },
                "cancel|abort": { type: "boolean", description: "Cancel a queued --think request" },
                "toast": { type: "string", optionalArg: true, description: "Set/toggle brain-op toast (off|thought|rename|forget|all)" },
                "max-brain": { type: "string", optionalArg: true, description: "Set global or per-NPC max brain chars (0 = off)" },
                "framing": { type: "string", optionalArg: true, description: "Set cognitive framing mode (off|constrained|always)" },
                "frame": { type: "string", optionalArg: true, description: "Set NPC metaphor frame precedence (or auto|off)" },
                "sense": { type: "string", optionalArg: true, description: "Set NPC sensory priority (or auto|off)" },
                "packs": { type: "boolean", description: "Re-seed core SysDict framing pack if missing" },
                "scene": { type: "string", optionalArg: true, description: "Set/toggle scene-presence trigger filtering (on|off)" },
                "sanitize": { type: "string", optionalArg: true, description: "Set/toggle split-thought & prompt-leak cleanup (on|off)" },
                "alias": { type: "string", optionalArg: true, description: "Set runtime short alias (or reset)" },
                "aliases": { type: "string", optionalArg: true, description: "Set/toggle Name (Alias) config parsing (on|off)" },
                "ooc": { type: "string", optionalArg: true, description: "Set/toggle ignoring OOC blocks in trigger scan (on|off)" },
                "version|v": { type: "boolean", description: "Show script build version & git hash" },
                "info|i|diag|you": { type: "boolean", description: "Display cognitive engine diagnostics" },
                "characters|c": { type: "boolean", description: "List configured scenario NPCs" },
                "status|s|list": { type: "boolean", description: "List active simulated character minds & thoughts" },
                "help|h": { type: "boolean", description: "Show command help" }
            };

            const cli = (typeof globalThis.AIDGetopt?.getopt === "function")
                ? globalThis.AIDGetopt.getopt(argsStr, ieSpec)
                : (typeof globalThis.GetoptAID?.getopt === "function")
                    ? globalThis.GetoptAID.getopt(argsStr, ieSpec)
                    : null;

            const hasOn = cli ? cli.hasFlag("on") : /^(?:[-]{1,2}(?:on|enable)|on|enable)\b/i.test(argsStr);
            const hasOff = cli ? cli.hasFlag("off") : /^(?:[-]{1,2}(?:off|disable)|off|disable)\b/i.test(argsStr);
            const hasCancel = cli ? cli.hasFlag("cancel") : /^(?:[-]{1,2}(?:cancel|abort)|cancel|abort)\b/i.test(argsStr);
            const hasAdd = cli ? cli.isPresent("add") : /(?:^|\s)(?:[-]{1,2}(?:a|add)|add)(?:\s|$)/i.test(argsStr);
            const hasThink = cli ? cli.hasFlag("think") : /(?:^|\s)(?:[-]{1,2}(?:t|think)|think)(?:\s|$)/i.test(argsStr);
            const hasForce = cli ? cli.hasFlag("force") : /(?:^|\s)(?:[-]{1,2}(?:f|force))(?:\s|$)/i.test(argsStr);
            const hasToast = cli ? cli.isPresent("toast") : /(?:^|\s)(?:[-]{1,2}toast)(?:\s|$)/i.test(argsStr);
            const hasMaxBrain = cli ? cli.isPresent("max-brain") : /(?:^|\s)(?:[-]{1,2}max-brain)(?:\s|$)/i.test(argsStr);
            const hasFraming = cli ? cli.isPresent("framing") : /(?:^|\s)(?:[-]{1,2}framing)(?:\s|$)/i.test(argsStr);
            const hasFrame = cli ? cli.isPresent("frame") : /(?:^|\s)(?:[-]{1,2}frame)(?:\s|$)/i.test(argsStr);
            const hasSense = cli ? cli.isPresent("sense") : /(?:^|\s)(?:[-]{1,2}sense)(?:\s|$)/i.test(argsStr);
            const hasPacks = cli ? cli.hasFlag("packs") : /(?:^|\s)(?:[-]{1,2}packs)(?:\s|$)/i.test(argsStr);
            const hasScene = cli ? cli.isPresent("scene") : /(?:^|\s)(?:[-]{1,2}scene)(?:\s|$)/i.test(argsStr);
            const hasSanitize = cli ? cli.isPresent("sanitize") : /(?:^|\s)(?:[-]{1,2}sanitize)(?:\s|$)/i.test(argsStr);
            const hasAlias = cli ? cli.isPresent("alias") : /(?:^|\s)--alias(?:\s+|=|$)/i.test(argsStr);
            const hasAliases = cli ? cli.isPresent("aliases") : /(?:^|\s)(?:[-]{1,2}aliases)(?:\s+|=|$)/i.test(argsStr);
            const hasOoc = cli ? cli.isPresent("ooc") : /(?:^|\s)(?:[-]{1,2}ooc)(?:\s|$)/i.test(argsStr);

            let cmdOutput = "";
            if (hasAlias && !hasAliases) {
                const rawAliasArg = cli
                    ? (typeof cli.flags.alias === "string"
                        ? cli.flags.alias
                        : (cli.target || ""))
                    : (argsStr.match(/(?:^|\s)--alias(?:\s+|=)([^\s]+)/i)?.[1] || "");
                if (ieAliasApi && typeof ieAliasApi.applyAliasCommand === "function") {
                    cmdOutput = ieAliasApi.applyAliasCommand({
                        modId: "inner-entity",
                        tag: "IE",
                        canonicalPrefix: ieCanon,
                        defaultAliases: ieDefaults,
                        rawAlias: rawAliasArg,
                        env: turnEnv,
                        onSync: (nextAliases) => {
                            if (typeof state === "object" && state && state._aid_modules && state._aid_modules["inner-entity"]) {
                                state._aid_modules["inner-entity"].aliases = nextAliases.slice();
                            }
                            if (typeof globalThis !== "undefined" && globalThis.AID_MODULES && globalThis.AID_MODULES["inner-entity"]) {
                                globalThis.AID_MODULES["inner-entity"].aliases = nextAliases.slice();
                            }
                            if (cscp && typeof cscp.announce === "function") {
                                cscp.announce({
                                    name: "inner-entity",
                                    displayName: "Inner-Entity [minds]",
                                    version: globalThis.INNER_ENTITY_BUILD || "Ver.3_4_0",
                                    buildType: "modular",
                                    provides: ["inner-entity"],
                                    configCards: ["Inner Entity"],
                                    prefix: ieCanon,
                                    aliases: nextAliases.slice(),
                                    commands: [ieCanon, ...nextAliases],
                                    description: "Character mind simulation, monologues, and personality tracking",
                                    helpSummary: "NPC mind simulation, internal monologues, and cognitive state"
                                }, { phase: "input" });
                            }
                        }
                    });
                } else {
                    cmdOutput = "/IE error -> AIDStdio.alias helper unavailable.";
                }
            } else if (hasOn && !hasOff) {
                config.allow = true;
                if (config.card) {
                    config.card.title = "Inner Entity [ON]";
                    if (typeof config.card.entry === "string") {
                        config.card.entry = config.card.entry.replace(
                            />\s*Enable\s+Inner\s+Self\s*:\s*\S+/i,
                            "> Enable Inner Self: true"
                        );
                    }
                }
                if (IS.configBackup && typeof IS.configBackup === "object") {
                    IS.configBackup.allow = true;
                }
                cmdOutput = `/IE on -> Inner Entity is now [ON].`;
            } else if (hasOff) {
                config.allow = false;
                if (config.card) {
                    config.card.title = "Inner Entity [OFF]";
                    if (typeof config.card.entry === "string") {
                        config.card.entry = config.card.entry.replace(
                            />\s*Enable\s+Inner\s+Self\s*:\s*\S+/i,
                            "> Enable Inner Self: false"
                        );
                    }
                }
                if (IS.configBackup && typeof IS.configBackup === "object") {
                    IS.configBackup.allow = false;
                }
                IS.agent = "";
                IS.forceAgent = "";
                IS.pendingForce = null;
                IS.encoding = "";
                if (Array.isArray(storyCards)) {
                    const taskCard = storyCards.find(c => c && typeof c === "object"
                        && String(c.type || "").trim() === SYS_TASK_TYPE
                        && /^Inner\s+(?:Entity|Self)\s+Task\b/i.test(String(c.title || "").trim()));
                    if (taskCard && (taskCard.keys !== "" || taskCard.entry !== "")) {
                        taskCard.keys = "";
                        taskCard.entry = "";
                    }
                }
                cmdOutput = `/IE off -> Inner Entity is now [OFF].`;
            } else if (hasCancel) {
                if (typeof IS.forceAgent === "string" && IS.forceAgent.trim() !== "") {
                    const cancelled = IS.forceAgent;
                    IS.forceAgent = "";
                    IS.pendingForce = null;
                    cmdOutput = `/IE cancel -> Cancelled queued thought for "${cancelled}".`;
                } else {
                    IS.pendingForce = null;
                    cmdOutput = `/IE cancel -> No queued thought is pending.`;
                }
            } else if (hasAdd) {
                let rawAdd = "";
                let extraTarget = "";
                if (cli) {
                    rawAdd = typeof cli.flags.add === "string" ? cli.flags.add : "";
                    extraTarget = cli.target || "";
                } else {
                    const addMatch = argsStr.match(/(?:^|\s)(?:[-]{1,2}(?:a|add)|add)\s+(?:"([^"]+)"|'([^']+)'|(\S+))/i);
                    rawAdd = addMatch ? (addMatch[1] ?? addMatch[2] ?? addMatch[3] ?? "") : "";
                }
                const cleanName = cleanAgent(rawAdd);
                if ((cli && cli.errors.length > 0 && !cleanName) || !cleanName) {
                    cmdOutput = `/IE add -> Missing character name. Usage: /ie -a "<character>" [--think]`;
                } else if (isPlayerChar(cleanName)) {
                    cmdOutput = `/IE add -> "${cleanName}" is a player character and cannot be simulated as an NPC mind.`;
                } else if (extraTarget) {
                    const combined = cleanAgent(`${cleanName} ${extraTarget}`);
                    cmdOutput = `/IE add -> Unexpected extra text "${extraTarget}". Wrap multi-word names in quotes: /ie -a "${combined}"${hasThink ? " --think" : ""}`;
                } else {
                    const loreCard = findLoreStoryCard(cleanName);
                    if (!loreCard && !hasForce && !hasCharacterInPlotEssentials(cleanName)) {
                        cmdOutput = `/IE add -> No Story Card found for "${cleanName}". Create one first (or define them in Plot Essentials), or pass --force (-f).`;
                    } else {
                        const existingCanonical = agents.find(a => cleanAgent(a).toLowerCase() === cleanName.toLowerCase());
                        const canonicalName = existingCanonical || cleanName;
                        (IS.explicitAgents ??= {})[canonicalName.toLowerCase()] = true;
                        if (!existingCanonical) {
                            Config.get(new Set([canonicalName]));
                        }
                        if (hasThink) {
                            if (!config.allow) {
                                cmdOutput = `/IE add -> ${existingCanonical ? `"${canonicalName}" is already in Inner Entity` : `Added "${canonicalName}" to Inner Entity`}, but Inner Entity is currently OFF. Enable it on the control card to cue thinking.`;
                            } else {
                                new Agent(canonicalName).card;
                                IS.forceAgent = canonicalName;
                                IS.pendingForce = { agent: canonicalName, hash: historyHash() };
                                cmdOutput = `/IE add -> ${existingCanonical ? `"${canonicalName}" is already in Inner Entity` : `Added "${canonicalName}" to Inner Entity`} & initialized Brain card. Thought queued for next turn.`;
                            }
                        } else {
                            cmdOutput = existingCanonical
                                ? `/IE add -> "${canonicalName}" is already in Inner Entity.`
                                : `/IE add -> Added "${canonicalName}" to Inner Entity.`;
                        }
                    }
                }
            } else if (hasThink) {
                let rawThink = "";
                if (cli) {
                    rawThink = cli.target || "";
                } else {
                    const thinkMatch = argsStr.match(/(?:^|\s)(?:[-]{1,2}(?:t|think)|think)\s+(.+)$/i);
                    rawThink = thinkMatch ? thinkMatch[1].replace(/^["']|["']$/g, "") : "";
                }
                const cleanName = cleanAgent(rawThink);
                if (!cleanName) {
                    cmdOutput = `/IE think -> Missing character name. Usage: /ie --think "<character>"`;
                } else if (isPlayerChar(cleanName)) {
                    cmdOutput = `/IE think -> "${cleanName}" is a player character and cannot be simulated as an NPC mind.`;
                } else if (!config.allow) {
                    cmdOutput = `/IE think -> Inner Entity is currently OFF. Enable it on the control card first.`;
                } else {
                    const cleanLower = foldAccent(cleanName).toLowerCase();
                    let canonicalName = agents.find(a => foldAccent(cleanAgent(a)).toLowerCase() === cleanLower);
                    if (!canonicalName && (config.aliasParsing ?? Boolean(S.ALIAS_PARSING)) && config.aliasMap) {
                        canonicalName = agents.find(a => {
                            const list = config.aliasMap[cleanAgent(a).toLowerCase()];
                            return Array.isArray(list) && list.some(al => foldAccent(al).toLowerCase() === cleanLower);
                        });
                    }
                    if (!canonicalName) {
                        cmdOutput = `/IE think -> "${cleanName}" is not in Inner Entity. Run /ie -a "${cleanName}" --think to add and cue thinking.`;
                    } else {
                        new Agent(canonicalName).card;
                        IS.forceAgent = canonicalName;
                        IS.pendingForce = { agent: canonicalName, hash: historyHash() };
                        cmdOutput = `/IE think -> Thought queued for "${canonicalName}" on next turn.`;
                    }
                }
            } else if (cli ? cli.hasFlag("version") : /^(?:[-—–−]{1,2}v|version)\b/i.test(argsStr)) {
                cmdOutput = `/IE version -> Inner Entity ${buildVer} [${flavor}] (git: ${gitHash})`;
            } else if (cli ? cli.hasFlag("info") : /^(?:[-—–−]{1,2}(?:i|info|diag|you)|info|diag)\b/i.test(argsStr)) {
                const isOC = (typeof info !== "undefined" && info?.useCacheEfficient) || false;
                const acLinked = hasAutoCards() || hasUpstreamECSlot || hasExternalAutoCardsCard() || Boolean(cscp?.read?.()?.modules?.["entity-cards"]);
                const curTurnInfo = Number.isInteger(info?.actionCount) ? info.actionCount : (Array.isArray(history) ? history.length : -1);
                const interopInfo = collectInterop({ phase: "input", turn: curTurnInfo, storyCards: Array.isArray(storyCards) ? storyCards : [], text, cscp, slotUid: myUid });
                cmdOutput = `/IE info -> Inner Entity Diagnostics:\n` +
                       `  Build: ${buildVer} [${flavor}] (git: ${gitHash})\n` +
                       `  Configured NPCs: ${agents.length > 0 ? agents.join(", ") : "(none)"}\n` +
                       `  Thought Chance: ${config.chance ?? S.THOUGHT_FORMATION_CHANCE_PER_TURN}%\n` +
                       `  Lookback Distance: ${config.distance ?? S.NUMBER_OF_ACTIONS_TO_LOOK_BACK_FOR_TRIGGERS} turns\n` +
                       `  Visual Indicator: ${config.indicator ?? S.ACTIVE_CHARACTERS_VISUAL_INDICATOR_SYMBOL}\n` +
                       `  Toast Brain Ops: ${config.toastOps ?? normalizeToastOps(S.TOAST_BRAIN_OPERATIONS)}\n` +
                       `  Max Brain Chars: ${(config.maxBrainChars ?? S.MAX_BRAIN_CHARS) > 0 ? (config.maxBrainChars ?? S.MAX_BRAIN_CHARS) : "Off (percent-only)"}\n` +
                       `  Cognitive Framing: ${config.cognitiveFraming ?? S.COGNITIVE_FRAMING}` +
                       (() => {
                           if (!ieDictApi) return "";
                           const sc = Array.isArray(storyCards) ? storyCards : [];
                           const fc = Object.keys(ieDictApi.getMap("ie.frames", { storyCards: sc }) || {}).length;
                           const sec = Object.keys(ieDictApi.getMap("ie.senses", { storyCards: sc }) || {}).length;
                           return (fc || sec) ? ` (${fc} frames, ${sec} senses loaded)` : "";
                       })() + "\n" +
                       `  Scene Presence: ${(config.scenePresence ?? Boolean(S.SCENE_PRESENCE_FILTER)) ? "On" : "Off"}\n` +
                       `  Output Sanitize: ${(config.sanitizeOutput ?? Boolean(S.SANITIZE_OUTPUT)) ? "On" : "Off"}\n` +
                       `  Alias Parsing: ${(config.aliasParsing ?? Boolean(S.ALIAS_PARSING)) ? "On" : "Off"}\n` +
                       `  Ignore OOC: ${(config.ignoreOocBlocks ?? Boolean(S.IGNORE_OOC_BLOCKS)) ? "On" : "Off"}\n` +
                       `  Prompt Cache: ${isOC ? "Optimized Context" : "Standard"}\n` +
                       `  Auto-Cards Linked: ${acLinked ? "Yes" : "No"}` +
                       (() => {
                           if (!ieDictApi) return "";
                           const packs = ieDictApi.listPacks({ storyCards: Array.isArray(storyCards) ? storyCards : [] });
                           const custom = packs.filter(p => p && p.source !== "builtin" && p.id !== "ie-core-en");
                           const warns = typeof ieDictApi.getWarnings === "function" ? ieDictApi.getWarnings() : [];
                           return `\n  Dictionary Packs: ${packs.length} active (lang=${ieDictApi.getActiveLang()})` +
                               (custom.length > 0 ? ` [${custom.map(p => p.id).join(", ")}]` : "") +
                               (warns.length > 0 ? ` (${warns.length} warnings)` : "");
                       })() +
                       (interopInfo.statusLines.length > 0 ? `\n  Interop: ${interopInfo.statusLines.join(" | ")}` : "") +
                       (interopInfo.standDown ? `\n  Interop Status: Standing down (un-bridged peer config detected)` : "") +
                       ((IS.sceneAway && Object.keys(IS.sceneAway).length > 0) ? `\n  Scene Filtered: ${Object.entries(IS.sceneAway).map(([k, v]) => `${k} (${v})`).join(", ")}` : "") +
                       ((Array.isArray(IS.hookErrors) && IS.hookErrors.length > 0) ? `\n  Recent Hook Errors:\n    ${IS.hookErrors.join("\n    ")}` : "");
            } else if (hasScene || hasSanitize || hasAliases || hasOoc) {
                const modeFlag = hasScene ? "scene" : (hasSanitize ? "sanitize" : (hasAliases ? "aliases" : "ooc"));
                const rawArg = cli
                    ? (typeof cli.flags[modeFlag] === "string"
                        ? [cli.flags[modeFlag], ...(cli.operands || [])].join(" ").trim()
                        : (cli.target || ""))
                    : (argsStr.match(new RegExp(`(?:^|\\s)[-]{1,2}${modeFlag}(?:\\s+(.+))?$`, "i"))?.[1] || "");
                const curVal = hasScene
                    ? (config.scenePresence ?? Boolean(S.SCENE_PRESENCE_FILTER))
                    : (hasSanitize
                        ? (config.sanitizeOutput ?? Boolean(S.SANITIZE_OUTPUT))
                        : (hasAliases
                            ? (config.aliasParsing ?? Boolean(S.ALIAS_PARSING))
                            : (config.ignoreOocBlocks ?? Boolean(S.IGNORE_OOC_BLOCKS))));
                let nextVal = !curVal;
                const norm = String(rawArg || "").trim().toLowerCase();
                if (/^(?:true|on|1|yes|enable|enabled)$/i.test(norm)) nextVal = true;
                else if (/^(?:false|off|0|no|disable|disabled)$/i.test(norm)) nextVal = false;
                const entryLabel = hasScene
                    ? "Filter triggers by scene presence"
                    : (hasSanitize
                        ? "Clean split thoughts and prompt leaks"
                        : (hasAliases ? "Parse character aliases in parentheses" : "Ignore OOC blocks in trigger scan"));
                if (config.card && typeof config.card.entry === "string") {
                    const rx = new RegExp(`^(>\\s*${entryLabel}:\\s*)[^\\n]*`, "im");
                    if (rx.test(config.card.entry)) {
                        config.card.entry = config.card.entry.replace(rx, `$1${nextVal}`);
                    } else {
                        config.card.entry += `\n> ${entryLabel}: ${nextVal}`;
                    }
                    Config.get();
                }
                cmdOutput = `/IE ${modeFlag} -> ${entryLabel}: ${nextVal ? "On" : "Off"}`;
            } else if (hasToast) {
                const rawToastArg = cli
                    ? (typeof cli.flags.toast === "string"
                        ? [cli.flags.toast, ...(cli.operands || [])].join(" ").trim()
                        : (cli.target || ""))
                    : (argsStr.match(/(?:^|\s)[-]{1,2}toast(?:\s+(.+))?$/i)?.[1] || "");
                const currentOps = config.toastOps ?? normalizeToastOps(S.TOAST_BRAIN_OPERATIONS);
                const nextOps = rawToastArg
                    ? normalizeToastOps(rawToastArg)
                    : (currentOps === "off" ? "thought" : "off");
                if (config.card && typeof config.card.entry === "string") {
                    if (/^>\s*Toast brain operations:/im.test(config.card.entry)) {
                        config.card.entry = config.card.entry.replace(/^(>\s*Toast brain operations:\s*)[^\n]*/im, `$1${nextOps}`);
                    } else {
                        config.card.entry += `\n> Toast brain operations: ${nextOps}`;
                    }
                    Config.get();
                }
                cmdOutput = `/IE toast -> Brain operation toasts set to: ${nextOps}`;
            } else if (hasFraming) {
                const rawArg = cli
                    ? (typeof cli.flags.framing === "string"
                        ? [cli.flags.framing, ...(cli.operands || [])].join(" ").trim()
                        : (cli.target || ""))
                    : (argsStr.match(/(?:^|\s)[-]{1,2}framing(?:\s+(.+))?$/i)?.[1] || "");
                const curMode = config.cognitiveFraming ?? normalizeCognitiveFraming(S.COGNITIVE_FRAMING);
                const nextMode = rawArg
                    ? normalizeCognitiveFraming(rawArg)
                    : (curMode === "off" ? "constrained" : "off");
                if (config.card && typeof config.card.entry === "string") {
                    const rx = /^(>\s*Cognitive framing \(off, constrained, always\):\s*)[^\n]*/im;
                    if (rx.test(config.card.entry)) {
                        config.card.entry = config.card.entry.replace(rx, `$1${nextMode}`);
                    } else {
                        config.card.entry += `\n> Cognitive framing (off, constrained, always): ${nextMode}`;
                    }
                    Config.get();
                }
                cmdOutput = `/IE framing -> Cognitive framing set to: ${nextMode}`;
            } else if (hasMaxBrain) {
                const rawArg = cli
                    ? (typeof cli.flags["max-brain"] === "string"
                        ? [cli.flags["max-brain"], ...(cli.operands || [])].join(" ").trim()
                        : (cli.target || ""))
                    : (argsStr.match(/(?:^|\s)[-]{1,2}max-brain(?:\s+(.+))?$/i)?.[1] || "");
                const numOnly = rawArg.match(/^\s*(\d+)\s*$/);
                const namedMatch = rawArg.match(/^\s*(?:"([^"]+)"|'([^']+)'|(.+?))\s+(\d+)\s*$/);
                if (numOnly) {
                    const val = normalizeMaxBrainChars(numOnly[1]);
                    if (config.card && typeof config.card.entry === "string") {
                        const rx = /^(>\s*Max brain size \(characters, 0 = off\):\s*)[^\n]*/im;
                        if (rx.test(config.card.entry)) {
                            config.card.entry = config.card.entry.replace(rx, `$1${val}`);
                        } else {
                            config.card.entry += `\n> Max brain size (characters, 0 = off): ${val}`;
                        }
                        Config.get();
                    }
                    cmdOutput = `/IE max-brain -> Global max brain size set to: ${val === 0 ? "Off (percent-only)" : val + " chars"}`;
                } else if (namedMatch) {
                    const npcName = cleanAgent(namedMatch[1] || namedMatch[2] || namedMatch[3]);
                    const val = normalizeMaxBrainChars(namedMatch[4]);
                    const targetAgent = new Agent(npcName, { percent: config.percent, maxChars: config.maxBrainChars });
                    const meta = Object.assign({}, targetAgent.metadata, { maxChars: val });
                    targetAgent.card.keys = JSON.stringify(meta);
                    cmdOutput = `/IE max-brain -> "${npcName}" max brain size set to: ${val === 0 ? "Off (percent-only)" : val + " chars"}`;
                } else {
                    cmdOutput = `/IE max-brain -> Current global max: ${config.maxBrainChars === 0 ? "Off" : config.maxBrainChars + " chars"}. Usage: /ie --max-brain [name] <chars>`;
                }
            } else if (hasFrame || hasSense) {
                const kind = hasFrame ? "frames" : "senses";
                const flagName = hasFrame ? "frame" : "sense";
                // Preserve quoted multi-word NPC names directly from raw argsStr before getopt flattens quotes
                const rawTail = (argsStr.match(new RegExp(`(?:^|\\s)[-]{1,2}${flagName}\\s+([\\s\\S]+)$`, "i"))?.[1] || "").trim();
                let parsedPair = rawTail.match(/^(?:"([^"]+)"|'([^']+)')\s+([\s\S]+)$/);
                let npcName = "";
                let rawChannels = "";
                if (parsedPair) {
                    npcName = cleanAgent(parsedPair[1] || parsedPair[2]);
                    rawChannels = parsedPair[3].trim();
                } else {
                    const sortedAgents = [...agents].sort((a, b) => b.length - a.length);
                    const matchedAgent = sortedAgents.find(a => {
                        const al = a.toLowerCase();
                        return rawTail.toLowerCase().startsWith(al + " ");
                    });
                    if (matchedAgent) {
                        npcName = cleanAgent(matchedAgent);
                        rawChannels = rawTail.slice(matchedAgent.length).trim();
                    } else {
                        const fallbackPair = rawTail.match(/^(\S+)\s+([\s\S]+)$/);
                        if (fallbackPair) {
                            npcName = cleanAgent(fallbackPair[1]);
                            rawChannels = fallbackPair[2].trim();
                        }
                    }
                }
                if (!npcName || !rawChannels) {
                    cmdOutput = `/IE ${flagName} -> Usage: /ie --${flagName} "<name>" <list|auto|off>`;
                } else {
                    rawChannels = rawChannels.replace(/^["']|["']$/g, "").trim();
                    const channels = parseChannelList(rawChannels) || ["off"];
                    const targetAgent = new Agent(npcName, { percent: config.percent, maxChars: config.maxBrainChars });
                    const meta = Object.assign({}, targetAgent.metadata);
                    meta[kind] = channels.length === 1 ? channels[0] : channels;
                    if (kind === "frames") delete meta.frame;
                    else delete meta.sense;
                    targetAgent.card.keys = JSON.stringify(meta);
                    cmdOutput = `/IE ${flagName} -> "${npcName}" ${kind} set to: ${channels.join(", ")}`;
                }
            } else if (hasPacks) {
                const added = ensureFramesPackSeeded(true);
                cmdOutput = `/IE packs -> Seeded ${added} missing core SysDict pack(s) (Dict: IE Cognitive Frames).`;
            } else if (cli ? cli.hasFlag("characters") : /^(?:[-—–−]{1,2}(?:c|characters)|characters)\b/i.test(argsStr)) {
                cmdOutput = `/IE characters -> Configured Scenario NPCs: ${agents.length > 0 ? agents.join(", ") : "(none)"}`;
            } else if (cli ? cli.hasFlag("status") : /^(?:[-—–−]{1,2}(?:s|status|list)|status|list)\b/i.test(argsStr)) {
                const allCards = (typeof storyCards !== "undefined" && Array.isArray(storyCards)) ? storyCards : [];
                const brainCards = allCards.filter(c => c && (
                    c.type !== SYS_CONFIG_TYPE &&
                    c.type !== SYS_TASK_TYPE &&
                    c.type !== SYS_DICT_TYPE &&
                    (
                        String(c.type).toLowerCase() === "brain" ||
                        String(c.title).includes(config.indicator || "🎭") ||
                        agents.some(a => a && String(c.title).toLowerCase().includes(a.toLowerCase()))
                    ) &&
                    !String(c.title).includes("Configure") &&
                    !/^Inner Entity\s*\[/i.test(String(c.title))
                ));

                let statusLines = `Active Minds (${brainCards.length}):`;
                if (brainCards.length === 0) {
                    statusLines += "\n  (No active character mind cards yet. Introduce an NPC in story prose to trigger brain formation!)";
                } else {
                    for (const bc of brainCards) {
                        const title = bc.title ? bc.title.replace(/\n/g, " ").trim() : "Unknown";
                        const notes = (bc.description || "").trim();
                        const preview = notes.length > 80 ? notes.slice(0, 80) + "..." : (notes || "(empty thoughts)");
                        statusLines += `\n  • ${title}: ${preview}`;
                    }
                }
                cmdOutput = `/IE status -> ${statusLines}`;
            } else {
                cmdOutput = `/IE help -> ${ieUi("help", IE_HELP_TEXT)}`;
            }

            try {
                if (typeof state === "object" && state) {
                    delete state._aid_foreign_slash;
                }
                const allowAiTurn = Boolean(
                    ieFd[0] === "llm" || ieFd[1] === "llm" || ieFd[2] === "llm"
                );
                if (!allowAiTurn && typeof state === "object" && state) {
                    state.InnerEntity ??= {};
                    state.InnerEntity.commandOutput = cmdOutput;
                    state._aid_system_command = true;
                }
                if (stdio && turnCtx && typeof stdio.commitModuleCommand === "function") {
                    text = stdio.commitModuleCommand("inner-entity", turnCtx, {
                        env: turnEnv,
                        rawInput: text,
                        stdout: cmdOutput,
                        mirrorActionToToast: true,
                        prefix: ieMatchedPrefix,
                        slotUid: myUid
                    });
                } else {
                    const inTurn = Number.isInteger(info?.actionCount) ? info.actionCount : -1;
                    if (typeof state === "object" && state) {
                        state._aid_fd = {
                            turn: inTurn,
                            ownerMod: "inner-entity",
                            redirects: ieFd,
                            allowAiTurn,
                            toastQueue: ieFd[0] === "toast" ? [str] : [],
                            llmQueue: [
                                ...(ieFd[0] === "llm" ? [str] : []),
                                ...(ieFd[1] === "llm" && cmdOutput ? [cmdOutput] : [])
                            ],
                            flushed: { context: false, output: false }
                        };
                    }
                    if (!allowAiTurn && cscp && typeof cscp.claimCommand === "function") {
                        cscp.claimCommand("/ie", { slotUid: myUid, moduleName: "inner-entity" });
                    }
                    if (ieFd[0] === "null" || ieFd[0] === "toast" || ieFd[0] === "llm") {
                        text = "\u200B";
                    }
                }
            } catch (_) {}
            return;
        }

        const isForeignSlash = /^\/[a-z]/i.test(str);
        if (isForeignSlash) {
            if (typeof state === "object" && state) {
                state._aid_foreign_slash = true;
            }
            return;
        }
        if (typeof state === "object" && state && !state._aid_system_command && !state.InnerEntity?.commandOutput) {
            delete state._aid_foreign_slash;
            const inTurn = Number.isInteger(info?.actionCount) ? info.actionCount : -1;
            if (state._aid_fd && (state._aid_fd.turn !== inTurn || inTurn === -1)) {
                delete state._aid_fd;
            }
        }

        // Clear any stale queued thought if the control card is marked [OFF]
        if (Array.isArray(storyCards)) {
            const offCard = storyCards.find(c => c && typeof c === "object"
                && String(c.type || "").trim() === SYS_CONFIG_TYPE
                && /^(?:Inner\s+(?:Entity|Self))\b[^\n]*\[\s*off\s*\]\s*$/i.test(String(c.title || "").trim()));
            if (offCard) {
                IS.agent = "";
                IS.forceAgent = "";
                IS.pendingForce = null;
                IS.encoding = "";
                const taskCard = storyCards.find(c => c && typeof c === "object"
                    && String(c.type || "").trim() === SYS_TASK_TYPE
                    && /^Inner\s+(?:Entity|Self)\s+Task\b/i.test(String(c.title || "").trim()));
                if (taskCard && (taskCard.keys !== "" || taskCard.entry !== "")) {
                    taskCard.keys = "";
                    taskCard.entry = "";
                }
            }
        }
        // Normal input processing
        // Append a linebreak to the opening because I said so
        text = (history.length === 0) ? `${text.trimEnd()}\n\n` : text || "\u200B";
        return;
    }
    // ==================== OUTPUT HOOK ====================
    // If an Inner Entity slash command was processed on input, deliver its output cleanly
    const hadForeignSlash = Boolean(typeof state !== "undefined" && state?._aid_foreign_slash);
    const outTurn = Number.isInteger(info?.actionCount) ? info.actionCount : (Array.isArray(history) ? history.length : -1);
    const outInterop = collectInterop({
        phase: "output",
        turn: outTurn,
        storyCards: Array.isArray(storyCards) ? storyCards : [],
        text,
        cscp,
        slotUid: myUid
    });
    const outStdio = globalThis.AIDStdio;
    const outFdObj = typeof state !== "undefined" && state?._aid_fd?.ownerMod === "inner-entity" && !state._aid_fd.flushed?.output
        ? state._aid_fd
        : null;
    if (typeof state === "object" && state && !(state._aid_fd && state._aid_fd.redirects && state._aid_fd.redirects[2] === "null")) {
        const ieVer = String(globalThis.INNER_ENTITY_BUILD || "Ver.3_2_1");
        const ieGit = String(globalThis.INNER_ENTITY_GIT_HASH || "dev");
        const bootKey = `inner-entity@${ieVer}:${ieGit}`;
        state._aid_boot_toasts ??= {};
        if (!state._aid_boot_toasts[bootKey]) {
            state._aid_boot_toasts[bootKey] = true;
            aidEmitToast(ieUi("boot_loaded", "[Inner-Entity] {version} ({git}) loaded", { version: ieVer, git: ieGit }));
        }
    }
    if (typeof state !== "undefined" && (state?.InnerEntity?.commandOutput || outFdObj)) {
        const cmdOut = state.InnerEntity?.commandOutput || outFdObj?.stdout || "";
        if (state.InnerEntity) delete state.InnerEntity.commandOutput;
        delete state._aid_system_command;
        delete state._aid_foreign_slash;
        if (outFdObj && outStdio && typeof outStdio.flushModuleOutput === "function") {
            const outRes = outStdio.flushModuleOutput("inner-entity", text, {
                state,
                info: typeof info === "object" ? info : null,
                storyCards: Array.isArray(storyCards) ? storyCards : []
            }, { stdout: cmdOut });
            if (outRes.handled) {
                if (!outFdObj.allowAiTurn) {
                    if (outFdObj.redirects[1] === "action" || outFdObj.redirects[1] === "default") {
                        text = outRes.text ? `\n\n${outRes.text.trim()}\n\n` : "\n";
                    } else {
                        text = typeof text === "string" && text.trim() ? text : " ";
                    }
                    IS.agent = "";
                    return;
                }
                text = outRes.text;
            }
        } else if (outFdObj) {
            outFdObj.flushed.output = true;
            if (!outFdObj.allowAiTurn) {
                text = cmdOut ? `\n${cmdOut.trim()}\n` : "\n";
                return;
            }
        } else {
            if (cmdOut) aidEmitToast(cmdOut);
            text = cmdOut ? `\n${cmdOut.trim()}\n` : "\n";
            return;
        }
    }
    if (
        hadForeignSlash ||
        outInterop.standDown ||
        outInterop.yieldTurn ||
        isExternalACEventActive() ||
        (typeof state !== "undefined" && state?._aid_fd?.allowAiTurn && state?._aid_fd?.ownerMod !== "inner-entity") ||
        (cscp && (
            (typeof cscp.isForeignCommand === "function" && cscp.isForeignCommand(myUid, "inner-entity")) ||
            (typeof cscp.isForeignTask === "function" && cscp.isForeignTask(myUid, "inner-entity"))
        )) ||
        (text.includes(">>>") && text.includes("<<<")) ||
        (3000 < text.length) ||
        (typeof state !== "undefined" && ((state?.GetoptSandbox?.isCommandOutput && !outFdObj?.allowAiTurn) || state?._aid_system_command)) ||
        (text.trim().startsWith("===") && text.includes("==================================================================")) ||
        (/^\s*(?:\/(?:EC|AC|IE|IS|aid-modules?)\b|📦\s*(?:aid-modules|\[AID-Modules))/i.test(text))
    ) {
        // Output contains an Auto-Cards thingy, upstream system command output, or is suspiciously long
        // Safer to leave untouched
        if (typeof state === "object" && state) {
            delete state._aid_foreign_slash;
        }
        IS.agent = "";
        return;
    }
    // Process model output and implement brain operations
    /** @type {config} */
    const config = Config.get();
    /**
     * Ensures clean visual separation between actions
     * Only applies after "continue" or "story" actions
     * Does NOT trim leading whitespace from text
     * @returns {void}
     */
    const prespace = () => {
        const action = getPrevAction();
        if (!["continue", "story"].includes(action?.type)) {
            // Only adjust spacing after continue or story actions
            return;
        }
        // Get the previous action text
        const prevText = (action?.text ?? action?.rawText ?? "").replace(/\n +/g, "\n");
        // Add appropriate leading newlines based on how the previous action text ended
        text = !prevText.endsWith("\n") ? `\n\n${text}` : !prevText.endsWith("\n\n") ? `\n${text}` : text;
        return;
    };
    if (config.guide) {
        // Print the detailed guide
        text = `
>>> Guide:
Inner Self was made by LewdLeah ❤️

💡 Overview:
Inner Self ${version} is an AI Dungeon mod that grants memory, goals, secrets, planning, and self-reflection capabilities to the characters living within your story. Simulated agents dynamically assemble their own minds to learn from experiences, form opinions, and adapt their behavior over time. Inner Self provides the AI with the tools it needs to truly embody characters, allowing them to feel more alive and nuanced over long adventures.

📌 Features:
- Compartmentalized memory and highly emergent behavior
- Self-organizing thoughts with agentic revisions and pruning
- Absolutely NO "please select continue" immersion-breaks!
- An interface to view or edit the brain of any NPC in real-time
- Name-based trigger system allowing different NPCs to coexist
- Visual indicators showing which NPC is currently thinking
- General-purpose for diverse character archetypes and scenarios
- Full Auto-Cards compatibility for comprehensive world-building
- Open source and free to use in your own scenarios~ ❤️

🎭 Setup:
1. Open the "Inner Entity [ON]" story card (category: SysConfig)
2. Write your player character's name where it asks in the entry
3. Write non-player character names at the bottom of the notes (one per line)

🔑 Tips:
- Use simple first names so NPCs trigger when mentioned
- Set your AI response length to 200 tokens for the best results
- Reduce "recent turns searched" if NPCs stay in-scene for too long
- Reduce "thought formation chance" if Inner Self is too overwhelming
- Pair with standalone Entity-Cards in AI Dungeon's Script Manager for automatic story card generation
- Creators predefine Inner Self NPCs by naming story cards like so: @Leah
- Try different story models to see how they perform

🧠 Advanced:
- NPCs auto-generate "Brain" cards when first triggered
- Entry = operation log showing a timeline of recent AI changes
- Notes = human-readable thoughts stored as modifiable JSON in the NPC's brain
- Neither are perfect representations of the NPC's brain (there's a lot more going on under the hood)
- The operation log displays change over time; Inner Self allows NPCs to maintain their own thoughts in-character
- What seems like repetition in the operation log is often a history of useful self-maintenance on older thoughts
- Edit the notes section of a brain card to modify that agent's mind; Inner Self will use this to build context
- Valid JSON syntax is required in the notes section
- Experiments are fun! I designed Inner Self to be adaptive and flexible

⚙️ Settings:

> Enable Inner Self:
- Turns the whole system on or off
- (true or false)

> Show detailed guide:
- If true, shows this player guide in-game
- (true or false)

> First name of player character:
- Your player character's name, used to maintain correct story perspective
- (any name inside the "" or leave empty)

> Adventure in 1st, 2nd, or 3rd person:
- Which narrative PoV your story uses
- (1, 2, or 3)

> Max brain size relative to story context:
- How much of the AI's context window NPC brains can use
- Some percentage of the recent story (pink bar in your context viewer)
- (1% to 95%)

> Recent turns searched for name triggers:
- How far back through your previous actions Inner Self looks to decide which NPC (if any) should think
- (1 to 250)

> Visual indicator of current NPC triggers:
- Symbol shown by the active NPC's card name whenever their brain is engaged
- (any text/emoji inside the "" or leave empty to disable)

> Thought formation chance per turn:
- How often NPCs attempt to form new thoughts when triggered
- (0% to 100%)

> Half thought chance for Do/Say/Story:
- Reduces the thought formation chance by half during Do/Say/Story turns (maintains player agency)
- (true or false)

> Brain card notes store brains as JSON:
- Visually displays NPC brains as raw JSON in their brain card notes
- Otherwise displays a more user-friendly format to make reading/editing brains easier
- Makes no difference during gameplay or brain imports
- (true or false)

> Enable debug mode to see model tasks:
- Shows raw brain operations inline with your story text
- (true or false)

> Pin the config card near the top:
- Keeps the config card pinned high in your cards list
- (true or false)

🌸 Love:
- Please remember this is a personal passion project for me, something I do as a hobby, not as a job
- Follow me on AI Dungeon to explore my other projects: ${u}
- If you see me on Discord (@LewdLeah), Reddit (u/helloitsmyalt_), or anywhere else, please say hi!
- Your kindness, patience, and love mean so much to me~ ❤️

I hope you will have lots of fun!
(please erase before continuing) <<<
        `.trim();
        prespace();
        IS.agent = "";
        return;
    } else if (!config.allow) {
        // Early exit if Inner Self is disabled
        text ||= "\u200B";
        IS.agent = "";
        IS.forceAgent = "";
        IS.pendingForce = null;
        IS.encoding = "";
        if (Array.isArray(storyCards)) {
            const taskCard = storyCards.find(c => c && typeof c === "object"
                && String(c.type || "").trim() === SYS_TASK_TYPE
                && /^Inner\s+(?:Entity|Self)\s+Task\b/i.test(String(c.title || "").trim()));
            if (taskCard && (taskCard.keys !== "" || taskCard.entry !== "")) {
                taskCard.keys = "";
                taskCard.entry = "";
            }
        }
        return;
    }
    // Strip zero-width chars from the model output before processing
    const originalOutputText = text;
    text = text.replace(/[\u200B-\u200D]+/g, "");
    const useSanitizeOutput = config.sanitizeOutput ?? Boolean(S.SANITIZE_OUTPUT);
    const mendSplitThoughts = (raw = "") => {
        try {
            // Repair split `(key = \`...newline...`thought.\`)` or missing backtick before closing paren
            return String(raw).replace(
                /(\(\s*[a-z0-9_]+\s*=\s*`)([^`\n]+)\n+([^`)\n]+`\s*\))/gi,
                (_m, head, p1, p2) => `${head}${p1.trimEnd()} ${p2.trimStart()}`
            ).replace(
                /(\(\s*[a-z0-9_]+\s*=\s*`)([^`\n]+)(\))/gi,
                (_m, head, body, close) => `${head}${body.trimEnd()}\`${close}`
            );
        } catch (err) {
            recordHookError("mendSplitThoughts", err);
            return raw;
        }
    };
    if (useSanitizeOutput) {
        text = mendSplitThoughts(text);
    }
    // Check if output looks like an unenclosed operation
    // Models sometimes forget their parentheses, the poor dears
    if (!/[()\[\]{}]/.test(text) && ((
        /^\s*(?:del(?:et(?:e[ds]?|ing))?|for(?:get(?:s|ting)?|got(?:ten)?)|remov(?:e[ds]?|ing))(?:[\s_]*(?:key(?:_name)?|thought|memory|unwanted(?:_key)?))?[\s=:]*[a-z0-9A-Z]*_+[a-z0-9A-Z]/i
    ).test(text) || /^\s*[a-z0-9A-Z_]+\s*=/.test(text)) && !outInterop.foreignOpMatchers.some(fn => fn(text.trimStart(), ""))) {
        // (?:del|delete|deleted|deletes|deleting|forget|forgets|forgetting|forgot|forgotten|remove|removed|removes|removing)
        // Fully unenclosed block resembles a known pattern
        // Add an opening parentheses so the block parser can handle it
        text = `(${text.trimStart()}`;
    }
    // ==================== BLOCK PARSER ====================
    // Parse enclosed blocks from the output
    const blocks = [];
    for (const [open, close] of [
        // Try each container type in order of preference
        ["(", ")"],
        ["[", "]"],
        ["{", "}"]
    ]) {
        // Attempt to repair unclosed blocks
        const pass = (() => {
            if (!text.includes(open)) {
                // No opening bracket, skip this type
                return true;
            }
            // Check if the last opening bracket is closed
            const rightIndex = text.lastIndexOf(open);
            const rightOfOpen = text.slice(rightIndex);
            if (rightOfOpen.includes(close)) {
                // Already closed, proceed with block parsing
                return false;
            }
            // Try to find where the close bracket should go
            for (const pattern of [
                // After the deleted key name
                /^[(\[{]\s*(?:del(?:et(?:e[ds]?|ing))?|for(?:get(?:s|ting)?|got(?:ten)?)|remov(?:e[ds]?|ing))(?:[\s_]*(?:key(?:_name)?|thought|memory|unwanted(?:_key)?))?[\s=:]*[a-z0-9A-Z]*_[a-z0-9A-Z_]+/i,
                // After the renamed old key name
                /^[(\[{]\s*[a-z0-9A-Z_]+\s*=+\s*[a-z0-9A-Z]*_[a-z0-9A-Z_]+/,
                // After the triple-redundant punctuation boundary
                /[.?!‽…。！？‼⁇⁈⁉¿*¡%_–−‒—~-]["'`«»„“”「」´‘’‟‚‛]/
            ]) {
                const match = rightOfOpen.match(pattern);
                if (match) {
                    // Found a good insertion point
                    const index = rightIndex + match.index + match[0].length;
                    text = `${text.slice(0, index)}${close}${text.slice(index)}`;
                    return false;
                }
            }
            // No boundary inferred -> Append the current close symbol to the end
            text = `${text.trimEnd()}${close}`;
            return false;
        })();
        if (text.includes(close)) {
            // Handle orphaned closing brackets (no matching open)
            if (!text.slice(0, text.indexOf(close)).includes(open)) {
                // Close without open, prepend an open
                text = `${open}${text.trimStart()}`;
            }
        } else if (pass) {
            // No brackets of this type, try next
            continue;
        }
        // Extract all outermost blocks of this bracket type
        let depth = 0;
        let start = -1;
        for (let i = 0; i < text.length; i++) {
            if (text[i] === open) {
                if (depth === 0) {
                    // Start of a new block
                    start = i;
                }
                depth++;
            } else if (text[i] === close) {
                depth--;
                if ((depth === 0) && (start !== -1)) {
                    // End of a block, capture it
                    blocks.push(text.slice(start, i + 1));
                    start = -1;
                }
            }
        }
        // Only process the first identified bracket type per turn
        break;
    }
    /**
     * Normalizes a thought string for storage
     * Cleans up formatting quirks from model output
     * @param {string} str - Raw thought string
     * @returns {string} Cleaned thought string
     */
    const simplify = (str = "") => {
        str = (str
            // Remove markdown-style formatting
            .replace(/[#*~•·∙⋅]+/g, "")
            // Normalize whitespace
            .replace(/  +/g, " ")
            .replace(/ ?\n ?/g, "\n")
            // Standardize ellipsis
            .replaceAll("…", "...")
            // Fix possessive s's -> s' because DeepSeek is dumb
            .replace(/([sS])(['‘’‛])[sS]/g, (_, s, q) => `${s}${q}`)
            // Normalize dashes
            .replace(/[–−‒]/g, "-")
            .replace(/(?<=\S) [-—] (?=\S)/g, "—")
        )
        // Convert one lone em-dash to a semicolon if appropriate
        return (
            ((str.match(/—/g) || []).length === 1)
            && !str.includes(";") && !str.endsWith("—") && !str.startsWith("—")
        ) ? str.replace("—", "; ") : str;
    };
    // Trim IS.agent name before emptiness check
    if (((IS.agent = IS.agent.trim()) === "") && (blocks.length === 0)) {
        // No task expected, but I'm still careful here because AID retries use cached outputs
        text = simplify(text).replace(/\n\n\n+/g, "\n\n");
        if (text === "") {
            // Guard against empty string outputs to avoid a known AID bug
            text = "\u200B";
            return;
        }
        const prevText = getPrevAction()?.text ?? "";
        if (/["«»„“”「」‟]\s*$/.test(prevText) && /^\s*["«»„“”「」‟]/.test(text)) {
            // Prepend a linebreak if this and the previous actions place dialogue adjacently
            text = text.trimStart();
            prespace();
        } else if (!/\s$/.test(prevText) && !/^\s/.test(text)) {
            // Ensure taskless outputs still have a space of separation from the previous action
            text = ` ${text}`;
        }
        return;
    }
    /**
     * Converts a key name to valid snake_case
     * Handles various edge cases from model output
     * @param {string} k - Raw key string
     * @returns {string} Valid snake_case key name
     */
    const formatKey = (k = "") => (k
        .trim()
        // Take the first word only
        .split(/\s/, 1)[0]
        // Remove quotes and apostrophes
        .replace(/[.'`´‘’]+/g, "")
        // Replace non-alphanumerics with underscore
        .replace(/[^a-z0-9A-Z_]/g, "_")
        // Convert camelCase to snake_case
        .replace(/([a-z0-9])([A-Z])/g, (_, a, b) => `${a}_${b.toLowerCase()}`)
        .toLowerCase()
        // Separate letters from numbers
        .replace(/([a-z])([0-9])/g, (_, a, b) => `${a}_${b}`)
        .replace(/([0-9])([a-z])/g, (_, a, b) => `${a}_${b}`)
        // Clean up multiple underscores
        .replace(/__+/g, "_")
        // Remove leading/trailing underscores
        .replace(/(?:^_|_$)/g, "")
    );
    // Create an agent instance for the triggered NPC
    const agent = (IS.agent === "") ? null : new Agent(IS.agent, {
        percent: config.percent,
        maxChars: config.maxBrainChars ?? 0,
        defaultFrames: config.defaultFrames ?? "auto",
        defaultSenses: config.defaultSenses ?? "off"
    });
    // Reset IS.agent
    IS.agent = "";
    /**
     * Generates a path string for logging operations
     * Helps brain logs imitate actual code for ease of understanding
     * @param {string} key - Property name to access
     * @returns {string} Path like "agent_name.brain" or "agent_name.key"
     */
    const path = (key = "brain") => `${(() => {
        const fancy = formatKey(agent.name);
        return (fancy === "") ? `agents[${JSON.stringify(agent.name)}]` : fancy;
    })()}.${key}`;
    // Queue of operations to execute
    const operations = [];
    // Structured brain-op toast entries queued for this turn
    const toastOps = [];
    // Track which keys have been touched this turn
    const altered = new Set();
    // ==================== BLOCK INTERPRETER ====================
    // Process extracted block and queue appropriate operations
    interpreter: for (const block of blocks) {
        const blockStart = text.indexOf(block);
        const lineBeforeBlock = blockStart > 0 ? text.slice(text.lastIndexOf("\n", blockStart - 1) + 1, blockStart) : "";
        if (outInterop.foreignOpMatchers.some(fn => fn(block, lineBeforeBlock))) {
            continue;
        }
        // Remove the block from the output text unless debug mode is enabled
        deblock: {
            let start = text.indexOf(block);
            if (start === -1) {
                break deblock;
            }
            // Chars to consume along with the block
            const naughty = (c = "") => {
                const code = c.charCodeAt(0);
                // Just for fun, no regex :3
                return (
                    (code === 0x20) // " "
                    || (code === 0x09) // "\t"
                    || (code === 0x0A) // "\n"
                    || (code === 0x0D) // "\r"
                    || (code === 0x27) // "'"
                    || (code === 0x60) // "`"
                    || (code === 0xB4) // "´"
                    || (code === 0x2018) // "‘"
                    || (code === 0x2019) // "’"
                );
            };
            let end = start + block.length;
            // Expand left to consume whitespace and quotes
            while ((0 < start) && naughty(text[start - 1])) {
                start--;
            }
            // Expand right to consume whitespace and quotes
            while ((end < text.length) && naughty(text[end])) {
                end++;
            }
            // Replace the block with newlines (or keep in debug mode)
            text = `${text.slice(0, start)}\n\n${config.debug ? `${block}\n\n` : ""}${text.slice(end)}`;
        };
        if (agent === null) {
            // Only perform deblocking when agent is null
            continue;
        }
        // Extract and normalize the block content
        const str = block.slice(1, -1).trim().replace(/==+/g, "=").replace(/::+/g, ":");
        // Prefer "=" over ":" as the key-value delimiter
        const delimiter = str.includes("=") ? "=" : ":";
        if (2 < str.split(delimiter, 3).length) {
            // Skip blocks with too many delimiters
            continue;
        }
        // ==================== DELETE OPERATION ====================
        // Check if this is a delete/forget command
        /** @returns {string|null} */
        const delKey = (() => {
            // Match various forms of "delete key_name"
            const delMatch1 = str.match(
                /^(?:del(?:et(?:e[ds]?|ing))?|for(?:get(?:s|ting)?|got(?:ten)?)|remov(?:e[ds]?|ing))(?:[\s_]*(?:key(?:_name)?|thought|memory|unwanted(?:_key)?))?[\s=:]*([\s\S]*)$/i
            );
            if (!delMatch1) {
                return null;
            }
            const delKey1 = formatKey(delMatch1[1]);
            if (delKey1 in agent.brain) {
                // Key exists in brain
                return delKey1;
            } else if (!/(?:key|thought|memory|unwanted)/i.test(str)) {
                // Doesn't look like a common hallucination, might be invalid
                return null;
            }
            // Try again with stricter matching
            const delMatch2 = str.match(
                /^(?:del(?:et(?:e[ds]?|ing))?|for(?:get(?:s|ting)?|got(?:ten)?)|remov(?:e[ds]?|ing))[\s=:]*([\s\S]*)$/i
            );
            return delMatch2 ? formatKey(delMatch2[1]) : null;
        })();
        /**
         * Generates a delete log statement
         * @param {string} k - Key being deleted
         * @returns {string} JavaScript delete statement
         */
        const logDelete = (k = "") => `delete ${path()}${(k === "") ? "[\"\"]" : `.${k}`};`;
        if ((typeof delKey === "string") && (delKey in agent.brain)) {
            // Valid delete statement
            if (!altered.has(delKey)) {
                // Queue the delete operation
                operations.push(() => {
                    delete agent.brain[delKey];
                    return logDelete(delKey);
                });
                toastOps.push({ op: "FRGT", configKey: "forget", payload: delKey });
                altered.add(delKey);
            }
            continue;
        } else if (!/\S\s*[=:]+\s*\S/.test(str)) {
            // No assignment pattern, skip
            continue;
        }
        // ==================== KEY EXTRACTION ====================
        /**
         * Gets everything after the last colon in a string
         * @param {string} s - Input string
         * @returns {string} Content after last colon
         */
        const rightOfColon = (s = "") => s.slice(s.lastIndexOf(":") + 1);
        // Extract and clean the key name
        const key = (() => {
            const raw = formatKey((
                (delimiter === "=") ? rightOfColon(str.split("=", 1)[0]) : str.split(":", 1)[0]
            ).trim().replaceAll(" ", "_"));
            // If key exists in brain, use it as-is
            // Otherwise strip common prefixes/suffixes models tend to add
            return (raw in agent.brain) ? raw : (raw
                .replace(/^th(?:oughts?|ink(?:ing))_(?:(?:o[nfr]|a(?:bout|nd)|with|for)_)?/, "")
                .replace(/(?:_(?:and|or))?_th(?:oughts?|ink(?:ing))$/, "")
            );
        })();
        if ((key === "") || (
            !(key in agent.brain) && outInterop.ignoredBrainKeys.some(rx => rx.test(key))
        ) || ((
            (60 < key.length)
            || ["thought", "thoughts", "think", "thinking", "any_name", "example_name"].includes(key)
            || ["any_key", "key_name", "example_key"].some(s => key.includes(s))
        ) && !(key in agent.brain))) {
            // Skip invalid, foreign, or placeholder keys
            continue;
        }
        // ==================== VALUE EXTRACTION ====================
        /**
         * True when a sentence refers to the agent by name
         * No RegEx, matching the trigger scan's style
         * @param {string} str - The candidate thought sentence
         * @returns {boolean} true if the agent's own name appears in it
         */
        const namesSelf = (str = "") => {
            const lower = String(str).toLowerCase();
            const name = String(agent.name || "").toLowerCase();
            if ((name === "") || (lower === "")) {
                return false;
            }
            for (let p = lower.indexOf(name); p !== -1; p = lower.indexOf(name, p + 1)) {
                // Word boundaries, so "Nano" does not match "nanosecond"
                if ([((0 < p) ? lower.charCodeAt(p - 1) : 0), (
                    ((p + name.length) < lower.length)
                    ? lower.charCodeAt(p + name.length) : 0
                )].every(c => ((c < 97) || (122 < c)))) {
                    return true;
                }
            }
            return false;
        };
        // Extract and clean the value
        const value = (
            (str.split(delimiter, 2)[1] || "")
            // Strip leading/trailing quotes and whitespace
            .replace(/^[\s"'`«»„“”「」´‘’‟‚‛]+|[\s"'`«»„“”「」´‘’‟‚‛]+$/g, "")
            .replace(/\s+/g, " ")
        );
        if (!/[a-z0-9A-Z]/.test(value) || /[\u4e00-\u9fff]/.test(value)) {
            // Skip empty or non-latin values because DeepSeek is dumb
            continue;
        } else if (value.includes(" ") && namesSelf(value)) {
            // NOT THIS AGENT'S THOUGHT.
            //
            // A first person thought does not refer to itself by name. When
            // one does, it is another character's interiority written under
            // this agent's heading, and storing it corrupts the brain
            // permanently -- the wrong memory then goes back into the
            // context every turn and compounds. Losing one turn's thought
            // is the cheaper mistake by a wide margin.
            continue;
        } else if (!value.includes(" ")) {
            // ==================== RENAME OPERATION ====================
            // No spaces = might be a key rename
            if (altered.has(key)) {
                continue;
            }
            const oldKey = formatKey(value);
            if (!altered.has(oldKey) && (oldKey in agent.brain)) {
                // Valid rename: move thought from old key to new key
                // Queue a rename operation
                operations.push(() => {
                    agent.brain[key] = agent.brain[oldKey];
                    delete agent.brain[oldKey];
                    const p = path();
                    return `${p}.${key} = ${p}.${oldKey};\n${logDelete(oldKey)}`;
                });
                toastOps.push({ op: "RENM", configKey: "rename", payload: `${oldKey} -> ${key}` });
                altered.add(key);
                altered.add(oldKey);
            }
            continue;
        } else if (value.includes("_")) {
            // Underscores in value = probably a malformed key, skip
            continue;
        }
        // ==================== ASSIGN OPERATION ====================
        // Extract the actual thought content
        const thought = simplify(rightOfColon(value)
            .replaceAll("→", " ")
            .replaceAll("\\n", "\n")
        ).trim().split("\n", 1)[0].trimEnd();
        if (altered.has(key) || !thought.includes(" ")) {
            // Skip if key already touched or thought too short
            continue;
        } else if (!(key in agent.brain)) {
            // Check for duplicate thought values (don't store the same thing twice)
            const last = thought.length - 1;
            // Potentially hot loop so avoid excessive get() calls
            const brain = agent.brain;
            for (const key in brain) {
                const existing = brain[key];
                if (
                    // This shouldn't be possible but whatevs
                    (typeof existing === "string")
                    // Short-circuit on impossible relative lengths for speed
                    && (last < existing.length)
                    // Fast check inclusion
                    && (existing.indexOf(thought) !== -1)
                ) {
                    // This thought already exists within some thought associated with another key
                    continue interpreter;
                }
            }
        }
        // Queue an assign operation
        toastOps.push({ op: "THGT", configKey: "thought", payload: thought });
        operations.push(() => {
            // Increment the global label counter
            IS.label++;
            // Encode the label as zero-width chars for context tracking
            IS.encoding = `${(IS.encoding === "") ? "\u200B" : IS.encoding}${(() => {
                let n = IS.label;
                let out = "";
                // Convert label to binary using ZWNJ (0) and ZWJ (1)
                while (0 < n) {
                    out = `${(n & 1) ? "\u200D" : "\u200C"}${out}`;
                    n >>>= 1;
                }
                return out || "\u200C";
            })()}\u200B`;
            // Inject the encoding into the output text
            text = (text
                .replace(/[\u200B-\u200D]+/g, "")
                .replace(/^\s*/, leadingWhitespace => `${leadingWhitespace}${IS.encoding}`)
            );
            // One common complaint from playtesters was that models were storing repeated thoughts
            // Upon further investigation, I discovered this was actually miscommunication on my part
            // Players assumed the operation log (card entry) was a reflection of the brain (card notes)
            // Thus players (reasonably) misinterpreted label updates as repetition
            // Solution: Log distinct relabel syntax to improve non-verbal communication
            const target = `${path()}.${key}`;
            const old = agent.brain[key];
            // Re-insert overwritten keys at the end so recently updated/distilled thoughts stay protected from FIFO eviction
            if (key in agent.brain) {
                delete agent.brain[key];
            }
            agent.brain[key] = `${IS.label} → ${thought}`;
            // Determine if this is a relabel of the same thought value
            const relabel = (
                (typeof old === "string")
                && (thought === old.slice(old.indexOf("→") + 1).trim())
            );
            return `${(
                relabel ? `old = ${target};\n` : ""
            )}${target} = ${(
                relabel ? `[${IS.label}, old${(
                    old.includes("→") ? "\n  .slice(old.indexOf(\"→\") + 1)\n  .trim()\n" : ".trim()"
                )}].join(" → ")` : JSON.stringify(agent.brain[key])
            )};`;
        });
        altered.add(key);
    }
    // ==================== OUTPUT TEXT SANITIZATION ====================
    // Clean up the model's output text before finalizing
    // This removes artifacts, formatting issues, and unwanted patterns
    const preserveMatchers = [];
    const hadOriginalProse = /[\p{L}\p{N}]/u.test(originalOutputText.replace(/[\u200B-\u200D]+/g, ""));
    const stashedForeignLines = new Map();
    if (outInterop.foreignKeepLineMatchers.length > 0) {
        const keepState = Object.create(null);
        const rawLines = String(text).split("\n");
        text = rawLines.map((line, idx) => {
            if (outInterop.foreignKeepLineMatchers.some(fn => fn(line, idx, rawLines, keepState))) {
                const token = `IEKEEP${idx}TOKEN`;
                stashedForeignLines.set(token, line);
                return token;
            }
            return line;
        }).join("\n");
    }
    text = (simplify(config.debug ? text : text.replaceAll("_", ""))
        .trim()
        .split("\n")
        .filter(line => {
            if (stashedForeignLines.has(line.trim())) {
                return true;
            }
            if (preserveMatchers.some(rx => rx.test(line))) {
                return true;
            }
            const lower = line.toLowerCase();
            if (useSanitizeOutput && (
                /^\s*<\/?SYSTEM>\s*$/i.test(line)
                || /^\s*THOUGHT FOR\b/i.test(line)
                || /^\s*#\s+[^\n]+'s\s+brain\s+and\s+inner\s+self:/i.test(line)
            )) {
                return false;
            }
            return !(
                // The nuclear option
                /(?:^|[^a-zA-Z])(?:task|output)(?:$|[^a-zA-Z])/.test(lower)
                // Common AI hallucinations
                || [
                    "STRICT",
                    "OUTPUT",
                    "REQUIRE",
                    "EXACT",
                    "TASK",
                    "FORMAT",
                    "inner self",
                    `You are ${config.player}.`
                ].some(naughty => line.includes(naughty))
                // Remove "story continues" type artifacts from task prompts bleeding through
                || (lower.includes("story") && lower.includes("continu"))
                // Remove numbered list items (e.g., "1.", "[1]", "2.")
                || /^\[?\d+(?:\.?\]|\.)/.test(lower)
                // Remove stray "user" labels from ChatML imitation
                || /^\s*user(?:$|[^a-z])/.test(lower)
                // Remove lines containing only " " and/or "-"
                || /^[ -]+$/.test(lower)
            );
        })
        .map(line => (stashedForeignLines.size > 0 && stashedForeignLines.has(line.trim())) ? stashedForeignLines.get(line.trim()) : line)
        .join("\n")
        .trim()
        // Collapse excessive newlines to a maximum of two
        .replace(/\n\n\n+/g, "\n\n")
    );
    // ==================== OUTPUT FINALIZATION ====================
    // Handle empty outputs and ensure proper spacing between actions
    if (text === "") {
        if (hadOriginalProse && useSanitizeOutput) {
            IS.storyless = Number.isInteger(info?.actionCount) ? info.actionCount : 0;
        }
        // AID does not tolerate empty string outputs and "please select continue" messages are cringe
        // Return encoding if available, otherwise a zero-width space placeholder
        text = (IS.encoding === "") ? "\u200B" : IS.encoding;
    } else {
        if ("storyless" in IS) delete IS.storyless;
        // Prepend the thought label encoding to the output text
        text = `${IS.encoding}${text}`;
        // Ensure all between-action linebreaks are equally spaced
        prespace();
    }
    // ==================== OPERATION EXECUTOR ====================
    // Execute queued brain operations and persist changes
    const hash = historyHash();
    if (IS.pendingForce && IS.pendingForce.hash !== hash) {
        IS.pendingForce = null;
    }
    if ((operations.length === 0) || (agent === null)) {
        // No operations to execute, we're done
        return;
    }
    if (IS.hash === hash) {
        // Same history hash means this turn was a retry or erase + continue
        // This prevents duplicate brain modifications on retry (cached outputs cause problems)
        return;
    }
    IS.pendingForce = null;
    const agentKey = cleanAgent(agent.name).toLowerCase();
    if (IS.editHold && IS.editHold[agentKey]) {
        // Manual edit detected prior to this turn: hold automated Brain writes for 1 committed turn
        delete IS.editHold[agentKey];
        IS.hash = hash;
        IS.encoding = "";
        return;
    }
    if (typeof agent.card.entry !== "string") {
        // Initialize the brain card entry if it's not a string (shouldn't happen, but safety first)
        agent.card.entry = "";
    } else if (agent.card.entry.endsWith("UTC") && agent.card.entry.startsWith("// initialized @")) {
        // This is a fresh brain card with only the timestamp comment
        // I prefer logging this info immediately before processing the first valid operation
        // Add metadata and initialize the brain object in the log
        agent.card.entry = `${agent.card.entry.trimStart()}\n${path("metadata")} = ${(
            JSON.stringify(agent.metadata, null, 2)
        )};\n${path()} = {};\n// Entry: Displays recent brain operations to the player\n// Triggers: Configurable settings for this NPC alone\n// Notes: Allows the player to view/edit actual brain contents`;
    }
    // Update the hashcode to mark this history state as processed
    IS.hash = hash;
    // Clear the previous encoding since new operations are being committed
    IS.encoding = "";
    // Execute each queued operation and append to the operation log
    for (const operation of operations) {
        // Increment global operation counter
        IS.ops++;
        // Execute the operation (modifies agent.brain) and get the log message
        // Append the message to the agent's brain card entry
        agent.card.entry = `${agent.card.entry}\n\n// operation ${IS.ops}\n${operation()}`.trimStart();
    }
    // Emit structured IE::<OP>::<character>::<payload> toasts for configured brain operations
    const configuredToastOps = config.toastOps ?? normalizeToastOps(S.TOAST_BRAIN_OPERATIONS);
    if (configuredToastOps !== "off" && toastOps.length > 0) {
        const allowAll = configuredToastOps === "all";
        const allowedSet = allowAll ? null : new Set(configuredToastOps.split(",").map(s => s.trim().toLowerCase()));
        const toastLines = toastOps
            .filter(item => allowAll || allowedSet.has(item.configKey))
            .map(item => {
                const opLabel = ieUi("op_" + String(item.op || "").toLowerCase(), item.op);
                return aidFormatToast("IE", opLabel, agent.name, item.payload);
            });
        aidEmitToast(toastLines);
    }
    text ||= "\u200B";
    // Keep the operation log from growing unbounded
    // Limit to approximately 2000 chars to satisfy AID's soft entry limit
    agent.card.entry = agent.card.entry.split(/\n\n/).slice(-2000).reduceRight((out, op) => (
        // Only include operations that fit within the char limit
        ((out.length + op.length + 2) < 2001) ? `${op}${out ? `\n\n${out}` : ""}` : out
    ), "");
    // ==================== BRAIN SERIALIZATION ====================
    // Rapidly reserialize a flat representation of the modified brain, without heavy memory allocations
    // This custom serialization is faster than JSON.stringify for flat objects
    // It also produces a more readable format in the story card notes
    const serializeBrain = (brainObj) => {
        const ks = Object.keys(brainObj);
        if (ks.length === 0) return "{}";
        let out = config.json
            ? `"${ks[0]}": ${JSON.stringify(brainObj[ks[0]])}`
            : `${ks[0]}: ${brainObj[ks[0]]}`;
        for (let i = 1; i < ks.length; i++) {
            out += config.json
                ? `,\n\n"${ks[i]}": ${JSON.stringify(brainObj[ks[i]])}`
                : `\n\n${ks[i]}: ${brainObj[ks[i]]}`;
        }
        return out;
    };
    const brain = agent.brain;
    const keys = Object.keys(brain);
    if (keys.length === 0) {
        agent.card.description = "{}";
        (IS.brainHashes ??= {})[agentKey] = cardBodyHash(agent.card.description);
        return;
    }
    // Hard FIFO safety ceiling (only runs when IE itself commits an AI operation, never on editHold)
    let serialized = serializeBrain(brain);
    const maxCap = agent.effectiveMaxChars;
    if (maxCap > 0) {
        const hardCap = Math.max(maxCap + 500, Math.round(maxCap * 1.25));
        let curKeys = Object.keys(brain);
        while (serialized.length > hardCap && curKeys.length > 2) {
            delete brain[curKeys.shift()];
            serialized = serializeBrain(brain);
        }
    }
    agent.card.description = serialized;
    (IS.brainHashes ??= {})[agentKey] = cardBodyHash(agent.card.description);
    return;
}

//—————————————————————————————————————————————————————————————————————————————————————



function InnerEntity(hook) { return InnerSelf(hook); }
globalThis.InnerSelf = InnerSelf;
globalThis.InnerEntity = InnerEntity;

// ============================================================================
// BUNDLED COMMAND PARSER (AID-GETOPT)
// ============================================================================

/**
 * AID-Getopt - POSIX/GNU-Style Option Parser & Multi-Script Slash Command Router for AI Dungeon
 *
 * Architecture:
 * - Layer 1: Core Option Parser (powered by `ungetopt`)
 *   POSIX & GNU-style option parsing, Perl-style compact specs ("mode|m=s", "tags|t=s@"),
 *   array/hash accumulators, closures/action callbacks, and mobile typography tolerance.
 * - Layer 2: Command Router & Multi-Script Dispatcher (AIDGetopt.cli / AIDGetopt.CLI)
 *   Multi-command slash router with dialogue unwrapping and non-interfering pipeline passthrough
 *   (matched: false) for sequential script execution in AI Dungeon.
 *
 * @version 1.2.0
 * @author Randy Viosca (@Random_Variable on AI Dungeon)
 * @license MIT
 */
(function(root, factory) {
    const ungetopt = (function() {
        const module = { exports: {} };
        const exports = module.exports;
        "use strict";
        var __defProp = Object.defineProperty;
        var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
        var __getOwnPropNames = Object.getOwnPropertyNames;
        var __hasOwnProp = Object.prototype.hasOwnProperty;
        var __export = (target, all) => {
          for (var name in all)
            __defProp(target, name, { get: all[name], enumerable: true });
        };
        var __copyProps = (to, from, except, desc) => {
          if (from && typeof from === "object" || typeof from === "function") {
            for (let key of __getOwnPropNames(from))
              if (!__hasOwnProp.call(to, key) && key !== except)
                __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
          }
          return to;
        };
        var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

        // src/index.ts
        var index_exports = {};
        __export(index_exports, {
          VERSION: () => VERSION,
          compileSpec: () => compileSpec,
          default: () => index_default,
          getopt: () => getopt,
          getoptLong: () => getoptLong,
          parse: () => parse,
          posix: () => posix,
          relaxed: () => relaxed,
          tokenize: () => tokenize
        });
        module.exports = __toCommonJS(index_exports);
        var VERSION = "1.0.0";
        function cloneDefault(val) {
          if (Array.isArray(val)) {
            return [...val];
          }
          if (typeof val === "object" && val !== null) {
            return Object.assign({}, val);
          }
          return val;
        }
        function tokenize(input, options = {}) {
          if (!input || typeof input !== "string") return [];
          const source = typeof options.preprocess === "function" ? options.preprocess(input) : input;
          if (!source || typeof source !== "string") return [];
          const mode = options.mode ?? "posix";
          if (mode === "posix") {
            const tokens2 = [];
            let current = "";
            let hasToken = false;
            let isQuoted = false;
            let quoteChar = null;
            for (let i = 0; i < source.length; i++) {
              const ch = source[i];
              if (quoteChar === "'") {
                if (ch === "'") {
                  quoteChar = null;
                } else {
                  current += ch;
                }
                continue;
              }
              if (quoteChar === '"') {
                if (ch === '"') {
                  quoteChar = null;
                } else if (ch === "\\" && i + 1 < source.length) {
                  const next = source[i + 1];
                  if (next === '"' || next === "\\" || next === "$" || next === "`") {
                    current += next;
                    i++;
                  } else {
                    current += ch;
                  }
                } else {
                  current += ch;
                }
                continue;
              }
              if (/\s/.test(ch)) {
                if (hasToken) {
                  tokens2.push({ text: current, isQuoted });
                  current = "";
                  hasToken = false;
                  isQuoted = false;
                }
                continue;
              }
              hasToken = true;
              if (ch === "'" || ch === '"') {
                quoteChar = ch;
                isQuoted = true;
                continue;
              }
              if (ch === "\\" && i + 1 < source.length) {
                current += source[++i];
                isQuoted = true;
                continue;
              }
              current += ch;
            }
            if (hasToken) {
              tokens2.push({ text: current, isQuoted });
            }
            return tokens2;
          }
          const tokens = [];
          const tokenRegex = /"([^"]*)"|'([^']*)'|“([^”]*?)”|‘([^’]*?)’|(\S+)/g;
          let match;
          while ((match = tokenRegex.exec(source)) !== null) {
            const val = match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5];
            const isQuoted = match[5] === void 0;
            tokens.push({ text: val, isQuoted });
          }
          return tokens;
        }
        function compileSpec(rawSpec = {}) {
          const normalized = {};
          for (const [keyPattern, rawDef] of Object.entries(rawSpec || {})) {
            const def = typeof rawDef === "function" ? { action: rawDef } : Array.isArray(rawDef) ? { default: [...rawDef] } : typeof rawDef === "object" && rawDef !== null ? Object.assign({}, rawDef) : { default: rawDef };
            const modMatch = keyPattern.match(/^([^=!:+]+)(?:([=!:+])([si]?)([@%]?)?)?$/);
            let canonicalName = keyPattern;
            let short = def.short;
            const aliases = Array.isArray(def.aliases) ? [...def.aliases] : [];
            if (modMatch) {
              const names = modMatch[1].split("|").map((s) => s.trim()).filter(Boolean);
              if (names.length > 0) {
                canonicalName = names[0];
                for (let j = 1; j < names.length; j++) {
                  const alias = names[j];
                  if (alias.length === 1 && !short) {
                    short = alias;
                  } else if (!aliases.includes(alias)) {
                    aliases.push(alias);
                  }
                }
              }
              const modifier = modMatch[2];
              const typeChar = modMatch[3];
              const container = modMatch[4];
              if (modifier === "=") {
                def.type = typeChar === "i" ? "number" : "string";
              } else if (modifier === ":") {
                def.type = typeChar === "i" ? "number" : "string";
                def.optionalArg = true;
              } else if (modifier === "+") {
                def.type = "counter";
                if (def.default === void 0) def.default = 0;
              } else if (modifier === "!") {
                def.type = "boolean";
                def.negatable = true;
              } else if (def.type === void 0) {
                def.type = "boolean";
              }
              if (container === "@") {
                def.accumulate = "array";
                if (def.default === void 0) def.default = [];
              } else if (container === "%") {
                def.accumulate = "hash";
                if (def.default === void 0) def.default = {};
              }
            }
            def.short = short;
            def.aliases = aliases;
            normalized[canonicalName] = def;
          }
          return normalized;
        }
        function getopt(input, spec = {}, options = {}) {
          const mode = options.mode ?? "posix";
          const isPosix = mode === "posix";
          const unknownMode = options.unknownFlags ?? (isPosix ? "error" : "operand");
          const tokens = Array.isArray(input) ? input.map((t) => typeof t === "string" ? { text: t, isQuoted: false } : t) : tokenize(input, options);
          const compiled = compileSpec(spec);
          const lookupExact = /* @__PURE__ */ new Map();
          const lookupLower = /* @__PURE__ */ new Map();
          for (const [key, def] of Object.entries(compiled)) {
            const entry = { key, def };
            if (isPosix) {
              if (key.length === 1) {
                lookupExact.set(`-${key}`, entry);
              } else {
                lookupExact.set(`--${key}`, entry);
                if (def.negatable) {
                  const negKey = `--no-${key}`;
                  if (!lookupExact.has(negKey)) {
                    lookupExact.set(negKey, { key, def, negated: true });
                  }
                }
              }
              if (def.short) {
                lookupExact.set(`-${def.short}`, entry);
              }
              if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                  if (alias.length === 1) {
                    lookupExact.set(`-${alias}`, entry);
                  } else {
                    lookupExact.set(`--${alias}`, entry);
                    if (def.negatable) {
                      const negAlias = `--no-${alias}`;
                      if (!lookupExact.has(negAlias)) {
                        lookupExact.set(negAlias, { key, def, negated: true });
                      }
                    }
                  }
                }
              }
            } else {
              lookupLower.set(`--${key.toLowerCase()}`, entry);
              lookupLower.set(`-${key.toLowerCase()}`, entry);
              if (def.negatable && key.length > 1) {
                const negLower = `--no-${key.toLowerCase()}`;
                if (!lookupLower.has(negLower)) {
                  lookupLower.set(negLower, { key, def, negated: true });
                }
              }
              if (def.short) {
                lookupExact.set(`-${def.short}`, entry);
                lookupExact.set(`--${def.short}`, entry);
              }
              if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                  lookupLower.set(`--${alias.toLowerCase()}`, entry);
                  lookupLower.set(`-${alias.toLowerCase()}`, entry);
                  if (alias.length === 1) {
                    lookupExact.set(`-${alias}`, entry);
                  } else if (def.negatable) {
                    const negAliasLower = `--no-${alias.toLowerCase()}`;
                    if (!lookupLower.has(negAliasLower)) {
                      lookupLower.set(negAliasLower, { key, def, negated: true });
                    }
                  }
                }
              }
            }
          }
          const flags = {};
          const operands = [];
          const errors = [];
          const presentSet = /* @__PURE__ */ new Set();
          let output = "";
          let endOfOptions = false;
          for (const [key, def] of Object.entries(compiled)) {
            if (def.default !== void 0) {
              flags[key] = cloneDefault(def.default);
            }
          }
          function applyMatchedOption(matched, flagLabel, inlineVal, takeNextToken) {
            const { key, def, negated } = matched;
            const optType = def.type || "boolean";
            presentSet.add(key);
            if (optType === "counter") {
              if (isPosix && inlineVal !== null) {
                errors.push(`Option ${flagLabel} does not take an argument`);
                return;
              }
              flags[key] = (flags[key] || 0) + 1;
              if (typeof def.action === "function") {
                const ret = def.action(flags[key], key, { key, flag: flagLabel, flags });
                if (typeof ret === "string") output += ret;
              }
              return;
            }
            if (optType === "boolean") {
              if (isPosix && inlineVal !== null) {
                errors.push(`Option ${flagLabel} does not take an argument`);
                return;
              }
              const nextBool = !negated;
              flags[key] = nextBool;
              if (typeof def.action === "function") {
                const ret = def.action(nextBool, key, { key, flag: flagLabel, flags });
                if (typeof ret === "string") output += ret;
              }
              return;
            }
            let val = inlineVal;
            if (val === null) {
              const nextVal = takeNextToken();
              if (nextVal !== void 0) {
                val = nextVal;
              } else if (def.optionalArg) {
                val = true;
              } else {
                errors.push(`Missing argument for option ${flagLabel}`);
                flags[key] = "";
                return;
              }
            }
            let parsedVal = val;
            if (val !== true) {
              if (optType === "number") {
                const num = Number(val);
                parsedVal = Number.isNaN(num) ? val : num;
              } else if (optType === "string") {
                parsedVal = String(val);
              }
            }
            if (Array.isArray(def.enum) && !def.enum.includes(parsedVal)) {
              errors.push(
                `Invalid value '${parsedVal}' for ${flagLabel}. Expected: ${def.enum.join(", ")}`
              );
            }
            if (def.accumulate === "array") {
              flags[key] = Array.isArray(flags[key]) ? flags[key] : [];
              flags[key].push(parsedVal);
            } else if (def.accumulate === "hash") {
              flags[key] = typeof flags[key] === "object" && flags[key] !== null ? flags[key] : {};
              const strVal = String(parsedVal);
              const hashEq = strVal.indexOf("=");
              if (hashEq !== -1) {
                const hKey = strVal.slice(0, hashEq).trim();
                const hVal = strVal.slice(hashEq + 1).trim();
                flags[key][hKey] = hVal;
              } else {
                flags[key][parsedVal] = true;
              }
            } else {
              flags[key] = parsedVal;
            }
            if (typeof def.action === "function") {
              const ret = def.action(flags[key], key, { key, flag: flagLabel, flags });
              if (typeof ret === "string") {
                output += ret;
              }
            }
          }
          for (let i = 0; i < tokens.length; i++) {
            let { text } = tokens[i];
            const { isQuoted } = tokens[i];
            if (isQuoted || endOfOptions) {
              operands.push(text);
              continue;
            }
            if (text === "--") {
              endOfOptions = true;
              continue;
            }
            if (isPosix) {
              if (text === "-" || !text.startsWith("-")) {
                operands.push(text);
                continue;
              }
              const takeNextPosixToken = () => {
                if (i + 1 < tokens.length && (!tokens[i + 1].text.startsWith("-") || tokens[i + 1].text === "-" || tokens[i + 1].isQuoted)) {
                  return tokens[++i].text;
                }
                return void 0;
              };
              if (text.startsWith("--")) {
                let flagName2 = text;
                let inlineVal2 = null;
                const eqIdx2 = text.indexOf("=");
                if (eqIdx2 !== -1) {
                  flagName2 = text.slice(0, eqIdx2);
                  inlineVal2 = text.slice(eqIdx2 + 1);
                }
                const matched2 = lookupExact.get(flagName2);
                if (!matched2) {
                  if (unknownMode === "operand") {
                    operands.push(text);
                  } else {
                    errors.push(`Unknown option: ${flagName2}`);
                  }
                  continue;
                }
                applyMatchedOption(matched2, flagName2, inlineVal2, takeNextPosixToken);
                continue;
              }
              const cluster = text.slice(1);
              for (let c = 0; c < cluster.length; c++) {
                const ch = cluster[c];
                const shortFlag = `-${ch}`;
                const matched2 = lookupExact.get(shortFlag);
                if (!matched2) {
                  if (c === 0 && unknownMode === "operand") {
                    operands.push(text);
                    break;
                  }
                  errors.push(`Unknown option: ${shortFlag}`);
                  continue;
                }
                const optType = matched2.def.type || "boolean";
                if (optType === "boolean" || optType === "counter") {
                  applyMatchedOption(matched2, shortFlag, null, takeNextPosixToken);
                  continue;
                }
                const rest = cluster.slice(c + 1);
                const inlineVal2 = rest.length > 0 ? rest.startsWith("=") ? rest.slice(1) : rest : null;
                applyMatchedOption(matched2, shortFlag, inlineVal2, takeNextPosixToken);
                break;
              }
              continue;
            }
            if (/^[—–]/.test(text)) {
              text = text.replace(/^[—–]{2}/, "--").replace(/^[—–]/, "-");
            }
            const cleanFlag = text === "-?" || text === "--?" ? text : text.replace(/(?<=\w)[.!?,;:"”'’)]+$/, "");
            if (!cleanFlag.startsWith("-")) {
              operands.push(text);
              continue;
            }
            let flagName = cleanFlag;
            let inlineVal = null;
            const eqIdx = cleanFlag.indexOf("=");
            if (eqIdx !== -1) {
              flagName = cleanFlag.slice(0, eqIdx);
              inlineVal = cleanFlag.slice(eqIdx + 1).replace(/^["“'’]|["”'’]$/g, "");
            }
            const matched = lookupExact.get(flagName) || lookupLower.get(flagName.toLowerCase());
            if (!matched) {
              if (unknownMode === "error") {
                errors.push(`Unknown option: ${flagName}`);
              } else {
                operands.push(text);
              }
              continue;
            }
            applyMatchedOption(matched, flagName, inlineVal, () => {
              if (i + 1 < tokens.length && (!tokens[i + 1].text.startsWith("-") || tokens[i + 1].isQuoted)) {
                return tokens[++i].text;
              }
              return void 0;
            });
          }
          return {
            flags,
            operands,
            target: operands.join(" ").trim(),
            errors,
            output,
            present: Array.from(presentSet),
            hasFlag: (name) => flags[name] !== void 0 && flags[name] !== false,
            isPresent: (name) => presentSet.has(name)
          };
        }
        function posix(input, spec = {}, options = {}) {
          return getopt(input, spec, Object.assign({}, options, { mode: "posix" }));
        }
        function relaxed(input, spec = {}, options = {}) {
          return getopt(input, spec, Object.assign({}, options, { mode: "relaxed" }));
        }
        var parse = getopt;
        var getoptLong = getopt;
        var ungetopt = {
          VERSION,
          compileSpec,
          tokenize,
          getopt,
          parse,
          getoptLong,
          posix,
          relaxed
        };
        var index_default = ungetopt;
        // Annotate the CommonJS export names for ESM import in node:
        0 && (module.exports = {
          VERSION,
          compileSpec,
          getopt,
          getoptLong,
          parse,
          posix,
          relaxed,
          tokenize
        });
        return module.exports;
    })();
    const api = factory(ungetopt);
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    } else {
        root.AIDGetopt = root.GetoptAID = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function(ungetopt) {
    "use strict";

    const VERSION = "1.2.1";
    const GIT_HASH = "bc7b348";
    const BUILD_TIME = "2026-12-15 17:40:46 UTC";

    /**
     * Unwraps player input across Say, Do, and Story modes in AI Dungeon.
     * Supports:
     * - 2nd-person Do/Say (e.g. "> You /cmd.", "> You say, '/cmd'")
     * - 3rd-person Do/Say with single/multi-word character names (e.g. "> Jonathon /cmd.", "> Jonathan GrandCox says, '/cmd'")
     * - Multiplayer actor prefixes (e.g. "> PlayerOne /cmd.")
     * - Authoring mode & prompt-wrapper prefixes (e.g. "> [AI, polish...] Author as Jonathon /cmd")
     * - Trailing punctuation cleaning (.!?,;:)) while preserving option flags like -?
     *
     * @param {string} input Raw input string
     * @returns {string} Unwrapped command line string
     */
    function unwrapCommandInput(input) {
        if (!input || typeof input !== "string") return "";

        let str = input.trim();

        // 1. Dialogue wrapper unpacking (Say mode: 2nd person, 3rd person, multiplayer, or authoring prefix)
        // Matches: > You say, "..." / Jonathon asks, "..." / > [AI...] Author as X says, "..."
        const sayMatch = str.match(/(?:^|\n)(?:>\s*)?(?:[^\n"“]+?)\s*(?:says?|asks?|exclaims?|shouts?),?\s*["“]([\s\S]*?)["”][\s.!?]*$/i);
        if (sayMatch) {
            str = sayMatch[1].trim();
            if (str.startsWith("/") && (str.match(/"/g) || []).length % 2 === 1) {
                str += '"';
            }
        } else {
            // 2. Action prefix unpacking (Do mode: e.g. "> You /cmd", "> Jonathon /cmd", "> [AI...] Author as Jonathon /cmd")
            // When input starts with ">", unwrap the actor prefix (which can be any character name / prompt wrapper before the slash command)
            const doMatchWithGt = str.match(/^(?:>\s*)(?:[^\n/]+?\s+)?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
            if (doMatchWithGt) {
                str = doMatchWithGt[1].trim();
            } else {
                // Story mode or raw input without ">": allow optional bracketed AI instructions, "Author as...", or "You:"
                const doMatchRaw = str.match(/^(?:(?:\[[^\]]*\]\s*)*(?:Author\s+as\s+[^\n/]+?\s+)?|(?:You:?\s+))?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)[.!?,;:)]*$/i);
                if (doMatchRaw) {
                    str = doMatchRaw[1].trim();
                }
            }
        }

        // 3. Clean trailing speech/sentence punctuation at end of command (preserving -? and closing quotes)
        if (str !== "-?" && str !== "--?") {
            str = str.replace(/(?<=\S)[.!?,;:)]+$/, "");
        }

        return str;
    }

    /**
     * Adapts AI Dungeon domain-specific `typeFlag` (`entityType`) definitions into
     * standard `ungetopt` boolean definitions with action callbacks.
     */
    function adaptSpecForAid(rawSpec) {
        if (!rawSpec || typeof rawSpec !== "object") return {};
        const adapted = {};
        for (const [pattern, rawDef] of Object.entries(rawSpec)) {
            if (
                rawDef &&
                typeof rawDef === "object" &&
                !Array.isArray(rawDef) &&
                rawDef.type === "typeFlag"
            ) {
                const origAction = rawDef.action;
                const entityType = rawDef.entityType;
                const copy = Object.assign({}, rawDef, {
                    type: "boolean",
                    action: (val, key, ctx) => {
                        if (val && entityType) {
                            ctx.flags.entityType = entityType;
                            ctx.flags.matchedAlias = ctx.flag.replace(/^-{1,2}/, "").toLowerCase();
                        }
                        if (typeof origAction === "function") {
                            return origAction(entityType || val, key, ctx);
                        }
                    }
                });
                delete copy.entityType;
                adapted[pattern] = copy;
            } else {
                adapted[pattern] = rawDef;
            }
        }
        return adapted;
    }

    /**
     * Tokenizes a command line string.
     * In default "aid" mode: unwraps Say/Do dialogue, respects single/double/smart quotes,
     * and normalizes trailing punctuation.
     * In "posix" mode: scans POSIX single/double quotes and backslash escapes without
     * dialogue unwrapping or trailing dot stripping (preserving `.`, `..`, `./dir/.`).
     *
     * @param {string} input Raw command line string
     * @param {Object} [options] Tokenization options ({ mode?: "aid" | "posix" })
     * @returns {Array<{ text: string, isQuoted: boolean }>} Array of tokens
     */
    function tokenize(input, options = {}) {
        if (options && options.mode === "posix") {
            return ungetopt.tokenize(input, { mode: "posix" });
        }
        return ungetopt.tokenize(input, {
            mode: "relaxed",
            preprocess: unwrapCommandInput
        });
    }

    /**
     * Compiles a declarative or Perl-style options specification into a normalized lookup map.
     */
    function compileSpec(rawSpec = {}) {
        const compiled = ungetopt.compileSpec(adaptSpecForAid(rawSpec));
        if (rawSpec && typeof rawSpec === "object") {
            for (const [pattern, rawDef] of Object.entries(rawSpec)) {
                if (
                    rawDef &&
                    typeof rawDef === "object" &&
                    !Array.isArray(rawDef) &&
                    rawDef.type === "typeFlag"
                ) {
                    const canonicalName = pattern.split("|")[0].replace(/[=!:+].*$/, "").trim();
                    if (compiled[canonicalName]) {
                        compiled[canonicalName].type = "typeFlag";
                        if (rawDef.entityType !== undefined) {
                            compiled[canonicalName].entityType = rawDef.entityType;
                        }
                    }
                }
            }
        }
        return compiled;
    }

    const REDIR_SINGLE_RX = /^([0-3])?>(&[0-3]|action|toast|llm|ai|ctx|err|out|null|none|\/dev\/null)$/i;
    const REDIR_BOTH_RX = /^&>(action|toast|llm|ai|ctx|null|none|\/dev\/null)$/i;
    const REDIR_ECHO_RX = /^>([+-])(action|toast|llm|ai|ctx|err|out|null|none|\/dev\/null)$/i;

    function normalizeRedirDest(rawDest) {
        const d = String(rawDest || "").toLowerCase();
        if (d === "action" || d === "out") return "action";
        if (d === "toast" || d === "err") return "toast";
        if (d === "llm" || d === "ai" || d === "ctx") return "llm";
        if (d === "null" || d === "none" || d === "/dev/null") return "null";
        return null;
    }

    /**
     * Parses unquoted Bash-style FD redirection tokens (`0>null`, `>toast`,
     * `1>&2`, `2>&1`, `>&3`, `>llm`, `&>toast`, `2>null`, etc.) left-to-right.
     * Quoted tokens are never treated as redirections.
     *
     * @param {string} rawInput Argument string (after command prefix)
     * @returns {{ cleanArgs: string, redirects: Object, applied: Array, errors: Array<string> }}
     */
    function parseRedirections(rawInput) {
        const redirects = { 0: "default", 1: "action", 2: "toast", 3: "llm" };
        const applied = [];
        const errors = [];
        if (typeof rawInput !== "string" || !rawInput.includes(">")) {
            return { cleanArgs: typeof rawInput === "string" ? rawInput : "", redirects, applied, errors };
        }
        const tokens = ungetopt.tokenize(rawInput, { mode: "relaxed" });
        const kept = [];
        for (const tok of tokens) {
            if (!tok.isQuoted) {
                const mEcho = REDIR_ECHO_RX.exec(tok.text);
                if (mEcho) {
                    const dest = normalizeRedirDest(mEcho[2]);
                    if (dest) {
                        redirects[0] = mEcho[1] === "-" ? "null" : "action";
                        redirects[1] = dest;
                        applied.push({ raw: tok.text, src: 0, dest: redirects[0] }, { raw: tok.text, src: 1, dest });
                        continue;
                    }
                }
                const mBoth = REDIR_BOTH_RX.exec(tok.text);
                if (mBoth) {
                    const dest = normalizeRedirDest(mBoth[1]);
                    if (dest) {
                        redirects[1] = dest;
                        redirects[2] = dest;
                        applied.push({ raw: tok.text, src: "both", dest });
                        continue;
                    }
                }
                const mSingle = REDIR_SINGLE_RX.exec(tok.text);
                if (mSingle) {
                    const src = mSingle[1] !== undefined ? Number(mSingle[1]) : 1;
                    const rhs = mSingle[2];
                    let dest = null;
                    if (rhs.startsWith("&")) {
                        const targetFd = Number(rhs.slice(1));
                        const cur = redirects[targetFd];
                        dest = cur === "default" ? "action" : cur;
                    } else {
                        dest = normalizeRedirDest(rhs);
                    }
                    if (dest) {
                        redirects[src] = dest;
                        applied.push({ raw: tok.text, src, dest });
                        continue;
                    }
                }
            }
            if (tok.isQuoted) {
                const q = tok.text.includes('"') ? "'" : '"';
                kept.push(`${q}${tok.text}${q}`);
            } else {
                kept.push(tok.text);
            }
        }
        return { cleanArgs: kept.join(" "), redirects, applied, errors };
    }

    /**
     * Routes command output streams (`stdout`, `stderr`, `llm`) according to
     * an FD redirection map, appending to `state.message` without clobbering
     * earlier slots' toasts on the same turn.
     *
     * @param {{ stdout?: string, stderr?: string, llm?: string }} streams
     * @param {Object} [fd]
     * @param {{ state?: Object, info?: Object, maxToastChars?: number }} [ctx]
     * @returns {{ actionText: string, toastText: string, llmText: string }}
     */
    function routeOutput(streams = {}, fd = {}, ctx = {}) {
        const r = {
            1: fd[1] || "action",
            2: fd[2] || "toast",
            3: fd[3] || "llm"
        };
        const buckets = { action: [], toast: [], llm: [] };
        const push = (dest, val) => {
            if (typeof val !== "string" || !val.trim() || dest === "null") return;
            if (buckets[dest]) buckets[dest].push(val.trim());
        };
        push(r[1], streams.stdout);
        push(r[2], streams.stderr);
        push(r[3], streams.llm);

        const actionText = buckets.action.join("\n");
        const toastText = buckets.toast.join("\n");
        const llmText = buckets.llm.join("\n");

        if (toastText && ctx && ctx.state && typeof ctx.state === "object") {
            const st = ctx.state;
            const turn = Number.isInteger(ctx.info?.actionCount) ? ctx.info.actionCount : -1;
            const maxChars = Number.isInteger(ctx.maxToastChars) ? ctx.maxToastChars : 1000;
            const sameTurn = st._aid_toast_turn === turn && typeof st.message === "string" && st.message.trim() !== "";
            const combined = sameTurn ? `${st.message.trimEnd()}\n${toastText}` : toastText;
            st.message = combined.length > maxChars ? `${combined.slice(0, Math.max(0, maxChars - 3))}...` : combined;
            st._aid_toast_turn = turn;
            st._aid_toast_last = st.message;
        }
        if (llmText && ctx && ctx.state && ctx.state._aid_fd && Array.isArray(ctx.state._aid_fd.llmQueue)) {
            ctx.state._aid_fd.llmQueue.push(llmText);
        }
        return { actionText, toastText, llmText };
    }

    /**
     * Lightweight printf formatter supporting %s, %d/%i, %f, %%, and \n, \t, \r, \\ escapes.
     *
     * @param {string} fmt
     * @param {Array<*>} args
     * @returns {string}
     */
    function formatPrintf(fmt, args = []) {
        const unescaped = String(fmt ?? "")
            .replace(/\\n/g, "\n")
            .replace(/\\t/g, "\t")
            .replace(/\\r/g, "\r")
            .replace(/\\\\/g, "\\");
        let idx = 0;
        return unescaped.replace(/%(%|[-+0 ]?\d*(?:\.\d+)?[sdfi])/g, (m, spec) => {
            if (spec === "%") return "%";
            const arg = idx < args.length ? args[idx++] : "";
            const type = spec.slice(-1);
            if (type === "d" || type === "i") {
                const n = parseInt(arg, 10);
                return Number.isFinite(n) ? String(n) : "0";
            }
            if (type === "f") {
                const n = parseFloat(arg);
                if (!Number.isFinite(n)) return "0";
                const precMatch = spec.match(/\.(\d+)f$/);
                return precMatch ? n.toFixed(Number(precMatch[1])) : String(n);
            }
            return String(arg ?? "");
        });
    }

    /**
     * Layer 1: Core Option Parser (delegated to `ungetopt`)
     *
     * @param {string|Array} input String or pre-tokenized array
     * @param {Object} spec Options specification object
     * @param {Object} [options] Parsing options ({ mode?: "aid" | "posix", unknownFlags?: "error" | "operand", redirections?: boolean })
     * @returns {{ flags: Object, operands: Array<string>, target: string, errors: Array<string>, output: string, present: Array<string>, hasFlag: Function, isPresent: Function, fd?: Object, cleanArgs?: string }}
     */
    function getopt(input, spec = {}, options = {}) {
        const isPosix = Boolean(options && options.mode === "posix");
        const adapted = adaptSpecForAid(spec);

        let effectiveInput = input;
        let redirInfo = null;
        if (!isPosix && options && options.redirections === true && typeof input === "string") {
            redirInfo = parseRedirections(unwrapCommandInput(input));
            effectiveInput = redirInfo.cleanArgs;
        }

        if (isPosix) {
            return ungetopt.posix(effectiveInput, adapted, {
                unknownFlags: options.unknownFlags
            });
        }

        const res = ungetopt.relaxed(effectiveInput, adapted, {
            unknownFlags: options.unknownFlags || "operand",
            preprocess: unwrapCommandInput
        });
        if (redirInfo) {
            res.fd = redirInfo.redirects;
            res.cleanArgs = redirInfo.cleanArgs;
        }
        return res;
    }

    /**
     * Convenience wrapper running getopt() in strict POSIX/GNU mode.
     *
     * @param {string|Array} input String or pre-tokenized array
     * @param {Object} spec Options specification object
     * @param {Object} [options] Additional options
     * @returns {{ flags: Object, operands: Array<string>, target: string, errors: Array<string>, output: string, present: Array<string>, hasFlag: Function, isPresent: Function }}
     */
    function posix(input, spec = {}, options = {}) {
        return getopt(input, spec, Object.assign({}, options, { mode: "posix" }));
    }

    /**
     * Layer 2: Command Router & Multi-Script Dispatcher
     * Manages multiple slash commands, handles dialogue wrappers, and guarantees
     * non-interfering passthrough for sequential script execution in AI Dungeon.
     */
    class Router {
        constructor() {
            this.commands = new Map();
        }

        /**
         * Registers a slash command.
         *
         * @param {string} name Command name (e.g. "roll", "ec", "inv")
         * @param {Object} def Command definition { aliases, options, action, description }
         * @returns {Router} this
         */
        command(name, def = {}) {
            const canonical = name.toLowerCase().replace(/^\/+/, "");
            const entry = Object.assign({ name: canonical }, def);
            this.commands.set(canonical, entry);

            if (Array.isArray(def.aliases)) {
                for (const alias of def.aliases) {
                    this.commands.set(alias.toLowerCase().replace(/^\/+/, ""), entry);
                }
            }
            return this;
        }

        /**
         * Dispatches an incoming player input string.
         * If the input matches a registered command, it parses its options and executes its action.
         * If the input does NOT match any command, it immediately returns { matched: false },
         * allowing the input to pass through untouched down the AI Dungeon script sequence!
         *
         * @param {string} input Player input string
         * @param {*} [context] Optional game/adventure context object passed to action callbacks
         * @returns {{ matched: boolean, command?: string, flags?: Object, operands?: Array<string>, target?: string, output?: string, errors?: Array<string>, text?: string }}
         */
        dispatch(input, context) {
            if (!input || typeof input !== "string") {
                return { matched: false, text: input };
            }

            const str = unwrapCommandInput(input);

            // Check if input begins with a slash command: e.g. /roll or /ec
            const cmdMatch = str.match(/^\/([a-zA-Z][a-zA-Z0-9_-]*)(?:\s+([\s\S]*)|$)/);
            if (!cmdMatch) {
                return { matched: false, text: input };
            }

            const cmdName = cmdMatch[1].toLowerCase();
            const restArgs = cmdMatch[2] || "";

            if (!this.commands.has(cmdName)) {
                // Not registered with this router: pass through down the pipeline!
                return { matched: false, text: input };
            }

            const cmdDef = this.commands.get(cmdName);

            // Strip shell FD redirections before option parsing
            const redir = parseRedirections(restArgs);

            // Reuse Layer 1 (getopt) to parse arguments for this specific command!
            const parsed = getopt(redir.cleanArgs, cmdDef.options || {});

            let output = parsed.output || "";
            if (typeof cmdDef.action === "function") {
                const actionRet = cmdDef.action(parsed.flags, parsed.operands, parsed.target, context);
                if (typeof actionRet === "string") {
                    output = actionRet + (output ? "\n" + output : "");
                }
            }

            return {
                matched: true,
                command: cmdDef.name,
                flags: parsed.flags,
                operands: parsed.operands,
                target: parsed.target,
                output,
                errors: parsed.errors,
                fd: redir.redirects,
                cleanArgs: redir.cleanArgs
            };
        }

        /**
         * Generates formatted command help reference.
         * @param {Object} [options]
         * @param {boolean} [options.cscp=true] Include cross-slot commands discovered via CSCP
         * @returns {string} Formatted help listing
         */
        help(options = {}) {
            let out = "Commands:\n";
            const seen = new Set();
            for (const [_, cmd] of this.commands) {
                if (seen.has(cmd.name)) continue;
                seen.add(cmd.name);
                const aliasStr = cmd.aliases?.length ? ` (aliases: /${cmd.aliases.join(", /")})` : "";
                const descStr = cmd.description ? ` - ${cmd.description}` : "";
                out += `  /${cmd.name}${aliasStr}${descStr}\n`;
            }

            if (options.cscp !== false) {
                try {
                    const cscp = typeof loadCSCP === "function" ? loadCSCP() : null;
                    const pkt = cscp && typeof cscp.read === "function" ? cscp.read() : null;
                    if (pkt && pkt.modules && typeof pkt.modules === "object") {
                        let headerAdded = false;
                        for (const [mName, mod] of Object.entries(pkt.modules)) {
                            if (!mod || typeof mod !== "object") continue;
                            const cmds = Array.isArray(mod.commands) && mod.commands.length > 0
                                ? mod.commands
                                : (mod.prefix ? [mod.prefix] : []);
                            for (const c of cmds) {
                                const clean = String(c).toLowerCase().replace(/^\/+/, "");
                                if (clean && !seen.has(clean)) {
                                    seen.add(clean);
                                    if (!headerAdded) {
                                        out += "\nCross-Slot Commands (CSCP):\n";
                                        headerAdded = true;
                                    }
                                    const desc = mod.helpSummary || mod.description ? ` - ${mod.helpSummary || mod.description}` : "";
                                    out += `  /${clean}${desc}\n`;
                                }
                            }
                        }
                    }
                } catch (_) {}
            }

            return out;
        }
    }

    /**
     * Factory function creating a new Command Router (Layer 2).
     */
    function cli() {
        return new Router();
    }

    /**
     * Executes an in-engine self-test suite verifying Layer 1 option parsing,
     * Layer 2 command routing, mobile normalization, and pipeline passthrough.
     * Ideal for in-game diagnostic slash commands (e.g. /test) in AI Dungeon.
     *
     * @param {Object} [options]
     * @param {boolean} [options.verbose=false] Include detailed test descriptions
     * @returns {{ passed: number, failed: number, total: number, results: Array<{ name: string, passed: boolean, error?: string }>, formatted: string }}
     */
    function selfTest(options = {}) {
        const results = [];

        function run(name, fn) {
            try {
                fn();
                results.push({ name, passed: true });
            } catch (err) {
                results.push({ name, passed: false, error: err.message || String(err) });
            }
        }

        // Test 1: Short & long boolean flags
        run("Short & long boolean flags (-v, --help)", () => {
            const r = getopt("-v --help", { "verbose|v": false, "help|h": false });
            if (r.flags.verbose !== true || r.flags.help !== true) throw new Error("Flags not set to true");
        });

        // Test 2: Typed arguments and default values
        run("Typed arguments (=s, =i) and defaults", () => {
            const r = getopt("-m raw -c 5", { "mode|m=s": "auto", "count|c=i": 1 });
            if (r.flags.mode !== "raw") throw new Error(`Expected mode "raw", got "${r.flags.mode}"`);
            if (r.flags.count !== 5) throw new Error(`Expected count 5, got ${r.flags.count}`);
        });

        // Test 3: Array accumulator (@)
        run("Array accumulators (@)", () => {
            const r = getopt("-t fire -t magic", { "tag|t=s@": [] });
            if (!Array.isArray(r.flags.tag) || r.flags.tag.length !== 2 || r.flags.tag[0] !== "fire" || r.flags.tag[1] !== "magic") {
                throw new Error(`Array mismatch: ${JSON.stringify(r.flags.tag)}`);
            }
        });

        // Test 4: Hash accumulator (%)
        run("Hash accumulators (%)", () => {
            const r = getopt("--meta class=Rogue --meta level=3", { "meta=s%": {} });
            if (!r.flags.meta || r.flags.meta.class !== "Rogue" || r.flags.meta.level !== "3") {
                throw new Error(`Hash mismatch: ${JSON.stringify(r.flags.meta)}`);
            }
        });

        // Test 5: Incremental counter modifier (+)
        run("Incremental counter (+)", () => {
            const r = getopt("-v -v -v", { "verbose|v+": 0 });
            if (r.flags.verbose !== 3) throw new Error(`Expected 3, got ${r.flags.verbose}`);
        });

        // Test 6: Mobile smart dashes and curly quotes
        run("Mobile smart dashes (—, –) and curly quotes (“ ”)", () => {
            const r = getopt("—mode “epic quest” –c 10", { "mode|m=s": "", "count|c=i": 0 });
            if (r.flags.mode !== "epic quest") throw new Error(`Smart quote target mismatch: ${r.flags.mode}`);
            if (r.flags.count !== 10) throw new Error(`Smart dash flag mismatch: ${r.flags.count}`);
        });

        // Test 7: POSIX '--' delimiter stops option parsing
        run("POSIX '--' delimiter stops option parsing", () => {
            const r = getopt("-- -v literalWord", { "verbose|v": false });
            if (r.flags.verbose !== false) throw new Error("Option parsed after -- delimiter");
            if (!r.operands.includes("-v")) throw new Error("-v should be literal operand");
        });

        // Test 8: Layer 2 Router registration & dispatch
        run("Layer 2 Router dispatch & action routing", () => {
            const testApp = cli();
            let actionRan = false;
            testApp.command("testroll", {
                options: { "sides|d=i": 20 },
                action: (opts, args, target) => {
                    actionRan = true;
                    return `Rolled ${opts.sides} for ${target}`;
                }
            });
            const res = testApp.dispatch("/testroll -d 10 Dragon");
            if (!res.matched) throw new Error("Command failed to match");
            if (!actionRan) throw new Error("Action did not execute");
            if (res.flags.sides !== 10) throw new Error(`Expected sides 10, got ${res.flags.sides}`);
            if (res.target !== "Dragon") throw new Error(`Expected target Dragon, got ${res.target}`);
        });

        // Test 9: Dialogue unwrapping across 2nd/3rd person, multiplayer, and authoring mode
        run("Say/Do dialogue & 3rd-person unwrapping", () => {
            const testApp = cli();
            testApp.command("check", {
                options: { "val|v=i": 0 },
                action: (opts) => `OK:${opts.val}`
            });
            const r1 = testApp.dispatch('Joe says, "/check -v 42."');
            if (!r1.matched || r1.flags.val !== 42) throw new Error("Dialogue with trailing period inside quote failed");
            const r2 = testApp.dispatch('> You say, "/check -v 99".');
            if (!r2.matched || r2.flags.val !== 99) throw new Error("Dialogue with trailing period outside quote failed");
            const r3 = testApp.dispatch('> Jonathon /check -v 100.');
            if (!r3.matched || r3.flags.val !== 100) throw new Error("3rd-person Do mode with custom character name failed");
            const r4 = testApp.dispatch('> Jonathan GrandCox /check -v 101.');
            if (!r4.matched || r4.flags.val !== 101) throw new Error("3rd-person Do mode with multi-word character name failed");
            const r5 = testApp.dispatch('> [AI, polish...] Author as Jonathon /check -v 200.');
            if (!r5.matched || r5.flags.val !== 200) throw new Error("Authoring mode bracketed wrapper failed");
        });

        // Test 10: Multi-script pipeline passthrough
        run("Multi-script pipeline passthrough (matched: false)", () => {
            const testApp = cli();
            testApp.command("localcmd", {});
            const rOther = testApp.dispatch("/othercreator -x val");
            if (rOther.matched !== false || rOther.text !== "/othercreator -x val") {
                throw new Error("Unregistered slash command was not passed through");
            }
            const rProse = testApp.dispatch("You walk into the tavern.");
            if (rProse.matched !== false || rProse.text !== "You walk into the tavern.") {
                throw new Error("Narrative prose was not passed through");
            }
        });

        // Test 11: Opt-in POSIX mode clustering & dot-path preservation
        run("Opt-in POSIX mode clustering and dot-path preservation", () => {
            const r = posix("-la -vvv -n5 --force .. ./cards/.", {
                "long|l": false,
                "all|a": false,
                "verbose|v+": 0,
                "lines|n=i": 0,
                "force|f": false
            });
            if (r.flags.long !== true || r.flags.all !== true || r.flags.verbose !== 3 || r.flags.lines !== 5 || r.flags.force !== true) {
                throw new Error(`POSIX flags mismatch: ${JSON.stringify(r.flags)}`);
            }
            if (r.operands[0] !== ".." || r.operands[1] !== "./cards/.") {
                throw new Error(`POSIX operands mismatch: ${JSON.stringify(r.operands)}`);
            }
        });

        const passed = results.filter(r => r.passed).length;
        const failed = results.filter(r => !r.passed).length;
        const total = results.length;

        const lines = [
            "==================================================================",
            `  🎯 AID-Getopt In-Game Self-Test Suite (v${VERSION})`,
            `  Build: ${GIT_HASH} [${BUILD_TIME}]`,
            "=================================================================="
        ];

        for (let i = 0; i < results.length; i++) {
            const r = results[i];
            const icon = r.passed ? "✔" : "✖";
            lines.push(`  ${icon} ${i + 1}. ${r.name}`);
            if (!r.passed && r.error) {
                lines.push(`     ⚠️ Error: ${r.error}`);
            }
        }

        lines.push("------------------------------------------------------------------");
        if (failed === 0) {
            lines.push(`  🎉 ALL ${total} TESTS PASSED (100% OPERATIONAL IN AI DUNGEON)`);
        } else {
            lines.push(`  ⚠️ ${failed} OF ${total} TESTS FAILED`);
        }
        lines.push("==================================================================");

        return {
            passed,
            failed,
            total,
            results,
            formatted: lines.join("\n")
        };
    }

    /**
     * Structured metadata for module discovery and introspection.
     */
    function getInfo() {
        return {
            name: "AID-Getopt",
            version: VERSION,
            core: "ungetopt v" + (ungetopt.VERSION || "1.0.0"),
            gitHash: GIT_HASH,
            buildTime: BUILD_TIME,
            environment: (typeof globalThis !== "undefined" && globalThis.state)
                ? "AI Dungeon QuickJS"
                : (typeof process !== "undefined" && process.versions?.node)
                    ? "Node.js"
                    : "JavaScript"
        };
    }

    /**
     * Dynamic StoryCard DLL Bootstrapper for AI Dungeon.
     * Decodes the 16-Variation-Selector (\uFE00..\uFE0F) CSCP client DLL exported
     * by AID-Modules into storyCards[i].keys and hydrates globalThis.AID_CSCP.
     *
     * @returns {Object|null} AID_CSCP client instance or null if unavailable
     */
    function loadCSCP() {
        const root = typeof globalThis !== "undefined" ? globalThis : this;
        if (root.AID_CSCP) return root.AID_CSCP;
        const sc = (typeof storyCards !== "undefined" && Array.isArray(storyCards))
            ? storyCards
            : (Array.isArray(root.storyCards) ? root.storyCards : null);
        if (sc) {
            for (const c of sc) {
                const k = c && c.keys;
                const s = typeof k === "string" ? k.indexOf("\u200D\uFE00\u200D") : -1;
                if (s !== -1) {
                    const e = k.indexOf("\u200D\uFE0F\u200D", s + 3);
                    if (e !== -1 && ((e - (s + 3)) % 2 === 0)) {
                        let js = "";
                        for (let i = s + 3; i < e; i += 2) {
                            js += String.fromCharCode(((k.charCodeAt(i) & 15) << 4) | (k.charCodeAt(i + 1) & 15));
                        }
                        return (0, eval)(js + ";globalThis.AID_CSCP;");
                    }
                }
            }
        }
        return null;
    }

    /**
     * One-line summary for calling scripts' /version and /info commands.
     */
    function getDiag() {
        return `AID-Getopt v${VERSION} (${GIT_HASH}) [${BUILD_TIME}]`;
    }

    const api = {
        name: "AID-Getopt",
        version: VERSION,
        gitHash: GIT_HASH,
        buildTime: BUILD_TIME,
        info: getInfo,
        diag: getDiag,
        loadCSCP,
        unwrapCommandInput,
        parseRedirections,
        routeOutput,
        formatPrintf,
        // Layer 1: Core Option Parser (powered by ungetopt)
        tokenize,
        getopt,
        parse: getopt,
        getoptLong: getopt,
        posix,
        compileSpec,
        // Layer 2: Command Router
        CLI: Router,
        Router,
        cli,
        // In-game diagnostics & test
        selfTest,
        test: selfTest
    };

    // Safe global environment & module registry for AI Dungeon scripts
    if (typeof globalThis !== "undefined") {
        const modRecord = {
            name: "AID-Getopt",
            version: VERSION,
            gitHash: GIT_HASH,
            buildTime: BUILD_TIME,
            author: "Randy Viosca (@Random_Variable)",
            prefix: "/aid-getopt",
            aliases: ["/aid-getopts"],
            commands: ["/help", "/aid-getopt", "/aid-getopts"],
            description: "POSIX/GNU option parser & multi-script slash command router",
            helpSummary: "Router diagnostics and self-test suite (/aid-getopt --diag, /aid-getopt --test)",
            diag: getDiag
        };
        (globalThis.AID_MODULES ??= {})["aid-getopt"] = modRecord;
        globalThis.AID_MODULES["getopt-aid"] = modRecord; // backward compatibility
        if (!globalThis.AIDGetopt || globalThis.AIDGetopt.version < VERSION) {
            globalThis.AIDGetopt = api;
        }
        if (!globalThis.GetoptAID || globalThis.GetoptAID.version < VERSION) {
            globalThis.GetoptAID = api; // backward compatibility
        }
        globalThis.loadCSCP = loadCSCP;
    }

    return api;
});


// ============================================================================
// BUNDLED I/O & MP RUNTIME (AID-STDIO)
// ============================================================================

var AID_STDIO_VERSION = "1.3.0";
var AID_STDIO_GIT_HASH = "59a15c3";
var AID_STDIO_TIMESTAMP = "2027-01-02 07:07:12 UTC";

/**
 * AID-MP — Multiplayer Roster Discovery & Target Resolution for AI Dungeon
 *
 * Ephemeral per-hook roster discovery from `info.characters` and `storyCards`
 * (`type: "player"` or `{player: true, groups?: ..., aliases?: ...}`).
 * License: MIT
 */
(function (root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory();
    }
    root.AIDMp = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const SYSTEM_CARD_TYPES = new Set(["sysconfig", "systask", "sysdata"]);

    function cleanPlayerName(name) {
        if (typeof name !== "string") return "";
        const cleaned = name
            .replace(/^[^\u200B]*\u200B\s*/, "")
            .replace(/[\u200B-\u200D]/g, "")
            .replace(/\s+/g, " ")
            .trim();
        if (!cleaned || cleaned.toLowerCase() === "you") return "";
        return cleaned;
    }

    function extractBraceBlocks(text) {
        const blocks = [];
        const s = String(text || "");
        let i = 0;
        while (i < s.length) {
            if (s[i] !== "{") {
                i++;
                continue;
            }
            let depth = 0;
            let quote = null;
            let escaped = false;
            const start = i;
            for (; i < s.length; i++) {
                const ch = s[i];
                if (escaped) {
                    escaped = false;
                    continue;
                }
                if (ch === "\\" && quote) {
                    escaped = true;
                    continue;
                }
                if (quote) {
                    if (ch === quote) quote = null;
                    continue;
                }
                if (ch === '"' || ch === "'" || ch === "\u201C" || ch === "\u2018") {
                    quote = ch;
                    continue;
                }
                if (ch === "{") depth++;
                else if (ch === "}") {
                    depth--;
                    if (depth === 0) {
                        blocks.push(s.slice(start + 1, i));
                        i++;
                        break;
                    }
                }
            }
            if (depth > 0) break;
        }
        return blocks;
    }

    function parsePlayerMeta(description) {
        const blocks = extractBraceBlocks(description);
        for (const inner of blocks) {
            if (!/\bplayer\s*:\s*true\b/i.test(inner)) continue;
            const meta = { isPlayer: true, groups: [], aliases: [] };

            const groupMatch = inner.match(/\bgroups?\s*:\s*(?:"([^"]*)"|'([^']*)'|\u201C([^\u201D]*)\u201D|([^\n,}]+))/i);
            const rawGroups = groupMatch ? (groupMatch[1] ?? groupMatch[2] ?? groupMatch[3] ?? groupMatch[4] ?? "") : "";
            if (rawGroups) {
                meta.groups = rawGroups
                    .split(",")
                    .map(g => g.trim().toLowerCase())
                    .filter(Boolean);
            }

            const aliasMatch = inner.match(/\baliases\s*:\s*(?:"([^"]*)"|'([^']*)'|\u201C([^\u201D]*)\u201D|([^\n,}]+))/i);
            const rawAliases = aliasMatch ? (aliasMatch[1] ?? aliasMatch[2] ?? aliasMatch[3] ?? aliasMatch[4] ?? "") : "";
            if (rawAliases) {
                meta.aliases = rawAliases
                    .split(",")
                    .map(a => cleanPlayerName(a))
                    .filter(Boolean);
            }
            return meta;
        }
        return null;
    }

    function discoverRoster({ info, storyCards } = {}) {
        const players = [];
        const aliasToCanon = Object.create(null);
        const groups = Object.create(null);
        let validInfoCharCount = 0;

        function registerPlayer(rawName) {
            const cleaned = cleanPlayerName(rawName);
            if (!cleaned) return null;
            const lower = cleaned.toLowerCase();
            if (aliasToCanon[lower]) return aliasToCanon[lower];
            players.push(cleaned);
            aliasToCanon[lower] = cleaned;
            return cleaned;
        }

        if (info && Array.isArray(info.characters)) {
            for (const entry of info.characters) {
                const raw = typeof entry === "string" ? entry : (entry && typeof entry.name === "string" ? entry.name : "");
                const canon = registerPlayer(raw);
                if (canon) validInfoCharCount++;
            }
        }
        if (info && Array.isArray(info.characterNames)) {
            for (const raw of info.characterNames) {
                const canon = registerPlayer(raw);
                if (canon) validInfoCharCount++;
            }
        }

        if (Array.isArray(storyCards)) {
            for (const card of storyCards) {
                if (!card || typeof card !== "object") continue;
                const typeLower = String(card.type || "").trim().toLowerCase();
                if (SYSTEM_CARD_TYPES.has(typeLower) || typeLower === "brain") continue;
                if (typeof card.keys === "string" && card.keys.includes('"agent"')) continue;

                const meta = parsePlayerMeta(card.description);
                const isTypePlayer = typeLower === "player";
                if (!isTypePlayer && !meta) continue;

                const canon = registerPlayer(String(card.title || ""));
                if (!canon) continue;

                if (meta) {
                    for (const grp of meta.groups) {
                        if (!groups[grp]) groups[grp] = [];
                        if (!groups[grp].includes(canon)) groups[grp].push(canon);
                    }
                    for (const alias of meta.aliases) {
                        const aLower = alias.toLowerCase();
                        if (!aliasToCanon[aLower]) aliasToCanon[aLower] = canon;
                    }
                }
            }
        }

        return {
            players,
            aliasToCanon,
            groups,
            isMultiplayer: validInfoCharCount > 0 || players.length > 1
        };
    }

    function resolveToastTargets(rawTargets, roster, actor) {
        if (!Array.isArray(rawTargets) || rawTargets.length === 0) {
            return null;
        }
        const resolved = [];
        const seen = new Set();
        const r = roster || { players: [], aliasToCanon: Object.create(null), groups: Object.create(null) };

        function addTarget(name) {
            const cleaned = cleanPlayerName(name);
            if (!cleaned) return;
            const lower = cleaned.toLowerCase();
            if (seen.has(lower)) return;
            seen.add(lower);
            resolved.push(cleaned);
        }

        for (const raw of rawTargets) {
            const tok = cleanPlayerName(String(raw || ""));
            if (!tok) continue;
            const lower = tok.toLowerCase();
            if (lower === "all") return null;
            if (lower === "self" || lower === "me") {
                if (actor) addTarget(r.aliasToCanon[actor.toLowerCase()] || actor);
                continue;
            }
            if (r.groups && Array.isArray(r.groups[lower])) {
                for (const member of r.groups[lower]) addTarget(member);
                continue;
            }
            if (r.aliasToCanon && r.aliasToCanon[lower]) {
                addTarget(r.aliasToCanon[lower]);
                continue;
            }
            addTarget(tok);
        }

        return resolved;
    }

    function isPlayerCharacter(name, roster) {
        const cleaned = cleanPlayerName(name);
        if (!cleaned || !roster || !roster.aliasToCanon) return false;
        return Boolean(roster.aliasToCanon[cleaned.toLowerCase()]);
    }

    return {
        cleanPlayerName,
        discoverRoster,
        resolveToastTargets,
        isPlayerCharacter
    };
});

/**
 * Container — Generic delimiter-based content containerizer for QuickJS / Node.
 *
 * Supports brace (`{}`), bracket (`[]`), and XML (`<>`) styles as well as
 * custom open/close delimiters, idempotent wrap/unwrap, and non-destructive
 * context lore wrapping.
 */
(function (root) {
    "use strict";

    function escapeRegExp(str) {
        return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function normalizeStyle(style) {
        const s = String(style || "brace").trim().toLowerCase();
        if (s === "brace" || s === "braces" || s === "{}" || s === "{") return "brace";
        if (s === "bracket" || s === "brackets" || s === "[]" || s === "[") return "bracket";
        if (s === "xml" || s === "angle" || s === "<>" || s === "<") return "xml";
        return "brace";
    }

    function sanitizeXmlTag(raw, fallback = "container") {
        const cleaned = String(raw || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, "_")
            .replace(/^_+|_+$/g, "");
        return cleaned && /^[a-z]/.test(cleaned) ? cleaned : fallback;
    }

    function escapeXmlAttr(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    function defaultClip(str, limit) {
        const s = String(str ?? "");
        if (!Number.isFinite(limit) || limit <= 0 || s.length <= limit) {
            return limit === 0 ? "" : s;
        }
        return s.slice(0, limit).trimEnd();
    }

    class Container {
        /**
         * @param {Object} [options]
         * @param {"brace"|"bracket"|"xml"|"{}"|"[]"|"<>"} [options.style="brace"]
         * @param {string|Function} [options.open] Custom opening delimiter or `(meta) => string`
         * @param {string|Function} [options.close] Custom closing delimiter or `(meta) => string`
         * @param {string} [options.defaultType=""] Optional fallback type label when `meta.type` is omitted
         * @param {boolean} [options.requireType=false] Throw if `meta.type` is missing (and no `defaultType` / custom `open`)
         * @param {number} [options.maxLen=0] Optional total max length (0 or Infinity = unlimited)
         * @param {Function} [options.clip] Optional `(body, maxBodyLen) => string`
         * @param {RegExp} [options.anyContainerRx] Pattern for detecting any existing container
         */
        constructor(options = {}) {
            this.style = normalizeStyle(options.style);
            this.customOpen = options.open !== undefined ? options.open : null;
            this.customClose = options.close !== undefined ? options.close : null;
            this.defaultType = String(options.defaultType ?? "").trim();
            this.requireType = Boolean(options.requireType);
            this.maxLen = (typeof options.maxLen === "number" && options.maxLen > 0) ? options.maxLen : Infinity;
            this.clip = typeof options.clip === "function" ? options.clip : defaultClip;
            this.anyContainerRx = options.anyContainerRx instanceof RegExp
                ? options.anyContainerRx
                : /^\s*(?:\{|\[|<[a-z_][a-z0-9_-]*(?:\s+[^>]*)?>|#{1,6}\s|===)/i;
        }

        /**
         * Resolves `{ open, close }` strings for the given metadata.
         * @param {Object} [meta]
         * @param {string} [meta.type]
         * @param {string} [meta.title]
         * @returns {{ open: string, close: string }}
         */
        resolveDelimiters(meta = {}) {
            const type = String(meta?.type ?? "").trim();
            const title = String(meta?.title ?? "").trim();
            const labelType = type || this.defaultType;

            if (this.requireType && !labelType && this.customOpen === null) {
                throw new Error("Container: meta.type is required");
            }

            let open;
            if (typeof this.customOpen === "function") {
                open = String(this.customOpen({ type: labelType, title }) ?? "");
            } else if (typeof this.customOpen === "string") {
                open = this.customOpen;
            } else if (this.style === "bracket") {
                if (labelType && title) open = `[${labelType}: ${title}]\n`;
                else if (labelType) open = `[${labelType}]\n`;
                else if (title) open = `[${title}]\n`;
                else open = "[\n";
            } else if (this.style === "xml") {
                const tag = sanitizeXmlTag(labelType, "container");
                open = title ? `<${tag} name="${escapeXmlAttr(title)}">\n` : `<${tag}>\n`;
            } else {
                if (labelType && title) open = `{ ${labelType}: ${title}\n`;
                else if (labelType) open = `{ ${labelType}:\n`;
                else if (title) open = `{ ${title}\n`;
                else open = "{\n";
            }

            let close;
            if (typeof this.customClose === "function") {
                close = String(this.customClose({ type: labelType, title }) ?? "");
            } else if (typeof this.customClose === "string") {
                close = this.customClose;
            } else if (this.style === "bracket") {
                if (labelType) close = `\n[/${labelType}]`;
                else if (title) close = `\n[/${title}]`;
                else close = "\n]";
            } else if (this.style === "xml") {
                const tag = sanitizeXmlTag(labelType, "container");
                close = `\n</${tag}>`;
            } else {
                close = "\n}";
            }

            return { open, close };
        }

        /**
         * Checks whether `content` already starts with this container's opening delimiter
         * (or any recognized container when `detectAny` is true).
         * @param {string} content
         * @param {Object} [meta]
         * @param {boolean} [detectAny=false]
         * @returns {boolean}
         */
        isWrapped(content, meta = {}, detectAny = false) {
            const text = String(content ?? "");
            if (!text.trim()) return false;
            const { open } = this.resolveDelimiters(meta);
            if (open) {
                const openRx = new RegExp(`^\\s*${escapeRegExp(open.trimEnd())}`, "i");
                if (openRx.test(text)) return true;
            }
            if (detectAny && this.anyContainerRx.test(text)) {
                return true;
            }
            return false;
        }

        /**
         * Wraps `content` with resolved delimiters (idempotent if already wrapped).
         * @param {string} content
         * @param {Object} [meta]
         * @returns {string}
         */
        wrap(content, meta = {}) {
            const raw = String(content ?? "");
            if (this.isWrapped(raw, meta, false)) {
                return raw;
            }
            const { open, close } = this.resolveDelimiters(meta);
            const overhead = open.length + close.length;
            const bodyLimit = Number.isFinite(this.maxLen) ? Math.max(0, this.maxLen - overhead) : Infinity;
            const body = Number.isFinite(bodyLimit) ? this.clip(raw, bodyLimit) : raw;
            return open + body + close;
        }

        /**
         * Unwraps matching opening/closing delimiters from `content`.
         * Only strips `close` when `open` matched so malformed text isn't clipped.
         * @param {string} content
         * @param {Object} [meta]
         * @returns {string}
         */
        unwrap(content, meta = {}) {
            const raw = String(content ?? "");
            const { open, close } = this.resolveDelimiters(meta);
            if (!open) return raw;
            const openRx = new RegExp(`^\\s*${escapeRegExp(open)}\\s*`, "i");
            if (!openRx.test(raw)) {
                return raw;
            }
            let out = raw.replace(openRx, "");
            if (close) {
                const closeRx = new RegExp("\\s*" + escapeRegExp(close) + "\\s*" + "$", "i");
                if (closeRx.test(raw)) {
                    out = out.replace(closeRx, "");
                }
            }
            return out;
        }

        /**
         * Unwraps, transforms with `fn`, and re-wraps.
         * @param {string} content
         * @param {Function} fn
         * @param {Object} [meta]
         * @param {...*} args
         * @returns {string}
         */
        process(content, fn, meta = {}, ...args) {
            const inner = this.unwrap(content, meta);
            const next = typeof fn === "function" ? fn(inner, ...args) : inner;
            return this.wrap(next, meta);
        }
    }

    if (root && typeof root === "object") {
        root.Container = Container;
    }
    if (typeof module !== "undefined" && module.exports) {
        module.exports = { Container };
    }
})(typeof globalThis !== "undefined" ? globalThis : this);

/**
 * AID-Dict — Modular Dictionary Pack Registry & Resolver for AI Dungeon
 *
 * Zero-dependency, QuickJS-safe, lazy per-namespace dictionary resolver supporting:
 * - Built-in `common.*` canonical baseline (eliminates EC/IE cross-repo drift)
 * - In-VM code packs (`globalThis.AID_DICTS` / `AIDDict.registerPack`)
 * - Plaintext `SysDict` Story Cards (empty `keys` = zero LLM context leakage)
 * - Strict subset-YAML (`<ns>:\n  + term\n  - term\n  k: v`) and JSON opt-in
 * - Deterministic merge/replace/remove by `(priority asc, id asc)` and `lang`
 * - Safe escaped RegExp & Unicode-aware word-boundary helpers
 *
 * License: MIT
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.AIDDict = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const RUNTIME_KEY = "_AID_DICT_RUNTIME";
    const SECTION_HEADER_RX = /^([a-z][a-z0-9_]*\.[a-z][a-z0-9_]*)(?:\s*\[([a-z0-9_,\s*-]+)\])?\s*:$/i;
    const META_LINE_RX = /^#?\s*(id|version|lang|priority|mode)\s*:\s*(.+)$/i;
    const DISABLED_TITLE_RX = /\[(?:OFF|Disabled)\]\s*$/i;

    function getRuntime() {
        const g = typeof globalThis !== "undefined" ? globalThis : {};
        if (!g[RUNTIME_KEY] || typeof g[RUNTIME_KEY] !== "object") {
            g[RUNTIME_KEY] = {
                activeLang: null,
                codePacks: new Map(),
                resolved: new Map(),
                cardCache: new Map(),
                warnings: []
            };
        }
        return g[RUNTIME_KEY];
    }

    function escapeRegExp(str) {
        return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function foldAccent(str) {
        return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    function slugifyId(raw) {
        return String(raw || "")
            .replace(/^Dict\s*Pack\s*:\s*/i, "")
            .replace(/\s*\[(?:ON|OFF|Disabled|Active|Inactive)\]\s*$/i, "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9._-]+/g, "-")
            .replace(/^-+|-+$/g, "") || "unnamed-pack";
    }

    function normalizeLangToken(raw) {
        const s = String(raw || "").trim().toLowerCase().replace(/_/g, "-");
        if (!s || s === "all" || s === "any") return "*";
        return s;
    }

    function normalizeLang(raw) {
        const str = String(raw || "").trim();
        if (!str) return "*";
        if (str.includes(",")) {
            const tokens = str.split(",").map(normalizeLangToken).filter(Boolean);
            if (!tokens.length) return "*";
            return tokens.includes("*") ? "*" : [...new Set(tokens)].join(",");
        }
        return normalizeLangToken(str);
    }

    function langMatches(packLang, activeLang, includeEn) {
        const pRaw = normalizeLang(packLang);
        const aRaw = normalizeLang(activeLang);
        if (pRaw === "*" || aRaw === "*") return true;
        const pTokens = pRaw.split(",");
        const aTokens = aRaw.split(",");
        for (const pLang of pTokens) {
            if (pLang === "*") return true;
            const pBase = pLang.split("-")[0];
            if (includeEn && pBase === "en") return true;
            for (const aLang of aTokens) {
                if (aLang === "*") return true;
                if (pLang === aLang) return true;
                const aBase = aLang.split("-")[0];
                if (pBase && aBase && pBase === aBase) return true;
            }
        }
        return false;
    }

    function fnv1a32(str) {
        let h = 0x811c9dc5;
        const s = String(str || "");
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16);
    }

    function getStoryCards(opts) {
        if (opts && Array.isArray(opts.storyCards)) return opts.storyCards;
        if (typeof storyCards !== "undefined" && Array.isArray(storyCards)) return storyCards;
        if (typeof globalThis !== "undefined" && Array.isArray(globalThis.storyCards)) return globalThis.storyCards;
        return [];
    }

    function detectCSCPActiveLang(opts) {
        const cscp = (opts && opts.cscp)
            || (typeof globalThis !== "undefined" ? globalThis.AID_CSCP : null);
        if (cscp && typeof cscp.read === "function") {
            try {
                const pkt = cscp.read();
                if (pkt && pkt.modules && typeof pkt.modules === "object") {
                    for (const mod of Object.values(pkt.modules)) {
                        if (mod && typeof mod.lang === "string" && mod.lang.trim()) {
                            return normalizeLang(mod.lang);
                        }
                    }
                }
                if (pkt && typeof pkt.lang === "string" && pkt.lang.trim()) {
                    return normalizeLang(pkt.lang);
                }
            } catch (_) {}
        }
        const cards = getStoryCards(opts);
        for (const c of cards) {
            if (!c || typeof c !== "object") continue;
            if (String(c.type || "").trim() !== "SysConfig") continue;
            const title = String(c.title || "").trim();
            if (!/^(?:Loca-?LoLa|Localized\s+Languages)\b/i.test(title)) continue;
            if (DISABLED_TITLE_RX.test(title)) continue;
            const entry = String(c.entry || "");
            const m = entry.match(/(?:(?:ISO|Language)\s*Code\s*:\s*([a-z0-9-]+)|Active\s+Language\s*:[^\n(]*\(([a-z0-9-]+)\))/i);
            if (m && (m[1] || m[2])) {
                return normalizeLang(m[1] || m[2]);
            }
        }
        return null;
    }

    function setActiveLang(lang) {
        const rt = getRuntime();
        rt.activeLang = lang ? normalizeLang(lang) : null;
        rt.resolved.clear();
        return rt.activeLang;
    }

    function getActiveLang(opts = {}) {
        if (opts && typeof opts.lang === "string" && opts.lang.trim()) {
            return normalizeLang(opts.lang);
        }
        const rt = getRuntime();
        if (rt.activeLang) return rt.activeLang;
        const cscpLang = detectCSCPActiveLang(opts);
        if (cscpLang) return cscpLang;
        return "en";
    }

    // ========================================================================
    // Canonical Tier-0 Shared Baseline (`common.*`)
    // ========================================================================

    const BUILTIN_COMMON_PACKS = [
        {
            id: "common-universal",
            version: "1.0.0",
            lang: "*",
            priority: 0,
            mode: "merge",
            dicts: {
                "common.ooc_markers": ["ooc", "oob"],
                "common.non_person_types": [
                    "location", "place", "organization", "faction",
                    "thing", "item", "object", "event", "lore",
                    "concept", "race", "species"
                ],
                "common.bool_true": ["true", "t", "yes", "y", "on"],
                "common.bool_false": ["false", "f", "no", "n", "off"],
                "common.reserved_cards": [
                    "shared library", "input modifier", "context modifier",
                    "output modifier", "lsiv2 guide", "state display",
                    "console log", "debug log", "critical data",
                    "debug data", "edit to enable auto-cards"
                ]
            }
        },
        {
            id: "common-en",
            version: "1.0.0",
            lang: "en",
            priority: 0,
            mode: "merge",
            dicts: {
                "common.venues": [
                    "tavern", "inn", "shop", "store", "market", "guild",
                    "clinic", "academy", "school", "castle", "fortress",
                    "palace", "tower", "temple", "church", "shrine",
                    "hall", "chamber", "room", "office", "house", "manor",
                    "estate", "warehouse", "workshop", "forge", "bakery",
                    "apothecary", "library", "archive", "dock", "pier", "gate"
                ],
                "common.honorifics": ["mr.", "ms.", "mrs.", "mx.", "dr."],
                "common.abbreviations": [
                    "Dr", "Mrs", "Mr", "Ms", "Mx", "Jr", "Sr", "Prof", "Gen",
                    "Col", "Capt", "Maj", "Lt", "Cpl", "Sgt", "Pvt",
                    "e.g", "i.e", "etc", "vs", "cf", "viz", "et al", "ibid", "id",
                    "in", "ft", "yd", "mi", "km", "cm", "mm", "kg", "g", "mg",
                    "lb", "oz", "ml", "L", "cc", "sq", "cu", "F", "C",
                    "St", "Ave", "Blvd", "Rd", "Ct", "Pl", "P.O", "Co", "Corp",
                    "Inc", "Ltd", "Assn", "Dept", "Univ", "Gov", "Mfg",
                    "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep",
                    "Oct", "Nov", "Dec",
                    "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun",
                    "A.M", "P.M",
                    "Ph.D", "M.D", "B.A", "B.S", "M.A", "J.D", "Esq",
                    "U.S", "U.S.A", "U.K", "E.U", "N.A.S.A", "F.B.I",
                    "C.I.A", "D.E.A", "I.C.E",
                    "Vol", "Chap", "Sec", "Para", "App", "Conf", "Min", "Max",
                    "Avg", "No", "Fig", "ex."
                ],
                "common.pe_headings": [
                    "setting", "style", "writing style", "world", "notes",
                    "plot", "rules", "instructions", "ai instructions",
                    "summary", "genre", "tone", "theme", "pov", "perspective",
                    "author's note", "authors note", "memory", "backstory",
                    "character", "characters", "protagonist", "you", "player",
                    "inventory", "stats", "skills", "location", "system",
                    "format", "constraints", "guidelines", "entity", "card"
                ]
            }
        }
    ];

    // ========================================================================
    // Pack Parsing (`SysDict` subset-YAML & JSON)
    // ========================================================================

    function unquoteValue(raw) {
        const s = String(raw || "").trim();
        if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
            return s.slice(1, -1).replace(/\\([nrt"\\])/g, (_, ch) => {
                if (ch === "n") return "\n";
                if (ch === "r") return "\r";
                if (ch === "t") return "\t";
                return ch;
            });
        }
        if (s.startsWith("'") && s.endsWith("'") && s.length >= 2) {
            return s.slice(1, -1);
        }
        return s;
    }

    function parseMetaLines(text, target) {
        for (const rawLine of String(text || "").split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line) continue;
            if (SECTION_HEADER_RX.test(line)) break;
            const m = line.match(META_LINE_RX);
            if (!m) continue;
            const k = m[1].toLowerCase();
            const v = unquoteValue(m[2]);
            if (k === "id" && v) target.id = slugifyId(v);
            else if (k === "version" && v) target.version = v;
            else if (k === "lang" && v) target.lang = normalizeLang(v);
            else if (k === "priority") {
                const n = Number(v);
                if (Number.isFinite(n)) target.priority = n;
            } else if (k === "mode" && (v === "merge" || v === "replace")) {
                target.mode = v;
            }
        }
    }

    function parseSubsetYamlBody(body, packId, defaultMode, warnings) {
        const dicts = Object.create(null);
        let curNs = null;
        let curSec = null;
        const lines = String(body || "").split(/\r?\n/);

        for (let idx = 0; idx < lines.length; idx++) {
            const rawLine = lines[idx];
            const trimmed = rawLine.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;

            // Unindented `<domain>.<key>:` or `<domain>.<key> [lang1,lang2]:` header
            if (!/^\s/.test(rawLine)) {
                const secMatch = trimmed.match(SECTION_HEADER_RX);
                if (secMatch) {
                    curNs = secMatch[1].toLowerCase();
                    const secLang = secMatch[2] ? normalizeLang(secMatch[2]) : null;
                    if (!Array.isArray(dicts[curNs])) {
                        dicts[curNs] = [];
                    }
                    let existing = dicts[curNs].find(s => s.lang === secLang);
                    if (!existing) {
                        existing = { lang: secLang, op: defaultMode, add: [], remove: [], map: null };
                        dicts[curNs].push(existing);
                    }
                    curSec = existing;
                    continue;
                }
            }

            if (!curNs || !curSec) {
                if (META_LINE_RX.test(trimmed)) continue;
                warnings.push({ packId, line: idx + 1, text: trimmed.slice(0, 80), reason: "Content outside namespace section" });
                continue;
            }

            const sec = curSec;
            if (trimmed.startsWith("+ ") || trimmed === "+") {
                const term = unquoteValue(trimmed.slice(1));
                if (term) sec.add.push(term);
                continue;
            }
            if (trimmed.startsWith("- ") || trimmed === "-") {
                const term = unquoteValue(trimmed.slice(1));
                if (term) sec.remove.push(term);
                continue;
            }

            const kvMatch = trimmed.match(/^([^:]+?)\s*:\s*(.*)$/);
            if (kvMatch) {
                const k = unquoteValue(kvMatch[1]);
                const rawVal = kvMatch[2].trim();
                // YAML literal block scalar: `key: |`
                if (rawVal === "|") {
                    const keyIndent = (rawLine.match(/^\s*/) || [""])[0].length;
                    const blockLines = [];
                    let stripIndent = null;
                    let j = idx + 1;
                    for (; j < lines.length; j++) {
                        const nextRaw = lines[j];
                        if (!nextRaw.trim()) {
                            blockLines.push(null);
                            continue;
                        }
                        const lineIndent = (nextRaw.match(/^\s*/) || [""])[0].length;
                        if (lineIndent <= keyIndent) break;
                        if (stripIndent === null || lineIndent < stripIndent) {
                            stripIndent = lineIndent;
                        }
                        blockLines.push(nextRaw);
                    }
                    while (blockLines.length > 0 && blockLines[blockLines.length - 1] === null) {
                        blockLines.pop();
                    }
                    const joined = blockLines
                        .map(l => (l === null ? "" : l.slice(stripIndent || 0)))
                        .join("\n");
                    if (k) {
                        sec.map ??= Object.create(null);
                        sec.map[k] = joined;
                    }
                    idx = j - 1;
                    continue;
                }
                const v = unquoteValue(rawVal);
                if (k.toLowerCase() === "mode" && (v === "merge" || v === "replace")) {
                    sec.op = v;
                } else if (k) {
                    sec.map ??= Object.create(null);
                    sec.map[k] = v;
                }
                continue;
            }

            warnings.push({ packId, line: idx + 1, text: trimmed.slice(0, 80), reason: "Unrecognized SysDict line" });
        }

        return dicts;
    }

    function normalizeSingleSection(val, defaultMode) {
        if (!val || typeof val !== "object") return null;
        if (Array.isArray(val.add) || Array.isArray(val.remove) || val.op || val.map || Object.prototype.hasOwnProperty.call(val, "lang")) {
            return {
                lang: val.lang ? normalizeLang(val.lang) : null,
                op: val.op === "replace" ? "replace" : (val.op === "remove" ? "remove" : defaultMode),
                add: Array.isArray(val.add) ? val.add.map(String).filter(Boolean) : [],
                remove: Array.isArray(val.remove) ? val.remove.map(String).filter(Boolean) : [],
                map: (val.map && typeof val.map === "object") ? Object.assign(Object.create(null), val.map) : null
            };
        }
        return { lang: null, op: defaultMode, add: [], remove: [], map: Object.assign(Object.create(null), val) };
    }

    function normalizePackSpec(raw, defaultPriority = 50, source = "code") {
        if (!raw || typeof raw !== "object") return null;
        const id = slugifyId(raw.id || raw.name || "pack");
        const priority = Number.isFinite(Number(raw.priority)) ? Number(raw.priority) : defaultPriority;
        const lang = normalizeLang(raw.lang || "*");
        const mode = raw.mode === "replace" ? "replace" : "merge";
        const version = String(raw.version || "1.0.0").trim();
        const dicts = Object.create(null);

        if (raw.dicts && typeof raw.dicts === "object") {
            for (const [rawNs, val] of Object.entries(raw.dicts)) {
                const ns = String(rawNs || "").trim().toLowerCase();
                if (!ns) continue;
                if (Array.isArray(val)) {
                    if (val.length > 0 && typeof val[0] === "object" && val[0] !== null) {
                        const secs = val.map(v => normalizeSingleSection(v, mode)).filter(Boolean);
                        if (secs.length) dicts[ns] = secs;
                    } else {
                        dicts[ns] = [{ lang: null, op: mode, add: val.map(String).filter(Boolean), remove: [], map: null }];
                    }
                } else if (val && typeof val === "object") {
                    const sec = normalizeSingleSection(val, mode);
                    if (sec) dicts[ns] = [sec];
                }
            }
        }

        return { id, version, lang, priority, mode, source, dicts };
    }

    function parseSysDictCard(card, warnings) {
        if (!card || typeof card !== "object") return null;
        if (String(card.type || "").trim().toLowerCase() !== "sysdict") return null;
        const title = String(card.title || "").trim();
        if (DISABLED_TITLE_RX.test(title)) return null;

        const entry = String(card.entry || "");
        const desc = String(card.description || "");
        const rt = getRuntime();
        const cacheKey = `${title}::${fnv1a32(entry + "\n" + desc)}`;
        if (rt.cardCache.has(cacheKey)) {
            return rt.cardCache.get(cacheKey);
        }

        const meta = {
            id: slugifyId(title),
            version: "1.0.0",
            lang: "*",
            priority: 80,
            mode: "merge"
        };
        parseMetaLines(entry, meta);

        const trimmedDesc = desc.trim();
        let pack = null;
        if (trimmedDesc.startsWith("{")) {
            try {
                const parsed = JSON.parse(trimmedDesc);
                pack = normalizePackSpec(Object.assign({}, meta, parsed), meta.priority, "card");
            } catch (err) {
                warnings.push({ packId: meta.id, line: 1, text: trimmedDesc.slice(0, 80), reason: `Invalid JSON: ${err.message}` });
                return null;
            }
        } else {
            parseMetaLines(desc, meta);
            const dicts = parseSubsetYamlBody(desc, meta.id, meta.mode, warnings);
            pack = {
                id: meta.id,
                version: meta.version,
                lang: meta.lang,
                priority: meta.priority,
                mode: meta.mode,
                source: "card",
                dicts
            };
        }

        rt.cardCache.set(cacheKey, pack);
        return pack;
    }

    // ========================================================================
    // Pack Discovery & Resolution
    // ========================================================================

    function registerPack(rawPack) {
        const norm = normalizePackSpec(rawPack, 50, "code");
        if (!norm) return null;
        const rt = getRuntime();
        rt.codePacks.set(norm.id, norm);
        rt.resolved.clear();
        return norm;
    }

    function collectPacks(opts = {}) {
        const rt = getRuntime();
        const activeLang = getActiveLang(opts);
        const includeEn = Boolean(opts.includeEn);
        const all = [];

        for (const p of BUILTIN_COMMON_PACKS) {
            all.push(normalizePackSpec(p, 0, "builtin"));
        }

        if (typeof globalThis !== "undefined" && globalThis.AID_DICTS && typeof globalThis.AID_DICTS === "object") {
            const list = Array.isArray(globalThis.AID_DICTS)
                ? globalThis.AID_DICTS
                : Object.values(globalThis.AID_DICTS);
            for (const raw of list) {
                const p = normalizePackSpec(raw, 25, "global");
                if (p) all.push(p);
            }
        }

        for (const p of rt.codePacks.values()) {
            all.push(p);
        }

        const cards = getStoryCards(opts);
        for (const c of cards) {
            const p = parseSysDictCard(c, rt.warnings);
            if (p) all.push(p);
        }

        return all
            .filter(p => p && langMatches(p.lang, activeLang, includeEn))
            .sort((a, b) => (a.priority - b.priority) || (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0)));
    }

    function resolveNamespace(ns, opts = {}) {
        const key = String(ns || "").trim().toLowerCase();
        const activeLang = getActiveLang(opts);
        const includeEn = Boolean(opts.includeEn);
        const lowercase = opts.lowercase !== false;
        const fold = Boolean(opts.foldAccent);
        const rt = getRuntime();

        const packs = collectPacks(opts);
        const matching = packs.filter(p => p.dicts && Object.prototype.hasOwnProperty.call(p.dicts, key));
        const fp = `${key}|${activeLang}|${includeEn ? 1 : 0}|${lowercase ? 1 : 0}|${fold ? 1 : 0}|`
            + matching.map(p => `${p.id}@${p.version}:${p.priority}`).join(",");

        // Only reuse cache when no custom storyCards array was passed
        const canCache = !(opts && opts.storyCards);
        if (canCache && rt.resolved.has(fp)) {
            return rt.resolved.get(fp);
        }

        const list = [];
        const seen = new Map(); // normalized -> index in list (null if removed)
        const map = Object.create(null);
        const trace = new Map();

        const normToken = (t) => {
            let s = String(t || "").trim();
            if (fold) s = foldAccent(s);
            return lowercase ? s.toLowerCase() : s;
        };

        for (const pack of matching) {
            const rawSecs = pack.dicts[key];
            const sections = Array.isArray(rawSecs) ? rawSecs : [rawSecs];
            for (const sec of sections) {
                if (!sec) continue;
                if (!langMatches(sec.lang || pack.lang, activeLang, includeEn)) continue;
                if (sec.op === "replace") {
                    list.length = 0;
                    seen.clear();
                    for (const k of Object.keys(map)) delete map[k];
                    trace.clear();
                }
                if (sec.op !== "remove" && Array.isArray(sec.add)) {
                    for (const rawTerm of sec.add) {
                        const tok = normToken(rawTerm);
                        if (!tok) continue;
                        const lKey = tok.toLowerCase();
                        if (!seen.has(lKey)) {
                            seen.set(lKey, list.length);
                            list.push(tok);
                        }
                        const hist = trace.get(lKey) || [];
                        hist.push(`+${pack.id}`);
                        trace.set(lKey, hist);
                    }
                }
                const removals = sec.op === "remove"
                    ? [...(sec.add || []), ...(sec.remove || [])]
                    : (sec.remove || []);
                for (const rawRem of removals) {
                    const tok = normToken(rawRem);
                    if (!tok) continue;
                    const lKey = tok.toLowerCase();
                    if (seen.has(lKey)) {
                        seen.delete(lKey);
                    }
                    const hist = trace.get(lKey) || [];
                    hist.push(`-${pack.id}`);
                    trace.set(lKey, hist);
                    if (Object.prototype.hasOwnProperty.call(map, lKey)) {
                        delete map[lKey];
                    }
                }
                if (sec.map && typeof sec.map === "object") {
                    for (const [mk, mv] of Object.entries(sec.map)) {
                        const mKey = lowercase ? String(mk).trim().toLowerCase() : String(mk).trim();
                        if (mKey) map[mKey] = mv;
                    }
                }
            }
        }

        const finalList = Object.freeze(list.filter(item => seen.has(item.toLowerCase())));
        const set = new Set(finalList.map(item => item.toLowerCase()));
        const entry = {
            fingerprint: fp,
            list: finalList,
            set,
            map: Object.freeze(map),
            trace,
            regexes: new Map()
        };

        if (canCache) {
            rt.resolved.set(fp, entry);
        }
        return entry;
    }

    function getList(ns, opts) {
        return resolveNamespace(ns, opts).list;
    }

    function getSet(ns, opts) {
        return resolveNamespace(ns, opts).set;
    }

    function getMap(ns, opts) {
        return resolveNamespace(ns, opts).map;
    }

    function has(ns, value, opts) {
        const set = resolveNamespace(ns, opts).set;
        const needle = opts && opts.foldAccent
            ? foldAccent(String(value || "").trim()).toLowerCase()
            : String(value || "").trim().toLowerCase();
        return set.has(needle);
    }

    function unicodeWordRx(terms, flags = "iu") {
        const sorted = [...new Set((Array.isArray(terms) ? terms : []).map(t => String(t || "").trim()).filter(Boolean))]
            .sort((a, b) => b.length - a.length);
        if (sorted.length === 0) return /(?!)/;
        const alt = sorted.map(escapeRegExp).join("|");
        return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alt})(?![\\p{L}\\p{N}_])`, flags);
    }

    function getRegex(ns, builderFn, opts = {}) {
        const res = resolveNamespace(ns, opts);
        const cacheTag = String(opts.cacheTag || "default");
        if (res.regexes.has(cacheTag)) {
            return res.regexes.get(cacheTag);
        }
        const rx = typeof builderFn === "function"
            ? builderFn(res.list, res.map, { escapeRegExp, unicodeWordRx })
            : unicodeWordRx(res.list, opts.flags || "iu");
        res.regexes.set(cacheTag, rx);
        return rx;
    }

    function listPacks(opts = {}) {
        const activeLang = getActiveLang(opts);
        const includeEn = Boolean(opts.includeEn);
        const includeAll = Boolean(opts.includeAll);
        const out = [];
        for (const p of collectPacks(opts)) {
            const activeNamespaces = [];
            for (const [ns, rawSecs] of Object.entries(p.dicts || {})) {
                const sections = Array.isArray(rawSecs) ? rawSecs : [rawSecs];
                if (includeAll || sections.some(sec => sec && langMatches(sec.lang || p.lang, activeLang, includeEn))) {
                    activeNamespaces.push(ns);
                }
            }
            if (!includeAll && activeNamespaces.length === 0) continue;
            out.push({
                id: p.id,
                version: p.version,
                lang: p.lang,
                priority: p.priority,
                source: p.source,
                namespaces: activeNamespaces
            });
        }
        return out;
    }

    function explain(ns, opts = {}) {
        const res = resolveNamespace(ns, opts);
        const out = [];
        for (const [term, history] of res.trace.entries()) {
            out.push({ term, active: res.set.has(term), history: [...history] });
        }
        return out;
    }

    function getWarnings() {
        return [...getRuntime().warnings];
    }

    function clearCache() {
        const rt = getRuntime();
        rt.resolved.clear();
        rt.cardCache.clear();
        rt.warnings.length = 0;
    }

    // ========================================================================
    // SysDict Story Card Lifecycle Helpers (Shared by IE, Loca-LoLa, Tuners)
    // ========================================================================

    function normalizeCardMatchSlug(raw) {
        return String(raw || "")
            .replace(/^Dict(?:\s*Pack)?\s*:\s*/i, "")
            .replace(/\s*\[(?:ON|OFF|Disabled|Active|Inactive)\]\s*$/i, "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9._-]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }

    function toIdSlugSet(idOrAliases) {
        const set = new Set();
        const items = Array.isArray(idOrAliases) ? idOrAliases : [idOrAliases];
        for (const item of items) {
            const s = normalizeCardMatchSlug(item);
            if (s) set.add(s);
        }
        return set;
    }

    function findPackCard(storyCards, idOrAliases) {
        const cards = Array.isArray(storyCards) ? storyCards : getStoryCards({});
        if (!Array.isArray(cards) || cards.length === 0) return null;
        const targets = toIdSlugSet(idOrAliases);
        if (targets.size === 0) return null;

        for (const card of cards) {
            if (!card || typeof card !== "object") continue;
            if (String(card.type || "").trim().toLowerCase() !== "sysdict") continue;
            const entryStr = String(card.entry || "");
            const idMatch = entryStr.match(/^#?\s*id\s*:\s*(.+)$/im);
            if (idMatch && idMatch[1] && targets.has(normalizeCardMatchSlug(idMatch[1]))) {
                return card;
            }
            const titleSlug = normalizeCardMatchSlug(card.title || "");
            if (titleSlug && targets.has(titleSlug)) {
                return card;
            }
        }
        return null;
    }

    function upsertNewPackCard(cards, pack, addFn) {
        const title = String(pack.title || `Dict Pack: ${pack.id} [ON]`).trim();
        const entry = String(pack.entry || "");
        const description = String(pack.description || "");
        const beforeLen = cards.length;
        if (typeof addFn === "function") {
            addFn("", entry, "SysDict", title, description);
        }
        if (cards.length === beforeLen) {
            const created = { title, keys: "", entry, type: "SysDict", description };
            cards.push(created);
            return created;
        }
        return cards[cards.length - 1];
    }

    function seedPacks(packs, opts = {}) {
        const cards = Array.isArray(opts.storyCards) ? opts.storyCards : getStoryCards(opts);
        const list = Array.isArray(packs) ? packs : (packs ? [packs] : []);
        const skipExisting = opts.skipExisting !== false;
        const addFn = typeof opts.addStoryCard === "function"
            ? opts.addStoryCard
            : (typeof addStoryCard === "function"
                ? addStoryCard
                : (typeof globalThis !== "undefined" && typeof globalThis.addStoryCard === "function" ? globalThis.addStoryCard : null));

        const ids = [];
        let added = 0;
        let skipped = 0;

        if (!Array.isArray(cards)) {
            return { added: 0, skipped: list.length, ids: [] };
        }

        for (const pack of list) {
            if (!pack || typeof pack !== "object") continue;
            const packId = normalizeCardMatchSlug(pack.id || pack.title || "");
            const aliases = [packId, pack.title || ""];
            if (Array.isArray(pack.aliases)) aliases.push(...pack.aliases);

            if (skipExisting && findPackCard(cards, aliases)) {
                skipped++;
                continue;
            }

            upsertNewPackCard(cards, pack, addFn);
            if (packId) ids.push(packId);
            added++;
        }

        if (added > 0) {
            clearCache();
        }
        return { added, skipped, ids };
    }

    function formatToggleTitle(title, enabled) {
        const base = String(title || "Dict Pack")
            .replace(/\s*\[(?:ON|OFF|Disabled|Active|Inactive)\]\s*$/i, "")
            .trim();
        return `${base} [${enabled ? "ON" : "OFF"}]`;
    }

    function setPackEnabled(storyCards, idOrAliases, enabled) {
        const want = Boolean(enabled);
        const card = findPackCard(storyCards, idOrAliases);
        if (!card) {
            return { found: false, changed: false, enabled: want, card: null };
        }
        const curTitle = String(card.title || "").trim();
        const curEnabled = !DISABLED_TITLE_RX.test(curTitle);
        const nextTitle = formatToggleTitle(curTitle, want);
        const changed = curTitle !== nextTitle || curEnabled !== want;
        if (changed) {
            card.title = nextTitle;
            clearCache();
        }
        return { found: true, changed, enabled: want, card };
    }

    function resetPack(storyCards, pack, opts = {}) {
        const cards = Array.isArray(storyCards) ? storyCards : getStoryCards(opts);
        if (!Array.isArray(cards) || !pack || typeof pack !== "object") {
            return { action: "noop", card: null };
        }
        const aliases = [pack.id || "", pack.title || ""];
        if (Array.isArray(pack.aliases)) aliases.push(...pack.aliases);
        const existing = findPackCard(cards, aliases);
        if (existing) {
            existing.title = String(pack.title || formatToggleTitle(existing.title, true)).trim();
            existing.keys = "";
            existing.type = "SysDict";
            existing.entry = String(pack.entry || "");
            existing.description = String(pack.description || "");
            clearCache();
            return { action: "reset", card: existing };
        }
        const addFn = typeof opts.addStoryCard === "function"
            ? opts.addStoryCard
            : (typeof addStoryCard === "function"
                ? addStoryCard
                : (typeof globalThis !== "undefined" && typeof globalThis.addStoryCard === "function" ? globalThis.addStoryCard : null));
        const created = upsertNewPackCard(cards, pack, addFn);
        clearCache();
        return { action: "seeded", card: created };
    }

    function getCatalogStatus(storyCards, catalog) {
        const cards = Array.isArray(storyCards) ? storyCards : getStoryCards({});
        const list = Array.isArray(catalog) ? catalog : [];
        return list.map(pack => {
            const aliases = [pack.id || "", pack.title || ""];
            if (Array.isArray(pack.aliases)) aliases.push(...pack.aliases);
            const card = findPackCard(cards, aliases);
            const meta = {
                id: normalizeCardMatchSlug(pack.id || pack.title || ""),
                version: "1.0.0",
                lang: pack.lang || "*",
                priority: Number.isFinite(Number(pack.priority)) ? Number(pack.priority) : 50,
                mode: "merge"
            };
            parseMetaLines(String(card ? card.entry : pack.entry || ""), meta);
            let status = "unseeded";
            if (card) {
                status = DISABLED_TITLE_RX.test(String(card.title || "").trim()) ? "off" : "on";
            }
            return {
                id: meta.id,
                title: String(pack.title || (card ? card.title : meta.id)),
                status,
                priority: meta.priority,
                lang: meta.lang,
                card
            };
        });
    }

    return {
        BUILTIN_COMMON_PACKS,
        escapeRegExp,
        foldAccent,
        unicodeWordRx,
        registerPack,
        setActiveLang,
        getActiveLang,
        getList,
        getSet,
        getMap,
        has,
        getRegex,
        listPacks,
        explain,
        getWarnings,
        clearCache,
        findPackCard,
        seedPacks,
        setPackEnabled,
        resetPack,
        getCatalogStatus
    };
});

/**
 * AID-Stdio — Shared Unix-Style FD 0-4 I/O Redirection, Story Card Routing & Toast Library
 *
 * Centralizes command unwrapping, quote/paren-aware FD 0-4 redirection parsing
 * (with fail-closed MP leak prevention), targeted `state.message` toast emission,
 * hardened Story Card target writes, and module boundary lifecycle helpers.
 * License: MIT
 */
(function (root, factory) {
    const mp = (typeof root.AIDMp === "object" && root.AIDMp)
        ? root.AIDMp
        : (typeof require === "function" ? require("./aid-mp.js") : null);
    const api = factory(mp);
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    root.AIDStdio = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (AIDMp) {
    "use strict";

    const DLL_START = "\u200D\uFE00\u200D";
    const STAMP_START = "\u200D\u200C\u200D";
    const SYSTEM_CARD_TYPES = new Set(["sysconfig", "systask", "sysdata", "sysdict"]);
    const RESERVED_SYSTEM_TITLES = new Set([
        "shared library",
        "input modifier",
        "context modifier",
        "output modifier",
        "lsiv2 guide",
        "state display",
        "console log",
        "debug log",
        "critical data",
        "debug data",
        "edit to enable auto-cards"
    ]);
    const SYSTEM_TITLE_RX = /^(?:configure\s+.+|system\s+modules.*|auto-?cards.*|entity\s+cards.*|inner\s+entity.*|inner\s+self.*|loca-?lola.*|localized\s+languages.*|.+\s+(?:settings|diagnostics|record\s+data)|.+\s+task(?:\s*[—–-]*\s*\(do not edit\)|\s+—\s+do\s+not\s+edit)|.+\s+directive\s+—\s+do\s+not\s+edit)$/i;
    const SYSTEM_KEYS_RX = /do_not_edit|do not edit|\{[a-z0-9_-]+:task\}/i;

    function cleanPlayerName(name) {
        if (AIDMp && typeof AIDMp.cleanPlayerName === "function") {
            return AIDMp.cleanPlayerName(name);
        }
        return String(name || "")
            .replace(/^[^\u200B]*\u200B\s*/, "")
            .replace(/[\u200B-\u200D]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function countUnquotedParens(str) {
        let open = 0;
        let close = 0;
        let quote = null;
        let escaped = false;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (escaped) {
                escaped = false;
                continue;
            }
            if (ch === "\\" && quote) {
                escaped = true;
                continue;
            }
            if (quote) {
                if (ch === quote) quote = null;
                continue;
            }
            if (ch === '"' || ch === "'" || ch === "\u201C" || ch === "\u2018") {
                quote = ch;
                continue;
            }
            if (ch === "(") open++;
            else if (ch === ")") close++;
        }
        return { open, close };
    }

    function postCleanCommand(cmd) {
        let out = String(cmd || "").trim();
        if (!out) return "";
        const isHelpQuery = /^\/[a-zA-Z0-9_-]+\s+-\?$/.test(out) || /^\/[a-zA-Z0-9_-]+\s+--\?$/.test(out);
        if (!isHelpQuery) {
            out = out.replace(/[.!?,;:]+$/, "").trim();
        }
        while (out.endsWith(")")) {
            const { open, close } = countUnquotedParens(out);
            if (close > open) {
                out = out.slice(0, -1).trimEnd();
                if (!isHelpQuery) {
                    out = out.replace(/[.!?,;:]+$/, "").trim();
                }
            } else {
                break;
            }
        }
        return out;
    }

    function cleanRawActor(rawActor, roster) {
        if (typeof rawActor !== "string") return null;
        const stripped = rawActor
            .replace(/(?:\[[^\]]*\]\s*)+/g, " ")
            .replace(/^\s*Author\s+as\s+/i, "")
            .replace(/:\s*$/, "")
            .trim();
        const cleaned = cleanPlayerName(stripped);
        if (!cleaned || cleaned.toLowerCase() === "you") return null;
        if (roster && roster.aliasToCanon && roster.aliasToCanon[cleaned.toLowerCase()]) {
            return roster.aliasToCanon[cleaned.toLowerCase()];
        }
        return cleaned;
    }

    function unwrapCommandInputWithActor(rawInput, roster) {
        const s = String(rawInput || "").trim();
        if (!s) return { command: "", actor: null };

        // 1. Say mode (straight & curly quotes, apostrophes allowed in actor/authoring tags)
        const sayRx = /(?:^|\n)(?:>\s*)?([^\n"\u201C]+?)\s*(?:says?|asks?|exclaims?|shouts?),?\s*(?:"([\s\S]*?)"|\u201C([\s\S]*?)\u201D|'([\s\S]*?)'|\u2018([\s\S]*?)\u2019)[\s.!?]*$/i;
        const sayMatch = s.match(sayRx);
        if (sayMatch) {
            const rawActor = sayMatch[1];
            let inner = sayMatch[2] ?? sayMatch[3] ?? sayMatch[4] ?? sayMatch[5] ?? "";
            if (sayMatch[2] !== undefined) {
                const quoteCount = (inner.match(/"/g) || []).length;
                if (quoteCount % 2 === 1) inner += '"';
            }
            const cmd = postCleanCommand(inner);
            if (cmd.startsWith("/")) {
                return { command: cmd, actor: cleanRawActor(rawActor, roster) };
            }
        }

        // 2. Do mode with leading '>'
        const doMatch = s.match(/^(?:>\s*)(?:((?:\[[^\]]*\]\s*)*(?:[^\n/]+?))\s+)?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)$/);
        if (doMatch) {
            return {
                command: postCleanCommand(doMatch[2]),
                actor: cleanRawActor(doMatch[1] || "", roster)
            };
        }

        // 3. Raw / Story / Authoring mode
        const rawMatch = s.match(/^(?:(?:\[[^\]]*\]\s*)*(?:Author\s+as\s+([^\n/:]+):?\s+)?|(?:(You):?\s+))?(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[\s\S]*?)?)$/i);
        if (rawMatch) {
            return {
                command: postCleanCommand(rawMatch[3]),
                actor: cleanRawActor(rawMatch[1] || rawMatch[2] || "", roster)
            };
        }

        return { command: postCleanCommand(s), actor: null };
    }

    function unwrapCommandInput(rawInput) {
        return unwrapCommandInputWithActor(rawInput).command;
    }

    function cloneMeta(m) {
        if (!m || typeof m !== "object") return undefined;
        const copy = { mode: m.mode };
        if (Array.isArray(m.targets)) copy.targets = [...m.targets];
        if (m.card && typeof m.card === "object") copy.card = { ...m.card };
        return copy;
    }

    function splitShellTokens(raw) {
        const s = String(raw || "");
        const tokens = [];
        let i = 0;

        while (i < s.length) {
            while (i < s.length && /\s/.test(s[i])) i++;
            if (i >= s.length) break;

            let tok = "";
            let quoted = false;
            let quote = null;
            let escaped = false;
            let parenDepth = 0;
            let unclosedParen = false;
            const looksLikeRedir = /^(?:[0-4]?(?:>>|>)|&(?:>>|>)|(?:>>|>)[+-])/.test(s.slice(i));

            while (i < s.length) {
                const ch = s[i];
                if (escaped) {
                    tok += ch;
                    escaped = false;
                    i++;
                    continue;
                }
                if (ch === "\\") {
                    tok += ch;
                    escaped = true;
                    i++;
                    continue;
                }
                if (quote) {
                    tok += ch;
                    if (ch === quote) quote = null;
                    i++;
                    continue;
                }
                if (ch === '"' || ch === "'" || ch === "\u201C" || ch === "\u2018") {
                    quoted = true;
                    quote = ch;
                    tok += ch;
                    i++;
                    continue;
                }
                if (looksLikeRedir && ch === "(") {
                    parenDepth++;
                    tok += ch;
                    i++;
                    continue;
                }
                if (looksLikeRedir && ch === ")" && parenDepth > 0) {
                    parenDepth--;
                    tok += ch;
                    i++;
                    continue;
                }
                if (parenDepth === 0 && /\s/.test(ch)) {
                    break;
                }
                tok += ch;
                i++;
            }
            if (parenDepth > 0) unclosedParen = true;
            tokens.push({ raw: tok, quoted: quoted && !looksLikeRedir, looksLikeRedir, unclosedParen });
        }
        return tokens;
    }

    function splitCommaArgs(inner) {
        const args = [];
        let cur = "";
        let quote = null;
        let escaped = false;
        for (let i = 0; i < inner.length; i++) {
            const ch = inner[i];
            if (escaped) {
                cur += ch;
                escaped = false;
                continue;
            }
            if (ch === "\\") {
                cur += ch;
                escaped = true;
                continue;
            }
            if (quote) {
                if (ch === quote) quote = null;
                else cur += ch;
                continue;
            }
            if (ch === '"' || ch === "'" || ch === "\u201C" || ch === "\u2018") {
                quote = ch;
                continue;
            }
            if (ch === ",") {
                args.push(cur.trim());
                cur = "";
                continue;
            }
            cur += ch;
        }
        if (cur.trim() !== "" || args.length > 0) {
            args.push(cur.trim());
        }
        return args.filter(Boolean);
    }

    function normalizeDestName(rawDest) {
        const d = String(rawDest || "").toLowerCase();
        if (d === "null" || d === "/dev/null" || d === "devnull") return "null";
        if (d === "toast" || d === "err") return "toast";
        if (d === "action" || d === "story") return "action";
        if (d === "llm" || d === "ai" || d === "context") return "llm";
        if (d === "storycard" || d === "card") return "storycard";
        return null;
    }

    function normalizeCardField(rawField) {
        const f = String(rawField || "").trim().toLowerCase();
        if (!f || f === "entry" || f === "value") return "entry";
        if (f === "notes" || f === "description" || f === "desc") return "description";
        if (f === "keys" || f === "triggers") return "keys";
        return null;
    }

    function parseRedirections(rawInput) {
        const redirects = { 0: "default", 1: "default", 2: "default", 3: "llm" };
        const meta = {};
        const applied = [];
        const errors = [];
        const cleanTokens = [];

        const tokens = splitShellTokens(rawInput);

        function failClosed(src, errMsg) {
            errors.push(errMsg);
            if (src === "both") {
                redirects[1] = "null";
                redirects[2] = "null";
                delete meta[1];
                delete meta[2];
            } else if (src >= 1 && src <= 4) {
                redirects[src] = "null";
                delete meta[src];
            }
        }

        function applyDest(src, op, rawDest, parenBody) {
            const mode = op === ">>" ? "append" : "overwrite";
            if (rawDest.startsWith("&")) {
                if (parenBody !== undefined) {
                    failClosed(src, `Unexpected arguments on FD duplication '${rawDest}(${parenBody})'`);
                    return;
                }
                const targetFd = parseInt(rawDest.slice(1), 10);
                if (Number.isNaN(targetFd) || targetFd < 0 || targetFd > 4) {
                    failClosed(src, `Invalid FD duplication target '${rawDest}'`);
                    return;
                }
                let effDest = redirects[targetFd];
                if (effDest === undefined || (effDest === "default" && (targetFd === 0 || targetFd === 4))) {
                    effDest = targetFd === 4 || targetFd === 0 ? "action" : "default";
                }
                const clonedMeta = cloneMeta(meta[targetFd]);
                if (src === "both") {
                    redirects[1] = effDest;
                    redirects[2] = effDest;
                    if (clonedMeta) {
                        meta[1] = cloneMeta(clonedMeta);
                        meta[2] = cloneMeta(clonedMeta);
                    } else {
                        delete meta[1];
                        delete meta[2];
                    }
                } else {
                    redirects[src] = effDest;
                    if (clonedMeta) meta[src] = clonedMeta;
                    else delete meta[src];
                }
                applied.push({ raw: `${src}>${rawDest}`, src, dest: effDest, ...(clonedMeta ? { meta: cloneMeta(clonedMeta) } : {}) });
                return;
            }

            let dest = normalizeDestName(rawDest);
            if (!dest) {
                failClosed(src, `Unknown redirection destination '${rawDest}'`);
                return;
            }

            let targetMeta;
            if (dest === "toast") {
                if (parenBody !== undefined) {
                    const targets = splitCommaArgs(parenBody);
                    if (targets.length === 1 && targets[0].toLowerCase() === "none") {
                        dest = "null";
                    } else if (targets.length > 0) {
                        targetMeta = { mode: "append", targets };
                    }
                }
                if (dest === "toast" && !targetMeta) {
                    targetMeta = { mode: "append" };
                }
            } else if (dest === "storycard") {
                if (parenBody === undefined) {
                    failClosed(src, `Story Card redirection '${rawDest}' requires (title[, field])`);
                    return;
                }
                const parts = splitCommaArgs(parenBody);
                const title = (parts[0] || "").trim();
                if (!title) {
                    failClosed(src, `Story Card redirection '${rawDest}(...)' requires a non-empty title`);
                    return;
                }
                const field = normalizeCardField(parts[1]);
                if (!field) {
                    failClosed(src, `Unknown Story Card field '${parts[1]}' (expected entry, notes, or keys)`);
                    return;
                }
                targetMeta = { mode, card: { title, field } };
            } else if (parenBody !== undefined) {
                failClosed(src, `Destination '${dest}' does not accept (...) arguments`);
                return;
            }

            if (src === "both") {
                redirects[1] = dest;
                redirects[2] = dest;
                if (targetMeta) {
                    meta[1] = cloneMeta(targetMeta);
                    meta[2] = cloneMeta(targetMeta);
                } else {
                    delete meta[1];
                    delete meta[2];
                }
            } else {
                redirects[src] = dest;
                if (targetMeta) meta[src] = cloneMeta(targetMeta);
                else delete meta[src];
            }
            applied.push({ raw: `${op}${rawDest}${parenBody !== undefined ? `(${parenBody})` : ""}`, src, dest, ...(targetMeta ? { meta: cloneMeta(targetMeta) } : {}) });
        }

        for (const tok of tokens) {
            if (tok.quoted) {
                cleanTokens.push(tok.raw);
                continue;
            }
            if (tok.looksLikeRedir && tok.unclosedParen) {
                const fdMatch = tok.raw.match(/^([0-4])?(?:>>|>)/);
                const src = tok.raw.startsWith("&") ? "both" : (fdMatch && fdMatch[1] !== undefined ? parseInt(fdMatch[1], 10) : 1);
                failClosed(src, `Unclosed '(' in redirection '${tok.raw}'`);
                continue;
            }

            // Echo shortcut: >+toast, >-toast, >+action, etc.
            const echoMatch = tok.raw.match(/^(>>|>)([+-])([a-zA-Z/][a-zA-Z0-9/_-]*)(?:\(([\s\S]*)\))?$/);
            if (echoMatch) {
                const [, op, sign, destName, parenBody] = echoMatch;
                if (sign === "-") {
                    redirects[0] = "null";
                    delete meta[0];
                } else {
                    redirects[0] = "action";
                    delete meta[0];
                }
                applyDest(1, op, destName, parenBody);
                continue;
            }

            // Both stdout + stderr: &>dest or &>>dest
            const bothMatch = tok.raw.match(/^&(>>|>)([a-zA-Z/][a-zA-Z0-9/_-]*)(?:\(([\s\S]*)\))?$/);
            if (bothMatch) {
                const [, op, destName, parenBody] = bothMatch;
                applyDest("both", op, destName, parenBody);
                continue;
            }

            // Single FD: [0-4](>|>>)dest[(...)]
            const singleMatch = tok.raw.match(/^([0-4])?(>>|>)(&[0-4]|[a-zA-Z/][a-zA-Z0-9/_-]*)(?:\(([\s\S]*)\))?$/);
            if (singleMatch) {
                const [, fdStr, op, destName, parenBody] = singleMatch;
                const src = fdStr !== undefined ? parseInt(fdStr, 10) : 1;
                applyDest(src, op, destName, parenBody);
                continue;
            }

            // If it started like a redirection but didn't match any valid grammar, fail closed
            if (tok.looksLikeRedir) {
                const fdMatch = tok.raw.match(/^([0-4])?(?:>>|>)/);
                const src = tok.raw.startsWith("&") ? "both" : (fdMatch && fdMatch[1] !== undefined ? parseInt(fdMatch[1], 10) : 1);
                failClosed(src, `Malformed redirection '${tok.raw}'`);
                continue;
            }

            cleanTokens.push(tok.raw);
        }

        return {
            cleanArgs: cleanTokens.join(" ").trim(),
            redirects,
            meta,
            applied,
            errors
        };
    }

    function emitToast(msg, env = {}, opts = {}) {
        const text = String(msg || "").trim();
        const st = env && env.state ? env.state : (typeof state === "object" ? state : null);
        if (!text || !st) return false;

        const maxChars = Number.isInteger(opts.maxToastChars) && opts.maxToastChars > 0 ? opts.maxToastChars : 1000;
        const roster = opts.roster || env.roster || (AIDMp ? AIDMp.discoverRoster({ info: env.info, storyCards: env.storyCards }) : { players: [], aliasToCanon: {}, groups: {}, isMultiplayer: false });
        const actor = opts.actor || null;

        let visibleTo = null;
        if (Array.isArray(opts.targets) && opts.targets.length > 0) {
            visibleTo = AIDMp ? AIDMp.resolveToastTargets(opts.targets, roster, actor) : [...opts.targets];
        } else if (opts.visibleTo !== undefined) {
            visibleTo = opts.visibleTo;
        } else if (opts.isCommand && roster && roster.isMultiplayer && actor) {
            const canon = (roster.aliasToCanon && roster.aliasToCanon[actor.toLowerCase()]) || actor;
            visibleTo = [canon];
        }

        if (Array.isArray(visibleTo) && visibleTo.length === 0) {
            return false;
        }

        const isTargeted = Array.isArray(visibleTo) && visibleTo.length > 0;
        if (!isTargeted && !Array.isArray(st.message)) {
            const prev = typeof st.message === "string" ? st.message.trimEnd() : "";
            const next = prev ? `${prev}\n${text}` : text;
            st.message = next.length > maxChars ? next.slice(0, maxChars - 3).trimEnd() + "..." : next;
            return true;
        }

        // Promote string state.message to AidToastEntry[] when targeted entries are used
        if (!Array.isArray(st.message)) {
            const prev = typeof st.message === "string" ? st.message.trim() : "";
            st.message = prev
                ? [{ text: prev, ...(roster && Array.isArray(roster.players) && roster.players.length > 0 ? { visibleTo: [...roster.players] } : {}) }]
                : [];
        }

        const normTargets = isTargeted ? [...visibleTo].sort().join("\u0000") : null;
        const existing = st.message.find(entry => {
            if (!entry || typeof entry !== "object") return false;
            const eKey = Array.isArray(entry.visibleTo) && entry.visibleTo.length > 0
                ? [...entry.visibleTo].sort().join("\u0000")
                : null;
            return eKey === normTargets;
        });

        if (existing) {
            const merged = existing.text ? `${existing.text.trimEnd()}\n${text}` : text;
            existing.text = merged.length > maxChars ? merged.slice(0, maxChars - 3).trimEnd() + "..." : merged;
        } else {
            const clipped = text.length > maxChars ? text.slice(0, maxChars - 3).trimEnd() + "..." : text;
            st.message.push(isTargeted ? { text: clipped, visibleTo: [...visibleTo] } : { text: clipped });
        }
        return true;
    }

    function isSystemCard(card, titleLower) {
        if (RESERVED_SYSTEM_TITLES.has(titleLower)) return true;
        if (SYSTEM_TITLE_RX.test(titleLower)) return true;
        if (!card || typeof card !== "object") return false;
        const typeLower = String(card.type || "").trim().toLowerCase();
        if (SYSTEM_CARD_TYPES.has(typeLower)) return true;
        if (SYSTEM_KEYS_RX.test(String(card.keys || ""))) return true;
        return false;
    }

    function extractTrailingStamps(str) {
        const s = String(str || "");
        const idxDll = s.indexOf(DLL_START);
        const idxStamp = s.indexOf(STAMP_START);
        let idx = -1;
        if (idxDll !== -1 && idxStamp !== -1) idx = Math.min(idxDll, idxStamp);
        else idx = Math.max(idxDll, idxStamp);
        return idx === -1 ? "" : s.slice(idx);
    }

    function writeStoryCardTarget(cardSpec, text, opts = {}) {
        if (!cardSpec || !cardSpec.card || !cardSpec.card.title) {
            return { ok: false, error: "Missing Story Card target title." };
        }
        const title = String(cardSpec.card.title).trim();
        const titleLower = title.toLowerCase();
        const field = cardSpec.card.field || "entry";
        const mode = cardSpec.mode === "append" ? "append" : "overwrite";
        const cards = Array.isArray(opts.storyCards)
            ? opts.storyCards
            : (typeof storyCards !== "undefined" && Array.isArray(storyCards) ? storyCards : null);

        if (!cards) {
            return { ok: false, error: "storyCards array is unavailable." };
        }
        if (isSystemCard(null, titleLower)) {
            return { ok: false, error: `Refused write to protected system/script card "${title}".` };
        }

        let card = cards.find(c => {
            if (!c || typeof c !== "object") return false;
            const cType = String(c.type || "").trim().toLowerCase();
            if (cType === "brain") return false;
            if (typeof c.keys === "string" && c.keys.includes('"agent"')) return false;
            return String(c.title || "").trim().toLowerCase() === titleLower;
        }) || null;

        if (card && isSystemCard(card, titleLower)) {
            return { ok: false, error: `Refused write to protected system/script card "${card.title}".` };
        }

        const payload = String(text || "");
        if (!card) {
            const initEntry = field === "entry" ? payload : "";
            const initDesc = field === "description" ? payload : "";
            const initKeys = field === "keys" ? payload : title;
            let added = false;
            if (typeof opts.addStoryCard === "function") {
                added = opts.addStoryCard(initKeys, initEntry, "lore", title, initDesc) !== false;
            } else if (typeof addStoryCard === "function") {
                added = addStoryCard(initKeys, initEntry, "lore", title, initDesc) !== false;
            }
            if (added) {
                card = cards.find(c => c && String(c.title || "").trim().toLowerCase() === titleLower)
                    || cards[cards.length - 1]
                    || null;
            }
            if (!card) {
                card = { title, keys: initKeys, type: "lore", entry: initEntry, description: initDesc };
                cards.push(card);
            }
            card.title = title;
            card.type = card.type || "lore";
            card.keys = initKeys;
            card.entry = initEntry;
            if ("value" in card) card.value = initEntry;
            card.description = initDesc;
            return { ok: true };
        }

        if (field === "keys") {
            const stamps = extractTrailingStamps(card.keys);
            const baseKeys = stamps ? card.keys.slice(0, card.keys.length - stamps.length) : String(card.keys || "");
            const nextKeys = mode === "append" && baseKeys.trim()
                ? `${baseKeys.trim()}, ${payload}`.replace(/^,\s*/, "")
                : payload;
            card.keys = nextKeys + stamps;
            return { ok: true };
        }

        const prev = String(card[field] || "");
        const nextVal = mode === "append" && prev
            ? `${prev.trimEnd()}\n${payload}`
            : payload;
        card[field] = nextVal;
        if (field === "entry" && "value" in card) {
            card.value = nextVal;
        }
        return { ok: true };
    }

    function routeOutput(streams = {}, fd = {}, ctx = {}) {
        const meta = ctx.meta || fd.meta || {};
        const redirects = fd.redirects || fd;
        const actionParts = [];
        const toastParts = [];
        const llmParts = [];
        const cardQueue = new Map();
        const errors = [];
        let cardWrites = 0;

        function pushCardWrite(fdNum, text) {
            const spec = meta[fdNum];
            if (!spec || !spec.card || !spec.card.title) {
                errors.push(`Missing Story Card metadata for FD ${fdNum}.`);
                return;
            }
            const key = `${spec.card.title.trim().toLowerCase()}\u0000${spec.card.field || "entry"}`;
            const existing = cardQueue.get(key);
            if (existing) {
                existing.chunks.push(text);
                if (spec.mode === "overwrite") existing.spec = spec;
            } else {
                cardQueue.set(key, { spec, chunks: [text] });
            }
        }

        function routeOne(fdNum, rawVal) {
            if (rawVal === undefined || rawVal === null || rawVal === "") return;
            const text = String(rawVal);
            const dest = redirects[fdNum] || (fdNum === 3 ? "llm" : (fdNum === 4 ? "action" : "default"));
            if (dest === "null") return;
            if (dest === "action") {
                actionParts.push(text);
                return;
            }
            if (dest === "llm") {
                llmParts.push(text);
                return;
            }
            if (dest === "toast") {
                const tMeta = meta[fdNum];
                toastParts.push({ text, targets: tMeta && Array.isArray(tMeta.targets) ? tMeta.targets : null });
                return;
            }
            if (dest === "storycard") {
                pushCardWrite(fdNum, text);
                return;
            }
            // "default"
            if (fdNum === 1) actionParts.push(text);
            else if (fdNum === 2) toastParts.push({ text, targets: null });
            else if (fdNum === 3) llmParts.push(text);
        }

        if (redirects[0] === "toast" || redirects[0] === "llm" || redirects[0] === "storycard") {
            routeOne(0, streams.stdin);
        }
        routeOne(1, streams.stdout);
        routeOne(2, streams.stderr);
        routeOne(3, streams.llm);
        if (redirects[4]) {
            routeOne(4, streams.llmOut);
        }

        for (const item of cardQueue.values()) {
            const res = writeStoryCardTarget(item.spec, item.chunks.join("\n"), ctx);
            if (res.ok) cardWrites++;
            else if (res.error) errors.push(res.error);
        }

        for (const t of toastParts) {
            emitToast(t.text, ctx, {
                targets: t.targets,
                actor: ctx.actor || null,
                isCommand: Boolean(ctx.isCommand),
                roster: ctx.roster
            });
        }

        for (const err of errors) {
            emitToast(err, ctx, {
                actor: ctx.actor || null,
                isCommand: true,
                roster: ctx.roster
            });
        }

        return {
            actionText: actionParts.join("\n"),
            toastText: toastParts.map(t => t.text).join("\n"),
            llmText: llmParts.join("\n"),
            cardWrites,
            errors
        };
    }

    function formatPrintf(rawArgs) {
        const s = String(rawArgs || "").trim();
        if (!s) return "";

        const args = [];
        let i = 0;
        while (i < s.length) {
            while (i < s.length && /\s/.test(s[i])) i++;
            if (i >= s.length) break;
            const q = s[i];
            if (q === '"' || q === "'" || q === "\u201C" || q === "\u2018") {
                const closeQ = q === "\u201C" ? "\u201D" : (q === "\u2018" ? "\u2019" : q);
                i++;
                let val = "";
                while (i < s.length && s[i] !== closeQ) {
                    if (s[i] === "\\" && i + 1 < s.length) {
                        const esc = s[++i];
                        if (esc === "n") val += "\n";
                        else if (esc === "t") val += "\t";
                        else val += esc;
                    } else {
                        val += s[i];
                    }
                    i++;
                }
                if (i < s.length) i++;
                args.push(val);
            } else {
                let val = "";
                while (i < s.length && !/\s/.test(s[i])) val += s[i++];
                args.push(val);
            }
        }
        if (args.length === 0) return "";
        const fmt = args[0]
            .replace(/\\n/g, "\n")
            .replace(/\\t/g, "\t")
            .replace(/\\\\/g, "\\");
        let idx = 1;
        return fmt.replace(/%([sdif%])/g, (_, spec) => {
            if (spec === "%") return "%";
            const arg = args[idx++];
            if (arg === undefined) return "";
            if (spec === "d" || spec === "i") return String(parseInt(arg, 10) || 0);
            if (spec === "f") return String(parseFloat(arg) || 0);
            return String(arg);
        });
    }

    function beginModuleInput(modId, rawInput, env = {}) {
        const st = env.state || (typeof state === "object" ? state : null);
        const turnNum = env.info && Number.isInteger(env.info.actionCount) ? env.info.actionCount : -1;
        if (st && st._aid_fd) {
            const sameTurnClaimed = Boolean(
                st._aid_fd.ownerMod &&
                st._aid_fd.ownerMod !== modId &&
                st._aid_fd.flushed &&
                !st._aid_fd.flushed.context &&
                !st._aid_fd.flushed.output &&
                (turnNum < 0 || st._aid_fd.turn === turnNum)
            );
            if (!sameTurnClaimed) {
                delete st._aid_fd;
            }
        }

        const roster = AIDMp ? AIDMp.discoverRoster({ info: env.info, storyCards: env.storyCards }) : { players: [], aliasToCanon: {}, groups: {}, isMultiplayer: false };
        const cscp = env.cscp || (typeof globalThis !== "undefined" ? globalThis.AID_CSCP : null);
        const shellTurn = cscp && typeof cscp.getShellTurn === "function" ? cscp.getShellTurn() : null;

        const { command, actor: localActor } = unwrapCommandInputWithActor(rawInput, roster);
        const isSlash = /^\/[a-zA-Z][a-zA-Z0-9_-]*(?:\s|$)/.test(command);
        const parsed = parseRedirections(command);

        const actor = (shellTurn && shellTurn.a) ? shellTurn.a : localActor;
        const redirects = (shellTurn && shellTurn.r) ? { ...shellTurn.r } : parsed.redirects;
        const meta = (shellTurn && shellTurn.m) ? { ...shellTurn.m } : parsed.meta;
        const errors = (shellTurn && Array.isArray(shellTurn.e)) ? [...shellTurn.e] : parsed.errors;

        const cleanParts = parsed.cleanArgs.split(/\s+/).filter(Boolean);
        const cleanCommand = parsed.cleanArgs;
        const cleanArgs = cleanParts.slice(1).join(" ");

        return {
            modId,
            isSlash,
            cleanCommand,
            cleanArgs,
            actor,
            roster,
            redirects,
            meta,
            errors
        };
    }

    function commitModuleCommand(modId, turnCtx, opts = {}) {
        const env = opts.env || { state: typeof state === "object" ? state : null, info: typeof info === "object" ? info : null, storyCards: typeof storyCards !== "undefined" ? storyCards : null };
        const st = env.state;
        const cscp = env.cscp || (typeof globalThis !== "undefined" ? globalThis.AID_CSCP : null);
        const redirects = { ...turnCtx.redirects };
        const meta = { ...turnCtx.meta };
        const errors = [...(turnCtx.errors || [])];

        if (opts.smartDefaultNullStdin && redirects[0] === "default") {
            redirects[0] = "null";
        }

        const allowAiTurn = Boolean(
            redirects[0] === "llm" ||
            redirects[1] === "llm" ||
            redirects[2] === "llm" ||
            (Boolean(opts.llm) && redirects[3] === "llm")
        );

        if (!allowAiTurn && redirects[4]) {
            errors.push(`Ignoring 4>${redirects[4]} because no stream was routed to >llm.`);
            delete redirects[4];
            delete meta[4];
        }

        const turnNum = env.info && Number.isInteger(env.info.actionCount) ? env.info.actionCount : -1;
        const llmQueue = [];

        if (redirects[0] === "toast" || redirects[0] === "storycard" || redirects[0] === "llm") {
            const routed0 = routeOutput({ stdin: turnCtx.cleanCommand }, { redirects: { 0: redirects[0] }, meta }, {
                ...env,
                roster: turnCtx.roster,
                actor: turnCtx.actor,
                isCommand: true
            });
            if (routed0.llmText) llmQueue.push(routed0.llmText);
        }

        for (const err of errors) {
            emitToast(err, env, { actor: turnCtx.actor, isCommand: true, roster: turnCtx.roster });
        }

        if (st) {
            st._aid_fd = {
                turn: turnNum,
                ownerMod: modId,
                actor: turnCtx.actor || null,
                cleanCommand: turnCtx.cleanCommand,
                redirects,
                meta,
                allowAiTurn,
                mirrorActionToToast: Boolean(opts.mirrorActionToToast),
                stdout: opts.stdout || "",
                stderr: opts.stderr || "",
                llm: opts.llm || "",
                flushed: { context: false, output: false },
                llmQueue
            };
        }

        if (cscp) {
            if (!allowAiTurn && typeof cscp.claimCommand === "function" && opts.prefix) {
                cscp.claimCommand(opts.prefix, { slotUid: opts.slotUid, moduleName: modId });
            }
            if (allowAiTurn && typeof cscp.claimTask === "function") {
                cscp.claimTask("shell-llm", { slotUid: opts.slotUid, moduleName: modId, priority: 30 });
            }
            if (typeof cscp.setShellTurn === "function") {
                cscp.setShellTurn({
                    a: turnCtx.actor || null,
                    r: redirects,
                    m: meta,
                    e: errors.length > 0 ? errors : undefined,
                    c: modId
                });
            }
        }

        const suppressPrompt = redirects[0] === "null" || redirects[0] === "toast" || redirects[0] === "llm" || redirects[0] === "storycard";
        const baseOut = suppressPrompt ? "\u200B" : (opts.defaultPassthroughText !== undefined ? opts.defaultPassthroughText : (opts.rawInput || ""));
        return opts.appendHandshake && !baseOut.includes(opts.appendHandshake)
            ? baseOut + opts.appendHandshake
            : baseOut;
    }

    function flushModuleContext(modId, inText, inStop, env = {}) {
        const st = env.state || (typeof state === "object" ? state : null);
        const fdState = st && st._aid_fd;
        if (!fdState || fdState.ownerMod !== modId || !fdState.flushed || fdState.flushed.context) {
            return [inText, Boolean(inStop)];
        }
        fdState.flushed.context = true;

        if (fdState.redirects) {
            const llmRedirects = {};
            if (fdState.redirects[1] === "llm") llmRedirects[1] = "llm";
            if (fdState.redirects[2] === "llm") llmRedirects[2] = "llm";
            if (fdState.redirects[3] === "llm") llmRedirects[3] = "llm";
            const routed = routeOutput(
                { stdout: fdState.stdout, stderr: fdState.stderr, llm: fdState.llm },
                { redirects: llmRedirects, meta: fdState.meta },
                {
                    ...env,
                    actor: fdState.actor,
                    isCommand: true
                }
            );
            if (routed.llmText) fdState.llmQueue.push(routed.llmText);
        }

        if (fdState.llmQueue.length > 0) {
            const block = `<SYSTEM>\n[Command Output]\n${fdState.llmQueue.join("\n")}\n</SYSTEM>`;
            return [`${String(inText || "").trimEnd()}\n\n${block}`, Boolean(inStop)];
        }
        return [inText, Boolean(inStop)];
    }

    function flushModuleOutput(modId, inText, env = {}, runtimeStreams = {}) {
        const st = env.state || (typeof state === "object" ? state : null);
        const fdState = st && st._aid_fd;
        if (!fdState || fdState.ownerMod !== modId || !fdState.flushed || fdState.flushed.output || !fdState.redirects) {
            return { handled: false, text: inText };
        }
        fdState.flushed.output = true;

        if (!fdState.allowAiTurn) {
            const stdout = runtimeStreams.stdout !== undefined ? runtimeStreams.stdout : fdState.stdout;
            const stderr = runtimeStreams.stderr !== undefined ? runtimeStreams.stderr : fdState.stderr;
            const routed = routeOutput({ stdout, stderr }, { redirects: fdState.redirects, meta: fdState.meta }, {
                ...env,
                actor: fdState.actor,
                isCommand: true
            });
            const isActionOut = fdState.redirects[1] === "action" || fdState.redirects[1] === "default";
            if (fdState.mirrorActionToToast && isActionOut && fdState.redirects[2] !== "null" && routed.actionText) {
                emitToast(routed.actionText, env, { actor: fdState.actor, isCommand: true });
            }
            delete st._aid_fd;
            const outText = isActionOut
                ? routed.actionText
                : (routed.actionText || "\u200B");
            return { handled: true, text: outText };
        }

        if (fdState.redirects[4] && fdState.redirects[4] !== "action") {
            routeOutput({ llmOut: inText }, { redirects: { 4: fdState.redirects[4] }, meta: fdState.meta }, {
                ...env,
                actor: fdState.actor,
                isCommand: true
            });
            delete st._aid_fd;
            return { handled: true, text: "\u200B" };
        }

        delete st._aid_fd;
        return { handled: false, text: inText };
    }

    function getContainerCtor() {
        if (typeof globalThis !== "undefined" && typeof globalThis.Container === "function") {
            return globalThis.Container;
        }
        if (typeof require === "function") {
            try {
                const mod = require("./container.js");
                if (mod && typeof mod.Container === "function") return mod.Container;
            } catch (_) {}
        }
        return null;
    }

    /**
     * Non-destructively wraps uncontainerized Story Card entries inside the lore
     * region of `contextText` (before `Recent Story:`), regardless of whether
     * the lore header is `World Lore:` or a custom rewritten header.
     *
     * @param {string} contextText
     * @param {Array<Object>} cards
     * @param {Object} [containerOrOpts] A `Container` instance or `Container` constructor options
     * @param {Object} [options]
     * @returns {string}
     */
    function wrapContextLore(contextText, cards, containerOrOpts = {}, options = {}) {
        const text = String(contextText ?? "");
        if (!text || !Array.isArray(cards) || cards.length === 0) return text;

        let container = null;
        if (containerOrOpts && typeof containerOrOpts.wrap === "function" && typeof containerOrOpts.isWrapped === "function") {
            container = containerOrOpts;
        } else {
            const ContainerCtor = getContainerCtor();
            if (!ContainerCtor) return text;
            container = new ContainerCtor(containerOrOpts || { style: "brace" });
        }

        const minLen = Number.isInteger(options.minLen) ? options.minLen : 15;
        const isSystemCard = typeof options.isSystemCard === "function"
            ? options.isSystemCard
            : (c) => !c || c.type === "SysConfig" || c.type === "SysTask" || c.type === "SysDict" || c.isPinned === true;

        const recentMatch = text.match(/(?:^|\n)[ \t]*Recent\s+Story\s*:/i);
        const loreEnd = recentMatch ? recentMatch.index : text.length;
        let loreSlice = text.slice(0, loreEnd);
        const tailSlice = text.slice(loreEnd);

        const entryCounts = new Map();
        const candidates = [];
        for (const c of cards) {
            if (!c || isSystemCard(c)) continue;
            const entry = String(c.entry || c.value || "").trim();
            const title = String(c.title || "").trim();
            if (!title || entry.length < minLen) continue;
            if (container.isWrapped(entry, { type: c.type, title }, true)) continue;
            if (entry.toLowerCase().startsWith(title.toLowerCase())) continue;
            entryCounts.set(entry, (entryCounts.get(entry) || 0) + 1);
            candidates.push({ card: c, entry, title });
        }

        for (const item of candidates) {
            if (entryCounts.get(item.entry) !== 1) continue;
            const idx = loreSlice.indexOf(item.entry);
            if (idx === -1) continue;
            const wrapped = container.wrap(item.entry, { type: item.card.type, title: item.title });
            loreSlice = loreSlice.slice(0, idx) + wrapped + loreSlice.slice(idx + item.entry.length);
        }

        return loreSlice + tailSlice;
    }

    // =========================================================================
    // Shared Runtime Command Alias Helper (Canonical Commands + --alias)
    // =========================================================================
    const ALIAS_NAME_RX = /^[a-z][a-z0-9_-]{0,23}$/i;

    function _escapeAliasRx(s) {
        return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function _getAliasStore(env = {}) {
        const st = env.state || (typeof state === "object" ? state : null);
        if (!st || typeof st !== "object") return null;
        if (!st._aid_aliases || typeof st._aid_aliases !== "object") {
            st._aid_aliases = {};
        }
        return st._aid_aliases;
    }

    function _normalizeAliasList(list, canonicalPrefix) {
        const canon = String(canonicalPrefix || "").trim().toLowerCase();
        const out = [];
        for (const raw of (Array.isArray(list) ? list : [])) {
            const norm = String(raw || "").trim().toLowerCase();
            if (!norm) continue;
            const prefixed = norm.startsWith("/") ? norm : "/" + norm;
            if (prefixed !== canon && !out.includes(prefixed)) {
                out.push(prefixed);
            }
        }
        return out;
    }

    const alias = {
        ALIAS_NAME_RX,
        getActiveAliases(modId, canonicalPrefix, defaultAliases = [], env = {}) {
            const store = _getAliasStore(env);
            const raw = store && Array.isArray(store[modId]) && store[modId].length > 0
                ? store[modId]
                : defaultAliases;
            const list = _normalizeAliasList(raw, canonicalPrefix);
            return list.length > 0 ? list : _normalizeAliasList(defaultAliases, canonicalPrefix);
        },
        getTriggers(modId, canonicalPrefix, defaultAliases = [], env = {}) {
            const canon = String(canonicalPrefix || "").trim().toLowerCase();
            const active = alias.getActiveAliases(modId, canon, defaultAliases, env);
            return [canon, ...active]
                .filter(Boolean)
                .sort((a, b) => b.length - a.length);
        },
        buildMatcher(modId, canonicalPrefix, defaultAliases = [], env = {}, opts = {}) {
            const triggers = alias.getTriggers(modId, canonicalPrefix, defaultAliases, env);
            const names = triggers.map(t => _escapeAliasRx(t.replace(/^\//, ""))).filter(Boolean);
            if (Array.isArray(opts.extraPatterns)) {
                for (const p of opts.extraPatterns) {
                    if (p) names.push(String(p));
                }
            }
            return new RegExp(`^\\/(?:${names.join("|")})(?=\\s|$)`, "i");
        },
        findOwner(modId, aliasPrefixed, env = {}) {
            const target = String(aliasPrefixed || "").trim().toLowerCase();
            const st = env.state || (typeof state === "object" ? state : null);
            const checkRegistry = (reg) => {
                if (!reg || typeof reg !== "object") return null;
                for (const [name, entry] of Object.entries(reg)) {
                    if (!entry || typeof entry !== "object") continue;
                    if (String(name).toLowerCase() === String(modId).toLowerCase()) continue;
                    const prefix = entry.prefix ? String(entry.prefix).trim().toLowerCase() : "";
                    if (prefix && prefix === target) return name;
                    const list = Array.isArray(entry.aliases) ? entry.aliases : [];
                    if (list.some(a => String(a || "").trim().toLowerCase() === target)) return name;
                    const cmds = Array.isArray(entry.commands) ? entry.commands : [];
                    if (cmds.some(c => String(c || "").trim().toLowerCase() === target)) return name;
                }
                return null;
            };
            const store = st && st._aid_aliases && typeof st._aid_aliases === "object" ? st._aid_aliases : null;
            if (store) {
                for (const [name, list] of Object.entries(store)) {
                    if (String(name).toLowerCase() === String(modId).toLowerCase()) continue;
                    if (Array.isArray(list) && list.some(a => String(a || "").trim().toLowerCase() === target)) return name;
                }
            }
            return (st && checkRegistry(st._aid_modules))
                || (typeof globalThis !== "undefined" && checkRegistry(globalThis.AID_MODULES))
                || null;
        },
        applyAliasCommand(opts = {}) {
            const {
                modId,
                tag = String(modId || "MOD").toUpperCase(),
                canonicalPrefix,
                defaultAliases = [],
                rawAlias,
                env = {},
                onSync
            } = opts;
            const canon = String(canonicalPrefix || "").trim().toLowerCase();
            const defaults = _normalizeAliasList(defaultAliases, canon);
            const cleaned = String(rawAlias || "").trim().replace(/^\//, "").toLowerCase();
            if (!cleaned) {
                const active = alias.getActiveAliases(modId, canon, defaults, env);
                return `/${tag} alias -> Canonical: ${canon} | Active alias(es): ${active.join(", ") || "(none)"}`;
            }
            const store = _getAliasStore(env);
            if (cleaned === "reset" || cleaned === "default") {
                if (store) store[modId] = defaults.slice();
                if (typeof onSync === "function") onSync(defaults.slice());
                return `/${tag} alias -> Reset aliases to default: ${defaults.join(", ")} (canonical: ${canon}).`;
            }
            if (!ALIAS_NAME_RX.test(cleaned)) {
                return `/${tag} error -> Invalid alias "/${cleaned}". Use 1-24 chars: letters, digits, '-' or '_', starting with a letter.`;
            }
            const nextPrefixed = "/" + cleaned;
            if (nextPrefixed === canon) {
                return `/${tag} alias -> ${canon} is already the canonical command.`;
            }
            const owner = alias.findOwner(modId, nextPrefixed, env);
            if (owner) {
                return `/${tag} error -> Alias "${nextPrefixed}" is already claimed by "${owner}". Pick another alias.`;
            }
            if (store) store[modId] = [nextPrefixed];
            if (typeof onSync === "function") onSync([nextPrefixed]);
            const amPresent = Boolean(
                typeof globalThis !== "undefined" &&
                globalThis.AID &&
                typeof globalThis.AID.register === "function"
            );
            return `/${tag} alias -> Active alias set to ${nextPrefixed} (canonical: ${canon}; AM synced: ${amPresent ? "Yes" : "No — standalone mode"}).`;
        }
    };

    return {
        cleanPlayerName,
        unwrapCommandInputWithActor,
        unwrapCommandInput,
        parseRedirections,
        emitToast,
        writeStoryCardTarget,
        routeOutput,
        formatPrintf,
        beginModuleInput,
        commitModuleCommand,
        flushModuleContext,
        flushModuleOutput,
        wrapContextLore,
        alias
    };
});


// ============================================================================
// BUNDLED INTEROP ADAPTERS
// ============================================================================

// Adapter: handover-adapter.js
(function () {
"use strict";
/**
 * Story-Card Hand-over / Hand-out Protocol Adapter
 *
 * Bridges external peer scripts using the `Inner Self Hand-over: <Name>` /
 * `Inner Self Hand-out` Story-Card IPC convention (BONDs, NEMESIS, etc.) and
 * protects generic `{tag: ...}` / `{none}` / `NEMESIS RECORD` / `(bond = ...)`
 * output syntax through Inner-Entity's generic Interop Port.
 */
const HANDOVER_TITLE_RX = /^\s*Inner Self Hand-over:\s*(.+?)\s*$/i;
const HANDOUT_TITLE = "Inner Self Hand-out";
const HANDOUT_KEYS = "innerself_handout";
const BONDS_CONFIG_RX = /^\s*(?:Inner Self\s*\/\s*)?Bonds Config\s*$/i;
const BONDS_V2_CARD_RX = /^\s*(?:(?:Inner Self\s*\/\s*)?Bonds\s+(?:Settings|Diagnostics|Task(?:\s*\(do not edit\))?|record\s+data\b.*)|(?:\u2665\s*)?Bond\s*[-:]+\s*.+)$/i;
const NEMESIS_CONFIG_RX = /^\s*(?:Configure\s+Nemesis|\u2694\s*Nemesis\b|\u2699\s*Nemesis\b)\s*$/i;
const NEMESIS_V2_CARD_RX = /^\s*(?:Neme\.?sys\b.*|Nemesis\s*(?::\s*.+|Roster|Facts|Settings|Diagnostics|Task.*)|Mundus\s*(?::\s*.+|\s+(?:Settings|Diagnostics|Task.*))|Stats(?:\s*:.*|\s+(?:Settings|Data|Diagnostics|Task)\b)|Animus\s*(?::\s*.+|\s+(?:Settings|Diagnostics|Task.*))|Return\s+by\s+Death|Time\s+Loop|Current\s+Loop)\s*$/i;
const DEC20_ECOSYSTEM_CARD_RX = /^\s*(?:Mind:\s*.+|Atlas:\s*.+|Territory:\s*.+|Faction:\s*.+|Loop\s+Settings|(?:Secrets|Deadlines|Time\s+Loop)\s+Bridge|Current\s+Territory|Your\s+Realm|Active\s+(?:Secrets|Deadlines)|Inner\s+Self\s+Settings)\s*$/i;
const LOCA_LOLA_CARD_RX = /^\s*(?:Loca-?LoLa|Localized\s+Languages)\b/i;
const OTHER_MIND_ENGINE_RX = /^\s*(?:Inner\s+Self\s+Settings|Animus\s+Settings)\s*$/i;
const GENERIC_SYS_TITLE_RX = /^\s*(?:Configure\s+.+|.+\s+(?:Settings|Diagnostics|record\s+data)|.+\s+Task(?:\s*[—–-]*\s*\(do not edit\)|\s+—\s+do\s+not\s+edit))\s*$/i;
const FOREIGN_TASK_TITLE_RX = /\bTask(?:\s*[—–-]*\s*\(do not edit\)|\s+—\s+do\s+not\s+edit)\s*$|^(?:Bonds|Neme\.?sys|Stats|Mundus|Animus|Auto-?Cards)\s+Task\b/i;
const FOREIGN_TASK_KEYS_RX = /\{[a-z0-9_-]+:task\}|[a-z0-9_-]+-task\b/i;
const IE_OWN_TASK_RX = /inner\s*(?:self|entity)(?:\s*thought|\s*task|task)/i;

const FOREIGN_OP_BOND_RX = /^[(\[{]\s*bond\s*=/i;
const FOREIGN_OP_RECORD_RX = /^[(\[{]\s*(?:name|title|status)\s*:[^)\]}\n]*?[;|]\s*(?:title|status|gives|limits|open)\s*:/i;
const NEMESIS_FIELD_LINE_RX = /^[\t >*_#-]*(?:status|physical|capabilities|position|relationships|history|drive|return|urgency)\**[\t ]*:/i;
const KEEP_GENERIC_TAG_RX = /\{\s*(?:bond|bondscene)\s*:|\(\s*bond\s*=|\{\s*[A-Za-z][A-Za-z' -]{0,30}:\s*(?![\x60"'\u201C\u2018])[^{}\n]*\}|\{\s*none\s*\}/i;
const NEMESIS_BEGIN_RX = /NEMESIS\s+RECORD\s+BEGIN|<<NEMESIS>>/i;
const NEMESIS_END_RX = /NEMESIS\s+RECORD\s+END|<<\/(?:END)?NEMESIS>>|<<ENDNEMESIS>>/i;
const IGNORED_BRAIN_KEY_RX = /^(?:bonds?|bond_(?:memory|record|update)|bonds_memory|(?:[a-z0-9_]*_)?gives_way|nemesis(?:_(?:record|update|memory))?|mode|status|physical|capabilities|position|relationships|history|drive|return|urgency|reason)$/;

function stripZWS(s) {
    return String(s || "").replace(/[\u200B-\u200D]/g, "").trim();
}

function cleanWordList(arr, max = 64) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const item of arr) {
        if (typeof item !== "string") continue;
        const clean = stripZWS(item);
        if (clean && clean.length <= 40) {
            out.push(clean);
            if (out.length >= max) break;
        }
    }
    return out;
}

function parseHandoverJson(rawDesc) {
    const text = String(rawDesc || "");
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first === -1 || last <= first) return null;
    try {
        const parsed = JSON.parse(text.slice(first, last + 1));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
        return parsed;
    } catch (_) {
        return null;
    }
}

function upsertHandoutCard(cards, snapshot) {
    if (!Array.isArray(cards)) return;
    let card = cards.find(c => c && String(c.title || "").trim() === HANDOUT_TITLE) || null;
    if (!card && typeof addStoryCard === "function") {
        const made = addStoryCard(HANDOUT_KEYS, "", "class", HANDOUT_TITLE, "");
        if (made !== false) {
            card = cards.find(c => c && String(c.title || "").trim() === HANDOUT_TITLE) || null;
        }
    }
    if (!card) {
        card = {
            title: HANDOUT_TITLE,
            keys: HANDOUT_KEYS,
            entry: "",
            type: "class",
            description: ""
        };
        cards.push(card);
    }
    const payload = {
        v: 1,
        from: "Inner Self",
        turn: Number.isInteger(snapshot.turn) ? snapshot.turn : -1,
        hook: "context",
        asked: snapshot.asked || null,
        key: snapshot.key || null,
        build: String(snapshot.build || "")
    };
    card.keys = HANDOUT_KEYS;
    card.entry = "";
    card.type = card.type || "class";
    card.description = `// Inner Self hand-out v1. Written every context hook; edits are overwritten.\n${JSON.stringify(payload)}`;
}

if (typeof registerInteropAdapter === "function") {
    registerInteropAdapter({
        id: "handover-adapter",
        collect(ctx = {}) {
            const cards = Array.isArray(ctx.storyCards) ? ctx.storyCards : [];
            const now = Number.isInteger(ctx.turn) ? ctx.turn : -1;
            const handoverCards = [];
            let hasBondsConfig = false;
            let hasNemesisConfig = false;
            let hasOtherMindEngine = false;
            let hasForeignTask = false;

            for (const c of cards) {
                if (!c || typeof c !== "object") continue;
                const title = String(c.title || "");
                const keys = String(c.keys || "");
                if (HANDOVER_TITLE_RX.test(title)) handoverCards.push(c);
                if (BONDS_CONFIG_RX.test(title)) hasBondsConfig = true;
                if (NEMESIS_CONFIG_RX.test(title)) hasNemesisConfig = true;
                if (OTHER_MIND_ENGINE_RX.test(title)) hasOtherMindEngine = true;
                const isOwnTask = IE_OWN_TASK_RX.test(title) || IE_OWN_TASK_RX.test(keys);
                const isForeignTask = !isOwnTask && (
                    c.type === "SysTask" ||
                    FOREIGN_TASK_TITLE_RX.test(title) ||
                    FOREIGN_TASK_KEYS_RX.test(keys)
                );
                if (
                    isForeignTask &&
                    String(c.entry || "").trim().length >= 12 &&
                    !String(c.description || "").includes("[continue-standby]")
                ) {
                    hasForeignTask = true;
                }
            }

            const handedNames = [];
            const extraAgents = [];
            const seenExtra = new Set();
            const retiredAgents = [];
            const mutedAgents = [];
            const frozenAgents = [];
            const promptHints = new Map();
            const statusLines = [];
            let yieldTurn = hasForeignTask;
            let compactPrompt = false;

            for (const card of handoverCards) {
                const match = HANDOVER_TITLE_RX.exec(String(card.title || ""));
                const from = (match ? match[1] : "peer").slice(0, 40);
                handedNames.push(from);
                const o = parseHandoverJson(card.description);
                if (!o) {
                    statusLines.push(`${from}: invalid JSON`);
                    continue;
                }
                if (!Number.isInteger(o.v) || o.v < 1) {
                    statusLines.push(`${from}: unsupported v=${JSON.stringify(o.v)}`);
                    continue;
                }
                if (Array.isArray(o.people)) {
                    for (const p of o.people.slice(0, 64)) {
                        if (!p || typeof p.name !== "string") continue;
                        const name = stripZWS(p.name);
                        const lower = name.toLowerCase();
                        if (!name || name.length > 40 || seenExtra.has(lower)) continue;
                        seenExtra.add(lower);
                        const aliases = [
                            ...cleanWordList(p.aliases, 8),
                            ...cleanWordList(p.caps, 4)
                        ];
                        extraAgents.push({ name, aliases });
                    }
                }
                retiredAgents.push(...cleanWordList(o.retired));
                mutedAgents.push(...cleanWordList(o.quiet));
                frozenAgents.push(...cleanWordList(o.noGrowth));
                if (o.lines && typeof o.lines === "object" && !Array.isArray(o.lines)) {
                    for (const [k, v] of Object.entries(o.lines)) {
                        if (typeof v !== "string") continue;
                        const keyLower = String(k).trim().toLowerCase();
                        const hint = v.replace(/[()[\]{}]/g, "").trim().slice(0, 300);
                        if (keyLower && hint && !promptHints.has(keyLower)) {
                            promptHints.set(keyLower, hint);
                        }
                    }
                }
                if (Number.isInteger(o.holdTurn) && o.holdTurn === now) {
                    yieldTurn = true;
                }
                if (o.compact === true) {
                    compactPrompt = true;
                }
                const fresh = Number.isInteger(o.turn) && (now - o.turn) >= 0 && (now - o.turn) <= 2;
                const sceneWords = fresh && Array.isArray(o.scene) ? cleanWordList(o.scene, 12) : [];
                statusLines.push(
                    `${from}: v${o.v} t${Number.isInteger(o.turn) ? o.turn : "?"}${fresh ? "" : " (old)"}` +
                    (sceneWords.length > 0 ? ` scene [${sceneWords.join(", ")}]` : "")
                );
            }

            const hasHanded = re => handedNames.some(n => re.test(n));
            if (hasOtherMindEngine) {
                statusLines.push("External Mind Engine: detected (standing down)");
            }
            const standDown = Boolean(
                hasOtherMindEngine ||
                (hasBondsConfig && !hasHanded(/^bonds$/i)) ||
                (hasNemesisConfig && !hasHanded(/^neme\.?sys$/i))
            );

            const foreignOpMatchers = [
                (span, lineBefore) => {
                    const s = String(span || "");
                    if (FOREIGN_OP_BOND_RX.test(s) || FOREIGN_OP_RECORD_RX.test(s) || KEEP_GENERIC_TAG_RX.test(s)) return true;
                    if (hasNemesisConfig && NEMESIS_FIELD_LINE_RX.test(String(lineBefore || ""))) return true;
                    return false;
                }
            ];

            const foreignKeepLineMatchers = [
                (line, idx, _lines, st) => {
                    const s = String(line || "");
                    if (NEMESIS_BEGIN_RX.test(s)) {
                        st.nemesisOpenLine = idx;
                    }
                    const inNemesis = Number.isInteger(st.nemesisOpenLine) && st.nemesisOpenLine >= 0;
                    const keep = inNemesis || KEEP_GENERIC_TAG_RX.test(s);
                    if (NEMESIS_END_RX.test(s) || (inNemesis && (idx - st.nemesisOpenLine) >= 40)) {
                        st.nemesisOpenLine = -1;
                    }
                    return keep;
                }
            ];

            return {
                yieldTurn,
                standDown,
                extraAgents,
                mutedAgents,
                retiredAgents,
                frozenAgents,
                promptHints,
                compactPrompt,
                foreignOpMatchers,
                foreignKeepLineMatchers,
                ignoredBrainKeys: [IGNORED_BRAIN_KEY_RX],
                protectedCardTitleMatchers: [
                    HANDOVER_TITLE_RX,
                    /^\s*Inner Self Hand-out\s*$/i,
                    BONDS_CONFIG_RX,
                    BONDS_V2_CARD_RX,
                    NEMESIS_CONFIG_RX,
                    NEMESIS_V2_CARD_RX,
                    DEC20_ECOSYSTEM_CARD_RX,
                    LOCA_LOLA_CARD_RX,
                    GENERIC_SYS_TITLE_RX
                ],
                statusLines,
                onContextTurn: handoverCards.length > 0
                    ? snapshot => upsertHandoutCard(cards, snapshot)
                    : null
            };
        }
    });
}
})();
