"use strict";

/**
 * Live Draft Hammer Suite: AM + EC + IE
 *   - IE auto-seeded `Dict: IE Cognitive Frames` (priority: 15, keys: "") & /ie --packs
 *   - IE pluggable cognitive framing (`frames: anatomy, hearth`, `senses: auditory, somatic`) + real LLM thought
 *   - EC `cardValueLanguage` (`auto` -> Spanish card values with English YAML keys; `english` toggle)
 *   - Strictly draft mode (`viewPublished: false`); NEVER calls publishScenario.
 */

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    assertCard,
    runSuite
} = require("aid-testlib/live");

const IE_ROOT = path.resolve(__dirname, "../..");
const AM_LIB = path.resolve(IE_ROOT, "../aid-modules/library-aid-modules.js");
const EC_LIB = path.resolve(IE_ROOT, "../Entity-Cards/src/library.js");
const IE_LIB = path.join(IE_ROOT, "src/library.js");

function getActionsText(adv) {
    return (adv?.actionWindow || []).map(a => a.text || "").join("\n");
}

function getCardEntry(card) {
    return String(card?.value ?? card?.entry ?? "");
}

async function main() {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aid-hammer-live-"));
    const bundlePath = path.join(tmpDir, "sharedLibrary.js");
    const inPath = path.join(tmpDir, "onInput.js");
    const ctxPath = path.join(tmpDir, "onModelContext.js");
    const outPath = path.join(tmpDir, "onOutput.js");

    const minifyJs = (src) => src
        .replace(/\/\*\*[\s\S]*?\*\//g, "")
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith("//"))
        .join("\n");

    const combinedLib = [
        minifyJs(fs.readFileSync(AM_LIB, "utf8")),
        minifyJs(fs.readFileSync(EC_LIB, "utf8")),
        minifyJs(fs.readFileSync(IE_LIB, "utf8"))
    ].join("\n");
    console.log(`  Combined bundle size: ${(Buffer.byteLength(combinedLib, "utf8") / 1024).toFixed(1)} KB`);

    new vm.Script(combinedLib, { filename: "hammer-sharedLibrary.js" });
    fs.writeFileSync(bundlePath, combinedLib, "utf8");
    fs.writeFileSync(inPath, [
        "text = AID.input(text);",
        "text = AutoCards(\"input\", text);",
        "InnerEntity(\"input\");",
        "const modifier = (text) => ({ text });",
        "modifier(text);"
    ].join("\n"), "utf8");
    fs.writeFileSync(ctxPath, [
        "[text, stop] = AID.context(text, stop);",
        "[text, stop] = AutoCards(\"context\", text, stop);",
        "InnerEntity(\"context\");",
        "const modifier = (text) => ({ text, stop });",
        "modifier(text);"
    ].join("\n"), "utf8");
    fs.writeFileSync(outPath, [
        "text = AID.output(text);",
        "text = AutoCards(\"output\", text);",
        "InnerEntity(\"output\");",
        "const modifier = (text) => ({ text });",
        "modifier(text);"
    ].join("\n"), "utf8");

    const meta = getRepoBuildMeta(IE_ROOT, IE_LIB);

    console.log("==================================================================");
    console.log("  LIVE DRAFT HAMMER: AM + EC + IE Framing & Multilingual Cards");
    console.log("==================================================================");

    try {
        await runSuite("Ecosystem Hammer (AM + EC + IE)", {
            meta,
            testbed: {
                key: "ecosystem_hammer_live",
                title: "[TEST-Hammer] AM + EC + IE Framing & Multilingual",
                prompt: REGRESSION_PROMPT,
                hooks: {
                    sharedLibrary: bundlePath,
                    onInput: inPath,
                    onModelContext: ctxPath,
                    onOutput: outPath
                }
            }
        }, async ({ client, bed, adv, step }) => {
            console.log(`  Draft Adventure: ${adv.shortId} (Scenario: ${bed.hostId})`);

            await step("Turn 1 auto-seeds Dict: IE Cognitive Frames and /ie -i reports 23 frames, 8 senses", async () => {
                await sendTurn(client, adv.id, adv.shortId, "Dr. Elena examines the feverish courier inside the rain-streaked infirmary.");
                await assertCard(client, adv.shortId, /^System Modules/i, "Expected System Modules card from AM");
                await assertCard(client, adv.shortId, /^Auto-Cards\s*\[/i, "Expected Auto-Cards SysConfig card");
                await assertCard(client, adv.shortId, /^Inner Entity\s*\[/i, "Expected Inner Entity SysConfig card");

                const framesCard = await assertCard(client, adv.shortId, /^Dict:\s*IE Cognitive Frames/i, "Expected auto-seeded Dict: IE Cognitive Frames");
                assert.strictEqual(String(framesCard.type || "").toLowerCase(), "sysdict", "Frames card must have type SysDict");
                assert.strictEqual(String(framesCard.keys || ""), "", "Frames card must have empty keys");
                assert(/priority:\s*15\b/.test(getCardEntry(framesCard)), "Frames card must have priority: 15");

                const ieInfo = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
                const infoText = getActionsText(ieInfo);
                assert(/Max Brain Chars:\s*4000/i.test(infoText), `Expected Max Brain Chars: 4000, got:\n${infoText}`);
                assert(/23 frames,\s*8 senses loaded/i.test(infoText), `Expected 23 frames, 8 senses loaded, got:\n${infoText}`);
            });

            await step("Delete Dict: IE Cognitive Frames & restore via /ie --packs", async () => {
                const cards = await client.getStoryCards(adv.shortId);
                const framesCard = cards.find(c => /^Dict:\s*IE Cognitive Frames/i.test(String(c.title || "")));
                assert(framesCard, "Frames card must exist before delete");
                await client.deleteStoryCard(adv.shortId, framesCard.id, "adventure");

                const packsOut = await sendTurn(client, adv.id, adv.shortId, "/ie --packs");
                const pText = getActionsText(packsOut);
                assert(/Seeded\s+1\s+missing/i.test(pText), `Expected 'Seeded 1 missing', got:\n${pText}`);
                await assertCard(client, adv.shortId, /^Dict:\s*IE Cognitive Frames/i, "Expected restored Dict: IE Cognitive Frames");
            });

            await step("IE pluggable cognitive framing + live LLM thought turn for Dr. Elena", async () => {
                await client.createStoryCard({
                    shortId: adv.shortId,
                    contentType: "adventure",
                    title: "Dr. Elena",
                    keys: "Elena, Dr. Elena",
                    type: "character",
                    value: "A weary plague physician who guards the infirmary.",
                    description: "frames: anatomy, hearth\nsenses: auditory, somatic\nmax_brain: 1200"
                });

                await sendTurn(client, adv.id, adv.shortId, '/ie -a "Dr. Elena" --think');
                const framingOut = await sendTurn(client, adv.id, adv.shortId, "/ie --framing always");
                assert(/always/i.test(getActionsText(framingOut)), `Expected framing always confirmation, got:\n${getActionsText(framingOut)}`);

                await sendTurn(client, adv.id, adv.shortId, "ask Dr. Elena if the courier's fever is contagious", "do");

                const cards = await client.getStoryCards(adv.shortId);
                const elenaBrain = cards.find(c => String(c.type || "").toLowerCase() === "brain" && /Elena/i.test(String(c.title || "")));
                assert(elenaBrain, `Expected Dr. Elena Brain card (found types: ${cards.map(c => `${c.type}:${c.title}`).join(", ")})`);
                console.log("   [LIVE IE BRAIN] title:", elenaBrain.title);
                console.log("   [LIVE IE BRAIN] keys:", elenaBrain.keys);
                console.log("   [LIVE IE BRAIN] entry:\n" + getCardEntry(elenaBrain));
                console.log("   [LIVE IE BRAIN] notes:\n" + String(elenaBrain.description || ""));
            });

            await step("EC cardValueLanguage='auto' (es) live generation + 'english' toggle", async () => {
                await client.createStoryCard({
                    shortId: adv.shortId,
                    contentType: "adventure",
                    title: "Loca-LoLa [ON]",
                    keys: "",
                    type: "SysConfig",
                    value: "> Active Language: Spanish (es)\n> Language Code: es",
                    description: "Mock Loca-LoLa SysConfig for EC multilingual generation probe."
                });

                const ecInfo = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
                const ecInfoText = getActionsText(ecInfo);
                assert(/Card Value Language:\s*auto/i.test(ecInfoText), `Expected Card Value Language: auto, got:\n${ecInfoText}`);
                assert(/lang=es\b/i.test(ecInfoText), `Expected lang=es in /ec -i, got:\n${ecInfoText}`);

                await sendTurn(client, adv.id, adv.shortId, '/ec "Capitán Morales" -p');
                for (let i = 0; i < 3; i++) {
                    const cont = await sendTurn(client, adv.id, adv.shortId, "", "continue");
                    const cards = await client.getStoryCards(adv.shortId);
                    const morales = cards.find(c => /Morales/i.test(String(c.title || "")) && String(c.type || "").toLowerCase() !== "brain");
                    if (morales) {
                        console.log(`   [LIVE EC CARD after continue #${i + 1}] title:`, morales.title);
                        console.log("   [LIVE EC CARD] type:", morales.type);
                        console.log("   [LIVE EC CARD] entry:\n" + getCardEntry(morales));
                        break;
                    }
                    const latest = (cont.actionWindow || []).slice(-1)[0]?.text || "";
                    console.log(`   [EC continue #${i + 1}] tail:`, latest.replace(/\s+/g, " ").slice(0, 140));
                }

                const clOut = await sendTurn(client, adv.id, adv.shortId, "/ec --card-lang english");
                assert(/Card value language set to:\s*english/i.test(getActionsText(clOut)), `Expected english confirmation, got:\n${getActionsText(clOut)}`);

                await sendTurn(client, adv.id, adv.shortId, "/ec -a");
            });
        });
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
}

main().catch((err) => {
    console.error("\n❌ LIVE ECOSYSTEM HAMMER SUITE FAILED:", err);
    process.exit(1);
});
