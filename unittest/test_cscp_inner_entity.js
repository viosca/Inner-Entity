#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const ROOT_DIR = path.resolve(__dirname, "..");
const IE_LIB_PATH = path.join(ROOT_DIR, "src", "library.js");
const ieCode = fs.readFileSync(IE_LIB_PATH, "utf8");

// Sibling artifact paths
const aidModulesLibPath = path.resolve(ROOT_DIR, "../aid-modules/library-aid-modules.js");
const aidGetoptLibPath = path.resolve(ROOT_DIR, "../aid-getopt/library-aid-getopt.js");
const ecLibPath = path.resolve(ROOT_DIR, "../Entity-Cards/src/library.js");

console.log("==================================================================");
console.log("  TEST SUITE: Inner-Entity CSCP Capability Yielding & Multi-VM");
console.log("  Target: " + IE_LIB_PATH);
console.log("==================================================================");

function createSlotVM(sharedCards, sharedInfo, sharedHistory, slotState = {}) {
    const sandbox = {
        log: () => {},
        console: { log: () => {}, error: console.error },
        Math, String, Array, Object, Number, RegExp, Set, Map, JSON,
        parseInt, parseFloat, isNaN, isFinite, Date,
        text: "",
        stop: false,
        history: sharedHistory,
        storyCards: sharedCards,
        info: sharedInfo,
        state: slotState,
        addStoryCard(...args) {
            let card = (args.length === 1)
                ? { title: args[0], entry: "", keys: "", type: "class", description: "" }
                : { keys: args[0], entry: args[1], type: args[2], title: args[3], description: args[4] };
            sharedCards.push(card);
            return card;
        },
        removeStoryCard(index) {
            sharedCards.splice(index, 1);
        }
    };
    sandbox.globalThis = sandbox;
    return { sandbox, ctx: vm.createContext(sandbox) };
}

// ----------------------------------------------------------------------------
// Part 1: loadCSCP() Unit Verification
// ----------------------------------------------------------------------------
console.log("\n--- Part 1: loadCSCP() Unit Verification ---");
{
    const { sandbox, ctx } = createSlotVM([], { actionCount: 1 }, [], {});
    vm.runInContext(ieCode, ctx);

    assert.strictEqual(typeof sandbox.loadCSCP, "function", "loadCSCP must be exported");
    assert.strictEqual(sandbox.loadCSCP(), null, "loadCSCP() must return null when no storyCards have DLL");
    console.log("   ✔ loadCSCP() safely returns null with empty cards");
}

// ----------------------------------------------------------------------------
// Part 2: Pure Modular Inner-Entity with AID-Modules in Slot 1
// ----------------------------------------------------------------------------
console.log("\n--- Part 2: Pure Modular Standalone with CSCP (0 Collisions) ---");
{
    const sharedCards = [];
    const sharedInfo = { actionCount: 1 };
    const sharedHistory = [];
    const slot1 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    const aidModulesCode = fs.readFileSync(aidModulesLibPath, "utf8");
    vm.runInContext(aidModulesCode, slot1.ctx);
    vm.runInContext("AID.hook('context', 'Story beginning...', false)", slot1.ctx);

    const slot2 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(ieCode, slot2.ctx);

    slot2.sandbox.text = "/ie -v";
    slot2.sandbox.InnerEntity("input");
    assert.strictEqual(slot2.sandbox.text, "/ie -v", "Prompt preserved on input");
    slot2.sandbox.text = "";
    slot2.sandbox.InnerEntity("output");
    assert(slot2.sandbox.text.includes("/IE version -> Inner Entity Ver.3_0_0-IE [minds]"), "Processed /ie -v on output");

    const cscpPacket = vm.runInContext("loadCSCP().read()", slot2.ctx);
    assert(cscpPacket, "CSCP packet exists");
    assert(cscpPacket.modules["inner-entity"], "inner-entity is registered in CSCP modules");
    assert.deepStrictEqual(cscpPacket.modules["inner-entity"].provides, ["inner-entity"], "Provides inner-entity only");
    assert.strictEqual(cscpPacket.cardRegistry["Inner Entity"], "inner-entity", "Declares Inner Entity in cardRegistry");
    assert.strictEqual(cscpPacket.owners["inner-entity"].moduleName, "inner-entity");
    assert.strictEqual(cscpPacket.collisions.length, 0, "Zero capability collisions");

    console.log("   ✔ Pure Modular Inner-Entity announced 'inner-entity' with 0 collisions");
}

// ----------------------------------------------------------------------------
// Part 3: Duplicate Inner-Entity Minds Slot Capability Yielding
// ----------------------------------------------------------------------------
console.log("\n--- Part 3: Duplicate Inner-Entity Minds Slot Yielding ---");
{
    const sharedCards = [];
    const sharedInfo = { actionCount: 1 };
    const sharedHistory = [];

    const slot1 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(fs.readFileSync(aidModulesLibPath, "utf8"), slot1.ctx);
    vm.runInContext("AID.hook('context', 'Story beginning...', false)", slot1.ctx);

    const slot2 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(ieCode, slot2.ctx);
    slot2.sandbox.text = "A stranger approaches.";
    slot2.sandbox.InnerEntity("input");

    const slot3 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(ieCode, slot3.ctx);
    slot3.sandbox.text = slot2.sandbox.text;
    slot3.sandbox.InnerEntity("input");

    assert.strictEqual(slot3.sandbox._AID_IE_YIELDED, true, "Duplicate IE Minds slot yielded 'inner-entity' capability");
    const cscpPacket = vm.runInContext("loadCSCP().read()", slot3.ctx);
    assert.strictEqual(cscpPacket.collisions.length, 1, "CSCP logged the duplicate slot collision");
    assert.strictEqual(cscpPacket.collisions[0].capability, "inner-entity", "Collision recorded for 'inner-entity' capability");
    console.log("   ✔ Duplicate Inner-Entity Minds slot yielded cleanly");
}

// ----------------------------------------------------------------------------
// Part 4: 4-Slot Ecosystem Grand Unification
// ----------------------------------------------------------------------------
console.log("\n--- Part 4: 4-Slot Full Ecosystem Grand Unification ---");
{
    const sharedCards = [];
    const sharedInfo = { actionCount: 1 };
    const sharedHistory = [];

    const slot1 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(fs.readFileSync(aidModulesLibPath, "utf8"), slot1.ctx);
    vm.runInContext("AID.hook('context', 'Story beginning...', false)", slot1.ctx);

    const slot2 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(fs.readFileSync(aidGetoptLibPath, "utf8"), slot2.ctx);

    const slot3 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(fs.readFileSync(ecLibPath, "utf8"), slot3.ctx);

    const slot4 = createSlotVM(sharedCards, sharedInfo, sharedHistory, {});
    vm.runInContext(ieCode, slot4.ctx);

    slot1.sandbox.AID.hook("input", "Hakari says hello.", false);
    slot3.sandbox.AutoCards("input", "Hakari says hello.");
    slot4.sandbox.InnerEntity("input");

    const app = slot2.sandbox.AIDGetopt.cli();
    const helpOutput = app.help();
    assert(helpOutput.includes("Cross-Slot Commands (CSCP):"), "/help includes CSCP section");
    assert(helpOutput.includes("/ie"), "/help includes /ie command");
    assert(helpOutput.includes("/ec"), "/help includes /ec command");
    assert(helpOutput.includes("Character mind simulation"), "/help includes Inner-Entity description");
    assert(helpOutput.includes("Autonomous story cards"), "/help includes EntityCards description");

    const cscpPacket = vm.runInContext("loadCSCP().read()", slot4.ctx);
    assert(cscpPacket, "CSCP packet exists");
    assert.strictEqual(cscpPacket.collisions.length, 0, "Zero collisions in modular 4-slot setup");
    const modules = Object.keys(cscpPacket.modules);
    assert(modules.includes("aid-getopt"), "aid-getopt on bus");
    assert(modules.includes("entity-cards"), "entity-cards on bus");
    assert(modules.includes("inner-entity"), "inner-entity on bus");

    console.log("   ✔ 4-Slot Ecosystem (Modules + Getopt + EC v3.0.0 + IE v3.0.0) verified with 0 collisions");
}

// ----------------------------------------------------------------------------
// Part 5: 4-Slot Multi-VM Card Generation Isolation & YAML Continuation
// ----------------------------------------------------------------------------
console.log("\n--- Part 5: 4-Slot Multi-VM Card Generation Isolation & YAML Continuation ---");
{
    const sharedCards = [
        {
            title: "Inner Entity [ON]",
            keys: "Edit the entry above to configure Inner Entity",
            entry: `> Enable Inner Self: true\n> Show detailed guide: false\n> First name of player character: "Jonathan"\n> Adventure in 1st, 2nd, or 3rd person: 2\n> Max brain size relative to story context: 25%\n> Recent turns searched for name triggers: 10\n> Visual indicator of current NPC triggers: "🎭"\n> Thought formation chance per turn: 100%\n> Half thought chance for Do/Say/Story: false\n> Brain card notes store brains as JSON: false\n> Enable debug mode to see model tasks: false\n> Pin this config card near the top: false`,
            description: "Ingrid\nHilda",
            type: "SysConfig"
        }
    ];
    const sharedInfo = { actionCount: 1, maxChars: 8000, useCacheEfficient: true };
    const sharedHistory = [
        {
            type: "continue",
            text: `Hilda steps forward, her gray eyes steady on the guards. "Never leave that door unattended," she says.`
        }
    ];
    const slotStates = [{}, {}, {}, {}];

    const aidModulesCode = fs.readFileSync(aidModulesLibPath, "utf8");
    const aidGetoptCode = fs.readFileSync(aidGetoptLibPath, "utf8");
    const ecCode = fs.readFileSync(ecLibPath, "utf8");

    function run4SlotHook(hook, initialText, initialStop = false) {
        let t = initialText;
        let s = initialStop;
        const codes = [aidModulesCode, aidGetoptCode, ecCode, ieCode];
        for (let i = 0; i < 4; i++) {
            const stateForHook = (hook === "context") ? JSON.parse(JSON.stringify(slotStates[i])) : slotStates[i];
            const vmSlot = createSlotVM(sharedCards, sharedInfo, sharedHistory, stateForHook);
            vm.runInContext(codes[i], vmSlot.ctx);
            vmSlot.sandbox.text = t;
            vmSlot.sandbox.stop = s;
            if (i === 0) {
                const res = vmSlot.sandbox.AID.hook(hook, t, s);
                if (hook === "context" && Array.isArray(res)) { [t, s] = res; } else if (typeof res === "string") { t = res; }
            } else if (i === 2) {
                const res = vmSlot.sandbox.AutoCards(hook, t, s);
                if (hook === "context" && Array.isArray(res)) { [t, s] = res; } else if (typeof res === "string") { t = res; }
            } else if (i === 3) {
                vmSlot.sandbox.InnerEntity(hook);
                t = vmSlot.sandbox.text;
                s = vmSlot.sandbox.stop;
            }
            if (hook === "context" && i === 2) {
                slotStates[2].AutoCards = stateForHook.AutoCards;
            }
        }
        return hook === "context" ? [t, s] : t;
    }

    // Turn 1: Normal turn -> Inner-Entity activates Inner Entity Task card for Hilda
    sharedInfo.actionCount = 2;
    run4SlotHook("context", "World Lore:\n\nRecent Story:\nHilda steps forward.");
    run4SlotHook("output", "(hilda_guard_order = `I must ensure the western tower remains guarded.`) Both guards snap to attention.");
    const ieTaskCard = sharedCards.find(c => c.type === "SysTask" && c.title === "Inner Entity Task — do not edit");
    assert(ieTaskCard, "Inner Entity Task SysTask card created on normal NPC turn");

    // Turn 2: Player runs /ec -p brenner
    sharedInfo.actionCount = 3;
    const inText = run4SlotHook("input", "\n> You /ec -p brenner.\n");
    assert(inText.includes("/EC {Brenner} [-person] -> Success!"), `Expected /ec -p brenner to succeed, got: ${inText}`);
    sharedHistory.push({ type: "do", text: inText });

    run4SlotHook("context", "World Lore:\n\nRecent Story:\nHilda steps forward.\n" + inText);
    assert.strictEqual(ieTaskCard.keys, "", "IE Thought Task Card keys MUST be cleared during /ec command");
    assert.strictEqual(ieTaskCard.entry, "", "IE Thought Task Card entry MUST be cleared during /ec command");
    const outTurn0 = run4SlotHook("output", "Some ignored output");
    assert(outTurn0.includes('>>> please select "continue" (0%) <<<'), `Turn 2 output must show 0% continue prompt, got: ${outTurn0}`);

    // Turn 3: Player clicks Continue
    sharedInfo.actionCount = 4;
    run4SlotHook("context", "World Lore:\n\nRecent Story:\nHilda steps forward.\n" + inText);
    const ecTaskCard = sharedCards.find(c => c.type === "SysTask" && c.title === "Auto-Cards Task — do not edit");
    assert(ecTaskCard && ecTaskCard.keys !== "" && ecTaskCard.entry.includes("Brenner"), "EC Task Card (SysTask) must be active during card generation");
    assert.strictEqual(ieTaskCard.keys, "", "IE Thought Task Card keys MUST be cleared across VMs during EC card generation");
    assert.strictEqual(ieTaskCard.entry, "", "IE Thought Task Card entry MUST be cleared across VMs during EC card generation");

    const outTurn2 = run4SlotHook("output", "ENTITY_BEGIN\nentity: Brenner\ntype: Person\ncategory: Royal Guard Corporal\nmbti: ISTJ—Logistician\nappearance: Young, early twenties, with a serious, clean-shaven face.");
    assert(outTurn2.includes('>>> Generating "Brenner" [Person]: please select "continue"'), "Turn 3 output must show generating progress notice");

    // Turn 4: Continue
    sharedInfo.actionCount = 5;
    run4SlotHook("context", "World Lore:\n\nRecent Story:\nHilda steps forward.");
    assert(ecTaskCard.entry.includes("ENTITY_BEGIN\nentity: Brenner"), "Continuation prompt must preserve ENTITY_BEGIN sentinel");
    assert.strictEqual(ieTaskCard.keys, "", "IE Thought Task Card must remain deactivated on Continue turns");

    const outTurn3 = run4SlotHook("output", "personality: Precise, dutiful, and unflappable; speaks in clipped, respectful tones.");
    assert(outTurn3.includes('>>> Generating "Brenner" [Person]: please select "continue"'), "Turn 4 output must show generating progress notice");

    // Turn 5: Final Continue
    sharedInfo.actionCount = 6;
    run4SlotHook("context", "World Lore:\n\nRecent Story:\nHilda steps forward.");
    const outTurn4 = run4SlotHook("output", `"Simple fare," she says again. ENTITY_BEGIN\nentity: Brenner\ntype: Person\ncategory: Royal Guard Corporal\nmbti: ISTJ—Logistician\nappearance: Young, early twenties, with a serious, clean-shaven face.\npersonality: Precise, dutiful, and unflappable; speaks in clipped, respectful tones.`);
    assert(outTurn4.includes('>>> Generated "Brenner" [Person] (100%): Card added to Story Cards!'), "Turn 5 must finalize at 100% and announce card creation");

    const brennerCard = sharedCards.find(c => c.title === "Brenner");
    assert(brennerCard, "Brenner Story Card must be created in storyCards");
    assert.strictEqual(brennerCard.type, "Person", "Brenner card type must be Person");
    assert(brennerCard.entry.includes("category: Royal Guard Corporal"), "Brenner card must contain category");
    assert(brennerCard.entry.includes("personality: Precise, dutiful"), "Brenner card must contain merged personality");
    assert(!brennerCard.entry.includes("ENTITY_BEGIN"), "Brenner card must not contain raw ENTITY_BEGIN sentinel");
    assert.strictEqual((brennerCard.entry.match(/entity:\s*Brenner/gi) || []).length, 1, "entity: Brenner must appear exactly once");

    console.log("   ✔ 4-Slot Multi-VM card generation isolation, thought card suppression, and YAML continuation verified");
}

// ----------------------------------------------------------------------------
// Part 6: Pure 3-Slot Modular Waterfall & [Disabled] Reconciler
// ----------------------------------------------------------------------------
console.log("\n--- Part 6: Pure 3-Slot Modular Waterfall, SysConfig & [Disabled] Reconciler ---");
{
    const getoptHeaderMatches = ieCode.match(/AID-Getopt - POSIX\/GNU-Style Option Parser/g) || [];
    assert.strictEqual(getoptHeaderMatches.length, 1, `Expected AID-Getopt bundled once in src/library.js, found ${getoptHeaderMatches.length}`);

    {
        const vmMinds = createSlotVM([], { actionCount: 1, maxChars: 8000 }, [], {});
        vm.runInContext(ieCode, vmMinds.ctx);
        vmMinds.sandbox.InnerEntity("context");
        const cfgMinds = vmMinds.sandbox.storyCards.find(c => c.type === "SysConfig" && c.title === "Inner Entity [ON]");
        assert(cfgMinds, "Must create 'Inner Entity [ON]' SysConfig card");
        assert.strictEqual(vmMinds.sandbox.INNER_ENTITY_BUILD, "Ver.3_0_0-IE", "Build must be Ver.3_0_0-IE");
        assert(!cfgMinds.entry.includes("Install Entity Cards / Auto-Cards:"), "Modular Configure card must NOT show dead Auto-Cards install toggle");
    }

    const aidModulesCode = fs.readFileSync(aidModulesLibPath, "utf8");
    const ecLatestCode = fs.readFileSync(ecLibPath, "utf8");

    function run3SlotHook(orderSpecs, hook, initialText, initialStop = false, sharedCards, sharedInfo, sharedHistory) {
        let t = initialText;
        let s = initialStop;
        for (const slot of orderSpecs) {
            const stateForHook = (hook === "context") ? JSON.parse(JSON.stringify(slot.state)) : slot.state;
            const vmSlot = createSlotVM(sharedCards, sharedInfo, sharedHistory, stateForHook);
            vmSlot.ctx.Math.random = () => 0.01;
            vm.runInContext(slot.code, vmSlot.ctx);
            vmSlot.sandbox.text = t;
            vmSlot.sandbox.stop = s;
            if (slot.kind === "am") {
                const res = vmSlot.sandbox.AID.hook(hook, t, s);
                if (hook === "context" && Array.isArray(res)) { [t, s] = res; } else if (typeof res === "string") { t = res; }
            } else if (slot.kind === "ec") {
                const res = vmSlot.sandbox.AutoCards(hook, t, s);
                if (hook === "context" && Array.isArray(res)) { [t, s] = res; } else if (typeof res === "string") { t = res; }
                if (hook === "context") slot.state.AutoCards = stateForHook.AutoCards;
            } else if (slot.kind === "ie") {
                vmSlot.sandbox.InnerEntity(hook);
                t = vmSlot.sandbox.text;
                s = vmSlot.sandbox.stop;
            }
        }
        return hook === "context" ? [t, s] : t;
    }

    // Order A: [AM, EC, IE] -> disable IE -> [Disabled] -> re-enable IE -> [ON]
    {
        const sharedCards = [{
            title: "Inner Entity [ON]",
            keys: "Edit the entry above to configure Inner Entity",
            entry: `> Enable Inner Self: true\n> Thought formation chance per turn: 100%\n> Half thought chance for Do/Say/Story: false\n> Pin this config card near the top: false`,
            description: "Hilda",
            type: "SysConfig"
        }];
        const sharedInfo = { actionCount: 1, maxChars: 8000, useCacheEfficient: true };
        const sharedHistory = [{ type: "continue", text: "Hilda checks the perimeter gate at dawn." }];
        const orderA = [
            { kind: "am", code: aidModulesCode, state: {} },
            { kind: "ec", code: ecLatestCode, state: {} },
            { kind: "ie", code: ieCode, state: {} }
        ];

        sharedInfo.actionCount = 2;
        run3SlotHook(orderA, "context", "World Lore:\n\nRecent Story:\nHilda checks the perimeter gate at dawn.", false, sharedCards, sharedInfo, sharedHistory);
        const ieTaskCard = sharedCards.find(c => c.type === "SysTask" && c.title === "Inner Entity Task — do not edit");
        assert(ieTaskCard && ieTaskCard.keys !== "" && ieTaskCard.entry.includes("THOUGHT-WRITING FORMAT"), "Order A: IE must activate thought task card");
        run3SlotHook(orderA, "output", "(hilda_watch = `Dawn shifts are quiet.`) Everything was calm.", false, sharedCards, sharedInfo, sharedHistory);

        // Turn 3: Disable IE slot -> [AM, EC] run -> CSCP reconciler marks Inner Entity [Disabled]
        sharedInfo.actionCount = 3;
        const orderNoIE = orderA.slice(0, 2);
        run3SlotHook(orderNoIE, "context", "World Lore:\n\nRecent Story:\nQuiet dawn.", false, sharedCards, sharedInfo, sharedHistory);
        run3SlotHook(orderNoIE, "output", "Quiet dawn.", false, sharedCards, sharedInfo, sharedHistory);
        const ieCfgCard = sharedCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
        assert.strictEqual(ieCfgCard.title, "Inner Entity [Disabled]", "Removed IE slot must reconcile SysConfig card title to [Disabled]");
        assert(ieCfgCard.entry.includes("> Enable Inner Self: true"), "Reconciled [Disabled] card must preserve entry settings");

        // Turn 4: Re-enable IE slot -> restores Inner Entity [ON]
        sharedInfo.actionCount = 4;
        run3SlotHook(orderA, "context", "World Lore:\n\nRecent Story:\nHilda returned.", false, sharedCards, sharedInfo, sharedHistory);
        run3SlotHook(orderA, "output", "Hilda returned.", false, sharedCards, sharedInfo, sharedHistory);
        assert.strictEqual(ieCfgCard.title, "Inner Entity [ON]", "Re-enabled IE slot must restore SysConfig card title to [ON]");
    }

    // Order B: [AM, IE, EC]
    {
        const sharedCards = [{
            title: "Inner Entity [ON]",
            keys: "Edit the entry above to configure Inner Entity",
            entry: `> Enable Inner Self: true\n> Thought formation chance per turn: 100%\n> Half thought chance for Do/Say/Story: false\n> Pin this config card near the top: false`,
            description: "Hilda",
            type: "SysConfig"
        }];
        const sharedInfo = { actionCount: 1, maxChars: 8000, useCacheEfficient: true };
        const sharedHistory = [{ type: "continue", text: "Hilda spoke with Vaelen in the courtyard." }];
        const orderB = [
            { kind: "am", code: aidModulesCode, state: {} },
            { kind: "ie", code: ieCode, state: {} },
            { kind: "ec", code: ecLatestCode, state: {} }
        ];

        sharedInfo.actionCount = 2;
        run3SlotHook(orderB, "input", "/ec", false, sharedCards, sharedInfo, sharedHistory);
        sharedHistory.push({ type: "do", text: "/ec" });
        run3SlotHook(orderB, "context", "Warmup context", false, sharedCards, sharedInfo, sharedHistory);
        run3SlotHook(orderB, "output", "Warmup output", false, sharedCards, sharedInfo, sharedHistory);

        assert.strictEqual(orderB[2].state.AutoCards.config.doAC, true, "Order B: EC must be enabled");
        orderB[2].state.AutoCards.generation.cooldown = 0;
        orderB[2].state.AutoCards.database.titles.candidates.push(["Vaelen", 1, 2]);
        orderB[2].state.AutoCards.generation.workpiece = {};
        orderB[2].state.AutoCards.generation.pending = [];

        sharedInfo.actionCount = 3;
        sharedHistory.push({ type: "continue", text: "Hilda nodded to Vaelen again." });
        run3SlotHook(orderB, "context", "World Lore:\n\nRecent Story:\nHilda nodded to Vaelen again.", false, sharedCards, sharedInfo, sharedHistory);
        const ieTaskCardB = sharedCards.find(c => c.type === "SysTask" && c.title === "Inner Entity Task — do not edit");
        assert(ieTaskCardB && ieTaskCardB.keys !== "", "Order B: Upstream IE Minds must win spontaneous priority-10 tie-break");
        assert.strictEqual(orderB[2].state.AutoCards.generation.workpiece.title, undefined, "Order B: Downstream EC must defer spontaneous 'Vaelen' when IE holds npc-thought lock");
        const tieOut = run3SlotHook(orderB, "output", "(hilda_plan = `Trust Vaelen cautiously.`) Hilda watched him depart.", false, sharedCards, sharedInfo, sharedHistory);
        assert(!tieOut.includes(">>>"), "Order B: Downstream EC must leave IE output untouched");

        sharedInfo.actionCount = 4;
        const ecIn = run3SlotHook(orderB, "input", "/ec -p Brenner", false, sharedCards, sharedInfo, sharedHistory);
        assert(ecIn.includes("/EC {Brenner} [-person] -> Success!"), `Order B: Expected /ec -p Brenner success, got: ${ecIn}`);
        sharedHistory.push({ type: "do", text: ecIn });
        run3SlotHook(orderB, "context", "World Lore:\n\nRecent Story:\nHilda spoke with Brenner.", false, sharedCards, sharedInfo, sharedHistory);
        assert.strictEqual(ieTaskCardB.keys, "", "Order B: Upstream IE Minds MUST deactivate thought card on /ec -p Brenner");
        const ecZeroOut = run3SlotHook(orderB, "output", "Ignored prose", false, sharedCards, sharedInfo, sharedHistory);
        assert(ecZeroOut.includes("please select \"continue\""), `Order B: Expected continue notice, got: ${ecZeroOut}`);

        sharedInfo.actionCount = 5;
        sharedHistory.push({ type: "continue", text: "" });
        run3SlotHook(orderB, "context", "World Lore:\n\nRecent Story:\nHilda spoke with Brenner.", false, sharedCards, sharedInfo, sharedHistory);
        const ecTaskCardB = sharedCards.find(c => c.type === "SysTask" && c.title === "Auto-Cards Task — do not edit");
        assert(ecTaskCardB && ecTaskCardB.keys !== "" && ecTaskCardB.entry.includes("Brenner"), "Order B: EC Task Card must be active on Continue turn");
        assert.strictEqual(ieTaskCardB.keys, "", "Order B: Upstream IE Minds MUST remain deactivated on Continue generation turn");
        const finalBrenner = run3SlotHook(orderB, "output", "ENTITY_BEGIN\nentity: Brenner\ntype: Person\ncategory: Guard\nmbti: ISTJ\nappearance: Tall\npersonality: Stoic\ndrive: Duty\nconnections: Hilda\ndescription: A stoic guard.\nENTITY_END", false, sharedCards, sharedInfo, sharedHistory);
        assert(finalBrenner.includes('>>> Generated "Brenner" [Person] (100%): Card added to Story Cards!'), `Order B: Expected 100% completion notice, got: ${finalBrenner}`);

        sharedInfo.actionCount = 6;
        const ieIn = run3SlotHook(orderB, "input", "/ie -s", false, sharedCards, sharedInfo, sharedHistory);
        sharedHistory.push({ type: "do", text: ieIn });
        run3SlotHook(orderB, "context", "World Lore:\n\nRecent Story:\n" + ieIn, false, sharedCards, sharedInfo, sharedHistory);
        const ieOut = run3SlotHook(orderB, "output", "Ignored model prose", false, sharedCards, sharedInfo, sharedHistory);
        assert(ieOut.includes("/IE status -> Active Minds"), `Order B: Expected /IE status output preserved past downstream EC, got: ${ieOut}`);
    }

    console.log("   ✔ Pure 3-Slot Modular Waterfall ([AM, EC, IE] & [AM, IE, EC]) and [Disabled] Reconciler verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL INNER-ENTITY CSCP MULTI-VM TESTS PASSED (100% SUCCESS)");
console.log("==================================================================");
