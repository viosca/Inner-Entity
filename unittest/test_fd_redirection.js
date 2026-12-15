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
console.log("  TEST SUITE: Inner-Entity FD Redirections (0>, 1>, 2>, 3>)");
console.log(`  Target: ${LIB_PATH}`);
console.log("==================================================================");

function bootIE(opts = {}) {
    const storyCards = opts.storyCards || [];
    const info = { maxChars: 64000, actionCount: opts.actionCount ?? 5 };
    const history = opts.history || [];
    const state = opts.state || {};
    const { sandbox, ctx } = createSlotVM({ storyCards, info, history, state, log: () => {} });
    vm.runInContext(ieCode, ctx);
    return { sandbox, ctx, storyCards, info, state };
}

function runIE(sandbox, hook, textVal, stopVal = false) {
    sandbox.text = textVal;
    if (hook === "context") sandbox.stop = stopVal;
    sandbox.InnerEntity(hook, textVal, stopVal);
    return sandbox.text;
}

// 1. /ie -i 0>null >toast (even at history.length === 0)
{
    const { sandbox, state } = bootIE({ actionCount: 1, history: [] });
    const inOut = runIE(sandbox, "input", "/ie -i 0>null >toast");
    assert.strictEqual(inOut, "\u200B", "0>null must emit exact \\u200B even on opening turn (history.length === 0)");
    const out = runIE(sandbox, "output", "Opening story.");
    assert.strictEqual(out, "Opening story.", ">toast must not overwrite story output");
    assert(state.message && state.message.includes("/IE info ->"), ">toast must deliver diagnostics to state.message");
    console.log("   ✔ 1. /ie -i 0>null >toast (opening turn safe) verified");
}

// 2. /ie -v >null 2>null silences both action and toast
{
    const { sandbox, state } = bootIE({ actionCount: 2, history: [{ text: "Hi", type: "story" }] });
    runIE(sandbox, "input", "/ie -v >null 2>null");
    const out = runIE(sandbox, "output", "Story.");
    assert.strictEqual(out, "Story.", ">null must leave story output untouched");
    assert(!state.message, "2>null must suppress state.message toast");
    console.log("   ✔ 2. /ie -v >null 2>null silences both action and toast");
}

// 3. /ie -i >llm injects diagnostics into onModelContext and allows AI turn
{
    const { sandbox } = bootIE({ actionCount: 3, history: [{ text: "Hi", type: "story" }] });
    const inOut = runIE(sandbox, "input", "/ie -i >llm");
    assert.strictEqual(inOut, "/ie -i >llm");
    const ctxText = runIE(sandbox, "context", "Base context.", false);
    assert(ctxText.includes("[Command Output]") && ctxText.includes("/IE info ->"), ">llm must inject /ie -i into onModelContext");
    const out = runIE(sandbox, "output", "The detective nodded.");
    assert.strictEqual(out.trim(), "The detective nodded.", ">llm must let AI prose pass through onOutput");
    console.log("   ✔ 3. /ie -i >llm context injection verified");
}

// 4. Multi-VM Waterfall (AM -> EC -> IE): /ec -v 0>null >toast & /ie -i >llm
if (fs.existsSync(ecLibPath) && fs.existsSync(amLibPath)) {
    const amCode = fs.readFileSync(amLibPath, "utf8");
    const ecCode = fs.readFileSync(ecLibPath, "utf8");
    const cards = [];
    const info = { maxChars: 64000, actionCount: 10 };
    const history = [{ text: "Elena stepped forward.", type: "story" }];
    const stAM = {};
    const stEC = {};
    const stIE = {};

    const slotAM = createSlotVM({ storyCards: cards, info, history, state: stAM, log: () => {} });
    const slotEC = createSlotVM({ storyCards: cards, info, history, state: stEC, log: () => {} });
    const slotIE = createSlotVM({ storyCards: cards, info, history, state: stIE, log: () => {} });

    vm.runInContext(amCode, slotAM.ctx);
    vm.runInContext(ecCode, slotEC.ctx);
    vm.runInContext(ieCode, slotIE.ctx);

    const runSlot = (slot, fn, hook, txt, stp = false) => {
        slot.sandbox.text = txt;
        if (hook === "context") slot.sandbox.stop = stp;
        const r = fn === "AID.hook" ? slot.sandbox.AID.hook(hook, txt, stp) : slot.sandbox[fn](hook, txt, stp);
        if (hook === "context") return Array.isArray(r) ? r : [slot.sandbox.text, slot.sandbox.stop];
        return r !== undefined ? r : slot.sandbox.text;
    };

    // 4a. /ec -v 0>null >toast across AM -> EC -> IE
    let t = "/ec -v 0>null >toast";
    t = runSlot(slotAM, "AID.hook", "input", t);
    t = runSlot(slotEC, "AutoCards", "input", t);
    t = runSlot(slotIE, "InnerEntity", "input", t);
    assert.strictEqual(t.replace(/[\u200B-\u200D]/g, ""), "", "Multi-VM 0>null must suppress visible echo");

    let stop = false;
    [t, stop] = runSlot(slotAM, "AID.hook", "context", t, stop);
    [t, stop] = runSlot(slotEC, "AutoCards", "context", t, stop);
    [t, stop] = runSlot(slotIE, "InnerEntity", "context", t, stop);

    let out = "Story continues.";
    out = runSlot(slotAM, "AID.hook", "output", out);
    out = runSlot(slotEC, "AutoCards", "output", out);
    out = runSlot(slotIE, "InnerEntity", "output", out);
    assert.strictEqual(out, "Story continues.", "Multi-VM >toast must not overwrite story output");
    assert(stEC.message && stEC.message.includes("/EC version ->"), "EC toast must receive /EC version");

    // 4b. /ie -i >llm across AM -> EC -> IE
    info.actionCount = 11;
    let t2 = "/ie -i >llm";
    t2 = runSlot(slotAM, "AID.hook", "input", t2);
    t2 = runSlot(slotEC, "AutoCards", "input", t2);
    t2 = runSlot(slotIE, "InnerEntity", "input", t2);

    let c2 = "Base prompt.";
    let s2 = false;
    [c2, s2] = runSlot(slotAM, "AID.hook", "context", c2, s2);
    [c2, s2] = runSlot(slotEC, "AutoCards", "context", c2, s2);
    [c2, s2] = runSlot(slotIE, "InnerEntity", "context", c2, s2);
    assert(c2.includes("[Command Output]") && c2.includes("/IE info ->"), "Multi-VM >llm must inject /IE info into context");

    let o2 = "Elena looked up.";
    o2 = runSlot(slotAM, "AID.hook", "output", o2);
    o2 = runSlot(slotEC, "AutoCards", "output", o2);
    o2 = runSlot(slotIE, "InnerEntity", "output", o2);
    assert.strictEqual(o2.trim(), "Elena looked up.", "Multi-VM >llm must let story prose pass through");
    console.log("   ✔ 4. Multi-VM waterfall (AM -> EC -> IE) FD redirections verified");

    // 4c. Reversed order (AM -> IE -> EC) with Say-mode /ie -i >-toast
    info.actionCount = 12;
    stAM.message = "";
    stEC.message = "";
    stIE.message = "";
    let t3 = '> You say, "/ie -i >-toast"';
    t3 = runSlot(slotAM, "AID.hook", "input", t3);
    t3 = runSlot(slotIE, "InnerEntity", "input", t3);
    t3 = runSlot(slotEC, "AutoCards", "input", t3);
    assert.strictEqual(t3.replace(/[\u200B-\u200D]/g, ""), "", "Reversed AM -> IE -> EC >-toast must suppress Say-mode echo");

    let c3 = "Story.";
    let s3 = false;
    [c3, s3] = runSlot(slotAM, "AID.hook", "context", c3, s3);
    [c3, s3] = runSlot(slotIE, "InnerEntity", "context", c3, s3);
    [c3, s3] = runSlot(slotEC, "AutoCards", "context", c3, s3);

    let o3 = "Normal prose.";
    o3 = runSlot(slotAM, "AID.hook", "output", o3);
    o3 = runSlot(slotIE, "InnerEntity", "output", o3);
    o3 = runSlot(slotEC, "AutoCards", "output", o3);
    assert.strictEqual(o3, "Normal prose.", "Reversed AM -> IE -> EC >-toast must leave story prose untouched");
    assert(stIE.message && stIE.message.includes("/IE info ->"), "Reversed order must deliver /IE info to toast");

    // 4d. Do-mode wrapper > You /ec -v >-toast.
    info.actionCount = 13;
    stEC.message = "";
    let t4 = "> You /ec -v >-toast.";
    t4 = runSlot(slotAM, "AID.hook", "input", t4);
    t4 = runSlot(slotEC, "AutoCards", "input", t4);
    t4 = runSlot(slotIE, "InnerEntity", "input", t4);
    assert.strictEqual(t4.replace(/[\u200B-\u200D]/g, ""), "", "Do-mode >-toast must suppress echo");
    let o4 = "Prose.";
    o4 = runSlot(slotAM, "AID.hook", "output", o4);
    o4 = runSlot(slotEC, "AutoCards", "output", o4);
    o4 = runSlot(slotIE, "InnerEntity", "output", o4);
    assert(stEC.message && stEC.message.includes("/EC version ->"), "Do-mode /ec -v >-toast. must deliver to toast");
    console.log("   ✔ 5. Reversed waterfall (AM -> IE -> EC) & Say/Do mode FD redirections verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY FD REDIRECTION TESTS PASSED (100%)");
console.log("==================================================================");
