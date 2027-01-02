#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createSlotVM } = require("aid-testlib/unit");

const ROOT_DIR = path.resolve(__dirname, "..");

function createMockAIDContext(initialCards = []) {
    return createSlotVM({
        storyCards: [...initialCards],
        log: (...args) => console.log("   [AID LOG]:", ...args),
        console: { log: (...args) => console.log("   [CONSOLE]:", ...args), error: console.error },
        text: "The guildmaster of the Silver Syndicate arrived in the grand city of Valdor.",
        history: [
            { text: "Karane said, \"Hakari's probably in the classroom.\"", type: "say" },
            { text: "Hakari stepped into the room and greeted Karane.", type: "story" }
        ],
        info: {
            maxChars: 64000,
            actionCount: 2,
            useCacheEfficient: false,
            storyModel: { name: "DeepSeek", version: "v3" }
        },
        state: {}
    });
}

function runSuite(suiteName, filePath, assertions) {
    console.log(`\n==================================================================`);
    console.log(`  ${suiteName}`);
    console.log(`  Target: ${filePath}`);
    console.log(`==================================================================`);

    if (!fs.existsSync(filePath)) {
        throw new Error(`Target file not found: ${filePath}. Run 'npm run build' first.`);
    }

    const code = fs.readFileSync(filePath, "utf8");
    const initialConfigCard = {
        type: "SysConfig",
        title: "Inner Entity [ON]",
        keys: "qm`x/`hetofdno/bnl.qsnghmd.MdveMd`i".replace(/./g, c => String.fromCharCode(c.charCodeAt() ^ 1)),
        entry: `> Inner Entity grants story characters persistent minds.
> Enable Inner Self: true
> First name of player character: "Player"
> Adventure in 1st, 2nd, or 3rd person: 2
> Max brain size relative to story context: 30%
> Recent turns searched for name triggers: 5
> Visual indicator of current NPC triggers: "🎭"
> Thought formation chance per turn: 100%
> Half thought chance for Do/Say/Story: false
> Brain card notes store brains as JSON: false
> Enable debug mode to see model tasks: false
> Pin this config card near the top: false`,
        description: `Hakari
Karane`
    };

    const { sandbox, ctx } = createMockAIDContext([initialConfigCard]);
    vm.runInContext(code, ctx);
    console.log("   ✔ Script parsed and evaluated cleanly");
    assertions(sandbox, ctx);
}

// ----------------------------------------------------------------------------
// SUITE 1: Pure Modular Inner Entity (src/library.js)
// ----------------------------------------------------------------------------
runSuite("SUITE 1: Pure Modular Inner Entity (Minds v3.0.0)", path.join(ROOT_DIR, "src", "library.js"), (s, ctx) => {
    if (typeof s.InnerEntity !== "function") throw new Error("Missing InnerEntity export");
    if (typeof s.InnerSelf !== "function") throw new Error("Missing InnerSelf export");
    if (typeof s.AutoCards !== "undefined" || typeof s.EntityCards !== "undefined") {
        throw new Error("Pure modular Inner-Entity must NOT export AutoCards/EntityCards");
    }
    console.log("   ✔ Verified Pure Modular exports (InnerEntity & InnerSelf only)");

    // Input hook: /ie -v command
    s.text = "/ie -v";
    s.InnerEntity("input");
    if (s.text !== "/ie -v") throw new Error(`/ie -v failed to preserve prompt: got '${s.text}'`);
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE version -> Inner Entity Ver.3_4_0 [minds]")) {
        throw new Error(`/ie -v failed on output: got '${s.text}'`);
    }
    if (!s.text.includes("git:")) throw new Error("/ie -v missing git hash");
    console.log("   ✔ Input hook preserved prompt and output hook delivered /ie -v [minds]");

    // Input hook: /ie -h command
    s.text = "/ie -h";
    s.InnerEntity("input");
    if (s.text !== "/ie -h") throw new Error(`/ie -h failed to preserve prompt: got '${s.text}'`);
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE help -> Inner Entity Commands:")) throw new Error(`/ie -h failed on output: got '${s.text}'`);
    console.log("   ✔ Input hook preserved prompt and output hook delivered /ie -h");

    // Input hook: /ie -i diagnostics command
    s.text = "/ie -i";
    s.InnerEntity("input");
    if (s.text !== "/ie -i") throw new Error(`/ie -i failed to preserve prompt: got '${s.text}'`);
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE info -> Inner Entity Diagnostics:")) throw new Error(`/ie -i failed on output: got '${s.text}'`);
    if (!s.text.includes("Configured NPCs:")) throw new Error("/ie -i missing Configured NPCs");
    if (!s.text.includes("Lookback Distance: 5 turns")) throw new Error(`/ie -i invalid Lookback Distance: got '${s.text}'`);
    console.log("   ✔ Input hook preserved prompt and output hook delivered /ie -i");

    // Do/Say mode, smart dashes, and trailing punctuation for /ie
    const ieVariants = [
        { text: "> You /ie -i.", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: "> You /ie -you.", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: "> You /ie –i.", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: "> You /ie —diag.", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: "> You /ie −info.", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: 'You says, "/ie -v."', expected: "/IE version -> Inner Entity" },
        { text: '> You /ie -c.', expected: "/IE characters -> Configured Scenario NPCs:" },
        { text: "> Jonathon /ie -s.", expected: "/IE status -> Active Minds" },
        { text: "> Jonathon /ie -v", expected: "/IE version -> Inner Entity" },
        { text: 'Hakari says, "/ie -h"', expected: "/IE help -> Inner Entity Commands:" },
        { text: "[AI, polish and write this author's input into the story:] Author as Jonathon /ie -i", expected: "/IE info -> Inner Entity Diagnostics:" },
        { text: "> [AI, instruction] Author as Jonathon /ie -c", expected: "/IE characters -> Configured Scenario NPCs:" }
    ];
    for (const v of ieVariants) {
        s.text = v.text;
        s.InnerEntity("input");
        if (s.text !== v.text) {
            throw new Error(`Variant '${v.text}' failed to preserve prompt: got '${s.text}'`);
        }
        s.text = "";
        s.InnerEntity("output");
        if (!s.text.includes(v.expected)) {
            throw new Error(`Variant '${v.text}' failed on output: expected '${v.expected}', got '${s.text}'`);
        }
    }
    console.log("   ✔ Handled Do/Say mode, smart dashes, and punctuation for /ie commands");

    // /ie -c, /ie -s, /is -v
    s.text = "/ie -c";
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE characters -> Configured Scenario NPCs: Hakari, Karane")) {
        throw new Error(`/ie -c failed: got '${s.text}'`);
    }

    s.text = "/is -v";
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE version -> Inner Entity")) {
        throw new Error(`/is -v failed: got '${s.text}'`);
    }

    // SysConfig check (type, title badge, no Install Auto-Cards line)
    const cfgCard = s.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    if (!cfgCard) throw new Error("Missing SysConfig card 'Inner Entity [ON]'");
    if (cfgCard.title !== "Inner Entity [ON]") throw new Error(`Expected 'Inner Entity [ON]', got '${cfgCard.title}'`);
    if (cfgCard.entry.includes("Install Entity Cards")) throw new Error("Modular SysConfig card must NOT include dead Auto-Cards install toggle");

    // Lore collision guard + UI duplication cleanup + /ie -s exclusion
    s.storyCards.push({
        type: "Organization",
        title: "Inner Entity",
        keys: "inner entity",
        entry: "A clandestine scholarly order in Valdor.",
        description: ""
    });
    // Simulate duplicate SysConfig created via AID Story Card Copy UI
    s.storyCards.push({
        type: cfgCard.type,
        title: cfgCard.title,
        keys: cfgCard.keys,
        entry: cfgCard.entry,
        description: cfgCard.description
    });

    // Context hook: standard mode
    s.text = "Recent Story:\nHakari smiled warmly at Karane.";
    s.InnerEntity("context");
    const sysCfgCount = s.storyCards.filter(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || "")).length;
    if (sysCfgCount !== 1) throw new Error(`Expected exactly 1 SysConfig card after duplicate cleanup, got ${sysCfgCount}`);
    const loreCard = s.storyCards.find(c => c.type === "Organization" && c.title === "Inner Entity");
    if (!loreCard || !loreCard.entry.includes("clandestine scholarly order")) {
        throw new Error("Ordinary Lore card named 'Inner Entity' was corrupted or removed!");
    }
    console.log("   ✔ SysConfig duplicate cleanup & lore collision guard verified");

    // Context hook: Optimized Context mode -> creates SysTask card without emoji
    s.info.useCacheEfficient = true;
    s.history.push({ text: "Hakari turned to the window, lost in thought.", type: "story" });
    s.text = "Recent Story:\nHakari turned to the window, lost in thought.";
    s.InnerEntity("context");
    const taskCard = s.storyCards.find(c => c.type === "SysTask" && c.title === "Inner Entity Task — do not edit");
    if (!taskCard) throw new Error("Expected SysTask card 'Inner Entity Task — do not edit' in OC mode");
    console.log("   ✔ SysTask thought card verified in Optimized Context mode");

    // [OFF] badge toggle & 6B deleted-card auto-respawn preserving NPCs
    const activeCfgCard = s.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    activeCfgCard.entry = activeCfgCard.entry.replace("> Enable Inner Self: true", "> Enable Inner Self: false");
    s.text = "Recent Story:\nKarane checked the desk.";
    s.InnerEntity("context");
    if (activeCfgCard.title !== "Inner Entity [OFF]") {
        throw new Error(`Expected 'Inner Entity [OFF]' after disable, got '${activeCfgCard.title}'`);
    }

    // Re-enable to [ON], run turn to update backup, then delete SysConfig card completely (6B)
    activeCfgCard.entry = activeCfgCard.entry.replace("> Enable Inner Self: false", "> Enable Inner Self: true");
    s.text = "Recent Story:\nHakari returned.";
    s.InnerEntity("context");
    if (activeCfgCard.title !== "Inner Entity [ON]") throw new Error(`Expected 'Inner Entity [ON]', got '${activeCfgCard.title}'`);

    const delIdx = s.storyCards.indexOf(activeCfgCard);
    s.removeStoryCard(delIdx);
    s.text = "Recent Story:\nHakari spoke again.";
    s.InnerEntity("context");
    const respawned = s.storyCards.find(c => c.type === "SysConfig" && c.title === "Inner Entity [ON]");
    if (!respawned) throw new Error("Deleted Inner Entity [ON] card failed to auto-respawn (6B)");
    if (!respawned.description.includes("Hakari") || !respawned.description.includes("Karane")) {
        throw new Error(`6B respawned card lost configured NPCs:\n${respawned.description}`);
    }
    console.log("   ✔ [ON]/[OFF] badge toggle and 6B auto-respawn (preserving NPC list) verified");

    // Output hook + /ie -s excluding SysConfig/SysTask
    s.text = "Hakari pondered what to say next.";
    s.InnerEntity("output");
    s.text = "/ie -s";
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("/IE status -> Active Minds")) throw new Error(`/ie -s failed: got '${s.text}'`);
    if (s.text.includes("Inner Entity Task")) throw new Error("/ie -s must exclude SysTask card");

    // Output hook: System command output passthrough
    const systemHelp = [
        "==================================================================",
        "  ⚙️ /aid-getopt Command Manual",
        "==================================================================",
        "Usage: /aid-getopt [options] [diag|test|version|help]",
        "=================================================================="
    ].join("\n");

    s.text = systemHelp;
    s.state.GetoptSandbox = { isCommandOutput: true };
    s.InnerEntity("output");
    if (s.text !== systemHelp) {
        throw new Error("InnerEntity modified upstream system command output (isCommandOutput flag)!");
    }
    delete s.state.GetoptSandbox;
    s.text = systemHelp;
    s.InnerEntity("output");
    if (s.text !== systemHelp) {
        throw new Error("InnerEntity modified banner-delimited system command output!");
    }
    console.log("   ✔ Output hook safely passes upstream system command outputs untouched");

    // Backward compatibility: calling InnerSelf directly
    s.text = "Hakari nodded.";
    s.InnerSelf("input");
    s.InnerSelf("context");
    s.InnerSelf("output");
    console.log("   ✔ Direct calls to legacy InnerSelf() passed without error");
});

// ----------------------------------------------------------------------------
// SUITE 2: Scoped MainSettings Overrides
// ----------------------------------------------------------------------------
console.log(`\n==================================================================`);
console.log(`  SUITE 2: Scoped MainSettings Configuration`);
console.log(`==================================================================`);
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    const mainSettingsCode = `
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            THOUGHT_FORMATION_CHANCE_PER_TURN: 42
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        merge(target) {
            if (this.#config) Object.assign(target, this.#config);
        }
    };
    `;
    vm.runInContext(mainSettingsCode, ctx);

    s.text = "A new adventure begins...";
    s.InnerEntity("input");
    s.InnerEntity("context");

    const ieCard = s.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    if (!ieCard || !ieCard.entry.includes("42%")) {
        throw new Error("MainSettings override (THOUGHT_FORMATION_CHANCE_PER_TURN: 42) not reflected in SysConfig card");
    }
    console.log("   ✔ MainSettings.InnerEntity / InnerSelf evaluated and reflected in SysConfig card");
}

// ----------------------------------------------------------------------------
// SUITE 3: /ie -a/--add, -t/--think, and --cancel/--abort Commands
// ----------------------------------------------------------------------------
console.log(`\n==================================================================`);
console.log(`  SUITE 3: /ie --add, --think, and --cancel`);
console.log(`==================================================================`);
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);

    // Initialize SysConfig with 0% thought chance so only forced --think triggers
    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 0
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        merge(target) {
            if (this.#config) Object.assign(target, this.#config);
        }
    };
    `, ctx);

    const runCmd = (cmd) => {
        s.text = cmd;
        s.InnerEntity("input");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };

    // 1. --add gated on existing Story Card
    let out = runCmd('/ie -a "Charlie"');
    if (!out.includes('/IE add -> No Story Card found for "Charlie"')) {
        throw new Error(`Expected missing Story Card refusal, got: ${out}`);
    }

    // 2. Missing arg / flag-swallowing guard
    out = runCmd("/ie -a");
    if (!out.includes("Missing character name")) throw new Error(`Expected missing name error for '/ie -a', got: ${out}`);
    out = runCmd("/ie -a --think");
    if (!out.includes("Missing character name")) throw new Error(`Expected missing name error for '/ie -a --think', got: ${out}`);

    // 3. Add Charlie when Story Card exists (lazy Brain card)
    s.storyCards.push({
        type: "Person",
        title: "Charlie",
        keys: "charlie",
        entry: "A streetwise bard in Valdor.",
        description: ""
    });
    out = runCmd('/ie --add "Charlie"');
    if (!out.includes('/IE add -> Added "Charlie" to Inner Entity.')) {
        throw new Error(`Expected Charlie added, got: ${out}`);
    }
    const charlieBrainBefore = s.storyCards.find(c => String(c.type).toLowerCase() === "brain");
    if (charlieBrainBefore) throw new Error("Expected lazy Brain card (none yet) for --add without --think");

    // 4. Case-insensitive --add "charlie" --think reuses canonical "Charlie" and initializes Brain card
    out = runCmd('/ie --add "charlie" --think');
    if (!out.includes('"Charlie" is already in Inner Entity') || !out.includes("Thought queued for next turn")) {
        throw new Error(`Expected canonical Charlie + queued thought, got: ${out}`);
    }
    const brainCards = s.storyCards.filter(c => String(c.type).toLowerCase() === "brain");
    if (brainCards.length !== 1) throw new Error(`Expected exactly 1 Brain card, got ${brainCards.length}`);
    if (s.state.InnerSelf.forceAgent !== "Charlie") {
        throw new Error(`Expected IS.forceAgent === 'Charlie', got '${s.state.InnerSelf.forceAgent}'`);
    }

    // 5. --cancel and --abort
    out = runCmd("/ie --cancel");
    if (!out.includes('Cancelled queued thought for "Charlie"')) {
        throw new Error(`Expected cancel confirmation, got: ${out}`);
    }
    if (s.state.InnerSelf.forceAgent !== "") throw new Error("Expected IS.forceAgent cleared after --cancel");
    out = runCmd("/ie --abort");
    if (!out.includes("No queued thought is pending")) {
        throw new Error(`Expected idle abort message, got: ${out}`);
    }

    // 6. --think "Charlie" queues and fires on Turn T+1 even with 0% chance and no mention in history
    out = runCmd('/ie --think "Charlie"');
    if (!out.includes('/IE think -> Thought queued for "Charlie" on next turn.')) {
        throw new Error(`Expected think queued, got: ${out}`);
    }
    // Simulate Turn T+1 context (history has NO mention of Charlie, chance is 0%, and Recent Story contains prior /ie commands in Do and inline Story mode)
    s.history.push({ text: "The tavern was quiet tonight.", type: "story" });
    s.text = 'Recent Story:\nThe tavern was quiet tonight. /ie -v\n>>> /IE version -> Inner Entity Ver.3_2_0 [minds]\n> You /ie --think "Charlie".\n>>> /IE think -> Thought queued for "Charlie" on next turn.';
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Charlie") {
        throw new Error(`Expected Turn T+1 to activate 'Charlie', got '${s.state.InnerSelf.agent}'`);
    }
    if (s.state.InnerSelf.forceAgent !== "") {
        throw new Error("Expected IS.forceAgent consumed after Turn T+1 context");
    }
    if (s.state.InnerSelf.triggers !== "forced:Charlie") {
        throw new Error(`Expected IS.triggers === 'forced:Charlie', got '${s.state.InnerSelf.triggers}'`);
    }
    if (!s.text.includes("Charlie")) {
        throw new Error("Expected Charlie thought prompt injected into context");
    }
    if (s.text.includes("/IE think ->") || s.text.includes("/IE version ->") || s.text.includes('/ie --think "Charlie"') || s.text.includes("/ie -v")) {
        throw new Error("Expected prior /ie commands and >>> /IE outputs scrubbed from context");
    }

    // 7. --think for unknown character refuses
    out = runCmd('/ie --think "Unknown"');
    if (!out.includes('"Unknown" is not in Inner Entity')) {
        throw new Error(`Expected refusal for unconfigured character, got: ${out}`);
    }

    // 8. [OFF] mode: --add works, --think refuses
    s.storyCards.push({ type: "Person", title: "Alice", keys: "alice", entry: "An alchemist.", description: "" });
    const ieCfg = s.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    ieCfg.entry = ieCfg.entry.replace("> Enable Inner Self: true", "> Enable Inner Self: false");
    out = runCmd('/ie -a "Alice"');
    if (!out.includes('Added "Alice" to Inner Entity.')) {
        throw new Error(`Expected --add to work when [OFF], got: ${out}`);
    }
    out = runCmd('/ie --think "Alice"');
    if (!out.includes("currently OFF")) {
        throw new Error(`Expected --think refusal when [OFF], got: ${out}`);
    }
    if (s.state.InnerSelf.forceAgent !== "") {
        throw new Error("Expected IS.forceAgent to remain empty when [OFF]");
    }
    console.log("   ✔ /ie --add, --add --think, --think, --cancel/--abort, and [OFF] guards verified");
}

// ----------------------------------------------------------------------------
// SUITE 4: Brain Operation Toasts (IE::<OP>::<character>::<payload>)
// ----------------------------------------------------------------------------
console.log(`\n==================================================================`);
console.log(`  SUITE 4: Brain Operation Toasts`);
console.log(`==================================================================`);
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);

    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "Charlie",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 100,
            IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: false
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        merge(target) {
            if (this.#config) Object.assign(target, this.#config);
        }
    };
    `, ctx);

    const runCmd = (cmd) => {
        s.text = cmd;
        s.InnerEntity("input");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };

    // 1. Default is OFF: thought output should NOT emit IE::THOUGHT:: toast
    s.history.push({ text: "Charlie looked around the study.", type: "story" });
    s.text = "Recent Story:\nCharlie looked around the study.";
    s.InnerEntity("context");
    s.state.message = "";
    s.text = 'Charlie stepped back. (old_key: "I suspect Vance is hiding something.")';
    s.InnerEntity("output");
    if (String(s.state.message || "").includes("IE::")) {
        throw new Error(`Expected no IE:: toast when off by default, got: ${s.state.message}`);
    }

    // 2. /ie --toast toggles off -> thought, and /ie --toast all sets all
    let out = runCmd("/ie --toast");
    if (!out.includes("set to: thought")) throw new Error(`Expected toggle to thought, got: ${out}`);
    out = runCmd("/ie --toast thought, rename");
    if (!out.includes("set to: thought, rename")) throw new Error(`Expected thought, rename, got: ${out}`);
    out = runCmd("/ie --toast all");
    if (!out.includes("set to: all")) throw new Error(`Expected all, got: ${out}`);

    // 3. Emit THOUGHT, RENAME, and FORGET when set to all
    s.history.push({ text: "Charlie checked the desk.", type: "story" });
    s.text = "Recent Story:\nCharlie checked the desk.";
    s.InnerEntity("context");
    // Simulate another script setting state.message on the same turn
    s.state.message = "EC::Generating Elena";
    s.text = 'Charlie frowned. (renamed_key: "old_key") (new_clue: "The ledger is missing a page.")';
    s.InnerEntity("output");
    if (!s.state.message.includes("EC::Generating Elena\n")) {
        throw new Error(`Expected foreign state.message preserved, got: ${s.state.message}`);
    }
    if (!s.state.message.includes("IE::RENM::Charlie::old_key -> renamed_key")) {
        throw new Error(`Expected IE::RENM toast, got: ${s.state.message}`);
    }
    if (!s.state.message.includes("IE::THGT::Charlie::The ledger is missing a page.")) {
        throw new Error(`Expected IE::THGT toast, got: ${s.state.message}`);
    }

    // 4. Filter to only 'forget': THOUGHT should be omitted, FORGET emitted
    out = runCmd("/ie --toast forget");
    if (!out.includes("set to: forget")) throw new Error(`Expected forget, got: ${out}`);
    s.history.push({ text: "Charlie tore up the note.", type: "story" });
    s.text = "Recent Story:\nCharlie tore up the note.";
    s.InnerEntity("context");
    s.state.message = "";
    s.text = 'Charlie sighed. (forget: new_clue) (next_thought: "I need to leave before dawn.")';
    s.InnerEntity("output");
    if (!s.state.message.includes("IE::FRGT::Charlie::new_clue")) {
        throw new Error(`Expected IE::FRGT toast, got: ${s.state.message}`);
    }
    if (s.state.message.includes("IE::THGT::")) {
        throw new Error(`Expected IE::THGT filtered out when toastOps=forget, got: ${s.state.message}`);
    }

    console.log("   ✔ IE::<OP>::<character>::<payload> toast filtering, /ie --toast, and coexistence verified");
}

// ============================================================================
// SUITE 5: Scene Presence, Aliases, Output Sanitization & CLI Toggles
// ============================================================================
console.log(`\n==================================================================`);
console.log(`  SUITE 5: Scene Presence, Aliases, Output Sanitization & CLI`);
console.log(`==================================================================`);
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "Elena (Ellie, Ms. Vale, Ben)",
            PREDETERMINED_PLAYER_CHARACTER_NAME: "Ben",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 100,
            IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: false,
            SCENE_PRESENCE_FILTER: true,
            SANITIZE_OUTPUT: true,
            ALIAS_PARSING: true
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        merge(target) {
            if (this.#config) Object.assign(target, this.#config);
        }
    };
    `, ctx);

    const runCmd = (cmd) => {
        s.text = `> You ${cmd}`;
        s.InnerEntity("input");
        s.InnerEntity("context");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };

    // 1. Alias parsing + player exclusion + alias trigger + /ie --think <alias>
    s.history = [{ text: "Ms. Vale glanced across the dimly lit office.", type: "story" }];
    s.text = "Recent Story:\nMs. Vale glanced across the dimly lit office.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Elena") {
        throw new Error(`Expected alias 'Ms. Vale' to trigger canonical 'Elena', got: ${s.state.InnerSelf.agent}`);
    }
    const cfgCard = s.storyCards.find(c => /^Inner Entity\s*\[ON\]/i.test(c.title));
    if (!cfgCard || !cfgCard.description.includes("Elena (Ellie, Ms. Vale)") || cfgCard.description.includes(", Ben")) {
        throw new Error(`Expected aliases preserved without player name 'Ben', got: ${cfgCard?.description}`);
    }

    // 6B respawn preserves aliases and scenePresence
    s.storyCards.splice(s.storyCards.indexOf(cfgCard), 1);
    const thinkAliasOut = runCmd("/ie --think Ellie");
    if (!thinkAliasOut.includes('Thought queued for "Elena"')) {
        throw new Error(`Expected /ie --think Ellie to resolve to Elena, got: ${thinkAliasOut}`);
    }
    const respawnedCfg = s.storyCards.find(c => /^Inner Entity\s*\[ON\]/i.test(c.title));
    if (!respawnedCfg || !respawnedCfg.description.includes("Elena (Ellie, Ms. Vale)")) {
        throw new Error(`Expected 6B respawn to preserve aliases, got: ${respawnedCfg?.description}`);
    }

    // 2. Scene presence: hearsay & departure suppress Elena; /ie --scene off restores
    s.state.InnerSelf.forceAgent = "";
    s.history = [
        { text: "Elena leaves the office and shuts the door.", type: "story" },
        { text: "Vance says that Elena took the file.", type: "story" }
    ];
    s.text = "Recent Story:\nVance says that Elena took the file.";
    s.InnerEntity("context");
    if (String(s.state.InnerSelf.agent || "").trim()) {
        throw new Error(`Expected departed/hearsay Elena not to trigger, got: ${s.state.InnerSelf.agent}`);
    }
    if (!s.state.InnerSelf.sceneAway?.Elena) {
        throw new Error(`Expected IS.sceneAway.Elena reason recorded, got: ${JSON.stringify(s.state.InnerSelf.sceneAway)}`);
    }

    const sceneOffOut = runCmd("/ie --scene off");
    if (!sceneOffOut.includes("Off")) throw new Error(`Expected --scene off, got: ${sceneOffOut}`);
    s.text = "Recent Story:\nVance says that Elena took the file.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Elena") {
        throw new Error(`Expected Elena to trigger when --scene off, got: ${s.state.InnerSelf.agent}`);
    }
    runCmd("/ie --scene on");

    // 3. Output sanitization: split thoughts mended + leaked headers stripped + storyless tracked
    s.history = [{ text: "Elena leaned over the desk.", type: "story" }];
    s.text = "Recent Story:\nElena leaned over the desk.";
    s.InnerEntity("context");
    s.text = "<SYSTEM>\nTHOUGHT FOR Elena\n(key_a = `First line\nsecond line.`)\n";
    s.InnerEntity("output");
    if (s.text.includes("<SYSTEM>") || s.text.includes("THOUGHT FOR")) {
        throw new Error(`Expected leaked headers stripped, got: ${s.text}`);
    }
    if (typeof s.state.InnerSelf.storyless !== "number") {
        throw new Error(`Expected IS.storyless set when stripping leaves no prose`);
    }

    // 4. Hook error ring buffer surfaced in /ie -i
    s.state.InnerSelf.hookErrors = ["t42 testHook: synthetic error"];
    const diagOut = runCmd("/ie -i");
    if (!diagOut.includes("Scene Presence: On") || !diagOut.includes("Output Sanitize: On") || !diagOut.includes("Alias Parsing: On") || !diagOut.includes("t42 testHook: synthetic error")) {
        throw new Error(`Expected new diagnostics & hookErrors in /ie -i, got: ${diagOut}`);
    }

    console.log("   ✔ Scene presence, Name (Alias) 6B respawn, output sanitization, CLI toggles, and hookErrors verified");
}

// ==================================================================
// TEST 8: Accent Folding, Filler Skip, [Sealed] Guard, & --cancel / Rollback
// ==================================================================
{
    console.log("[Test 8] Testing Accent Folding, Filler Skip, [Sealed] Guard, & --cancel / Rollback...");
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "Élodie",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 100,
            IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: false,
            SCENE_PRESENCE_FILTER: true,
            ALIAS_PARSING: true
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        get config() { return this.#config; }
        merge(target) { return Object.assign(target, this.#config || {}); }
    };
    `, ctx);
    s.InnerEntity("context");
    const runCmd = (cmd) => {
        s.text = cmd;
        s.InnerEntity("input");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };

    // 1. Accent folding: "Elodie" in story matches "Élodie" in config (scene on & off)
    s.history = [{ text: "Elodie enters the conservatory and opens the shutters.", type: "story" }];
    s.text = "Recent Story:\nElodie enters the conservatory and opens the shutters.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Élodie") {
        throw new Error(`Expected accent-folded match 'Élodie', got: ${s.state.InnerSelf.agent}`);
    }
    runCmd("/ie --scene off");
    s.history = [{ text: "Elodie looked at the letter.", type: "story" }];
    s.text = "Recent Story:\nElodie looked at the letter.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Élodie") {
        throw new Error(`Expected fallback accent-folded match 'Élodie', got: ${s.state.InnerSelf.agent}`);
    }
    runCmd("/ie --scene on");

    // 2. Routine filler input skip & --think override
    for (const filler of [
        { text: "> You nod.", type: "do" },
        { text: "ok", type: "say" },
        { text: "...", type: "story" },
        { text: "", type: "continue" }
    ]) {
        s.history = [
            { text: "Élodie waits by the door.", type: "story" },
            filler
        ];
        s.text = "Recent Story:\nÉlodie waits by the door.\n" + (filler.text || "");
        s.InnerEntity("context");
        if (String(s.state.InnerSelf.agent || "").trim()) {
            throw new Error(`Expected filler input ${JSON.stringify(filler)} to skip spontaneous thought, got agent=${s.state.InnerSelf.agent}`);
        }
    }
    // --think overrides filler skip
    runCmd("/ie --think Elodie");
    s.history = [
        { text: "Élodie waits by the door.", type: "story" },
        { text: "> You nod.", type: "do" }
    ];
    s.text = "Recent Story:\nÉlodie waits by the door.\n> You nod.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Élodie") {
        throw new Error(`Expected --think to override filler skip for Élodie, got: ${s.state.InnerSelf.agent}`);
    }

    // 3. [Sealed] lines & [Sealed] story cards stripped; normal "sealed" prose preserved
    s.storyCards.push({
        title: "[Sealed] Cult Secret",
        keys: "cult",
        type: "lore",
        entry: "Secret ritual at midnight.",
        description: ""
    });
    s.history = [{ text: "Élodie steps forward.\n[Sealed] Hidden narrator note.", type: "story" }];
    s.text = "Secret ritual at midnight.\n\nRecent Story:\nÉlodie steps forward.\n[Sealed] Hidden narrator note.\nDeliver the sealed parcel.";
    s.InnerEntity("context");
    if (s.text.includes("Hidden narrator note") || s.text.includes("Secret ritual at midnight")) {
        throw new Error(`Expected [Sealed] line and card entry stripped from context, got: ${s.text}`);
    }
    if (!s.text.includes("Deliver the sealed parcel.")) {
        throw new Error(`Expected normal prose containing 'sealed' to be preserved, got: ${s.text}`);
    }

    // 4. /ie --add --think + /ie --cancel keeps added character, clears forceAgent
    s.storyCards.push({ title: "Mireille", keys: "Mireille", type: "character", entry: "A quiet archivist.", description: "" });
    const addThinkOut = runCmd("/ie --add Mireille --think");
    if (!addThinkOut.includes("Mireille") || s.state.InnerSelf.forceAgent !== "Mireille") {
        throw new Error(`Expected --add Mireille --think to queue Mireille, got: ${addThinkOut}`);
    }
    const cancelOut = runCmd("/ie --cancel");
    if (s.state.InnerSelf.forceAgent !== "" || !cancelOut.toLowerCase().includes("cancel")) {
        throw new Error(`Expected --cancel to clear forceAgent, got: ${cancelOut}`);
    }
    const updatedCfg = s.storyCards.find(c => /^Inner Entity\s*\[ON\]/i.test(c.title));
    if (!updatedCfg || !updatedCfg.description.includes("Mireille")) {
        throw new Error(`Expected --cancel not to delete added character Mireille, got: ${updatedCfg?.description}`);
    }

    console.log("   ✔ Accent folding, filler skip + --think override, [Sealed] guard, and --cancel verified");
}

// ==================================================================
// TEST 9: v4.0.6 Hardening (Person Filter, Motif Loop, Short Mode, Edit Hold, Retry >100)
// ==================================================================
{
    console.log("[Test 9] Testing Person Filter, Motif Loop, Short Mode, 1-Turn Edit Hold, & Retry >100...");
    const { sandbox: s, ctx } = createMockAIDContext();
    s.info.useCacheEfficient = true;
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "Elena, Marcus, Garrick's Tavern, Old Dock",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 100,
            IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: false,
            SCENE_PRESENCE_FILTER: true,
            PERSON_ONLY_MIND_FILTER: true,
            REPEATED_MOTIF_FILTER: true,
            SHORT_REPLY_LOW_TOKENS: true
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            for (const item of scripts) {
                if (typeof item === "string" && MainSettings.hasOwnProperty(item)) {
                    this.#config = MainSettings[item];
                    break;
                }
            }
        }
        get config() { return this.#config; }
        merge(target) { return Object.assign(target, this.#config || {}); }
    };
    `, ctx);
    s.storyCards.push({ title: "Old Dock", keys: "old dock", type: "Location", entry: "A foggy pier.", description: "" });
    s.InnerEntity("context");

    // 1. Non-person & possessive place filter skips "Garrick's Tavern" & Location "Old Dock"
    s.history = [{ text: "You walk past Garrick's Tavern and Old Dock.", type: "story" }];
    s.text = "Recent Story:\nYou walk past Garrick's Tavern and Old Dock.";
    s.InnerEntity("context");
    if (String(s.state.InnerSelf.agent || "").trim()) {
        throw new Error(`Expected non-person/possessive places filtered out, got: ${s.state.InnerSelf.agent}`);
    }
    // Explicit /ie --add overrides filter
    s.storyCards.push({ title: "Garrick's Tavern", keys: "tavern", type: "Location", entry: "Sentient tavern.", description: "" });
    s.text = '/ie --add "Garrick\'s Tavern" --think';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    s.text = "Recent Story:\nYou walk past Garrick's Tavern.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Garrick's Tavern") {
        throw new Error(`Expected explicit /ie --add to override person filter, got: ${s.state.InnerSelf.agent}`);
    }
    s.state.InnerSelf.forceAgent = "";
    s.state.InnerSelf.pendingForce = null;

    // 2. Repeated-motif detector: sole looping NPC still triggers; prompt includes Avoid repeating
    s.storyCards.push({
        title: "Elena", keys: JSON.stringify({ agent: "Elena" }), type: "Brain", entry: "// init",
        description: JSON.stringify({ k1: "She adjusts her silver locket nervously.", k2: "Her fingers touch the silver locket again." })
    });
    s.history = [{ text: "Elena looks out the window.", type: "story" }];
    s.text = "Recent Story:\nElena looks out the window.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Elena") {
        throw new Error(`Expected sole looping NPC Elena to still trigger, got: ${s.state.InnerSelf.agent}`);
    }
    const taskCard = s.storyCards.find(c => c.type === "SysTask" && /Inner Entity Task/i.test(c.title));
    if (!taskCard || !taskCard.entry.includes("Avoid repeating:")) {
        throw new Error(`Expected Avoid repeating hint in SysTask card, got: ${taskCard?.entry}`);
    }

    // 3. Low response-length short-reply mode
    s.info.maxTokens = 120;
    s.text = "Recent Story:\nElena looks out the window.";
    s.InnerEntity("context");
    const shortCard = s.storyCards.find(c => c.type === "SysTask" && /Inner Entity Task/i.test(c.title));
    if (!shortCard || !shortCard.entry.includes("One brief sentence") || !shortCard.entry.includes("## SHARED RULES")) {
        throw new Error(`Expected short-reply prompt with anchors, got: ${shortCard?.entry}`);
    }
    delete s.info.maxTokens;

    // 4. 1-turn Brain card edit hold
    const elenaBrain = s.storyCards.find(c => String(c.type).toLowerCase() === "brain" && String(c.title).includes("Elena"));
    if (!elenaBrain) throw new Error("Expected Elena Brain card to exist");
    elenaBrain.description = JSON.stringify({ k1: "Manually edited thought.", k2: "Kept by user." });
    s.history.push({ text: "Elena nods.", type: "story" });
    s.text = "Recent Story:\nElena nods.";
    s.InnerEntity("context");
    s.text = "(new_key = `Should be held for one turn.`) Elena smiles.";
    s.InnerEntity("output");
    if (!elenaBrain.description.includes("Manually edited thought.")) {
        throw new Error(`Expected manual Brain edit held for 1 turn, got: ${elenaBrain.description}`);
    }
    // Next turn resumes normal Brain writes
    s.history.push({ text: "Elena opens the ledger.", type: "story" });
    s.text = "Recent Story:\nElena opens the ledger.";
    s.InnerEntity("context");
    s.text = "(ledger_clue = `The numbers do not add up.`) Elena frowns.";
    s.InnerEntity("output");
    if (!elenaBrain.description.includes("ledger_clue")) {
        throw new Error(`Expected Brain writes to resume on following turn, got: ${elenaBrain.description}`);
    }

    // 5. Consecutive Retry >100 history turns preserves IS.pendingForce
    for (let i = 0; i < 110; i++) s.history.push({ text: `Turn ${i} filler prose.`, type: "story" });
    s.text = '/ie --think "Marcus"';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    // Retry 1
    s.text = "Recent Story:\nMarcus waits.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Marcus") {
        throw new Error(`Expected Retry 1 to trigger Marcus, got: ${s.state.InnerSelf.agent}`);
    }
    // Retry 2 (same historyHash, no output committed)
    s.text = "Recent Story:\nMarcus waits.";
    s.InnerEntity("context");
    if (s.state.InnerSelf.agent !== "Marcus") {
        throw new Error(`Expected Retry 2 past 100 turns to preserve Marcus via pendingForce, got: ${s.state.InnerSelf.agent}`);
    }

    console.log("   ✔ Person filter, motif loop, short-reply mode, 1-turn edit hold, & Retry >100 verified");
}

// =========================================================================
// Test 10: Plot Essentials (PE) /ie --add & --force (-f)
// =========================================================================
{
    console.log("[Test 10] Testing /ie --add Plot Essentials lookup & --force (-f)...");
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    s.state.memory = {
        context: "Élodie is a quiet archivist at the Athenaeum.\nDr. House runs the clinic.\n{Joe: Veteran mechanic at the yard.}"
    };
    s.InnerEntity("context");

    // 1. Missing from both Story Cards and PE -> refused cleanly
    s.text = '/ie -a "Ghost"';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes('/IE add -> No Story Card found for "Ghost"')) {
        throw new Error(`Expected missing-card rejection for Ghost, got: ${s.text}`);
    }

    // 2. Non-ASCII name in PE ("Élodie") -> succeeds without Story Card
    s.text = '/ie -a "Élodie"';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes('/IE add -> Added "Élodie"')) {
        throw new Error(`Expected PE match to add Élodie, got: ${s.text}`);
    }

    // 3. Punctuated name in PE ("Dr. House") -> succeeds without Story Card
    s.text = '/ie -a "Dr. House"';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes('/IE add -> Added "Dr. House"')) {
        throw new Error(`Expected PE match to add Dr. House, got: ${s.text}`);
    }

    // 3b. Containerized single-line PE entry ("{Joe: ...}") -> succeeds without Story Card
    s.text = '/ie -a "Joe"';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes('/IE add -> Added "Joe"')) {
        throw new Error(`Expected containerized PE match to add Joe, got: ${s.text}`);
    }

    // 4. --force (-f) adds NPC even when absent from both Story Cards and PE
    s.text = '/ie -a "Vesper" -f';
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes('/IE add -> Added "Vesper"')) {
        throw new Error(`Expected -f/--force to add Vesper, got: ${s.text}`);
    }

    console.log("   ✔ /ie --add Plot Essentials lookup & --force (-f) verified");
}

// ----------------------------------------------------------------------------
// Test 11: [OOC: ...] / (OOC: ...) / OOC: stripping & /ie --ooc [on|off]
// ----------------------------------------------------------------------------
{
    console.log("\n[Test 11] Testing OOC block filtering & /ie --ooc [on|off]...");
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    vm.runInContext(`
    globalThis.MainSettings = class MainSettings {
        static InnerEntity = {
            IMPORTANT_SCENARIO_CHARACTERS: "Elena",
            THOUGHT_FORMATION_CHANCE_PER_TURN: 100,
            IS_THOUGHT_CHANCE_HALF_FOR_DO_SAY_STORY: false
        };
        static InnerSelf = MainSettings.InnerEntity;
        #config;
        constructor(...scripts) {
            if (scripts.some(k => MainSettings[k])) {
                this.#config = MainSettings[scripts.find(k => MainSettings[k])];
            }
        }
        merge(obj) { Object.assign(obj, this.#config || {}); }
    };`, ctx);

    // OOC mentions of Elena must NOT trigger a thought when ignoreOocBlocks is On (default)
    s.history = [
        { text: "[OOC: Keep Elena off-screen for a bit.]", type: "story" },
        { text: "(OOB: Focus on the dockyard instead of Elena.)", type: "story" },
        { text: "OOC: Elena will arrive later.\nThe rain fell over the empty pier.", type: "story" }
    ];
    s.text = "World Lore:\nRecent Story:\nThe rain fell over the empty pier.";
    s.InnerEntity("context");
    if (s.text.includes("Elena")) {
        throw new Error(`Expected OOC mentions of Elena to be ignored, got: ${s.text}`);
    }

    // /ie --ooc off enables OOC mentions to trigger lookback
    s.text = "/ie --ooc off";
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("Ignore OOC blocks in trigger scan: Off")) {
        throw new Error(`Expected --ooc off confirmation, got: ${s.text}`);
    }
    s.text = "World Lore:\nRecent Story:\nThe rain fell over the empty pier.";
    s.InnerEntity("context");
    if (!s.text.includes("Elena")) {
        throw new Error(`With --ooc off, Elena in OOC block should trigger lookback, got: ${s.text}`);
    }

    // /ie --ooc on restores OOC filtering
    s.text = "/ie --ooc on";
    s.InnerEntity("input");
    s.text = "";
    s.InnerEntity("output");
    if (!s.text.includes("Ignore OOC blocks in trigger scan: On")) {
        throw new Error(`Expected --ooc on confirmation, got: ${s.text}`);
    }
    console.log("   ✔ OOC block filtering & /ie --ooc [on|off] verified");
}

// ----------------------------------------------------------------------------
// SUITE: Inner Entity [OFF] / [ON] Title Toggle & Archive Exclusion
// ----------------------------------------------------------------------------
console.log(`\n==================================================================`);
console.log(`  SUITE: [OFF] / [ON] Title Toggle & Archive Exclusion`);
console.log(`==================================================================`);
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    s.storyCards.push({ type: "Person", title: "Elena", keys: "Elena", entry: "An archer.", description: "" });
    s.storyCards.push({ type: "Archive", title: "Orig: OldHero", keys: "", entry: "Archived.", description: "{orig_type: Person}" });
    s.history = [{ text: "Elena draws her bow.", type: "story" }];

    // Boot turn creates Inner Entity [ON]
    s.text = "Recent Story:\nElena draws her bow.";
    s.InnerEntity("context");
    const cfg = s.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    if (!cfg || cfg.title !== "Inner Entity [ON]") {
        throw new Error(`Expected Inner Entity [ON] card, got: ${cfg && cfg.title}`);
    }

    // Rename title to [OFF] (without editing entry) and queue a stale agent
    cfg.title = "Inner Entity [OFF]";
    s.state.InnerSelf.agent = "Elena";
    s.state.InnerSelf.forceAgent = "Elena";
    s.text = "Elena draws her bow.";
    s.InnerEntity("input");
    if (s.state.InnerSelf.agent !== "" || s.state.InnerSelf.forceAgent !== "") {
        throw new Error("Expected [OFF] title to clear stale IS.agent / IS.forceAgent on input");
    }
    s.text = "Recent Story:\nElena draws her bow.";
    s.InnerEntity("context");
    if (cfg.title !== "Inner Entity [OFF]" || !cfg.entry.includes("> Enable Inner Self: false")) {
        throw new Error(`Expected [OFF] title toggle synced to entry, got title=${cfg.title}\n${cfg.entry}`);
    }

    // Rename title back to [ON] re-enables IE
    cfg.title = "Inner Entity [ON]";
    s.text = "Recent Story:\nElena draws her bow.";
    s.InnerEntity("context");
    if (cfg.title !== "Inner Entity [ON]" || !cfg.entry.includes("> Enable Inner Self: true")) {
        throw new Error(`Expected [ON] title toggle to re-enable IE, got title=${cfg.title}\n${cfg.entry}`);
    }

    // Explicit CLI --off / --disable / --on / --enable sync both title & entry and clear stale thoughts
    const runIeCmd = (cmd) => {
        s.text = cmd;
        s.InnerEntity("input");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };
    s.state.InnerSelf.agent = "Elena";
    s.state.InnerSelf.forceAgent = "Elena";
    let cliOut = runIeCmd("/ie --off");
    if (!cliOut.includes("now [OFF]") || cfg.title !== "Inner Entity [OFF]" || !cfg.entry.includes("> Enable Inner Self: false")) {
        throw new Error(`Expected /ie --off to disable & sync card, got: ${cliOut} / ${cfg.title}`);
    }
    if (s.state.InnerSelf.agent !== "" || s.state.InnerSelf.forceAgent !== "") {
        throw new Error("Expected /ie --off to clear stale IS.agent / IS.forceAgent");
    }
    cliOut = runIeCmd("/ie --enable");
    if (!cliOut.includes("now [ON]") || cfg.title !== "Inner Entity [ON]" || !cfg.entry.includes("> Enable Inner Self: true")) {
        throw new Error(`Expected /ie --enable to enable & sync card, got: ${cliOut} / ${cfg.title}`);
    }
    cliOut = runIeCmd("/ie --disable");
    if (!cliOut.includes("now [OFF]") || cfg.title !== "Inner Entity [OFF]") {
        throw new Error(`Expected /ie --disable alias to work, got: ${cliOut}`);
    }
    cliOut = runIeCmd("/ie --on");
    if (!cliOut.includes("now [ON]") || cfg.title !== "Inner Entity [ON]") {
        throw new Error(`Expected /ie --on to re-enable, got: ${cliOut}`);
    }
    console.log("   ✔ Inner Entity [OFF]/[ON] title toggle, CLI --on/--off/--enable/--disable, stale thought clear & Archive exclusion verified");
}

// =========================================================================
// SUITE: Canonical /inner-entity & runtime --alias (without breaking --aliases)
// =========================================================================
{
    const { sandbox: s, ctx } = createMockAIDContext();
    const libCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");
    vm.runInContext(libCode, ctx);
    const runIeCmd = (cmd) => {
        s.info.actionCount++;
        s.text = cmd;
        s.InnerEntity("input");
        s.text = "";
        s.InnerEntity("output");
        return s.text;
    };
    const setOut = runIeCmd("/inner-entity --alias mind");
    if (!setOut.includes("Active alias set to /mind")) {
        throw new Error(`Expected /mind alias confirmation, got: ${setOut}`);
    }
    const mindInfo = runIeCmd("/mind -i");
    if (!mindInfo.includes("Inner Entity") && !mindInfo.includes("/IE")) {
        throw new Error(`Expected /mind -i diagnostics, got: ${mindInfo}`);
    }
    // Verify --aliases (plural) is NOT hijacked by --alias (singular)
    const pluralOut = runIeCmd("/mind --aliases off");
    if (!/alias/i.test(pluralOut) || pluralOut.includes("Invalid alias")) {
        throw new Error(`Expected --aliases off to toggle character alias parsing, got: ${pluralOut}`);
    }
    const rstOut = runIeCmd("/inner-entity --alias reset");
    if (!rstOut.includes("Reset aliases to default: /ie, /is")) {
        throw new Error(`Expected reset confirmation, got: ${rstOut}`);
    }
    const ieInfo = runIeCmd("/ie -v");
    if (!ieInfo.includes("/IE version")) {
        throw new Error(`Expected /ie restored after reset, got: ${ieInfo}`);
    }
    console.log("   ✔ Canonical /inner-entity, runtime --alias <name|reset>, and --aliases preservation verified");
}

console.log(`\n==================================================================`);
console.log(`  🎉 ALL UNIT TEST SUITES PASSED CLEANLY! (100% SUCCESS)`);
console.log(`==================================================================\n`);
