#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const IE_LIB = path.resolve(__dirname, "../src/library.js");
const PACKS_DIRS = [
    path.resolve(__dirname, "../../Entity-Tune/src/dict-packs"),
    path.resolve(__dirname, "../../aid-stdio/examples/dict-packs")
];
function resolvePackPath(filename) {
    for (const dir of PACKS_DIRS) {
        const candidate = path.join(dir, filename);
        if (fs.existsSync(candidate)) return candidate;
    }
    throw new Error(`Could not locate dict pack: ${filename}`);
}
const AIDDict = require(path.resolve(__dirname, "../../aid-stdio/src/aid-dict.js"));

const ieCode = fs.readFileSync(IE_LIB, "utf8");

function parseMarkdownPack(filePath) {
    const md = fs.readFileSync(filePath, "utf8");
    const title = (md.match(/\*\*Title:\*\*\s*`([^`]+)`/) || [])[1];
    const type = (md.match(/\*\*Type:\*\*\s*`([^`]+)`/) || [])[1] || "SysDict";
    const entry = (md.match(/\*\*Entry:\*\*\s*```text\r?\n([\s\S]*?)\r?\n```/) || [])[1] || "";
    const description = (md.match(/\*\*Description:\*\*\s*```yaml\r?\n([\s\S]*?)\r?\n```/) || [])[1] || "";
    assert(title && description, `Could not parse pack template: ${filePath}`);
    return { type, title, keys: "", entry, description };
}

function createVM({ storyCards = [], info = {}, history = [], state = {} } = {}) {
    const sandbox = {
        storyCards,
        info,
        history,
        state,
        text: "",
        stop: false,
        log: () => {},
        console,
        addStoryCard(keys = "", entry = "", type = "class", title = "", description = "", opts = null) {
            const card = { keys, entry, type, title, description };
            storyCards.push(card);
            return (opts && opts.returnCard) ? card : storyCards.length - 1;
        },
        removeStoryCard(idx) {
            if (idx >= 0 && idx < storyCards.length) storyCards.splice(idx, 1);
        }
    };
    sandbox.globalThis = sandbox;
    const ctx = vm.createContext(sandbox);
    vm.runInContext(ieCode, ctx);
    return { sandbox, ctx };
}

function runCmd(vmObj, cmd) {
    vmObj.sandbox.text = cmd;
    vmObj.sandbox.InnerEntity("input");
    vmObj.sandbox.text = "";
    vmObj.sandbox.InnerEntity("output");
    return vmObj.sandbox.text;
}

console.log("==================================================================");
console.log("  TEST SUITE: IE Brain Cap & Pluggable Cognitive Framing Engine");
console.log("==================================================================");

// 1. Verify all starter framing & genre markdown packs parse cleanly in AIDDict
{
    AIDDict.clearCache();
    AIDDict.setActiveLang("en");
    const packFiles = [
        "frames-core.md",
        "frames-medical.md",
        "genre-fantasy.md",
        "genre-historical.md",
        "genre-horror-noir.md",
        "genre-modern.md",
        "genre-scifi.md",
        "genre-wasteland.md",
        "genre-isekai-litrpg.md"
    ];
    const cards = packFiles.map(f => parseMarkdownPack(resolvePackPath(f)));
    const senses = AIDDict.getMap("ie.senses", { storyCards: cards, lowercase: true });
    const frames = AIDDict.getMap("ie.frames", { storyCards: cards, lowercase: true });
    const warnings = AIDDict.getWarnings();
    assert.strictEqual(warnings.length, 0, `Expected 0 SysDict parse warnings, got: ${JSON.stringify(warnings)}`);
    assert.strictEqual(Object.keys(senses).length, 8, `Expected 8 universal senses, got ${Object.keys(senses).length}`);
    assert(Object.keys(frames).length >= 50, `Expected 50+ combined frames across core+medical+7 genres, got ${Object.keys(frames).length}`);
    for (const s of ["visual", "auditory", "tactile", "olfactory", "gustatory", "kinesthetic", "somatic", "spatial"]) {
        assert(senses[s], `Missing sense: ${s}`);
    }
    for (const f of ["ledger", "hearth", "strict_father", "nurturant_parent", "stewardship", "mercy", "dominion", "spite", "opportunism", "anatomy", "triage", "alchemy", "seamanship", "casefile", "signal", "scavenge", "system"]) {
        assert(frames[f], `Missing frame: ${f}`);
    }
    console.log(`   ✔ 1. All 9 SysDict templates parsed cleanly (8 senses, ${Object.keys(frames).length} frames, 0 warnings)`);
}

// 2. Cognitive framing: off injects nothing; always reads Character Story Card & Brain.keys override
{
    const cards = [
        parseMarkdownPack(resolvePackPath("frames-core.md")),
        parseMarkdownPack(resolvePackPath("frames-medical.md")),
        {
            type: "character",
            title: "Dr. Elena",
            keys: "Elena, Dr. Elena",
            entry: "A weary plague physician who guards the infirmary.",
            description: "frames: anatomy, hearth\nsenses: auditory, somatic, visual\nmax_brain: 1200"
        }
    ];
    const history = [{ type: "story", text: "Elena checks the feverish patient." }];
    const info = { actionCount: 2, maxChars: 8000, useCacheEfficient: false };
    const state = {
        InnerSelf: {
            config: null,
            forceAgent: "Dr. Elena"
        }
    };
    const v = createVM({ storyCards: cards, info, history, state });

    // Register Dr. Elena via real /ie command so context hook schedules her thought task
    runCmd(v, '/ie -a "Dr. Elena" --think');

    // Initialize config card via /ie -i
    const diagDefault = runCmd(v, "/ie -i");
    assert(diagDefault.includes("Max Brain Chars: 4000"), `Expected default Max Brain Chars: 4000, got:\n${diagDefault}`);
    assert(diagDefault.includes("Cognitive Framing: constrained"), `Expected default Cognitive Framing: constrained, got:\n${diagDefault}`);
    assert(diagDefault.includes("8 senses loaded"), `Expected 8 senses loaded in /ie -i, got:\n${diagDefault}`);

    // Default constrained mode auto-activates explicit per-character Story Card frames/senses
    v.sandbox.text = "Recent Story:\nElena listens to the patient breathe in silence.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(v.sandbox.text.includes("Primary: anatomy"), `Expected constrained mode to honor explicit Story Card frames, got:\n${v.sandbox.text}`);

    // Explicit mode off -> 0 framing injected even with Story Card frames
    const offRes = runCmd(v, "/ie --framing off");
    assert(offRes.includes("off"), `Expected framing off confirmation, got: ${offRes}`);
    v.sandbox.info.actionCount++;
    runCmd(v, '/ie -t "Dr. Elena"');
    v.sandbox.text = "Recent Story:\nElena listens to the patient breathe in silence.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(!v.sandbox.text.includes("Framing —"), "framing=off must inject zero framing lines");

    // Enable always via /ie --framing always
    const fRes = runCmd(v, "/ie --framing always");
    assert(fRes.includes("always"), `Expected framing always confirmation, got: ${fRes}`);
    v.sandbox.info.actionCount++;
    runCmd(v, '/ie -t "Dr. Elena"');
    v.sandbox.text = "Recent Story:\nElena listens to the patient breathe in silence.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(v.sandbox.text.includes("Primary: anatomy"), `Expected Primary: anatomy from Story Card Notes, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Secondary: hearth"), `Expected Secondary: hearth from Story Card Notes, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Senses: auditory"), `Expected Senses: auditory from Story Card Notes, got:\n${v.sandbox.text}`);

    // Confirm unedited Brain.keys stayed clean (no injected maxChars/frames/senses)
    const brainCard = cards.find(c => String(c.title || "").includes("Elena") && c.type !== "character");
    assert(brainCard, "Expected Dr. Elena's Brain card to exist");
    const brainMeta = JSON.parse(brainCard.keys || "{}");
    assert.strictEqual(brainMeta.frames, undefined, "Brain.keys must NOT duplicate Story Card frames");
    assert.strictEqual(brainMeta.senses, undefined, "Brain.keys must NOT duplicate Story Card senses");
    assert.strictEqual(brainMeta.maxChars, undefined, "Brain.keys must NOT duplicate Story Card maxChars");

    // Explicit /ie --frame & --sense override wins over Character Story Card
    runCmd(v, '/ie --frame "Dr. Elena" "ledger, war"');
    runCmd(v, '/ie --sense "Dr. Elena" "olfactory"');
    v.sandbox.info.actionCount++;
    runCmd(v, '/ie -t "Dr. Elena"');
    v.sandbox.text = "Recent Story:\nElena counts bandages in silence.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(v.sandbox.text.includes("Primary: ledger"), `Brain.keys override must beat Story Card frames, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Senses: olfactory"), `Brain.keys override must beat Story Card senses, got:\n${v.sandbox.text}`);
    console.log("   ✔ 2. Framing off/always, Character Story Card inheritance & Brain.keys override verified");
}

// 3. Hard FIFO cap drops oldest untouched thoughts & preserves freshly overwritten key
{
    const cards = [
        {
            type: "character",
            title: "Guard Bob",
            keys: "Bob",
            entry: "A tavern guard.",
            description: "max_brain: 800"
        },
        {
            type: "Brain",
            title: "Guard Bob's Brain",
            keys: JSON.stringify({ agent: "Guard Bob", percent: 30, maxChars: 800 }),
            entry: "// initialized @ 2026-01-01 UTC",
            description: [
                "old_one: 1 → " + "Alpha old memory ".repeat(30).trim(),
                "keep_me: 2 → " + "Beta updated anchor ".repeat(18).trim(),
                "old_two: 3 → " + "Gamma stale note ".repeat(30).trim(),
                "old_three: 4 → " + "Delta fleeting thought ".repeat(30).trim()
            ].join("\n\n")
        }
    ];
    const history = [{ type: "story", text: "Bob stands watch at the gate." }];
    const info = { actionCount: 5, maxChars: 120000, useCacheEfficient: false };
    const state = {};
    const v = createVM({ storyCards: cards, info, history, state });

    // First run context so brainHashes matches (no editHold) and verify constrained triggers even on huge 128K-like context
    v.sandbox.text = "Recent Story:\n" + "x".repeat(40000) + "\nBob stands watch.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    const brainCard = cards.find(c => c.title === "Guard Bob's Brain");
    // Prime state.InnerSelf.agent & simulate overwriting keep_me (moving it to newest)
    v.sandbox.state.InnerSelf.agent = "Guard Bob";
    v.sandbox.state.InnerSelf.hash = -1;
    v.sandbox.text = "(keep_me = `I still watch the gate closely for Elena.`) Bob nods slowly at the passersby.";
    v.sandbox.InnerEntity("output");

    const updatedDesc = brainCard.description;
    // hardCap for maxChars=800 is max(800+500, round(800*1.25)) = 1300
    assert(updatedDesc.length <= 1300, `Expected hard FIFO cap <= 1300 chars, got ${updatedDesc.length}`);
    assert(updatedDesc.includes("keep_me:"), "Freshly overwritten key 'keep_me' must survive FIFO eviction");
    assert(!updatedDesc.includes("old_one:"), "Oldest untouched key 'old_one' must be evicted first");
    console.log(`   ✔ 3. Hard FIFO cap enforced (${updatedDesc.length} <= 1300 chars) and preserved overwritten 'keep_me'`);
}

// 4. /ie --max-brain global and per-NPC commands
{
    const cards = [
        { type: "character", title: "Mira", keys: "Mira", entry: "A scout.", description: "" }
    ];
    const v = createVM({ storyCards: cards, info: { actionCount: 1, maxChars: 8000 }, history: [], state: {} });
    const gOut = runCmd(v, "/ie --max-brain 2500");
    assert(gOut.includes("2500 chars"), `Expected global 2500 confirmation, got: ${gOut}`);
    const nOut = runCmd(v, '/ie --max-brain "Mira" 6000');
    assert(nOut.includes("6000 chars"), `Expected Mira 6000 confirmation, got: ${nOut}`);
    const miraBrain = cards.find(c => c.title.includes("Mira") && c.type !== "character");
    assert.strictEqual(JSON.parse(miraBrain.keys).maxChars, 6000);
    console.log("   ✔ 4. /ie --max-brain global & per-NPC commands verified");
}

// 5. Auto-seeding Dict: IE Cognitive Frames (zero manual card setup), [OFF] preservation & /ie --packs
{
    const cards = [
        {
            type: "character",
            title: "Inquisitor Vane",
            keys: "Vane",
            entry: "A cold magistrate.",
            description: "frames: dominion, strict_father\nsenses: auditory, spatial"
        }
    ];
    const info = { actionCount: 1, maxChars: 8000, useCacheEfficient: false };
    const state = {};
    const v = createVM({ storyCards: cards, info, history: [], state });

    // Turn 1 seeds Dict: IE Cognitive Frames with keys: "" and priority: 15
    v.sandbox.text = "Vane enters the hall.";
    v.sandbox.InnerEntity("input");
    const seeded = cards.filter(c => String(c.type || "").toLowerCase() === "sysdict");
    assert.strictEqual(seeded.length, 1, `Expected 1 auto-seeded SysDict card, got ${seeded.length}`);
    assert.strictEqual(seeded[0].title, "Dict: IE Cognitive Frames");
    assert.strictEqual(seeded[0].keys, "");
    assert(/priority:\s*15\b/.test(seeded[0].entry));

    // Verify all 8 senses + 23 universal frames loaded directly from seeded card (zero warnings)
    const diag = runCmd(v, "/ie -i");
    assert(diag.includes("23 frames, 8 senses loaded"), `Expected 23 frames, 8 senses loaded, got:\n${diag}`);

    // Idempotency + [OFF] toggle preservation
    seeded[0].title = "Dict: IE Cognitive Frames [OFF]";
    v.sandbox.state.InnerSelf.framesSeeded = false;
    v.sandbox.text = "Next turn.";
    v.sandbox.InnerEntity("input");
    assert.strictEqual(cards.filter(c => String(c.type || "").toLowerCase() === "sysdict").length, 1, "[OFF] pack must not be duplicated");

    // Delete & restore via /ie --packs
    const idx = cards.findIndex(c => String(c.type || "").toLowerCase() === "sysdict");
    cards.splice(idx, 1);
    const pOut = runCmd(v, "/ie --packs");
    assert(pOut.includes("Seeded 1 missing"), `Expected /ie --packs restore confirmation, got: ${pOut}`);
    assert.strictEqual(cards.filter(c => String(c.type || "").toLowerCase() === "sysdict").length, 1);

    console.log("   ✔ 5. Auto-seeded Dict: IE Cognitive Frames (8 senses, 23 frames), [OFF] guard & /ie --packs verified");
}

// 6. [OFF] / --off / --disable cleanup, Archive immunity, & unknown frame/sense resilience
{
    const cards = [
        {
            type: "character",
            title: "Captain Mira",
            keys: "Mira",
            entry: "A cautious ship captain.",
            description: "frames: unknown_nonexistent_frame, ledger\nsenses: nonexistent_sense, auditory"
        },
        {
            type: "Archive",
            title: "Orig: Ghost Baron",
            keys: "",
            entry: "An archived character.",
            description: "{orig_type: character}\nframes: war"
        }
    ];
    const info = { actionCount: 1, maxChars: 8000, useCacheEfficient: false };
    const state = {};
    const v = createVM({ storyCards: cards, info, history: [{ type: "story", text: "Mira checks the compass." }], state });

    // Register Captain Mira & initialize Inner Entity [ON] + Dict: IE Cognitive Frames
    runCmd(v, '/ie -a "Captain Mira" --think');
    runCmd(v, "/ie -i");

    // Unknown frame/sense names in Notes must not crash; known ones (ledger, auditory) still resolve
    runCmd(v, "/ie --framing always");
    v.sandbox.info.actionCount++;
    runCmd(v, '/ie -t "Captain Mira"');
    v.sandbox.text = "Recent Story:\nMira checks the compass.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(v.sandbox.text.includes("Secondary: ledger"), `Expected valid fallback frame 'ledger', got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("auditory ("), `Expected valid fallback sense 'auditory', got:\n${v.sandbox.text}`);

    // Archive card must not be treated as a character or spawn a Brain card
    const archOut = runCmd(v, '/ie -t "Orig: Ghost Baron"');
    assert(!cards.some(c => c.type === "Brain" && String(c.title || "").includes("Ghost Baron")), "Archive card must never spawn a Brain card");

    // /ie --off clears queued agent/forceAgent & sets Inner Entity [OFF]
    v.sandbox.state.InnerSelf.agent = "Captain Mira";
    v.sandbox.state.InnerSelf.forceAgent = "Captain Mira";
    const offOut = runCmd(v, "/ie --off");
    assert(offOut.includes("Inner Entity is now [OFF]"), `Expected [OFF] confirmation, got: ${offOut}`);
    const cfg = cards.find(c => c.type === "SysConfig");
    assert(cfg && /Inner Entity\s*\[OFF\]/i.test(cfg.title), "Expected Inner Entity [OFF] card title");
    assert(!v.sandbox.state.InnerSelf.agent && !v.sandbox.state.InnerSelf.forceAgent, "Expected queued agent/forceAgent cleared on --off");

    // /ie --enable restores [ON]
    const onOut = runCmd(v, "/ie --enable");
    assert(onOut.includes("Inner Entity is now [ON]"), `Expected [ON] confirmation, got: ${onOut}`);
    assert(/Inner Entity\s*\[ON\]/i.test(cfg.title), "Expected Inner Entity [ON] card title");

    // 3-frame + 3-sense clip guard: Senses & guardrail must NOT be clipped off by 3 long frames
    runCmd(v, '/ie --frame "Captain Mira" "ledger,hearth,stewardship"');
    runCmd(v, '/ie --sense "Captain Mira" "olfactory,spatial,somatic"');
    v.sandbox.info.actionCount++;
    runCmd(v, '/ie -t "Captain Mira"');
    v.sandbox.text = "Recent Story:\nMira checks the compass.";
    v.sandbox.stop = false;
    v.sandbox.InnerEntity("context");
    assert(v.sandbox.text.includes("Primary: ledger"), `Expected Primary: ledger, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Secondary: hearth"), `Expected Secondary: hearth, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Tertiary: stewardship"), `Expected Tertiary: stewardship, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Hold all in tension."), `Expected tension cue, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Senses: olfactory"), `Expected Senses preserved on 3-frame stack, got:\n${v.sandbox.text}`);
    assert(v.sandbox.text.includes("Keep concrete names/facts intact."), `Expected guardrail preserved, got:\n${v.sandbox.text}`);

    console.log("   ✔ 6. [OFF]/--enable cleanup, Archive immunity, unknown frame/sense fallback & 3-frame Senses clip guard verified");
}

console.log("\n==================================================================");
console.log("  🎉 ALL COGNITIVE FRAMING & BRAIN CAP TESTS PASSED!");
console.log("==================================================================");
