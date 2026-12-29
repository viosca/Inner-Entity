#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const { createSlotVM: createAidSlotVM } = require("aid-testlib/unit");

const ROOT_DIR = path.resolve(__dirname, "..");
const AM_LIB_PATH = path.resolve(ROOT_DIR, "../aid-modules/library-aid-modules.js");
const EC_LIB_PATH = path.resolve(ROOT_DIR, "../Entity-Cards/src/library.js");
const IE_LIB_PATH = path.join(ROOT_DIR, "src", "library.js");

const amCode = fs.readFileSync(AM_LIB_PATH, "utf8");
const ecCode = fs.readFileSync(EC_LIB_PATH, "utf8");
const ieCode = fs.readFileSync(IE_LIB_PATH, "utf8");

console.log("==================================================================");
console.log("  TEST SUITE: Multi-VM Dictionary Packs (AM + EC + IE + SysDict)");
console.log("==================================================================");

const createSlotVM = (storyCards, info, history, state = {}) =>
    createAidSlotVM({ storyCards, info, history, state, log: () => {} });

const FANTASY_CARD = {
    type: "SysDict",
    title: "Dict Pack: genre-fantasy [ON]",
    keys: "",
    entry: "id: genre-fantasy\nversion: 1.0.0\nlang: *\npriority: 50\nmode: merge",
    description: [
        "common.venues:",
        "  + guildhall",
        "ec.banned_entities:",
        "  + goblin",
        "  - dragon",
        "ie.scene_depart_verbs:",
        "  + teleports"
    ].join("\n")
};

function runWaterfallHook(slots, phase, text, stop = false) {
    let curText = text;
    let curStop = stop;
    for (const s of slots) {
        if (s.kind === "am") {
            if (phase === "context") {
                const res = vm.runInContext(`AID.hook("context", ${JSON.stringify(curText)}, ${Boolean(curStop)})`, s.ctx);
                curText = res[0];
                curStop = res[1];
            } else {
                curText = vm.runInContext(`AID.hook(${JSON.stringify(phase)}, ${JSON.stringify(curText)})`, s.ctx);
            }
        } else if (s.kind === "ec") {
            if (phase === "context") {
                const res = vm.runInContext(`AutoCards("context", ${JSON.stringify(curText)}, ${Boolean(curStop)})`, s.ctx);
                curText = res[0];
                curStop = res[1];
            } else {
                curText = vm.runInContext(`AutoCards(${JSON.stringify(phase)}, ${JSON.stringify(curText)})`, s.ctx);
            }
        } else if (s.kind === "ie") {
            s.sandbox.text = curText;
            s.sandbox.stop = curStop;
            s.sandbox.InnerEntity(phase);
            curText = s.sandbox.text;
            curStop = s.sandbox.stop;
        }
    }
    return { text: curText, stop: curStop };
}

// ----------------------------------------------------------------------------
// 1. Multi-VM Diagnostics & SysDict Protection
// ----------------------------------------------------------------------------
{
    const cards = [{ ...FANTASY_CARD }];
    const sharedInfo = { actionCount: 1, maxChars: 4000 };
    const sharedHistory = [{ type: "story", text: "You enter the tavern." }];

    const s1 = { kind: "am", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    const s2 = { kind: "ec", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    const s3 = { kind: "ie", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    vm.runInContext(amCode, s1.ctx);
    vm.runInContext(ecCode, s2.ctx);
    vm.runInContext(ieCode, s3.ctx);

    // /aid-modules -v
    let r = runWaterfallHook([s1, s2, s3], "input", "/aid-modules -v");
    r = runWaterfallHook([s1, s2, s3], "output", "");
    assert(r.text.includes("Dictionary Packs"), "/aid-modules -v includes Dictionary Packs section");
    assert(r.text.includes("genre-fantasy"), "/aid-modules -v lists genre-fantasy");

    // /ec -i
    sharedInfo.actionCount = 2;
    r = runWaterfallHook([s1, s2, s3], "input", "/ec -i");
    r = runWaterfallHook([s1, s2, s3], "output", "");
    assert(r.text.includes("Dictionary Packs:"), "/ec -i includes Dictionary Packs line");
    assert(r.text.includes("genre-fantasy"), "/ec -i lists genre-fantasy");

    // /ie -i
    sharedInfo.actionCount = 3;
    r = runWaterfallHook([s1, s2, s3], "input", "/ie -i");
    r = runWaterfallHook([s1, s2, s3], "output", "");
    assert(r.text.includes("Dictionary Packs:"), "/ie -i includes Dictionary Packs line");
    assert(r.text.includes("genre-fantasy"), "/ie -i lists genre-fantasy");

    // SysDict card keys remain empty even in CSCP shared mode
    vm.runInContext('AID.cscp.configure({ cardMode: "shared" });', s1.ctx);
    sharedInfo.actionCount = 4;
    runWaterfallHook([s1, s2, s3], "context", "Story text...", false);
    const dictCard = cards.find(c => c.type === "SysDict");
    assert(dictCard, "SysDict card still exists");
    assert.strictEqual(dictCard.keys, "", "CSCP shared mode must NOT stamp SysDict card keys");

    // aid-stdio >card() cannot overwrite SysDict card
    const writeRes = vm.runInContext(
        `AIDStdio.writeStoryCardTarget({ title: "Dict Pack: genre-fantasy [ON]", field: "entry", append: false }, "overwrite", { storyCards })`,
        s1.ctx
    );
    assert.strictEqual(writeRes.ok, false, "AIDStdio blocks writes to SysDict card");
    console.log("   ✔ 1. Multi-VM diagnostics (/aid-modules -v, /ec -i, /ie -i) & SysDict card protection verified");
}

// ----------------------------------------------------------------------------
// 2. EC & IE Behavioral Consumption + [OFF] Toggle
// ----------------------------------------------------------------------------
{
    const cards = [
        { ...FANTASY_CARD },
        {
            type: "SysConfig",
            title: "Inner Entity [ON]",
            keys: "",
            entry: "Characters: Elena, Garrick's Guildhall\nScene presence filter: true\nThought formation chance per turn: 100%",
            description: ""
        }
    ];
    const sharedInfo = { actionCount: 5, maxChars: 4000 };
    const sharedHistory = [
        { type: "story", text: "Elena teleports out of the hall without another word." }
    ];

    const s1 = { kind: "am", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    const s2 = { kind: "ec", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    const s3 = { kind: "ie", ...createSlotVM(cards, sharedInfo, sharedHistory, {}) };
    vm.runInContext(amCode, s1.ctx);
    vm.runInContext(ecCode, s2.ctx);
    vm.runInContext(ieCode, s3.ctx);

    // EC: "goblin" banned via + goblin; "dragon" NOT banned (un-banned via - dragon)
    const goblinStatus = vm.runInContext(`AutoCards("input", "/ec Goblin")`, s2.ctx);
    assert(!goblinStatus.includes("Generating"), "EC rejects 'Goblin' added to ec.banned_entities");
    const dragonCheck = vm.runInContext(`AutoCards("input", "/ec Dragon")`, s2.ctx);
    const dragonOut = vm.runInContext(`AutoCards("output", ${JSON.stringify(dragonCheck)})`, s2.ctx);
    assert(dragonOut.includes("Dragon") && !dragonOut.includes("banned titles list"), "EC allows 'Dragon' after SysDict - dragon");

    // IE: "teleports" marks Elena as departed; "Garrick's Guildhall" is filtered as a venue
    const ieOnlyInfo = { actionCount: 10, maxChars: 4000 };
    const s1b = { kind: "am", ...createSlotVM(cards, ieOnlyInfo, sharedHistory, {}) };
    const s2b = { kind: "ec", ...createSlotVM(cards, ieOnlyInfo, sharedHistory, {}) };
    const s3b = { kind: "ie", ...createSlotVM(cards, ieOnlyInfo, sharedHistory, {}) };
    vm.runInContext(amCode, s1b.ctx);
    vm.runInContext(ecCode, s2b.ctx);
    vm.runInContext(ieCode, s3b.ctx);
    runWaterfallHook([s1b, s2b, s3b], "input", "/ie -a Elena -f");
    runWaterfallHook([s1b, s2b, s3b], "output", "");
    ieOnlyInfo.actionCount = 11;
    runWaterfallHook([s1b, s2b, s3b], "context", "Recent Story:\nElena teleports out of the hall.\n", false);
    assert.strictEqual(s3b.sandbox.state.InnerSelf.sceneAway["Elena"], "departed", "IE scene_depart_verbs uses SysDict '+ teleports'");
    const isVenue = vm.runInContext(`AIDDict.getRegex("common.venues").test("Garrick's Guildhall")`, s3b.ctx);
    assert.strictEqual(isVenue, true, "IE sees 'guildhall' in common.venues from SysDict");

    // Toggle SysDict card [OFF] -> overrides stop applying immediately in fresh VM turn
    cards[0].title = "Dict Pack: genre-fantasy [OFF]";
    const s2Off = { kind: "ec", ...createSlotVM(cards, { actionCount: 6, maxChars: 4000 }, sharedHistory, {}) };
    vm.runInContext(ecCode, s2Off.ctx);
    const goblinWhenOff = vm.runInContext(`AutoCards("input", "/ec Goblin")`, s2Off.ctx);
    const goblinOutOff = vm.runInContext(`AutoCards("output", ${JSON.stringify(goblinWhenOff)})`, s2Off.ctx);
    assert(!goblinOutOff.includes("banned titles list"), "Disabling SysDict [OFF] removes '+ goblin' ban");

    console.log("   ✔ 2. EC & IE behavioral overrides (+ goblin, - dragon, + teleports, + guildhall) & [OFF] toggle verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL MULTI-VM DICTIONARY PACKS TESTS PASSED (100% SUCCESS)");
console.log("==================================================================");
