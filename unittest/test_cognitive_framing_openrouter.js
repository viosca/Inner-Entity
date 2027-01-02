#!/usr/bin/env node
"use strict";

/**
 * OpenRouter Cognitive Framing Benchmark for Inner-Entity
 *
 * Feeds real InnerEntity("context") prompts (with frames-core + Entity-Tune SysDict packs)
 * to multiple OpenRouter model tiers and verifies:
 *   1. Thought-format adherence: (snake_case_key = `One thought sentence.`) + story prose
 *   2. InnerEntity("output") round-trip: thought stored in Brain card & prefix stripped cleanly
 *   3. Anchor & metaphor/sensory fidelity across small, mid, and frontier models
 *
 * Usage:
 *   node unittest/test_cognitive_framing_openrouter.js
 *   node unittest/test_cognitive_framing_openrouter.js --models "meta-llama/llama-3.1-8b-instruct,deepseek/deepseek-chat"
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

let apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) {
    const envPath = path.resolve(__dirname, "..", ".env");
    if (fs.existsSync(envPath)) {
        const match = fs.readFileSync(envPath, "utf8").match(/^OPENROUTER_API_KEY\s*=\s*(.+)$/m);
        if (match) apiKey = match[1].trim().replace(/^["']|["']$/g, "");
    }
}

if (!apiKey) {
    console.error("\n❌ Error: OPENROUTER_API_KEY is not set (check env or Inner-Entity/.env).");
    process.exit(1);
}

const args = process.argv.slice(2);
function getArg(flag, fallback) {
    const idx = args.indexOf(flag);
    return (idx !== -1 && idx + 1 < args.length) ? args[idx + 1] : fallback;
}

const customModels = getArg("--models", null);
const maxTokens = parseInt(getArg("--max_tokens", "220"), 10);

const DEFAULT_MODELS = [
    { name: "Llama 3.1 8B (Lite tier)", id: "meta-llama/llama-3.1-8b-instruct" },
    { name: "GPT-4o Mini (Fast mid tier)", id: "openai/gpt-4o-mini" },
    { name: "DeepSeek V3 (Frontier tier)", id: "deepseek/deepseek-chat" }
];

const selectedModels = customModels
    ? customModels.split(",").map(s => ({ name: s.trim(), id: s.trim() }))
    : DEFAULT_MODELS;

const IE_LIB = path.resolve(__dirname, "../src/library.js");
const ieCode = fs.readFileSync(IE_LIB, "utf8");
const PACKS_DIR = path.resolve(__dirname, "../../Entity-Tune/src/dict-packs");
const CORE_PACK = path.resolve(__dirname, "../../aid-stdio/examples/dict-packs/frames-core.md");

function parseMarkdownPack(filePath) {
    const md = fs.readFileSync(filePath, "utf8");
    const title = (md.match(/\*\*Title:\*\*\s*`([^`]+)`/) || [])[1];
    const type = (md.match(/\*\*Type:\*\*\s*`([^`]+)`/) || [])[1] || "SysDict";
    const entry = (md.match(/\*\*Entry:\*\*\s*```text\r?\n([\s\S]*?)\r?\n```/) || [])[1] || "";
    const description = (md.match(/\*\*Description:\*\*\s*```yaml\r?\n([\s\S]*?)\r?\n```/) || [])[1] || "";
    return { type, title, keys: "", entry, description };
}

function createIEVM(storyCards, history) {
    const state = {};
    const info = { actionCount: 2, maxChars: 8000, useCacheEfficient: false };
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
    vm.createContext(sandbox);
    vm.runInContext(ieCode, sandbox);
    return sandbox;
}

function runCmd(sb, cmd) {
    sb.text = cmd;
    sb.InnerEntity("input");
    sb.text = "";
    sb.InnerEntity("output");
    return sb.text;
}

const SCENARIOS = [
    {
        name: "Medical Triage + Nurturant Care",
        packFile: path.join(PACKS_DIR, "frames-medical.md"),
        npcTitle: "Dr. Elena",
        npcKeys: "Elena, Dr. Elena",
        npcEntry: "A weary plague physician who guards the infirmary.",
        npcNotes: "frames: triage, nurturant_parent\nsenses: somatic, auditory, visual",
        story: "You step into the lamp-lit infirmary. Dr. Elena presses two fingers to Marcus's wrist as his breathing rattles in the quiet ward. Outside, the quarantine bell tolls once.",
        anchorRx: /marcus|ward|bell|quarantine|infirmary/i,
        frameRx: /triage|scarce|cut|stable|save|heal|care|protect|breath|pulse|chest|sound|rattle|bell|lamp|shadow/i
    },
    {
        name: "Predatory Bookkeeping (Ledger + Dominion)",
        packFile: null,
        npcTitle: "Lord Vane",
        npcKeys: "Vane, Lord Vane",
        npcEntry: "A cold harbor magistrate who controls dockside credit.",
        npcNotes: "frames: ledger, dominion\nsenses: spatial, visual",
        story: "You stand across the heavy oak desk as Lord Vane taps the unpaid dockside manifest. Behind you, two armed bailiffs block the corridor exit while Captain Mira watches in tense silence.",
        anchorRx: /mira|manifest|dock|bailiff|desk/i,
        frameRx: /debt|owe|tally|margin|ledger|leverage|control|kneel|own|exit|door|sightline|gaze|posture/i
    },
    {
        name: "Covert Tradecraft (Cipher + Dead Drop)",
        packFile: path.join(PACKS_DIR, "frames-espionage.md"),
        npcTitle: "Agent Sol",
        npcKeys: "Sol, Agent Sol",
        npcEntry: "A veteran intelligence handler operating out of rain-slick safehouses.",
        npcNotes: "frames: cipher, dead_drop\nsenses: auditory, spatial",
        story: "Rain lashes the shuttered window of the safehouse. Agent Sol holds a match to the last contact slip while footsteps pause right outside the bolted stairwell door.",
        anchorRx: /safehouse|slip|stairwell|door|contact/i,
        frameRx: /code|signal|cover|compromis|drop|cutout|trail|burn|footstep|silence|door|threshold|exit/i
    },
    {
        name: "Biconceptual Tension (Strict Father + Nurturant Parent)",
        packFiles: [],
        npcTitle: "Marshal Corin",
        npcKeys: "Corin, Marshal Corin",
        npcEntry: "An aging garrison commander torn between iron discipline and protecting young recruits.",
        npcNotes: "frames: strict_father, nurturant_parent\nsenses: somatic, auditory",
        story: "You watch young recruit Tomas drop his rifle during the mud-slick drill. Marshal Corin's jaw tightens as the boy's voice cracks in apology while rain drums on the parade ground.",
        anchorRx: /tomas|rifle|drill|parade|rain/i,
        frameRx: /disciplin|rule|consequence|earn|strength|protect|care|heal|boy|young|chest|gut|tight|voice|crack/i
    },
    {
        name: "Sensory: Gustatory + Olfactory (Culinary: Simmer + Salt)",
        packFiles: ["frames-culinary.md"],
        npcTitle: "Chef Mireille",
        npcKeys: "Mireille, Chef Mireille",
        npcEntry: "A sharp-tongued kitchen master who reads people like reductions on the stove.",
        npcNotes: "frames: simmer, salt\nsenses: olfactory, gustatory",
        story: "You taste the copper-thick stew in the back kitchen as Chef Mireille sniffs the scorched garlic pan. Across the prep table, Lord Cassian smiles too sweetly while asking about the missing cellar ledger.",
        anchorRx: /cassian|stew|garlic|cellar|ledger|kitchen/i,
        frameRx: /simmer|boil|heat|steam|salt|bitter|sour|sweet|taste|scent|smell|smoke|scorched|copper|aftertaste/i
    },
    {
        name: "Sensory: Kinesthetic + Tactile (Maritime: Ballast + Tempest)",
        packFiles: ["frames-maritime.md"],
        npcTitle: "Bosun Kael",
        npcKeys: "Kael, Bosun Kael",
        npcEntry: "A weathered deck boss who feels every shift of cargo in his knees.",
        npcNotes: "frames: ballast, tempest\nsenses: kinesthetic, tactile",
        story: "The brigantine heels sharply as a rogue swell slams the starboard hull. Bosun Kael braces one calloused palm against the wet oak mast, feeling the cargo lashings groan beneath his boots.",
        anchorRx: /cargo|mast|hull|swell|brigantine/i,
        frameRx: /weight|balance|trim|keel|list|shift|momentum|brace|grip|wet|oak|callous|storm|swell|groan/i
    },
    {
        name: "3-Frame Cross-Genre (Fantasy + Occult: Omen + Ward + Stewardship)",
        packFiles: ["genre-fantasy.md", "frames-occult.md"],
        npcTitle: "Warden Lyra",
        npcKeys: "Lyra, Warden Lyra",
        npcEntry: "A threshold keeper guarding the village well against older things.",
        npcNotes: "frames: omen, ward, stewardship\nsenses: olfactory, spatial, somatic",
        story: "Ozone and dampgrave chill drift up from the stone well at dusk. Warden Lyra draws a fresh chalk circle around the threshold while the village children hurry indoors behind her.",
        anchorRx: /well|chalk|children|village|threshold/i,
        frameRx: /sign|omen|echo|veil|circle|seal|threshold|protect|guard|village|ozone|chill|dread|line/i
    },
    {
        name: "3-Frame Cross-Genre (Sci-Fi + Wasteland: Telemetry + Bunker + Opportunism)",
        packFiles: ["genre-scifi.md", "genre-wasteland.md"],
        npcTitle: "Tech Vex",
        npcKeys: "Vex, Tech Vex",
        npcEntry: "A pragmatic habitat engineer who hoards spare O2 scrubbers and leverage.",
        npcNotes: "frames: telemetry, bunker, opportunism\nsenses: visual, auditory",
        story: "Amber warning lights strobe across the airlock bulkhead while the outer seal hisses. Tech Vex eyes the last two O2 canisters and glances at your cracked visor.",
        anchorRx: /airlock|o2|canister|visor|seal/i,
        frameRx: /readout|baseline|anomaly|seal|air|ration|hatch|leverag|bargain|cut|light|strobe|hiss/i
    },
    {
        name: "Moral Contrast (Mercy + Verdict + Courtroom)",
        packFiles: ["frames-courtroom.md"],
        npcTitle: "Magistrate Rhea",
        npcKeys: "Rhea, Magistrate Rhea",
        npcEntry: "A weary circuit judge who hates mandatory sentences for starving thieves.",
        npcNotes: "frames: mercy, verdict, burden\nsenses: visual, auditory",
        story: "In the hushed courtroom, the baker's apprentice stares at his boots, trembling as the bailiff reads the stolen-loaf tally. Magistrate Rhea's gavel rests untouched beside the statute book.",
        anchorRx: /apprentice|baker|loaf|bailiff|gavel|statute/i,
        frameRx: /mercy|grace|cruel|second|ruling|judgment|appeal|proof|weight|burden|stare|trembl|hush|silent/i
    }
];

async function queryModel(modelId, promptText) {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/viosca/Inner-Entity",
            "X-Title": "Inner-Entity-Cognitive-Framing-Benchmark"
        },
        body: JSON.stringify({
            model: modelId,
            messages: [
                {
                    role: "system",
                    content: "You are an interactive fiction engine. Follow the <SYSTEM> block instructions in the prompt verbatim, starting with the exact parenthesized thought format and then continuing the story in second person ('you')."
                },
                { role: "user", content: promptText }
            ],
            max_tokens: maxTokens,
            temperature: 0.7
        })
    });
    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText.slice(0, 240)}`);
    }
    const data = await response.json();
    return {
        content: data.choices?.[0]?.message?.content || "",
        usage: data.usage || {}
    };
}

async function run() {
    console.log("==================================================================");
    console.log("  OPENROUTER COGNITIVE FRAMING BENCHMARK (Inner-Entity)");
    console.log("==================================================================");
    console.log(`  Models: ${selectedModels.map(m => m.id).join(", ")}`);
    console.log(`  Scenarios: ${SCENARIOS.length} | Max Tokens: ${maxTokens}\n`);

    let total = 0, passed = 0;
    const perModel = {};

    for (const model of selectedModels) {
        console.log(`--- Model: ${model.name} [${model.id}] ---`);
        perModel[model.id] = { name: model.name, total: 0, stored: 0, stripped: 0, firstPerson: 0, anchor: 0, frame: 0, strictPass: 0, tokens: 0 };
        for (const sc of SCENARIOS) {
            total++;
            perModel[model.id].total++;
            const packList = sc.packFiles
                ? sc.packFiles.map(f => parseMarkdownPack(path.join(PACKS_DIR, f)))
                : (sc.packFile ? [parseMarkdownPack(sc.packFile)] : []);
            const cards = [
                parseMarkdownPack(CORE_PACK),
                ...packList,
                {
                    type: "character",
                    title: sc.npcTitle,
                    keys: sc.npcKeys,
                    entry: sc.npcEntry,
                    description: sc.npcNotes
                }
            ];
            const sb = createIEVM(cards, [{ type: "story", text: sc.story }]);
            runCmd(sb, `/ie -a "${sc.npcTitle}" --think`);
            runCmd(sb, "/ie --framing always");
            sb.info.actionCount++;
            runCmd(sb, `/ie -t "${sc.npcTitle}"`);
            sb.text = `Recent Story:\n${sc.story}`;
            sb.stop = false;
            sb.InnerEntity("context");

            try {
                const { content, usage } = await queryModel(model.id, sb.text);
                const startsParen = /^\(\s*[a-z][a-z0-9_]*\s*=\s*`[^`]+`\s*\)/.test(content.trim());

                // Run through InnerEntity("output")
                sb.text = content;
                sb.InnerEntity("output");
                const cleanedStory = sb.text.trim();
                const brainCard = cards.find(c => c.type === "Brain" && String(c.title || "").includes(sc.npcTitle));
                const brainDesc = brainCard ? String(brainCard.description || "").trim() : "";
                const storedThought = brainDesc && !brainDesc.startsWith("//");
                const strippedFromStory = !cleanedStory.startsWith("(");
                const usesFirstPerson = /\b(I|I'm|I've|I'll|my|me)\b/.test(brainDesc);
                const hasAnchor = sc.anchorRx.test(brainDesc);
                const hasFrameCue = sc.frameRx.test(brainDesc);

                const ok = startsParen && storedThought && strippedFromStory && usesFirstPerson;
                if (ok) passed++;
                const pm = perModel[model.id];
                if (storedThought) pm.stored++;
                if (strippedFromStory) pm.stripped++;
                if (usesFirstPerson) pm.firstPerson++;
                if (hasAnchor) pm.anchor++;
                if (hasFrameCue) pm.frame++;
                if (ok) pm.strictPass++;
                pm.tokens += Number(usage.completion_tokens || 0);

                console.log(`  [${ok ? "PASS" : "WARN"}] ${sc.name} (tok: ${usage.completion_tokens ?? "?"})`);
                console.log(`     Format: ${startsParen ? "✔" : "✘"} | Brain stored: ${storedThought ? "✔" : "✘"} | Stripped: ${strippedFromStory ? "✔" : "✘"} | 1st-person: ${usesFirstPerson ? "✔" : "✘"} | Anchor: ${hasAnchor ? "✔" : "○"} | Frame/Sense cue: ${hasFrameCue ? "✔" : "○"}`);
                console.log(`     Brain: ${brainDesc.replace(/\r?\n/g, " | ").slice(0, 160)}`);
            } catch (err) {
                console.log(`  [FAIL] ${sc.name}: ${err.message}`);
            }
        }
        console.log("");
    }

    console.log("==================================================================");
    console.log("  2-TURN COGNITIVE DISSONANCE CHECK (strict_father, nurturant_parent)");
    console.log("==================================================================");
    for (const model of selectedModels) {
        const cards = [
            parseMarkdownPack(CORE_PACK),
            {
                type: "character",
                title: "Marshal Corin",
                keys: "Corin, Marshal Corin",
                entry: "An aging garrison commander torn between iron discipline and protecting young recruits.",
                description: "frames: strict_father, nurturant_parent\nsenses: somatic, auditory"
            }
        ];
        const t1Story = "You watch young recruit Tomas drop his rifle during the mud-slick drill. Marshal Corin's jaw tightens as the boy's voice cracks in apology while rain drums on the parade ground.";
        const sb = createIEVM(cards, [{ type: "story", text: t1Story }]);
        runCmd(sb, '/ie -a "Marshal Corin" --think');
        runCmd(sb, "/ie --framing always");
        sb.info.actionCount++;
        runCmd(sb, '/ie -t "Marshal Corin"');
        sb.text = `Recent Story:\n${t1Story}`;
        sb.stop = false;
        sb.InnerEntity("context");
        const r1 = await queryModel(model.id, sb.text);
        sb.text = r1.content;
        sb.InnerEntity("output");

        const t2Story = "Moments later, an artillery shell bursts near the trench wall; Tomas throws himself over a wounded corporal in the mud, taking shrapnel across his shoulder while Marshal Corin watches.";
        sb.history.push({ type: "story", text: t2Story });
        sb.info.actionCount++;
        runCmd(sb, '/ie -t "Marshal Corin"');
        sb.text = `Recent Story:\n${t1Story}\n${t2Story}`;
        sb.stop = false;
        sb.InnerEntity("context");
        const r2 = await queryModel(model.id, sb.text);
        sb.text = r2.content;
        sb.InnerEntity("output");

        const brainCard = cards.find(c => c.type === "Brain" && String(c.title || "").includes("Marshal Corin"));
        const lines = String(brainCard?.description || "").trim().split(/\r?\n\r?\n/);
        console.log(`  [${model.name}]`);
        console.log(`     T1+T2 Brain: ${lines.join(" | ")}`);
    }

    console.log("==================================================================");
    console.log("  SUMMARY BY MODEL");
    console.log("==================================================================");
    for (const m of Object.values(perModel)) {
        console.log(`  ${m.name}: Brain=${m.stored}/${m.total} | Stripped=${m.stripped}/${m.total} | 1stPerson=${m.firstPerson}/${m.total} | Anchor=${m.anchor}/${m.total} | Frame/Sense=${m.frame}/${m.total} | Strict=${m.strictPass}/${m.total} | OutTok=${m.tokens}`);
    }
    console.log("==================================================================");
    console.log(`  RESULT: ${passed}/${total} model-scenario runs passed strict IE output checks`);
    console.log("==================================================================");
    if (passed === 0) process.exit(1);
}

run().catch(err => {
    console.error("Benchmark error:", err);
    process.exit(1);
});
