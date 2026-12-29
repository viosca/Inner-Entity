"use strict";

/**
 * Live Draft Regression: Combined AM + EC + IE Grouped SysDict [lang] & Help/UI Hooks
 *
 * Strictly runs in draft mode (viewPublished: false) via aid-testlib/live.
 * Never calls publishScenario.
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

async function main() {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aid-dictpacks-live-"));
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

    new vm.Script(combinedLib, { filename: "dictpacks-sharedLibrary.js" });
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
    console.log("  LIVE DRAFT TEST: AM + EC + IE Grouped SysDict & UI/Help Hooks");
    console.log("==================================================================");

    try {
        await runSuite("AM + EC + IE DictPacks Live", {
            meta,
            testbed: {
                key: "dict_packs_ui_live",
                title: "[TEST-DictPacks] AM + EC + IE UI & Locale",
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

            await step("Warm-up turn & default English /ec -h and /ie -h", async () => {
                await sendTurn(client, adv.id, adv.shortId, "You step into the quiet archive hall.");
                await assertCard(client, adv.shortId, /^System Modules/i, "Expected System Modules card from AM");
                await assertCard(client, adv.shortId, /^Auto-Cards\s*\[/i, "Expected Auto-Cards SysConfig card");
                await assertCard(client, adv.shortId, /^Inner Entity\s*\[/i, "Expected Inner Entity SysConfig card");

                const ecHelpAdv = await sendTurn(client, adv.id, adv.shortId, "/ec -h");
                assert(/Entity Cards Commands:/i.test(getActionsText(ecHelpAdv)), "Expected default English EC help");

                const ieHelpAdv = await sendTurn(client, adv.id, adv.shortId, "/ie -h");
                assert(/Inner Entity Commands:/i.test(getActionsText(ieHelpAdv)), "Expected default English IE help");
            });

            let lolaCard = null;
            await step("Grouped [es]/[de] SysDict + Language Code activates Spanish help: |", async () => {
                await client.createStoryCard({
                    shortId: adv.shortId,
                    contentType: "adventure",
                    title: "Dict: Live UI Help Test",
                    keys: "",
                    type: "SysDict",
                    value: "id: live-ui-test\nlang: es,de\npriority: 25\nmode: merge",
                    description: [
                        "ec.ui [es]:",
                        "  help: |",
                        "    AYUDA-EC-ES linea 1",
                        "    AYUDA-EC-ES linea 2",
                        "ec.ui [de]:",
                        "  help: |",
                        "    HILFE-EC-DE zeile 1",
                        "    HILFE-EC-DE zeile 2",
                        "ie.ui [es]:",
                        "  help: |",
                        "    AYUDA-IE-ES linea 1",
                        "    AYUDA-IE-ES linea 2",
                        "ie.ui [de]:",
                        "  help: |",
                        "    HILFE-IE-DE zeile 1",
                        "    HILFE-IE-DE zeile 2"
                    ].join("\n")
                });

                await client.createStoryCard({
                    shortId: adv.shortId,
                    contentType: "adventure",
                    title: "Loca-LoLa [ON]",
                    keys: "",
                    type: "SysConfig",
                    value: "> Active Language: Spanish (es)\n> Language Code: es",
                    description: "Mock Loca-LoLa SysConfig for live dict pack switching."
                });
                lolaCard = await assertCard(client, adv.shortId, /^Loca-LoLa\s*\[ON\]/i, "Expected mock Loca-LoLa [ON] card");

                const ecHelpEs = await sendTurn(client, adv.id, adv.shortId, "/ec -h");
                const ecEsText = getActionsText(ecHelpEs);
                assert(ecEsText.includes("AYUDA-EC-ES linea 1") && ecEsText.includes("AYUDA-EC-ES linea 2"), `Expected Spanish EC help, got:\n${ecEsText}`);
                assert(!ecEsText.includes("HILFE-EC-DE"), "German EC help must NOT leak while activeLang=es");

                const ieHelpEs = await sendTurn(client, adv.id, adv.shortId, "/ie -h");
                const ieEsText = getActionsText(ieHelpEs);
                assert(ieEsText.includes("AYUDA-IE-ES linea 1") && ieEsText.includes("AYUDA-IE-ES linea 2"), `Expected Spanish IE help, got:\n${ieEsText}`);
                assert(!ieEsText.includes("HILFE-IE-DE"), "German IE help must NOT leak while activeLang=es");
            });

            await step("Switching Language Code es -> de switches EC and IE help dynamically", async () => {
                await client.updateStoryCard(adv.shortId, lolaCard, {
                    value: "> Active Language: German (de)\n> Language Code: de"
                });

                const ecHelpDe = await sendTurn(client, adv.id, adv.shortId, "/ec -h");
                const ecDeText = getActionsText(ecHelpDe);
                assert(ecDeText.includes("HILFE-EC-DE zeile 1") && ecDeText.includes("HILFE-EC-DE zeile 2"), `Expected German EC help, got:\n${ecDeText}`);

                const ieHelpDe = await sendTurn(client, adv.id, adv.shortId, "/ie -h");
                const ieDeText = getActionsText(ieHelpDe);
                assert(ieDeText.includes("HILFE-IE-DE zeile 1") && ieDeText.includes("HILFE-IE-DE zeile 2"), `Expected German IE help, got:\n${ieDeText}`);
            });
        });
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
}

main().catch((err) => {
    console.error("\n❌ LIVE DICT PACKS SUITE FAILED:", err);
    process.exit(1);
});
