#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const { createSlotVM } = require("aid-testlib/unit");

const ROOT_DIR = path.resolve(__dirname, "..");
const LIB_PATH = path.join(ROOT_DIR, "src", "library.js");
const ieCode = fs.readFileSync(LIB_PATH, "utf8");
const ecLibPath = path.resolve(ROOT_DIR, "../Entity-Cards/src/library.js");
const amLibPath = path.resolve(ROOT_DIR, "../aid-modules/library-aid-modules.js");

console.log("==================================================================");
console.log("  TEST SUITE: Inner-Entity Interop Port & HandoverAdapter");
console.log(`  Target: ${LIB_PATH}`);
console.log("==================================================================");

function bootIE(storyCards = [], opts = {}) {
    const info = {
        maxChars: 64000,
        actionCount: opts.actionCount ?? 5,
        useCacheEfficient: Boolean(opts.useCacheEfficient),
        storyModel: { name: "DeepSeek", version: "v3" }
    };
    const history = opts.history || [
        { text: "Elena stepped into the tavern.", type: "story" }
    ];
    const state = opts.state || {};
    const { sandbox, ctx } = createSlotVM({
        storyCards,
        info,
        history,
        state,
        text: opts.text ?? "Elena stepped into the tavern.",
        log: () => {}
    });
    vm.runInContext(ieCode, ctx);
    return { sandbox, ctx, storyCards, info, history, state };
}

function runIE(sandbox, hook, textVal, stopVal = false) {
    sandbox.text = textVal;
    if (hook === "context") sandbox.stop = stopVal;
    sandbox.InnerEntity(hook, textVal, stopVal);
    return sandbox.text;
}

function makeConfigCard(agents = ["Marcus"]) {
    return {
        title: "Inner Entity [ON]",
        keys: "innerself_config",
        type: "SysConfig",
        entry: `=== Inner Entity build Ver.3_2_0 ===
> Allow Inner Self: true
> Max brain size relative to story context: 30%
> Recent turns searched for name triggers: 5
> Visual indicator of current NPC triggers: "🎭"
> Thought formation chance per turn: 100%
> Half thought chance for Do/Say/Story: false
> Brain card notes store brains as JSON: false
> Enable debug mode to see model tasks: false
> Pin this config card near the top: false`,
        description: agents.join("\n")
    };
}

function makeHandoverCard(name, payload) {
    return {
        title: `Inner Self Hand-over: ${name}`,
        keys: `handover_${name}`,
        type: "class",
        entry: "",
        description: `// Hand-over card\n${JSON.stringify(payload)}`
    };
}

// ----------------------------------------------------------------------------
// 1. Generic Interop Port & Error Isolation
// ----------------------------------------------------------------------------
{
    const cards = [makeConfigCard(["Marcus"])];
    const { sandbox } = bootIE(cards, {
        history: [{ text: "Marcus looked across the table.", type: "story" }]
    });
    assert.strictEqual(typeof sandbox.registerInteropAdapter, "function", "registerInteropAdapter must be exported");

    sandbox.registerInteropAdapter({
        id: "broken-adapter",
        collect() {
            throw new Error("boom");
        }
    });
    sandbox.registerInteropAdapter({
        id: "custom-hint",
        collect() {
            return {
                promptHints: new Map([["marcus", "Custom adapter hint (keep clean)."]])
            };
        }
    });

    const ctxText = runIE(sandbox, "context", "Marcus looked across the table.", false);
    assert(ctxText.includes("Custom adapter hint"), "Healthy adapter hint must apply even if another adapter throws");
    console.log("   ✔ 1. registerInteropAdapter & per-adapter error isolation verified");
}

// ----------------------------------------------------------------------------
// 2. HandoverAdapter Inbound: people, retired, quiet, lines, compact, pure Config.get()
// ----------------------------------------------------------------------------
{
    const cfgCard = makeConfigCard(["Marcus", "RetiredNPC"]);
    const initialCfgDesc = cfgCard.description;
    const handover = makeHandoverCard("bonds", {
        v: 1,
        turn: 5,
        people: [
            { name: "Elena", aliases: ["El"], caps: ["Vale"] },
            { name: "RetiredNPC", aliases: [] }
        ],
        retired: ["RetiredNPC"],
        quiet: ["Marcus"],
        noGrowth: ["Elena"],
        lines: {
            Elena: "You currently trust [Player] (cautiously)."
        },
        compact: true,
        scene: ["Elena"]
    });
    const cards = [cfgCard, handover];
    const { sandbox } = bootIE(cards, {
        actionCount: 5,
        history: [{ text: "Marcus and Vale spoke quietly.", type: "story" }]
    });

    const ctxText = runIE(sandbox, "context", "Marcus and Vale spoke quietly.", false);

    assert(ctxText.includes("Elena"), "Ephemeral extraAgent Elena (via cap 'Vale') must be selected while Marcus is quiet");
    assert(ctxText.includes("You currently trust Player cautiously."), "lines[Elena] must be injected with ()[]{} stripped");
    assert(!ctxText.includes("## 2) RENAMING A THOUGHT"), "compact: true must omit renaming/deleting sections");

    assert(!cfgCard.description.includes("Elena"), "Config card must not persist ephemeral Hand-over agent Elena");
    assert(cfgCard.description.includes("Marcus") && cfgCard.description.includes("RetiredNPC"), "Config card must preserve original agents untouched");

    const handout = cards.find(c => c.title === "Inner Self Hand-out");
    assert(handout, "Inner Self Hand-out card must be created when Hand-over card exists");
    const hoJson = JSON.parse(handout.description.slice(handout.description.indexOf("{")));
    assert.strictEqual(hoJson.asked, "Elena", "Hand-out must report asked='Elena'");
    assert.strictEqual(hoJson.turn, 5, "Hand-out must report current turn");
    console.log("   ✔ 2. HandoverAdapter inbound (people/caps/quiet/retired/lines/compact), pure Config, and Hand-out verified");
}

// ----------------------------------------------------------------------------
// 3. HandoverAdapter holdTurn === currentTurn & /ie -i diagnostics during hold
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Elena"]),
        makeHandoverCard("bonds", { v: 1, turn: 5, holdTurn: 5, scene: ["Elena"] })
    ];
    const { sandbox } = bootIE(cards, {
        actionCount: 5,
        useCacheEfficient: true,
        history: [{ text: "Elena smiled.", type: "story" }]
    });

    const inRes = runIE(sandbox, "input", "/ie -i");
    assert(typeof inRes === "string", "/ie -i input hook must run cleanly");
    const outCmd = runIE(sandbox, "output", " ");
    assert(outCmd.includes("Interop: bonds: v1 t5 scene [Elena]"), "/ie -i must display Interop diagnostics during holdTurn");

    const ctxText = runIE(sandbox, "context", "Elena smiled.", false);
    assert(!ctxText.includes("THIS TURN'S THOUGHT"), "holdTurn must suppress thought injection");
    const handout = cards.find(c => c.title === "Inner Self Hand-out");
    const hoJson = JSON.parse(handout.description.slice(handout.description.indexOf("{")));
    assert.strictEqual(hoJson.asked, null, "Hand-out asked must be null on held turn");

    const foreignOut = "(bond = 'Elena warms up')\n_raw_underscore_\nElena smiled.";
    const resOut = runIE(sandbox, "output", foreignOut);
    assert.strictEqual(resOut, foreignOut, "onOutput must pass text untouched during holdTurn");
    console.log("   ✔ 3. holdTurn pauses context & output while keeping /ie -i diagnostics functional");
}

// ----------------------------------------------------------------------------
// 4. Legacy Stand-Down (Bonds Config / Configure Nemesis without Hand-over)
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Elena"]),
        { title: "Bonds Config", keys: "bonds", type: "class", entry: "", description: "" }
    ];
    const { sandbox } = bootIE(cards, {
        actionCount: 5,
        history: [{ text: "Elena waved.", type: "story" }]
    });
    const ctxText = runIE(sandbox, "context", "Elena waved.", false);
    assert(!ctxText.includes("<SYSTEM>"), "Legacy Bonds Config without Hand-over must trigger standDown");
    assert(!cards.some(c => c.title === "Inner Self Hand-out"), "Hand-out must NOT be created when no Hand-over card exists");

    runIE(sandbox, "input", "/ie -i");
    const outCmd = runIE(sandbox, "output", " ");
    assert(outCmd.includes("Standing down"), "/ie -i must report stand-down status");
    console.log("   ✔ 4. Legacy stand-down without Hand-over card verified");
}

// ----------------------------------------------------------------------------
// 5. Output Parser & Sanitizer Protection (BONDs, NEMESIS, STATS, underscores)
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Elena"]),
        makeHandoverCard("neme.sys", { v: 1, turn: 5 }),
        { title: "Configure Nemesis", keys: "nemesis", type: "class", entry: "", description: "" }
    ];
    const { sandbox, state } = bootIE(cards, {
        actionCount: 5,
        history: [{ text: "Elena drew her blade.", type: "story" }]
    });

    runIE(sandbox, "context", "Elena drew her blade.", false);

    const mixedOutput = [
        `(bond = "Elena respects you.")`,
        `(stance = \`I will watch closely.\`)`,
        `{use: iron_sword}`,
        `{none}`,
        `NEMESIS RECORD BEGIN`,
        `status: wounded_arm`,
        `gives_way: firm`,
        `NEMESIS RECORD END`,
        `Elena lowered her guard.`
    ].join("\n");

    const cleaned = runIE(sandbox, "output", mixedOutput);
    assert(cleaned.includes(`(bond = "Elena respects you.")`), "BONDs (bond = ...) must not be deblocked");
    assert(cleaned.includes(`{use: iron_sword}`), "STATS {use: iron_sword} with underscore must be preserved verbatim");
    assert(cleaned.includes(`{none}`), "{none} must be preserved verbatim");
    assert(cleaned.includes(`status: wounded_arm`), "NEMESIS field with underscore must survive replaceAll('_','')");
    assert(cleaned.includes(`gives_way: firm`), "NEMESIS gives_way must survive");
    assert(cleaned.includes(`Elena lowered her guard.`), "Story prose must remain");
    assert(!cleaned.includes(`stance =`), "IE thought (stance = ...) must still be parsed and deblocked");
    assert(cards.some(c => /Elena/i.test(c.title || "") && /I will watch closely\./.test(c.description || "")), "IE thought must be stored in Elena's brain card");
    assert(!cards.some(c => /Elena/i.test(c.title || "") && /\bbond\b\s*:/.test(c.description || "")), "Foreign bond key must never enter agent brain");
    console.log("   ✔ 5. Output parser & sanitizer preserve BONDs, NEMESIS, and STATS syntax verbatim");
}

// ----------------------------------------------------------------------------
// 6. CSCP Forward-Compatible Interop Metadata (cscpInteropAdapter)
// ----------------------------------------------------------------------------
{
    const cards = [makeConfigCard(["Elena"])];
    const { sandbox } = bootIE(cards, {
        actionCount: 7,
        history: [{ text: "Elena nodded.", type: "story" }]
    });
    sandbox.AID_CSCP = {
        read() {
            return {
                modules: {
                    "future-script": {
                        interop: {
                            turnHold: 7,
                            foreignPatterns: ["^FUTURE_TAG:", "[invalid(regex"]
                        }
                    }
                },
                slots: {}
            };
        }
    };
    const ctxText = runIE(sandbox, "context", "Elena nodded.", false);
    assert(!ctxText.includes("<SYSTEM>"), "CSCP interop.turnHold must pause IE thought generation");

    const cards8 = [makeConfigCard(["Elena"])];
    const boot8 = bootIE(cards8, {
        actionCount: 8,
        history: [{ text: "Elena nodded.", type: "story" }]
    });
    boot8.sandbox.AID_CSCP = sandbox.AID_CSCP;
    runIE(boot8.sandbox, "context", "Elena nodded.", false);
    const out8 = runIE(boot8.sandbox, "output", `(plan = \`Stay alert.\`)\nFUTURE_TAG: hp_max=100\nElena nodded.`);
    assert(out8.includes("FUTURE_TAG: hp_max=100"), "CSCP interop.foreignPatterns must preserve lines & underscores safely");
    console.log("   ✔ 6. Forward-compatible CSCP interop metadata (turnHold + foreignPatterns) verified");
}

// ----------------------------------------------------------------------------
// 7. Multi-VM Waterfall Coexistence: AM + EC + IE + Hand-over Card
// ----------------------------------------------------------------------------
if (fs.existsSync(ecLibPath) && fs.existsSync(amLibPath)) {
    const amCode = fs.readFileSync(amLibPath, "utf8");
    const ecCode = fs.readFileSync(ecLibPath, "utf8");
    const sharedCards = [
        makeHandoverCard("bonds", { v: 1, turn: 3, people: [{ name: "Elena" }] })
    ];
    const sharedHistory = [{ text: "Elena entered the hall.", type: "story" }];
    const sharedInfo = { maxChars: 64000, actionCount: 3, useCacheEfficient: false };

    const slotAM = createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} });
    const slotEC = createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} });
    const slotIE = createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} });

    vm.runInContext(amCode, slotAM.ctx);
    vm.runInContext(ecCode, slotEC.ctx);
    vm.runInContext(ieCode, slotIE.ctx);

    const runSlot = (slot, fnName, hook, txt, stp = false) => {
        slot.sandbox.text = txt;
        if (hook === "context") slot.sandbox.stop = stp;
        const r = fnName === "AID.hook" ? slot.sandbox.AID.hook(hook, txt, stp) : slot.sandbox[fnName](hook, txt, stp);
        if (hook === "context") {
            return Array.isArray(r) ? r : [slot.sandbox.text, slot.sandbox.stop];
        }
        return r !== undefined ? r : slot.sandbox.text;
    };

    let t = "Elena entered the hall.";
    t = runSlot(slotAM, "AID.hook", "input", t);
    t = runSlot(slotEC, "AutoCards", "input", t);
    t = runSlot(slotIE, "InnerEntity", "input", t);

    let stop = false;
    [t, stop] = runSlot(slotAM, "AID.hook", "context", t, stop);
    [t, stop] = runSlot(slotEC, "AutoCards", "context", t, stop);
    [t, stop] = runSlot(slotIE, "InnerEntity", "context", t, stop);

    assert(sharedCards.some(c => c.title === "Inner Self Hand-out"), "Multi-VM waterfall must emit Inner Self Hand-out");

    const rawOut = `{bond: Elena trusts you}\nElena bowed.`;
    let out = runSlot(slotAM, "AID.hook", "output", rawOut);
    out = runSlot(slotEC, "AutoCards", "output", out);
    out = runSlot(slotIE, "InnerEntity", "output", out);
    assert(out.includes("{bond: Elena trusts you}"), "Multi-VM EC + IE output waterfall must preserve foreign tags");
    assert(out.includes("Elena bowed."), "Multi-VM output waterfall must preserve story prose");
    console.log("   ✔ 7. Multi-VM waterfall (AM -> EC -> IE + Hand-over) coexistence verified");
} else {
    console.log("   - 7. Skipped Multi-VM (Entity-Cards or aid-modules artifact not found)");
}

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY INTEROP ADAPTER TESTS PASSED (100%)");
console.log("==================================================================");
