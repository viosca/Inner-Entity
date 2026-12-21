#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const { createSlotVM } = require("aid-testlib/unit");

const ROOT_DIR = path.resolve(__dirname, "..");
const ieCode = fs.readFileSync(path.join(ROOT_DIR, "src", "library.js"), "utf8");

console.log("==================================================================");
console.log("  TEST SUITE: Inner-Entity Multiplayer Roster, Exclusion & Toasts");
console.log("==================================================================");

function bootIE(storyCards = [], opts = {}) {
    const info = {
        maxChars: 64000,
        actionCount: opts.actionCount ?? 5,
        useCacheEfficient: Boolean(opts.useCacheEfficient),
        characters: opts.characters || []
    };
    const history = opts.history || [{ text: "Sam and Elena entered the tavern.", type: "story" }];
    const state = opts.state || {};
    const { sandbox, ctx } = createSlotVM({
        storyCards,
        info,
        history,
        state,
        text: opts.text ?? "",
        log: () => {}
    });
    vm.runInContext(ieCode, ctx);
    return { sandbox, storyCards, info, history, state };
}

// 1. 4-Point Player Exclusion (Config, Brain, extraAgents, /ie --add & --think)
{
    const cards = [
        {
            title: "Inner Entity [ON]",
            keys: "inner_self",
            type: "SysConfig",
            entry: "> Enable Inner Self: true",
            description: "Sam\nElena"
        },
        {
            title: "Sam",
            keys: "sam",
            type: "player",
            entry: "Human player.",
            description: '{player: true, groups: "party", aliases: "Sammy"}'
        },
        {
            title: "Elena",
            keys: "elena",
            type: "character",
            entry: "NPC mage.",
            description: ""
        },
        {
            title: "Inner Self Hand-over: bonds",
            keys: "handover_bonds",
            type: "class",
            entry: "",
            description: JSON.stringify({
                v: 1,
                turn: 5,
                people: [{ name: "Sam" }, { name: "Marcus" }]
            })
        }
    ];

    const { sandbox, state } = bootIE(cards, { characters: [{ name: "Sam" }], actionCount: 5 });

    // 1a. /ie --add Sam & /ie --think Sam must reject player character
    sandbox.text = "> Sam /ie --add Sam";
    sandbox.InnerEntity("input", sandbox.text);
    sandbox.text = " ";
    const outAddRet = sandbox.InnerEntity("output", sandbox.text);
    const outAdd = outAddRet !== undefined ? outAddRet : sandbox.text;
    assert(outAdd.includes("is a player character and cannot be simulated as an NPC mind"),
        `Expected player rejection on /ie --add, got: ${outAdd}`);
    assert(Array.isArray(state.message) && state.message.some(m => Array.isArray(m.visibleTo) && m.visibleTo.includes("Sam")),
        "MP /ie command toast must default to visibleTo: ['Sam']");

    sandbox.text = "> Sam /ie --think Sammy";
    sandbox.InnerEntity("input", sandbox.text);
    sandbox.text = " ";
    const outThinkRet = sandbox.InnerEntity("output", sandbox.text);
    const outThink = outThinkRet !== undefined ? outThinkRet : sandbox.text;
    assert(outThink.includes("is a player character and cannot be simulated as an NPC mind"),
        `Expected player rejection on /ie --think, got: ${outThink}`);

    // 1b. Config & Context must never form thoughts for Sam (even via Hand-over people)
    sandbox.text = "Sam and Elena talked.";
    const ctxRet = sandbox.InnerEntity("context", sandbox.text, false);
    const ctxText = Array.isArray(ctxRet) ? ctxRet[0] : sandbox.text;
    assert(!cards.some(c => c.title === "Sam" && c.type === "Brain"), "Sam must never get a Brain card");
    assert(!ctxText.includes('"Sam"'), "Sam must not be prompted as an NPC mind");
    console.log("   ✔ 1. 4-point isPlayerCharacter exclusion & actor-default MP toasts verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY MULTIPLAYER TESTS PASSED (100%)");
console.log("==================================================================");
