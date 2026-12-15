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

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY FD REDIRECTION TESTS PASSED (100%)");
console.log("==================================================================");
