"use strict";

/**
 * Full Live Draft Stress Test: All 4 Ecosystem Scripts Together
 *   AID-Modules -> Entity-Cards -> Inner-Entity -> Loca-LoLa
 *
 * Strictly runs in draft mode (`viewPublished: false`); NEVER calls publishScenario.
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
const LOLA_LIB = path.resolve(IE_ROOT, "../Loca-LoLa/src/library.js");

function getActionsText(adv) {
    return (adv?.actionWindow || []).map(a => a.text || "").join("\n");
}

function getCardEntry(card) {
    return String(card?.value ?? card?.entry ?? "");
}

async function main() {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aid-all4-live-"));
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
        minifyJs(fs.readFileSync(IE_LIB, "utf8")),
        minifyJs(fs.readFileSync(LOLA_LIB, "utf8"))
    ].join("\n");
    console.log(`  Combined 4-script bundle size: ${(Buffer.byteLength(combinedLib, "utf8") / 1024).toFixed(1)} KB`);

    new vm.Script(combinedLib, { filename: "all4-sharedLibrary.js" });
    fs.writeFileSync(bundlePath, combinedLib, "utf8");
    fs.writeFileSync(inPath, [
        "text = AID.input(text);",
        "text = AutoCards(\"input\", text);",
        "InnerEntity(\"input\");",
        "text = LocaLoLa(\"input\", text);",
        "const modifier = (text) => ({ text });",
        "modifier(text);"
    ].join("\n"), "utf8");
    fs.writeFileSync(ctxPath, [
        "[text, stop] = AID.context(text, stop);",
        "[text, stop] = AutoCards(\"context\", text, stop);",
        "InnerEntity(\"context\");",
        "[text, stop] = LocaLoLa(\"context\", text, stop);",
        "const modifier = (text) => ({ text, stop });",
        "modifier(text);"
    ].join("\n"), "utf8");
    fs.writeFileSync(outPath, [
        "text = AID.output(text);",
        "text = AutoCards(\"output\", text);",
        "InnerEntity(\"output\");",
        "text = LocaLoLa(\"output\", text);",
        "const modifier = (text) => ({ text });",
        "modifier(text);"
    ].join("\n"), "utf8");

    const meta = getRepoBuildMeta(IE_ROOT, IE_LIB);

    console.log("==================================================================");
    console.log("  LIVE DRAFT ALL-4 STRESS TEST: AM + EC + IE + Loca-LoLa");
    console.log("==================================================================");

    try {
        await runSuite("All-4 Ecosystem Live (AM + EC + IE + Loca-LoLa)", {
            meta,
            testbed: {
                key: "all4_ecosystem_live",
                title: "[TEST-All4] AM + EC + IE + Loca-LoLa",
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

            await step("Turn 1 coexistent auto-seeding: 5 Tier-1 locale + 1 IE Cognitive Frames (6 SysDict cards)", async () => {
                await sendTurn(client, adv.id, adv.shortId, "You enter the lantern-lit station as rain lashes the windows.");
                await assertCard(client, adv.shortId, /^System Modules/i, "Expected System Modules card");
                await assertCard(client, adv.shortId, /^Auto-Cards\s*\[/i, "Expected Auto-Cards SysConfig card");
                await assertCard(client, adv.shortId, /^Inner Entity\s*\[/i, "Expected Inner Entity SysConfig card");

                const cards = await client.getStoryCards(adv.shortId);
                const sysDicts = cards.filter(c => String(c.type || "").trim().toLowerCase() === "sysdict");
                const locales = sysDicts.filter(c => /id:\s*locale-group-/.test(getCardEntry(c)));
                const ieFrames = sysDicts.filter(c => /id:\s*ie-frames-core/.test(getCardEntry(c)));
                console.log(`   Seeded SysDict: total=${sysDicts.length} (locales=${locales.length}, ie-frames=${ieFrames.length})`);
                assert.strictEqual(locales.length, 5, `Expected 5 locale-group-* SysDict cards, got ${locales.length}`);
                assert.strictEqual(ieFrames.length, 1, `Expected 1 ie-frames-core SysDict card, got ${ieFrames.length}`);
                assert.strictEqual(sysDicts.length, 6, `Expected 6 total SysDict cards, got ${sysDicts.length}`);
                for (const c of sysDicts) {
                    assert.strictEqual(String(c.keys || ""), "", `SysDict '${c.title}' must have empty keys`);
                    assert(/priority:\s*15\b/.test(getCardEntry(c)), `SysDict '${c.title}' must have priority: 15`);
                }
            });

            await step("/lola Spanish broadcasts lang=es across EC & IE", async () => {
                const lolaOut = await sendTurn(client, adv.id, adv.shortId, "/lola Spanish");
                assert(/Spanish\s*\(es\)/i.test(getActionsText(lolaOut)), `Expected Spanish (es), got:\n${getActionsText(lolaOut)}`);

                const ecInfo = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
                assert(/lang=es\b/i.test(getActionsText(ecInfo)), `Expected lang=es in /ec -i, got:\n${getActionsText(ecInfo)}`);

                const ieInfo = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
                assert(/lang=es\b/i.test(getActionsText(ieInfo)), `Expected lang=es in /ie -i, got:\n${getActionsText(ieInfo)}`);
            });

            let vegaCard = null;
            await step("EC Spanish generation + localized Spanish completion notice", async () => {
                await sendTurn(client, adv.id, adv.shortId, '/ec "Inspectora Vega" -p');
                for (let i = 0; i < 3; i++) {
                    const cont = await sendTurn(client, adv.id, adv.shortId, "", "continue");
                    const last = (cont.actionWindow || []).slice(-1)[0]?.text || "";
                    console.log(`   [EC continue #${i + 1}] ${last.replace(/\s+/g, " ").slice(0, 180)}`);
                    const cards = await client.getStoryCards(adv.shortId);
                    vegaCard = cards.find(c => /Vega/i.test(String(c.title || "")) && String(c.type || "").toLowerCase() !== "brain");
                    if (vegaCard) break;
                }
                assert(vegaCard, "Expected Inspectora Vega Story Card to be generated");
                const entry = getCardEntry(vegaCard);
                console.log("   [LIVE EC VEGA] title:", vegaCard.title, "| type:", vegaCard.type);
                console.log("   [LIVE EC VEGA] entry:\n" + entry);
                assert(/entity\s*:/i.test(entry) && /type\s*:/i.test(entry), "Expected English YAML keys 'entity:' and 'type:'");
            });

            await step("IE Spanish cognitive framing + brain-op toast + live thought turn", async () => {
                await client.updateStoryCard(adv.shortId, vegaCard, {
                    description: [
                        String(vegaCard.description || "").trim(),
                        "frames: casefile, hearth",
                        "senses: auditory, somatic"
                    ].filter(Boolean).join("\n")
                });
                await sendTurn(client, adv.id, adv.shortId, '/ie -a "Inspectora Vega" --think');
                await sendTurn(client, adv.id, adv.shortId, "/ie --framing always");
                await sendTurn(client, adv.id, adv.shortId, "/ie --toast thought");
                await sendTurn(client, adv.id, adv.shortId, "ask Inspectora Vega about the missing ledger", "do");

                const cards = await client.getStoryCards(adv.shortId);
                const vegaBrain = cards.find(c => String(c.type || "").toLowerCase() === "brain" && /Vega/i.test(String(c.title || "")));
                assert(vegaBrain, `Expected Inspectora Vega Brain card (found: ${cards.map(c => `${c.type}:${c.title}`).join(", ")})`);
                console.log("   [LIVE IE VEGA BRAIN] title:", vegaBrain.title);
                console.log("   [LIVE IE VEGA BRAIN] keys:", vegaBrain.keys);
                console.log("   [LIVE IE VEGA BRAIN] notes:\n" + String(vegaBrain.description || ""));
            });

            await step("Dynamic /lola German switch & High Elvish (x-elvish) conlang broadcast", async () => {
                await sendTurn(client, adv.id, adv.shortId, "/lola German");
                const ecDe = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
                assert(/lang=de\b/i.test(getActionsText(ecDe)), `Expected lang=de in /ec -i, got:\n${getActionsText(ecDe)}`);

                await client.createStoryCard({
                    shortId: adv.shortId,
                    contentType: "adventure",
                    title: "Dict: High Elvish",
                    keys: "",
                    type: "SysDict",
                    value: "id: conlang-high-elvish\nlang: *\npriority: 20",
                    description: [
                        "lola.language:",
                        "  name: High Elvish",
                        "  code: x-elvish",
                        '  directives: "Write prose in High Elvish."',
                        '  reminder: "Respond in High Elvish."'
                    ].join("\n")
                });
                await sendTurn(client, adv.id, adv.shortId, "/lola High Elvish");
                const ecElvish = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
                assert(/lang=x-elvish\b/i.test(getActionsText(ecElvish)), `Expected lang=x-elvish in /ec -i, got:\n${getActionsText(ecElvish)}`);
            });
        });
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
}

main().catch((err) => {
    console.error("\n❌ LIVE ALL-4 SUITE FAILED:", err);
    process.exit(1);
});
