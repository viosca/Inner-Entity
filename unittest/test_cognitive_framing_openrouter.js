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

    for (const model of selectedModels) {
        console.log(`--- Model: ${model.name} [${model.id}] ---`);
        for (const sc of SCENARIOS) {
            total++;
            const cards = [
                parseMarkdownPack(CORE_PACK),
                ...(sc.packFile ? [parseMarkdownPack(sc.packFile)] : []),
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
    console.log(`  RESULT: ${passed}/${total} model-scenario runs passed strict IE output checks`);
    console.log("==================================================================");
    if (passed === 0) process.exit(1);
}

run().catch(err => {
    console.error("Benchmark error:", err);
    process.exit(1);
});
