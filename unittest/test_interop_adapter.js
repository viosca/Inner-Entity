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

// ----------------------------------------------------------------------------
// 8. BONDS Realistic Multi-Turn Lifecycle (EC + IE + Hand-over: bonds)
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Marcus"]),
        makeHandoverCard("bonds", {
            v: 1,
            turn: 10,
            people: [{ name: "Seraphina", aliases: ["Sera"], caps: ["Lady Sera"] }],
            lines: {
                Seraphina: "Bond: Trustworthy ally (Affection: Warm); open to confiding."
            },
            compact: true,
            scene: ["Seraphina"]
        }),
        { title: "Bonds Config", keys: "bonds_cfg", type: "class", entry: "", description: "" }
    ];
    const ecSlot = fs.existsSync(ecLibPath)
        ? createSlotVM({ storyCards: cards, info: { maxChars: 64000, actionCount: 10 }, history: [{ text: "Lady Sera lowered her hood.", type: "story" }], state: {}, log: () => {} })
        : null;
    if (ecSlot) vm.runInContext(fs.readFileSync(ecLibPath, "utf8"), ecSlot.ctx);

    const ieSlot = bootIE(cards, {
        actionCount: 10,
        history: [{ text: "Lady Sera lowered her hood.", type: "story" }]
    });

    const ctxText = runIE(ieSlot.sandbox, "context", "Lady Sera lowered her hood.", false);
    assert(ctxText.includes("Seraphina"), "BONDS: IE must select Seraphina via cap 'Lady Sera'");
    assert(ctxText.includes("Bond: Trustworthy ally Affection: Warm; open to confiding."), "BONDS: promptHint must be injected");

    const handout = cards.find(c => c.title === "Inner Self Hand-out");
    assert(handout, "BONDS: Hand-out card must exist");
    assert.strictEqual(JSON.parse(handout.description.slice(handout.description.indexOf("{"))).asked, "Seraphina");

    const bondsMixedOut = [
        `(bond = "Seraphina's trust deepens (+1)")`,
        `{bond: Seraphina | +1 warm}`,
        `{bondscene: quiet_understanding}`,
        `(guard = \`I can finally let my guard down around You.\`)`,
        `Lady Sera offered a faint, genuine smile.`
    ].join("\n");

    let out = bondsMixedOut;
    if (ecSlot) {
        ecSlot.sandbox.text = out;
        out = ecSlot.sandbox.AutoCards("output", out) ?? ecSlot.sandbox.text;
    }
    out = runIE(ieSlot.sandbox, "output", out);

    assert(out.includes(`(bond = "Seraphina's trust deepens (+1)")`), "BONDS: (bond = ...) must survive EC + IE");
    assert(out.includes(`{bond: Seraphina | +1 warm}`), "BONDS: {bond: ...} must survive EC + IE");
    assert(out.includes(`{bondscene: quiet_understanding}`), "BONDS: {bondscene: ...} with underscore must survive EC + IE");
    assert(!out.includes("guard ="), "BONDS: IE thought block must still be deblocked");
    assert(cards.some(c => /Seraphina/i.test(c.title || "") && /let my guard down/.test(c.description || "")), "BONDS: IE thought must be stored");

    // Turn 11: BONDS asserts holdTurn
    const handoverCard = cards.find(c => /Hand-over:\s*bonds/i.test(c.title || ""));
    handoverCard.description = `// Hand-over\n${JSON.stringify({ v: 1, turn: 11, holdTurn: 11, people: [{ name: "Seraphina" }] })}`;
    ieSlot.info.actionCount = 11;
    const heldCtx = runIE(ieSlot.sandbox, "context", "Lady Sera waited.", false);
    assert(!heldCtx.includes("THIS TURN'S THOUGHT"), "BONDS: holdTurn must pause IE on milestone turn");
    const heldOut = runIE(ieSlot.sandbox, "output", `(bond = "Milestone reached")\nLady Sera waited.`);
    assert(heldOut.includes(`(bond = "Milestone reached")`), "BONDS: held onOutput must pass through untouched");
    console.log("   ✔ 8. BONDS multi-turn lifecycle (people/caps/lines, output tags, holdTurn) verified");
}

// ----------------------------------------------------------------------------
// 9. NEMESIS Realistic Multi-Turn Lifecycle (EC + IE + Hand-over: neme.sys)
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Marcus"]),
        makeHandoverCard("neme.sys", {
            v: 1,
            turn: 12,
            people: [{ name: "Kaelen", aliases: ["The Raven"] }],
            quiet: ["Marcus"],
            lines: {
                Kaelen: "Rivalry active: nursing a grudge from the dockside ambush."
            }
        }),
        { title: "Configure Nemesis", keys: "nemesis_cfg", type: "class", entry: "", description: "" }
    ];
    const ecSlot = fs.existsSync(ecLibPath)
        ? createSlotVM({ storyCards: cards, info: { maxChars: 64000, actionCount: 12 }, history: [{ text: "Marcus watched The Raven step from the alley.", type: "story" }], state: {}, log: () => {} })
        : null;
    if (ecSlot) vm.runInContext(fs.readFileSync(ecLibPath, "utf8"), ecSlot.ctx);

    const ieSlot = bootIE(cards, {
        actionCount: 12,
        history: [{ text: "Marcus watched The Raven step from the alley.", type: "story" }]
    });

    const ctxText = runIE(ieSlot.sandbox, "context", "Marcus watched The Raven step from the alley.", false);
    assert(ctxText.includes("Kaelen"), "NEMESIS: Kaelen must be selected while Marcus is quiet");
    assert(ctxText.includes("Rivalry active: nursing a grudge"), "NEMESIS: rivalry hint must be injected");

    const nemesisOut = [
        `NEMESIS RECORD BEGIN`,
        `status: wounded_shoulder`,
        `gives_way: firm`,
        `drive: avenge_ambush`,
        `urgency: high`,
        `NEMESIS RECORD END`,
        `<<NEMESIS>>`,
        `capabilities: shadow_step`,
        `<</NEMESIS>>`,
        `(stance = \`I will settle the score tonight.\`)`,
        `The Raven drew twin daggers.`
    ].join("\n");

    let out = nemesisOut;
    if (ecSlot) {
        ecSlot.sandbox.text = out;
        out = ecSlot.sandbox.AutoCards("output", out) ?? ecSlot.sandbox.text;
    }
    out = runIE(ieSlot.sandbox, "output", out);

    assert(out.includes("NEMESIS RECORD BEGIN") && out.includes("NEMESIS RECORD END"), "NEMESIS: RECORD block must survive");
    assert(out.includes("status: wounded_shoulder") && out.includes("drive: avenge_ambush"), "NEMESIS: underscore fields must survive");
    assert(out.includes("<<NEMESIS>>") && out.includes("capabilities: shadow_step") && out.includes("<</NEMESIS>>"), "NEMESIS: <<NEMESIS>> block must survive");
    assert(!out.includes("stance ="), "NEMESIS: IE thought must still be deblocked");
    assert(cards.some(c => /Kaelen/i.test(c.title || "") && /settle the score/.test(c.description || "")), "NEMESIS: IE thought must be stored");
    assert(!cards.some(c => /Kaelen/i.test(c.title || "") && /\b(?:status|drive|urgency|gives_way)\b/.test(c.description || "")), "NEMESIS: foreign fields must never enter IE brain");
    console.log("   ✔ 9. NEMESIS multi-turn lifecycle (no standDown with Hand-over, RECORD & <<NEMESIS>> preservation) verified");
}

// ----------------------------------------------------------------------------
// 10. STATS Coexistence (EC + IE preserving _ZY01NMgMZ6g {tag: ...} & {none})
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Elena"]),
        makeHandoverCard("bonds", { v: 1, turn: 14, scene: ["Elena"] })
    ];
    const ecSlot = fs.existsSync(ecLibPath)
        ? createSlotVM({ storyCards: cards, info: { maxChars: 64000, actionCount: 14 }, history: [{ text: "Elena uncorked a vial.", type: "story" }], state: {}, log: () => {} })
        : null;
    if (ecSlot) vm.runInContext(fs.readFileSync(ecLibPath, "utf8"), ecSlot.ctx);

    const ieSlot = bootIE(cards, {
        actionCount: 14,
        history: [{ text: "Elena uncorked a vial.", type: "story" }]
    });

    runIE(ieSlot.sandbox, "context", "Elena uncorked a vial.", false);

    const statsOut = [
        `{use: stamina_potion}`,
        `{new: Marcus 14 12 13 10 11 9}`,
        `{train: blade_work +1}`,
        `{gear: iron_buckler}`,
        `{karma: +2}`,
        `{none}`,
        `(relief = \`That draught steadied my hands.\`)`,
        `Elena sheathed her dagger.`
    ].join("\n");

    let out = statsOut;
    if (ecSlot) {
        ecSlot.sandbox.text = out;
        out = ecSlot.sandbox.AutoCards("output", out) ?? ecSlot.sandbox.text;
    }
    out = runIE(ieSlot.sandbox, "output", out);

    for (const expected of [
        "{use: stamina_potion}",
        "{new: Marcus 14 12 13 10 11 9}",
        "{train: blade_work +1}",
        "{gear: iron_buckler}",
        "{karma: +2}",
        "{none}"
    ]) {
        assert(out.includes(expected), `STATS: '${expected}' must survive EC + IE onOutput verbatim`);
    }
    assert(!out.includes("relief ="), "STATS: IE thought must still be deblocked");
    assert(cards.some(c => /Elena/i.test(c.title || "") && /steadied my hands/.test(c.description || "")), "STATS: IE thought must be stored");
    console.log("   ✔ 10. STATS coexistence ({use/new/train/gear/karma/none} preservation across EC + IE) verified");
}

// ----------------------------------------------------------------------------
// 11. Bonds v2 Decoupled Coexistence & Generic Sibling Task Yield
// ----------------------------------------------------------------------------
{
    const cards = [
        makeConfigCard(["Elena"]),
        { title: "Bonds Settings", keys: "bonds_settings_do_not_edit", type: "Bonds", entry: "Inner Self bridge: true", description: "" },
        { title: "Bond: Elena", keys: "elena", type: "Bonds", entry: "> Name: Elena", description: "" }
    ];
    const { sandbox } = bootIE(cards, {
        actionCount: 6,
        history: [{ text: "Elena smiled across the table.", type: "story" }]
    });
    // Bonds Settings (v2, no bundled IS) must NOT trigger legacy standDown!
    const ctxNormal = runIE(sandbox, "context", "Elena smiled across the table.", false);
    assert(ctxNormal.includes("<SYSTEM>"), "Bonds v2 (Bonds Settings) must NOT trigger IE standDown");

    // Active Bonds Task (do not edit) or generic Peer Task must yield IE turn
    cards.push({
        title: "Bonds Task (do not edit)",
        keys: "{bonds:task},the,a",
        type: "Bonds",
        entry: "BONDS SCENE RULING: Assess Elena",
        description: ""
    });
    const ctxYield = runIE(sandbox, "context", "Elena smiled across the table.", false);
    assert(!ctxYield.includes("<SYSTEM>"), "Active Bonds Task (do not edit) must yield IE thought generation");

    // Standby task ([continue-standby]) must NOT yield IE turn
    cards[cards.length - 1].description = "[continue-standby]";
    const ctxResume = runIE(sandbox, "context", "Elena smiled across the table.", false);
    assert(ctxResume.includes("<SYSTEM>"), "IE must resume when sibling task has [continue-standby]");

    // Normal user lore/quest card ending in 'Task' must NOT yield IE turn
    const guildTaskAdapter = sandbox._ieInteropAdapters.find(a => a.id === "handover-adapter");
    assert.strictEqual(
        guildTaskAdapter.collect({
            storyCards: [{ title: "The Guild Task", keys: "guild", type: "quest", entry: "Deliver the sealed parcel before midnight.", description: "" }],
            turn: 6
        }).yieldTurn,
        false,
        "Normal user lore/quest card ending in 'Task' must NOT trigger yieldTurn"
    );

    // Neme.sys v2 + Mundus + Stats + Return by Death cards must be protected and Neme.sys Settings must NOT trigger legacy standDown
    const adapter = sandbox._ieInteropAdapters.find(a => a.id === "handover-adapter");
    assert(adapter, "handover-adapter must be registered");
    const collected = adapter.collect({
        storyCards: [
            ...cards,
            { title: "Neme.sys Settings", keys: "nemesys_settings", type: "Nemesis", entry: "", description: "" },
            { title: "Nemesis Roster", keys: "nemesis_roster", type: "Nemesis", entry: "", description: "" },
            { title: "Nemesis: Malakor", keys: "malakor", type: "Nemesis", entry: "", description: "" }
        ],
        turn: 6
    });
    assert.strictEqual(collected.standDown, false, "Neme.sys Settings + Bonds Settings must NOT trigger legacy IE standDown");
    for (const title of [
        "Bonds Settings", "Bond: Elena", "Bonds Task (do not edit)",
        "Neme.sys Settings", "Neme.sys Task (do not edit)", "Nemesis: Malakor", "Nemesis Roster",
        "Mundus: World", "Stats: Karma and Renown", "Return by Death", "Current Loop",
        "Peer Settings", "Peer Task (do not edit)"
    ]) {
        assert(
            collected.protectedCardTitleMatchers.some(rx => rx.test(title)),
            `Protected card '${title}' must match IE protectedCardTitleMatchers`
        );
    }
    console.log("   ✔ 11. Bonds v2 + Neme.sys v2 decoupled coexistence & generic task yield verified");
}

// ----------------------------------------------------------------------------
// 12. Reordered Multi-VM Waterfall (AM -> IE -> EC & EC -> IE with Bonds v2)
// ----------------------------------------------------------------------------
if (fs.existsSync(ecLibPath) && fs.existsSync(amLibPath)) {
    const amCode = fs.readFileSync(amLibPath, "utf8");
    const ecCode = fs.readFileSync(ecLibPath, "utf8");

    for (const order of [["AM", "IE", "EC"], ["IE", "EC", "AM"]]) {
        const sharedCards = [
            { title: "Bonds Settings", keys: "bonds_settings_do_not_edit", type: "Bonds", entry: "Inner Self bridge: true", description: "" },
            { title: "Bond: Elena", keys: "elena", type: "Bonds", entry: "> Name: Elena", description: "" },
            makeHandoverCard("bonds", { v: 1, turn: 4, people: [{ name: "Elena" }] })
        ];
        const sharedHistory = [{ text: "Elena smiled across the hall.", type: "story" }];
        const sharedInfo = { maxChars: 64000, actionCount: 4, useCacheEfficient: false };

        const slots = {
            AM: { vm: createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} }), fn: "AID.hook" },
            IE: { vm: createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} }), fn: "InnerEntity" },
            EC: { vm: createSlotVM({ storyCards: sharedCards, info: sharedInfo, history: sharedHistory, state: {}, log: () => {} }), fn: "AutoCards" }
        };
        vm.runInContext(amCode, slots.AM.vm.ctx);
        vm.runInContext(ieCode, slots.IE.vm.ctx);
        vm.runInContext(ecCode, slots.EC.vm.ctx);

        const run = (key, hook, txt, stp = false) => {
            const { vm: s, fn } = slots[key];
            s.sandbox.text = txt;
            if (hook === "context") s.sandbox.stop = stp;
            const r = fn === "AID.hook" ? s.sandbox.AID.hook(hook, txt, stp) : s.sandbox[fn](hook, txt, stp);
            if (hook === "context") return Array.isArray(r) ? r : [s.sandbox.text, s.sandbox.stop];
            return r !== undefined ? r : s.sandbox.text;
        };

        let t = "Elena smiled across the hall.";
        for (const k of order) t = run(k, "input", t);
        let stop = false;
        for (const k of order) [t, stop] = run(k, "context", t, stop);
        let out = `(bond = "Elena trusts you.")\nElena nodded.`;
        for (const k of order) out = run(k, "output", out);

        assert(out.includes(`(bond = "Elena trusts you.")`), `${order.join("->")}: must preserve foreign bond output`);
        assert(out.includes("Elena nodded."), `${order.join("->")}: must preserve story prose`);
        assert(sharedCards.some(c => c.title === "Inner Self Hand-out"), `${order.join("->")}: must emit Hand-out`);
    }
    console.log("   ✔ 12. Reordered multi-VM waterfalls (AM -> IE -> EC & IE -> EC -> AM) with Bonds v2 verified");
}

// ----------------------------------------------------------------------------
// 13. Dec 20 Mind-Engine Stand-Down (Inner Self Settings / Animus Settings) & Titles
// ----------------------------------------------------------------------------
{
    for (const cfgTitle of ["Inner Self Settings", "Animus Settings"]) {
        const cards = [
            makeConfigCard(["Elena"]),
            { title: cfgTitle, keys: "ext_mind_cfg", type: "class", entry: "", description: "" }
        ];
        const { sandbox } = bootIE(cards, {
            actionCount: 6,
            history: [{ text: "Elena looked around.", type: "story" }]
        });
        const ctxText = runIE(sandbox, "context", "Elena looked around.", false);
        assert(!ctxText.includes("<SYSTEM>"), `${cfgTitle} must trigger IE standDown`);

        runIE(sandbox, "input", "/ie -i");
        const outCmd = runIE(sandbox, "output", " ");
        assert(outCmd.includes("Standing down"), `/ie -i must report stand-down when ${cfgTitle} is present`);
    }

    const adapter = bootIE([makeConfigCard(["Elena"])]).sandbox._interopAdapters.find(a => a.id === "handover-adapter");
    assert(adapter, "handover-adapter must be registered");
    const collected = adapter.collect({ storyCards: [], turn: 6 });
    for (const title of [
        "Mind: Elena", "Atlas: World", "Territory: West", "Faction: Rebels",
        "Loop Settings", "Secrets Bridge", "Deadlines Bridge", "Time Loop Bridge",
        "Current Territory", "Your Realm", "Active Secrets", "Active Deadlines",
        "Inner Self Settings"
    ]) {
        assert(
            collected.protectedCardTitleMatchers.some(rx => rx.test(title)),
            `Dec 20 card '${title}' must match IE protectedCardTitleMatchers`
        );
    }
    console.log("   ✔ 13. Dec 20 Mind-Engine standDown (Inner Self v4 / Animus v2) & protected titles verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY INTEROP ADAPTER TESTS PASSED (100%)");
console.log("==================================================================");
