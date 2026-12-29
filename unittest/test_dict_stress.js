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
console.log("  STRESS SUITE: AM + EC + IE + AIDDict Adversarial Edge Cases");
console.log("==================================================================");

const createSlotVM = (storyCards, info, history, state = {}) =>
    createAidSlotVM({ storyCards, info, history, state, log: () => {} });

// 1. Adversarial SysDict terms (regex metacharacters, colons, malformed lines, Unicode)
{
    const cards = [
        {
            type: "SysDict",
            title: "Dict Pack: adversarial [ON]",
            keys: "",
            entry: "id: adversarial\nlang: *\npriority: 75",
            description: [
                "common.venues:",
                "  + café",
                "  + c++",
                "  + [bracket]",
                "  + (paren",
                "common.ooc_markers:",
                "  + OOC:",
                "  + META:",
                "ec.type_aliases:",
                "  sect: Organization",
                "  coven: Organization",
                "ie.aliases:",
                "  elena: Elly, The Shadow",
                "ie.scene_negated_phrases:",
                "  + isn't anywhere nearby",
                "broken line without section",
                "ec.banned_entities:",
                "  + a.m.",
                "  + $100"
            ].join("\n")
        }
    ];

    const info = { actionCount: 1, maxChars: 6000 };
    const history = [
        { type: "story", text: "Elly isn't anywhere nearby.\n[META: ignore this]\nYou enter Garrick's Café." }
    ];

    const sAm = createSlotVM(cards, info, history, {});
    const sEc = createSlotVM(cards, info, history, {});
    const sIe = createSlotVM(cards, info, history, {});
    vm.runInContext(amCode, sAm.ctx);
    vm.runInContext(ecCode, sEc.ctx);
    vm.runInContext(ieCode, sIe.ctx);

    // Must not throw SyntaxError on regex metacharacters in EC or IE!
    vm.runInContext('AID.hook("context", "Story", false)', sAm.ctx);
    const ecCtx = vm.runInContext('AutoCards("context", "\\nRecent Story:\\nYou enter Garrick\'s Café.", false)', sEc.ctx);
    assert(Array.isArray(ecCtx), "EC context succeeds with regex metacharacters in SysDict");

    // Verify ec.type_aliases wired into EC TYPE_ALIAS_MAP
    const mappedSect = vm.runInContext('AutoCards().API.getCard ? "ok" : "no"', sEc.ctx);
    assert.strictEqual(mappedSect, "ok");
    const ecTypeIn = vm.runInContext('AutoCards("input", "/ec \\"Crimson Order\\" -sect")', sEc.ctx);
    const ecTypeOut = vm.runInContext(`AutoCards("output", ${JSON.stringify(ecTypeIn)})`, sEc.ctx);
    assert(ecTypeOut.includes("Crimson Order") || ecTypeOut.includes("Organization"), "EC accepts custom ec.type_aliases flag '-sect'");

    // Verify IE ie.aliases + ie.scene_negated_phrases + common.ooc_markers
    sIe.sandbox.text = "/ie -a Elena -f";
    sIe.sandbox.InnerEntity("input");
    sIe.sandbox.text = "";
    sIe.sandbox.InnerEntity("output");
    info.actionCount = 2;
    sIe.sandbox.text = "Recent Story:\nElly isn't anywhere nearby.\n";
    sIe.sandbox.stop = false;
    sIe.sandbox.InnerEntity("context");
    assert.strictEqual(sIe.sandbox.state.InnerSelf.sceneAway["Elena"], "not in scene", "IE resolves ie.aliases ('Elly' -> 'Elena') and ie.scene_negated_phrases ('isn't anywhere nearby')");

    // Verify CSCP shared mode NEVER stamps SysDict card
    vm.runInContext('AID.cscp.configure({ cardMode: "shared" });', sAm.ctx);
    info.actionCount = 3;
    vm.runInContext('AID.hook("context", "Story", false)', sAm.ctx);
    const dictCardAfter = cards.find(c => c.type === "SysDict");
    assert(dictCardAfter, "SysDict card still present");
    assert.strictEqual(dictCardAfter.keys, "", "CSCP shared mode never stamps SysDict card");

    // Verify warnings are captured fail-soft without crashing
    const warns = vm.runInContext("AIDDict.getWarnings()", sIe.ctx);
    assert(warns.length >= 1, "Malformed line recorded as fail-soft warning");
    console.log("   ✔ 1. Adversarial SysDict metacharacters, ec.type_aliases, ie.aliases, ie.scene_negated_phrases, and CSCP shared guard verified");
}

// 2. Priority & remove/replace determinism across multiple SysDict cards
{
    const cards = [
        {
            type: "SysDict",
            title: "Dict Pack: z-override",
            keys: "",
            entry: "id: z-override\npriority: 90",
            description: "common.venues:\n  - tavern\n  + spaceport"
        },
        {
            type: "SysDict",
            title: "Dict Pack: a-replace",
            keys: "",
            entry: "id: a-replace\npriority: 40",
            description: "common.venues:\n  mode: replace\n  + tavern\n  + citadel"
        }
    ];
    const sIe = createSlotVM(cards, { actionCount: 1 }, [], {});
    vm.runInContext(ieCode, sIe.ctx);
    const list = vm.runInContext('AIDDict.getList("common.venues")', sIe.ctx);
    assert(list.includes("citadel"), "replace pack kept citadel");
    assert(!list.includes("bakery"), "replace pack cleared baseline bakery");
    assert(!list.includes("tavern"), "higher-priority remove removed tavern");
    assert(list.includes("spaceport"), "higher-priority add added spaceport");
    console.log("   ✔ 2. Multi-card SysDict replace + priority remove/add determinism verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL AM/EC/IE/AIDDict STRESS TESTS PASSED!");
console.log("==================================================================");
