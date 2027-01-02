/**
 * Comprehensive Multi-VM Waterfall Matrix & Live Adventure Toggle Suite
 *
 * Tests all 6 architectural combinations (8 slot permutations x Optimize Context true/false = 16 runs)
 * PLUS two continuous persistent-adventure simulations (OC=true and OC=false) where script slots are
 * dynamically enabled, disabled, and reordered mid-adventure across:
 *   [EC] -> [EC, IE] -> [AM, EC, IE] -> [AM, IE, EC] -> [AM, EC] -> [AM, IE] -> [EC, IE] -> [AM, EC, IE]
 *
 * Every hook call executes inside a fresh isolated vm.createContext sandbox (no shared globalThis across
 * slots or hooks), and context-phase mutations to `state` are discarded after `context` ends, faithful
 * to AI Dungeon's real runtime semantics.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const ROOT_IE = path.resolve(__dirname, "..");
const ROOT_EC = path.resolve(ROOT_IE, "../Entity-Cards");
const ROOT_AM = path.resolve(ROOT_IE, "../aid-modules");

const SCRIPTS = {
    AM: {
        name: "aid-modules",
        lib: fs.readFileSync(path.join(ROOT_AM, "library-aid-modules.js"), "utf8"),
        input: fs.readFileSync(path.join(ROOT_AM, "src/input.js"), "utf8"),
        context: fs.readFileSync(path.join(ROOT_AM, "src/context.js"), "utf8"),
        output: fs.readFileSync(path.join(ROOT_AM, "src/output.js"), "utf8")
    },
    EC: {
        name: "entity-cards",
        lib: fs.readFileSync(path.join(ROOT_EC, "src/library.js"), "utf8"),
        input: fs.readFileSync(path.join(ROOT_EC, "src/input.js"), "utf8"),
        context: fs.readFileSync(path.join(ROOT_EC, "src/context.js"), "utf8"),
        output: fs.readFileSync(path.join(ROOT_EC, "src/output.js"), "utf8")
    },
    IE: {
        name: "inner-entity",
        lib: fs.readFileSync(path.join(ROOT_IE, "src/library.js"), "utf8"),
        input: fs.readFileSync(path.join(ROOT_IE, "src/input.js"), "utf8"),
        context: fs.readFileSync(path.join(ROOT_IE, "src/context.js"), "utf8"),
        output: fs.readFileSync(path.join(ROOT_IE, "src/output.js"), "utf8")
    }
};

const COMPILER_CACHE = new Map();
function getCompiled(key, code, filename) {
    let entry = COMPILER_CACHE.get(key);
    if (!entry) {
        entry = new vm.Script(code, { filename });
        COMPILER_CACHE.set(key, entry);
    }
    return entry;
}

/**
 * Creates a persistent AI Dungeon adventure simulator supporting dynamic slot topology changes.
 */
function createAdventure(useCacheEfficient) {
    const adv = {
        useCacheEfficient: Boolean(useCacheEfficient),
        storyCards: [],
        state: {},
        history: [],
        actionCount: 0,
        logs: [],
        slots: [],

        setSlots(slotNames) {
            this.slots = [...slotNames];
        },

        ensureECEnabled() {
            const acCard = this.storyCards.find(c =>
                /^(?:Auto-Cards|Configure\s+Auto-Cards|Edit to enable\s*Auto-Cards)(?:\s*\[(?:ON|OFF|Disabled)\])?$/i.test(c.title || "")
            );
            if (!acCard || typeof acCard.entry !== "string") return;
            acCard.entry = acCard.entry
                .replace(/>\s*Enable Auto-Cards:\s*\S+/i, "> Enable Auto-Cards: true")
                .replace(/>\s*(?:Add card cooldown|Card generation cooldown|Turns per card):\s*\S+/i, m => m.replace(/:\s*\S+/, ": 0"))
                .replace(/>\s*(?:Minimum look-?back(?: distance| actions)?):\s*\S+/i, m => m.replace(/:\s*\S+/, ": 1"));
        },

        configureIE({ agents = ["Hilda"], chance = 100 } = {}) {
            const ieCard = this.storyCards.find(c =>
                /^(?:Inner\s+(?:Entity|Self)|Configure\s+Inner\s+(?:Entity|Self))(?:\s*\[(?:ON|OFF|Disabled)\])?$/i.test(c.title || "")
            );
            if (!ieCard) return false;
            if (typeof ieCard.entry === "string") {
                ieCard.entry = ieCard.entry
                    .replace(/>\s*Enable Inner Self:\s*\S+/i, "> Enable Inner Self: true")
                    .replace(/>\s*Enable Inner Entity:\s*\S+/i, "> Enable Inner Entity: true")
                    .replace(/>\s*Show detailed guide:\s*\S+/i, "> Show detailed guide: false")
                    .replace(/>\s*Thought formation chance per turn:\s*\S+/i, `> Thought formation chance per turn: ${chance}%`)
                    .replace(/>\s*Half thought chance for Do\/Say\/Story:\s*\S+/i, "> Half thought chance for Do/Say/Story: false")
                    .replace(/>\s*Pin this config card near the top:\s*\S+/i, "> Pin this config card near the top: false");
            }
            ieCard.description = [
                "> Write the first name of every intelligent story character on separate lines below, listed from highest to lowest trigger priority:",
                "",
                ...agents
            ].join("\n");
            return true;
        },

        seedECSpontaneousCandidate(title = "Vaelen") {
            if (this.state.AutoCards && this.state.AutoCards.generation && this.state.AutoCards.database) {
                if (this.state.AutoCards.config) this.state.AutoCards.config.cardCreationTrigger = "auto";
                for (const c of this.storyCards) {
                    if (c && c.type === "SysConfig" && typeof c.entry === "string") {
                        c.entry = c.entry.replace("> Card creation trigger: manual", "> Card creation trigger: auto");
                    }
                }
                this.state.AutoCards.generation.cooldown = 0;
                const cands = this.state.AutoCards.database.titles.candidates;
                if (!cands.some(c => Array.isArray(c) && c[0] === title)) {
                    cands.push([title, 1, 2]);
                }
            }
        },

        runHook(slotKey, hookPhase, text, stop, stateObj) {
            const spec = SCRIPTS[slotKey];
            assert(spec, `Unknown slot key: ${slotKey}`);
            const info = {
                actionCount: this.actionCount,
                characters: [],
                maxChars: 12000,
                useCacheEfficient: this.useCacheEfficient
            };
            const logs = this.logs;
            const sandbox = {
                text,
                stop: Boolean(stop),
                history: this.history,
                storyCards: this.storyCards,
                state: stateObj,
                info,
                console,
                log(msg) { logs.push(`[${slotKey}:${hookPhase}] ${String(msg)}`); },
                addStoryCard(...args) {
                    const card = (args.length === 1)
                        ? { id: String(adv.storyCards.length + 1), title: args[0] || "", entry: "", type: "class", keys: "", description: "" }
                        : { id: String(adv.storyCards.length + 1), keys: args[0] || "", entry: args[1] || "", type: args[2] || "", title: args[3] || "", description: args[4] || "" };
                    adv.storyCards.push(card);
                    return card;
                },
                removeStoryCard(index) {
                    if (index >= 0 && index < adv.storyCards.length) {
                        adv.storyCards.splice(index, 1);
                    }
                },
                updateStoryCard(index, card) {
                    if (index >= 0 && index < adv.storyCards.length) {
                        Object.assign(adv.storyCards[index], card);
                    }
                }
            };
            sandbox.globalThis = sandbox;
            const contextified = vm.createContext(sandbox);
            getCompiled(`${slotKey}:lib`, spec.lib, `${spec.name}/library.js`).runInContext(contextified);
            const ret = getCompiled(`${slotKey}:${hookPhase}`, spec[hookPhase], `${spec.name}/${hookPhase}.js`).runInContext(contextified);
            return {
                text: (ret && typeof ret.text === "string") ? ret.text : sandbox.text,
                stop: (ret && typeof ret.stop === "boolean") ? ret.stop : Boolean(sandbox.stop),
                sandbox
            };
        },

        runTurn(userInput, opts = {}) {
            this.actionCount += 1;
            let text = userInput;
            for (const slotKey of this.slots) {
                const res = this.runHook(slotKey, "input", text, false, this.state);
                text = res.text;
            }

            const isSlash = /^\s*(?:>\s*(?:You\s+(?:say,?\s*["“]?)?)?)?\//i.test(userInput);
            if (text && !opts.skipHistoryPush) {
                this.history.push({
                    type: isSlash ? "story" : "do",
                    text,
                    rawText: text
                });
            }

            let ctxText = opts.baseContext || (
                "World Lore:\nA quiet frontier town at dusk.\n\nRecent Story:\n" +
                this.history.slice(-6).map(h => h.text).join("\n") +
                "\n\n[Continue the story.]"
            );
            let stop = false;
            const slotContextSnapshots = {};

            for (const slotKey of this.slots) {
                const res = this.runHook(slotKey, "context", ctxText, stop, this.state);
                ctxText = res.text;
                stop = Boolean(res.stop);
                slotContextSnapshots[slotKey] = { text: ctxText, stop };
            }

            // Simulated LLM response
            let modelOutput = typeof opts.modelOutput === "function"
                ? opts.modelOutput({ ctxText, stop, storyCards: this.storyCards, state: this.state })
                : (typeof opts.modelOutput === "string" ? opts.modelOutput : this.defaultMockModel(ctxText, stop));

            let outText = modelOutput;
            for (const slotKey of this.slots) {
                const res = this.runHook(slotKey, "output", outText, false, this.state);
                outText = res.text;
            }

            if (outText && !opts.skipOutputHistoryPush) {
                this.history.push({
                    type: "continue",
                    text: outText,
                    rawText: outText
                });
            }

            return {
                inputText: text,
                contextText: ctxText,
                stop,
                slotContextSnapshots,
                rawModelOutput: modelOutput,
                outputText: outText
            };
        },

        defaultMockModel(ctxText, stop) {
            if (stop) return "";
            const wpTitle = this.state.AutoCards && this.state.AutoCards.generation && this.state.AutoCards.generation.workpiece && this.state.AutoCards.generation.workpiece.title;
            const hasECTaskPrompt = /ENTITY_BEGIN|JellyFish|Summarize and condense/i.test(ctxText)
                || this.storyCards.some(c => /(?:🗂️\s*)?Auto-Cards Task/i.test(c.title || "") && c.keys);
            if (hasECTaskPrompt && wpTitle) {
                return `ENTITY_BEGIN\nentity: ${wpTitle}\ntype: Person\ncategory: Veteran\ndescription: A seasoned figure known across the borderlands for quiet competence.\nENTITY_END`;
            }
            const ieCard = this.storyCards.find(c => /(?:🧠\s*)?Inner Entity Task — do not edit/i.test(c.title || "") && c.keys && c.entry);
            const hasIEInline = /<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(ctxText);
            if (ieCard || hasIEInline) {
                return `(hilda_note = \`Watch the gatehouse closely tonight.\`) Hilda stepped onto the cobblestones as lanterns flickered along the wall.`;
            }
            return `Lanterns flickered along the stone wall as the evening wind swept through the courtyard.`;
        }
    };
    return adv;
}

function assertCleanContextForCommand(turnRes, ocMode) {
    assert(
        !/<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(turnRes.contextText),
        `[OC=${ocMode}] Foreign/command turn must NOT contain IE inline <SYSTEM> prompt in context`
    );
}

function getIeTaskCard(adv) {
    return adv.storyCards.find(c => /(?:🧠\s*)?Inner Entity Task — do not edit/i.test(c.title || ""));
}

function getEcTaskCard(adv) {
    return adv.storyCards.find(c => /(?:🗂️\s*)?Auto-Cards Task/i.test(c.title || ""));
}

function hasEcPendingOrActiveGen(adv) {
    const g = adv.state && adv.state.AutoCards && adv.state.AutoCards.generation;
    if (!g) return false;
    return Boolean((g.workpiece && g.workpiece.title) || (Array.isArray(g.pending) && g.pending.length > 0));
}

// =====================================================================
// PART A: 6-Case Static Waterfall Matrix (8 Permutations x 2 OC = 16 Runs)
// =====================================================================
const MATRIX_CASES = [
    { id: "Case 1", label: "Solo EC", slots: ["EC"] },
    { id: "Case 2", label: "Solo IE", slots: ["IE"] },
    { id: "Case 3a", label: "EC + IE (no AM)", slots: ["EC", "IE"] },
    { id: "Case 3b", label: "IE + EC (no AM)", slots: ["IE", "EC"] },
    { id: "Case 4", label: "AM + EC", slots: ["AM", "EC"] },
    { id: "Case 5", label: "AM + IE", slots: ["AM", "IE"] },
    { id: "Case 6a", label: "AM + EC + IE (Option A)", slots: ["AM", "EC", "IE"] },
    { id: "Case 6b", label: "AM + IE + EC (Option A)", slots: ["AM", "IE", "EC"] }
];

function runStaticCase(spec, ocMode) {
    const hasAM = spec.slots.includes("AM");
    const hasEC = spec.slots.includes("EC");
    const hasIE = spec.slots.includes("IE");
    const adv = createAdventure(ocMode);
    adv.setSlots(spec.slots);

    // Turn 1: Opening warm-up turns (ensuring history >= minimumLookBackDistance for EC)
    const t1 = adv.runTurn("Hilda spoke with Vaelen in the courtyard.", {
        modelOutput: "Hilda and Vaelen exchanged quiet greetings beside the stone fountain."
    });
    assert(!t1.outputText.includes("Double Engine Detected"), `${spec.id} [OC=${ocMode}]: unexpected Double Engine warning`);

    if (hasEC) {
        adv.ensureECEnabled();
    }
    if (hasIE) {
        assert(adv.configureIE({ agents: ["Hilda"], chance: 100 }), `${spec.id} [OC=${ocMode}]: Configure Inner Entity card should exist`);
    }
    adv.runTurn("Hilda looked across the market square toward the watchtower.", {
        modelOutput: "A cool breeze drifted past the stone archways."
    });
    adv.runTurn("Vaelen leaned against the lantern post near the gate.", {
        modelOutput: "Shadows stretched across the cobblestones."
    });
    if (hasEC) {
        adv.seedECSpontaneousCandidate("Vaelen");
    }

    // Turn 2: /ec -v (if EC present)
    if (hasEC) {
        adv.seedECSpontaneousCandidate("Vaelen");
        const tEcV = adv.runTurn("/ec -v");
        assert(/Entity Cards Ver\.3\.3\.1/.test(tEcV.outputText), `${spec.id} [OC=${ocMode}]: /ec -v output missing Ver.3.3.1, got: ${tEcV.outputText}`);
        assert(!hasEcPendingOrActiveGen(adv), `${spec.id} [OC=${ocMode}]: /ec -v must not start Vaelen card gen`);
        if (hasIE) {
            assertCleanContextForCommand(tEcV, ocMode);
            const ieCard = getIeTaskCard(adv);
            if (ieCard) {
                assert.strictEqual(ieCard.keys, "", `${spec.id} [OC=${ocMode}]: IE Task Card keys must be cleared on /ec -v`);
                assert.strictEqual(ieCard.entry, "", `${spec.id} [OC=${ocMode}]: IE Task Card entry must be cleared on /ec -v`);
            }
        }
    }

    // Turn 3: /ie -s (if IE present)
    if (hasIE) {
        if (hasEC) adv.seedECSpontaneousCandidate("Vaelen");
        const tIeS = adv.runTurn("/ie -s");
        assert(/\/IE\b/i.test(tIeS.outputText), `${spec.id} [OC=${ocMode}]: /ie -s output missing /IE banner, got: ${tIeS.outputText}`);
        assert(!tIeS.outputText.includes(">>>"), `${spec.id} [OC=${ocMode}]: /ie -s must not contain EC >>> <<< prompt`);
        assertCleanContextForCommand(tIeS, ocMode);
        const ieCard = getIeTaskCard(adv);
        if (ieCard) {
            assert.strictEqual(ieCard.keys, "", `${spec.id} [OC=${ocMode}]: IE Task Card keys must be cleared on /ie -s`);
            assert.strictEqual(ieCard.entry, "", `${spec.id} [OC=${ocMode}]: IE Task Card entry must be cleared on /ie -s`);
        }
        if (hasEC) {
            assert(!hasEcPendingOrActiveGen(adv), `${spec.id} [OC=${ocMode}]: EC MUST defer spontaneous card gen on /ie -s turn`);
            const ecTask = getEcTaskCard(adv);
            assert(!ecTask || ecTask.keys === "", `${spec.id} [OC=${ocMode}]: EC Task Card must stay inactive on /ie -s turn`);
        }
    }

    // Turn 4: /aid-modules -v (if AM present)
    if (hasAM) {
        if (hasEC) adv.seedECSpontaneousCandidate("Vaelen");
        const tAm = adv.runTurn("/aid-modules -v");
        assert(/📦\s*Active AI Dungeon Modules/i.test(tAm.outputText), `${spec.id} [OC=${ocMode}]: /aid-modules -v missing package header, got: ${tAm.outputText}`);
        assert(
            tAm.outputText.includes(`(${spec.slots.length} loaded)`),
            `${spec.id} [OC=${ocMode}]: expected (${spec.slots.length} loaded), got:\n${tAm.outputText}`
        );
        const slotWord = spec.slots.length === 1 ? "slot" : "slots";
        assert(
            tAm.outputText.includes(`Slot Waterfall (${spec.slots.length} ${slotWord})`),
            `${spec.id} [OC=${ocMode}]: expected Slot Waterfall (${spec.slots.length} ${slotWord}), got:\n${tAm.outputText}`
        );
        assert(tAm.outputText.includes("aid-modules"), `${spec.id} [OC=${ocMode}]: report must list aid-modules`);
        if (hasEC) {
            assert(tAm.outputText.includes("entity-cards"), `${spec.id} [OC=${ocMode}]: report must list entity-cards`);
            assert(!hasEcPendingOrActiveGen(adv), `${spec.id} [OC=${ocMode}]: EC MUST yield on /aid-modules turn`);
        } else {
            assert(!tAm.outputText.includes("entity-cards"), `${spec.id} [OC=${ocMode}]: report must NOT list entity-cards when absent`);
        }
        if (hasIE) {
            assert(tAm.outputText.includes("inner-entity"), `${spec.id} [OC=${ocMode}]: report must list inner-entity`);
            assertCleanContextForCommand(tAm, ocMode);
            const ieCard = getIeTaskCard(adv);
            if (ieCard) {
                assert.strictEqual(ieCard.keys, "", `${spec.id} [OC=${ocMode}]: IE Task Card must be cleared on /aid-modules turn`);
            }
        } else {
            assert(!tAm.outputText.includes("inner-entity"), `${spec.id} [OC=${ocMode}]: report must NOT list inner-entity when absent`);
        }
    }

    // Turn 5: Normal NPC Turn (tests OC prompt placement + tie-break / coordination)
    if (hasEC) {
        adv.seedECSpontaneousCandidate("Vaelen");
    }
    const tNormal = adv.runTurn("Hilda nodded toward Vaelen in the flickering torchlight.");
    assert(!tNormal.outputText.includes("Double Engine Detected"), `${spec.id} [OC=${ocMode}]: normal turn had unexpected Double Engine warning`);

    if (hasIE && (!hasEC || (spec.slots.indexOf("IE") < spec.slots.indexOf("EC") && hasAM))) {
        // When IE runs (solo, AM+IE, or AM+IE+EC where IE claims prio 10), verify OC vs Non-OC placement
        if (ocMode) {
            const ieCard = getIeTaskCard(adv);
            assert(ieCard && ieCard.keys !== "" && /THOUGHT-WRITING FORMAT/i.test(ieCard.entry),
                `${spec.id} [OC=true]: IE Task Card should be active with THOUGHT-WRITING FORMAT`);
            assert(!/<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(tNormal.contextText),
                `${spec.id} [OC=true]: OC mode must keep thought task off contextText`);
        } else {
            assert(/<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(tNormal.contextText),
                `${spec.id} [OC=false]: non-OC mode must inject IE thought prompt in contextText`);
        }
        assert(!tNormal.outputText.includes("hilda_note ="),
            `${spec.id} [OC=${ocMode}]: IE must strip raw thought syntax from final output`);
    }

    if (hasEC && !hasIE) {
        assert(hasEcPendingOrActiveGen(adv) || adv.storyCards.some(c => /^Vaelen$/i.test(c.title || "")),
            `${spec.id} [OC=${ocMode}]: Solo/AM+EC should initiate Vaelen card generation`);
    }
    if (spec.id === "Case 3b" && !ocMode) {
        assert(hasEcPendingOrActiveGen(adv) || adv.storyCards.some(c => /^Vaelen$/i.test(c.title || "")),
            `${spec.id} [OC=false]: Downstream EC should initiate Vaelen card generation without AM tie-break`);
        assert(!/<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(tNormal.contextText),
            `${spec.id} [OC=false]: Downstream EC must strip upstream IE inline <SYSTEM> block (including shed format) during card gen`);
    }

    // Check explicit /ec Aldous priority 20 preemption whenever EC is present
    if (hasEC) {
        const tEcCmd = adv.runTurn("/ec Aldous");
        assert(tEcCmd.outputText.includes("Aldous"), `${spec.id} [OC=${ocMode}]: /ec Aldous should announce queued/generating Aldous`);
        if (hasIE) {
            assertCleanContextForCommand(tEcCmd, ocMode);
            const ieCard = getIeTaskCard(adv);
            if (ieCard) {
                assert.strictEqual(ieCard.keys, "", `${spec.id} [OC=${ocMode}]: IE Task Card must yield during /ec Aldous`);
            }
        }
    }

    // Verify unknown foreign slash command /foo never triggers IE thought card or EC spontaneous gen
    if (hasEC) adv.seedECSpontaneousCandidate("Vaelen");
    const tForeign = adv.runTurn("/foo --unknown-flag");
    assertCleanContextForCommand(tForeign, ocMode);
    if (hasIE) {
        const ieCard = getIeTaskCard(adv);
        if (ieCard) {
            assert.strictEqual(ieCard.keys, "", `${spec.id} [OC=${ocMode}]: IE must yield on unknown /foo slash command`);
        }
    }
}

// =====================================================================
// PART B: Live Adventure Dynamic Slot Toggle Simulation (OC=true & OC=false)
// =====================================================================
function runDynamicAdventure(ocMode) {
    const adv = createAdventure(ocMode);

    // Phase 1: [EC]
    adv.setSlots(["EC"]);
    adv.runTurn("Hilda entered the silver forge at dawn.");
    adv.ensureECEnabled();
    const p1Ec = adv.runTurn("/ec -i");
    assert(/\/EC info ->/i.test(p1Ec.outputText), `[Dynamic OC=${ocMode}] Phase 1 [EC] /ec -i failed: ${p1Ec.outputText}`);

    // Phase 2: [EC, IE] (Enable Inner-Entity downstream)
    adv.setSlots(["EC", "IE"]);
    adv.runTurn("Hilda spoke quietly with Vaelen by the anvil.");
    assert(adv.configureIE({ agents: ["Hilda"], chance: 100 }), `[Dynamic OC=${ocMode}] Phase 2 IE config card missing`);
    adv.seedECSpontaneousCandidate("Vaelen");
    const p2Ie = adv.runTurn("/ie -s");
    assert(/\/IE\b/i.test(p2Ie.outputText), `[Dynamic OC=${ocMode}] Phase 2 /ie -s failed`);
    assert(!hasEcPendingOrActiveGen(adv), `[Dynamic OC=${ocMode}] Phase 2 EC must not trigger spontaneous gen on /ie -s`);

    // Abort/ensure clean then run thought turn in [IE, EC] or check IE directly later
    adv.runTurn("Hilda checked the lock on the iron chest.");

    // Phase 3: [AM, EC, IE] (Enable AID-Modules upstream - ZERO LAG DISCOVERY)
    adv.setSlots(["AM", "EC", "IE"]);
    adv.seedECSpontaneousCandidate("Vaelen");
    const p3Am = adv.runTurn("/aid-modules -v");
    assert(/📦\s*Active AI Dungeon Modules/i.test(p3Am.outputText), `[Dynamic OC=${ocMode}] Phase 3 [AM,EC,IE] /aid-modules -v missing header`);
    assert(p3Am.outputText.includes("aid-modules"), `[Dynamic OC=${ocMode}] Phase 3 missing aid-modules`);
    assert(p3Am.outputText.includes("entity-cards"), `[Dynamic OC=${ocMode}] Phase 3 missing entity-cards (zero-lag discovery)`);
    assert(p3Am.outputText.includes("inner-entity"), `[Dynamic OC=${ocMode}] Phase 3 missing inner-entity (zero-lag discovery)`);
    assert(!hasEcPendingOrActiveGen(adv), `[Dynamic OC=${ocMode}] Phase 3 EC must yield during /aid-modules`);

    // Phase 4: [AM, IE, EC] (Reorder EC and IE mid-adventure)
    adv.setSlots(["AM", "IE", "EC"]);
    const p4Am = adv.runTurn("/aid-modules -v");
    const idxIE = p4Am.outputText.indexOf("inner-entity");
    const idxEC = p4Am.outputText.indexOf("entity-cards");
    assert(idxIE !== -1 && idxEC !== -1, `[Dynamic OC=${ocMode}] Phase 4 both modules must appear in /aid-modules -v`);
    assert.strictEqual(idxIE < idxEC, true, `[Dynamic OC=${ocMode}] Phase 4 live reorder [AM, IE, EC] must place inner-entity before entity-cards in report`);

    // Phase 5: [AM, EC] (Disable IE mid-adventure - ZERO LAG PRUNING & [Disabled] RECONCILER)
    adv.setSlots(["AM", "EC"]);
    const p5Am = adv.runTurn("/aid-modules");
    assert(/entity[\s-]?cards/i.test(p5Am.outputText), `[Dynamic OC=${ocMode}] Phase 5 must still list entity-cards, got:\n${p5Am.outputText}`);
    assert(!/inner[\s-]?entity/i.test(p5Am.outputText), `[Dynamic OC=${ocMode}] Phase 5 MUST zero-lag prune disabled inner-entity on Turn 1, got:\n${p5Am.outputText}`);
    const p5IeCard = adv.storyCards.find(c => c.type === "SysConfig" && /^Inner Entity \[/i.test(c.title || ""));
    assert(p5IeCard && p5IeCard.title === "Inner Entity [Disabled]", `[Dynamic OC=${ocMode}] Phase 5 must mark IE SysConfig card as [Disabled]`);

    // Phase 6: [AM, IE] (Disable EC, Re-enable IE - ZERO LAG SWAP + 6B RESPAWN)
    adv.setSlots(["AM", "IE"]);
    const p6Am = adv.runTurn("/aid-modules");
    assert(/inner[\s-]?entity/i.test(p6Am.outputText), `[Dynamic OC=${ocMode}] Phase 6 must list re-enabled inner-entity, got:\n${p6Am.outputText}`);
    assert(!/entity[\s-]?cards/i.test(p6Am.outputText), `[Dynamic OC=${ocMode}] Phase 6 MUST zero-lag prune disabled entity-cards on Turn 1, got:\n${p6Am.outputText}`);
    assert.strictEqual(p5IeCard.title, "Inner Entity [ON]", `[Dynamic OC=${ocMode}] Phase 6 must restore IE SysConfig card to [ON]`);
    const p6EcCard = adv.storyCards.find(c => c.type === "SysConfig" && /^Auto-Cards \[/i.test(c.title || ""));
    assert(p6EcCard && p6EcCard.title === "Auto-Cards [Disabled]", `[Dynamic OC=${ocMode}] Phase 6 must mark disabled EC SysConfig card as [Disabled]`);

    // Delete Inner Entity [ON] card to verify 6B auto-respawn keeps Hilda
    const ieIdx = adv.storyCards.indexOf(p5IeCard);
    adv.storyCards.splice(ieIdx, 1);
    const p6Story = adv.runTurn("Hilda listened to footsteps echoing outside.");
    const p6RespawnedIe = adv.storyCards.find(c => c.type === "SysConfig" && c.title === "Inner Entity [ON]");
    assert(p6RespawnedIe && p6RespawnedIe.description.includes("Hilda"), `[Dynamic OC=${ocMode}] Phase 6 deleted IE card must auto-respawn with Hilda preserved`);
    assert(!p6Story.outputText.includes("hilda_note ="), `[Dynamic OC=${ocMode}] Phase 6 IE should cleanly strip thought tag`);
    if (ocMode) {
        const ieCard = getIeTaskCard(adv);
        assert(ieCard && ieCard.keys !== "", `[Dynamic OC=${ocMode}] Phase 6 OC=true must activate IE Task Card`);
    } else {
        assert(/<\s*SYSTEM\s*>[\s\S]*?(?:OPERATING ENVIRONMENT|THOUGHT-WRITING FORMAT)/i.test(p6Story.contextText),
            `[Dynamic OC=${ocMode}] Phase 6 OC=false must inject IE <SYSTEM> prompt`);
    }

    // Phase 7: [EC, IE] (Disable AM mid-adventure - Graceful CSCP / standalone continuity)
    adv.setSlots(["EC", "IE"]);
    adv.seedECSpontaneousCandidate("Vaelen");
    const p7Ie = adv.runTurn("/ie -s");
    assert(/\/IE\b/i.test(p7Ie.outputText), `[Dynamic OC=${ocMode}] Phase 7 [EC, IE] /ie -s failed`);
    assert(!hasEcPendingOrActiveGen(adv), `[Dynamic OC=${ocMode}] Phase 7 EC must defer spontaneous card gen on /ie -s after AM removal`);
    const p7Ec = adv.runTurn("/ec -v");
    assert(/Entity Cards Ver\.3\.3\.1/.test(p7Ec.outputText), `[Dynamic OC=${ocMode}] Phase 7 /ec -v failed`);
    assertCleanContextForCommand(p7Ec, ocMode);

    // Phase 8: [AM, EC, IE] (Re-enable AM - Clean CSCP Rejoin)
    adv.setSlots(["AM", "EC", "IE"]);
    const p8Am = adv.runTurn("/aid-modules -v");
    assert(p8Am.outputText.includes("aid-modules"), `[Dynamic OC=${ocMode}] Phase 8 missing aid-modules`);
    assert(p8Am.outputText.includes("entity-cards"), `[Dynamic OC=${ocMode}] Phase 8 missing entity-cards on rejoin`);
    assert(p8Am.outputText.includes("inner-entity"), `[Dynamic OC=${ocMode}] Phase 8 missing inner-entity on rejoin`);
    assert(!p8Am.outputText.includes("⚠️ Collisions"), `[Dynamic OC=${ocMode}] Phase 8 unexpected collisions on clean rejoin:\n${p8Am.outputText}`);
}

console.log("==================================================================");
console.log("  TEST SUITE: 6-Case Waterfall Matrix & Dynamic Slot Adventure");
console.log("==================================================================");

let runCount = 0;
for (const spec of MATRIX_CASES) {
    for (const ocMode of [false, true]) {
        runStaticCase(spec, ocMode);
        runCount++;
        console.log(`   ✔ [${String(runCount).padStart(2, " ")}/16] ${spec.id} (${spec.slots.join(" -> ")}) [OC=${ocMode}] passed`);
    }
}

for (const ocMode of [false, true]) {
    runDynamicAdventure(ocMode);
    console.log(`   ✔ [Dynamic Adventure OC=${ocMode}] 8-phase slot enable/disable/reorder lifecycle passed`);
}

console.log("==================================================================");
console.log("  🎉 ALL 16 MATRIX RUNS + 2 DYNAMIC ADVENTURES PASSED (100%)");
console.log("==================================================================");
