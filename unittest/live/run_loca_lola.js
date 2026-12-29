"use strict";

/**
 * Live Draft Regression: Loca-LoLa Grouped Locale Packs, Startup Seeding,
 * [OFF] Preservation, /lola --packs, and Custom Conlang (lola.language) Hook
 *
 * Strictly runs in draft mode (viewPublished: false) via aid-testlib/live.
 * Never calls publishScenario.
 */

const assert = require("assert");
const path = require("path");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    assertCard,
    runSuite
} = require("aid-testlib/live");

const LOLA_ROOT = path.resolve("C:/git/Loca-LoLa");

const EXPECTED_TIER1 = [
    { id: "locale-group-romance", title: "Dict: Romance Languages" },
    { id: "locale-group-germanic", title: "Dict: Germanic Languages" },
    { id: "locale-group-slavic", title: "Dict: Slavic Languages" },
    { id: "locale-group-cjk", title: "Dict: CJK Languages" },
    { id: "locale-group-south-se-asia", title: "Dict: South & SE Asian Languages" }
];

function getActionsText(adv) {
    return (adv?.actionWindow || []).map(a => a.text || "").join("\n");
}

function getCardEntry(card) {
    return String(card?.value ?? card?.entry ?? "");
}

async function main() {
    const libPath = path.join(LOLA_ROOT, "src/library.js");
    const meta = getRepoBuildMeta(LOLA_ROOT, libPath);

    console.log("==================================================================");
    console.log("  LIVE DRAFT TEST: Loca-LoLa Grouped Locale Packs & Conlang Hook");
    console.log("==================================================================");

    await runSuite("Loca-LoLa Grouped Locale Packs", {
        meta,
        testbed: {
            key: "loca_lola_locale_packs",
            title: "[TEST-LocaLoLa] Grouped Locale Packs",
            prompt: REGRESSION_PROMPT,
            hooks: {
                sharedLibrary: libPath,
                onInput: path.join(LOLA_ROOT, "src/input.js"),
                onModelContext: path.join(LOLA_ROOT, "src/context.js"),
                onOutput: path.join(LOLA_ROOT, "src/output.js")
            }
        }
    }, async ({ client, bed, adv, step }) => {
        console.log(`  Draft Adventure: ${adv.shortId} (Scenario: ${bed.hostId})`);

        await step("Turn 1 seeds all 5 Tier-1 SysDict cards with empty keys and priority: 15", async () => {
            await sendTurn(client, adv.id, adv.shortId, "You step into the lantern-lit square.");
            const cards = await client.getStoryCards(adv.shortId);
            const sysDicts = cards.filter(c => String(c.type || "").trim().toLowerCase() === "sysdict");
            console.log(`   Seeded SysDict count: ${sysDicts.length}`);
            for (const exp of EXPECTED_TIER1) {
                const match = sysDicts.find(c => getCardEntry(c).includes(`id: ${exp.id}`));
                assert(match, `Missing seeded Tier-1 SysDict card id=${exp.id} (found: ${sysDicts.map(c => c.title).join(", ")})`);
                assert.strictEqual(String(match.keys || ""), "", `Card '${match.title}' must have empty keys`);
                assert(/priority:\s*15\b/.test(getCardEntry(match)), `Card '${match.title}' must have priority: 15`);
            }
            assert.strictEqual(sysDicts.length, 5, `Expected exactly 5 Tier-1 SysDict cards, got ${sysDicts.length}`);
        });

        await step("/lola Spanish switches language and writes ISO + Language Code", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/lola Spanish");
            const actions = getActionsText(updated);
            assert(/Spanish\s*\(es\)/i.test(actions), `Expected 'Spanish (es)' in /lola output, got:\n${actions}`);
            const cfg = await assertCard(client, adv.shortId, /^Loca-LoLa\s*\[ON\]/i, "Expected Loca-LoLa [ON] SysConfig card");
            const entry = getCardEntry(cfg);
            assert(/>\s*ISO Code:\s*es\b/i.test(entry), `Expected '> ISO Code: es', got:\n${entry}`);
            assert(/>\s*Language Code:\s*es\b/i.test(entry), `Expected '> Language Code: es', got:\n${entry}`);

            const narr = await sendTurn(client, adv.id, adv.shortId, "look around the square", "do");
            assert((narr.actionWindow || []).length > 0, "Narrative turn in Spanish should succeed without errors");
        });

        await step("/lola German switches ISO + Language Code to de", async () => {
            await sendTurn(client, adv.id, adv.shortId, "/lola German");
            const cfg = await assertCard(client, adv.shortId, /^Loca-LoLa\s*\[ON\]/i, "Expected Loca-LoLa [ON] SysConfig card");
            const entry = getCardEntry(cfg);
            assert(/>\s*ISO Code:\s*de\b/i.test(entry), `Expected '> ISO Code: de', got:\n${entry}`);
            assert(/>\s*Language Code:\s*de\b/i.test(entry), `Expected '> Language Code: de', got:\n${entry}`);
        });

        await step("[OFF] preservation & /lola --packs re-seeds deleted card without duplicating", async () => {
            let cards = await client.getStoryCards(adv.shortId);
            const romance = cards.find(c => getCardEntry(c).includes("id: locale-group-romance"));
            const germanic = cards.find(c => getCardEntry(c).includes("id: locale-group-germanic"));
            assert(romance && germanic, "Romance and Germanic cards must exist");

            await client.updateStoryCard(adv.shortId, romance, { title: "Dict: Romance Languages [OFF]" });
            await client.deleteStoryCard(adv.shortId, germanic.id, "adventure");

            cards = await client.getStoryCards(adv.shortId);
            assert.strictEqual(cards.filter(c => String(c.type || "").toLowerCase() === "sysdict").length, 4);

            const updated = await sendTurn(client, adv.id, adv.shortId, "/lola --packs");
            const actions = getActionsText(updated);
            assert(/Seeded\s+1\s+missing/i.test(actions), `Expected 'Seeded 1 missing' in /lola --packs output, got:\n${actions}`);

            cards = await client.getStoryCards(adv.shortId);
            const sysDicts = cards.filter(c => String(c.type || "").toLowerCase() === "sysdict");
            assert.strictEqual(sysDicts.length, 5, `Expected 5 SysDict cards after re-seed, got ${sysDicts.length}`);
            assert(sysDicts.some(c => c.title === "Dict: Romance Languages [OFF]"), "[OFF] card must be preserved");
            assert(sysDicts.some(c => getCardEntry(c).includes("id: locale-group-germanic")), "Germanic card must be restored");
        });

        await step("Custom conlang (lola.language) registers, activates, and persists across turns", async () => {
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
                    '  directives: "Write all prose and dialogue in High Elvish."',
                    '  reminder: "Respond in High Elvish."'
                ].join("\n")
            });

            const switchOut = await sendTurn(client, adv.id, adv.shortId, "/lola High Elvish");
            const switchText = getActionsText(switchOut);
            assert(/High Elvish\s*\(x-elvish\)/i.test(switchText), `Expected 'High Elvish (x-elvish)' in output, got:\n${switchText}`);

            const cfg = await assertCard(client, adv.shortId, /^Loca-LoLa\s*\[ON\]/i, "Expected Loca-LoLa [ON] SysConfig card");
            assert(/>\s*Language Code:\s*x-elvish\b/i.test(getCardEntry(cfg)), `Expected '> Language Code: x-elvish', got:\n${getCardEntry(cfg)}`);

            const infoOut = await sendTurn(client, adv.id, adv.shortId, "/lola -i");
            const infoText = getActionsText(infoOut);
            assert(/Active Language:\s*High Elvish/i.test(infoText), `Expected High Elvish to persist in /lola -i, got:\n${infoText}`);
            assert(/x-elvish/i.test(infoText), `Expected x-elvish in /lola -i, got:\n${infoText}`);
        });
    });
}

main().catch((err) => {
    console.error("\n❌ LIVE LOCA-LOLA SUITE FAILED:", err);
    process.exit(1);
});
