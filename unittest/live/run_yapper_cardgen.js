"use strict";

/**
 * Live Card-Generation & Manipulation Interop Regression (Yapper Non-IS Scripts)
 *
 * Exercises live Story Card generation/manipulation alongside Inner-Entity +
 * Entity-Cards [ON] across:
 *   1. BONDS (RepPsnDwdRkg) + neme.sys (h1pPJGLt3e1k) + STATS (_ZY01NMgMZ6g)
 *   2. MUNDUS (j7ySKyFos0zc) + Return by Death (A40s4K__Mn5_) +
 *      SECRETS (YhDEclmnfdcb) + DEADLINES (g8ZKivfypNMj) + DOMAIN (_3jqrV6FKwAD)
 */

const assert = require("assert");
const path = require("path");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    driveContinues,
    runSuite
} = require("aid-testlib/live");

const IE_ROOT = path.resolve(__dirname, "../..");

async function runBatch1(meta) {
    await runSuite("Live Yapper Card-Gen 1 (IE + EC + BONDS + Neme.sys + STATS)", {
        meta,
        testbed: {
            key: "ie_yapper_cardgen_1",
            title: "[TEST-YapperCardGen1] IE + EC + BONDS + Neme.sys + STATS",
            prompt: REGRESSION_PROMPT,
            hooks: {
                sharedLibrary: path.join(IE_ROOT, "src/library.js"),
                onInput: path.join(IE_ROOT, "src/input.js"),
                onModelContext: path.join(IE_ROOT, "src/context.js"),
                onOutput: path.join(IE_ROOT, "src/output.js")
            }
        }
    }, async ({ client, adv, step }) => {
        await step("Attach EC, BONDS, Neme.sys, and STATS", async () => {
            await client.attachAdventureScript(adv.shortId, "05_w3s9zrrvt");
            await client.attachAdventureScript(adv.shortId, "RepPsnDwdRkg");
            await client.attachAdventureScript(adv.shortId, "h1pPJGLt3e1k");
            await client.attachAdventureScript(adv.shortId, "_ZY01NMgMZ6g");
        });

        await step("Enable EC and drive Elena + bonding/conflict/gear turns", async () => {
            await sendTurn(client, adv.id, adv.shortId, "/ec", "do");
            await sendTurn(client, adv.id, adv.shortId, '/ec "Elena" -p', "do");
            await driveContinues(client, adv.id, adv.shortId, 8);

            await sendTurn(client, adv.id, adv.shortId, "You hand Elena your spare coat and promise to protect her from Malakor's syndicate.", "do");
            await sendTurn(client, adv.id, adv.shortId, "Malakor steps out of the alley with a knife, swearing vengeance against you.", "story");
            await sendTurn(client, adv.id, adv.shortId, "You draw your iron pistol and inspect your stamina and supplies.", "do");
            await driveContinues(client, adv.id, adv.shortId, 3);
        });

        await step("Verify Story Cards & /ie -i diagnostics", async () => {
            const cards = await client.getStoryCards(adv.shortId);
            assert(cards.some(c => /^Elena$/i.test((c.title || "").trim())), "Expected Elena card");
            assert(cards.some(c => /^Bonds\s+Settings$/i.test((c.title || "").trim())), "Expected Bonds Settings");
            assert(cards.some(c => /^Neme\.?sys\s+Settings$/i.test((c.title || "").trim())), "Expected Neme.sys Settings");
            assert(cards.some(c => /^Stats\s+Settings$/i.test((c.title || "").trim())), "Expected Stats Settings");

            const ieDiag = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const ieOut = (ieDiag.actionWindow || []).map(a => a.text || "").join("\n");
            assert(ieOut.includes("/IE info ->"), "Expected /ie -i to remain healthy");
        });
    });
}

async function runBatch2(meta) {
    await runSuite("Live Yapper Card-Gen 2 (IE + EC + MUNDUS + RBD + SECRETS + DEADLINES + DOMAIN)", {
        meta,
        testbed: {
            key: "ie_yapper_cardgen_2",
            title: "[TEST-YapperCardGen2] IE + EC + MUNDUS + RBD + SECRETS + DEADLINES + DOMAIN",
            prompt: REGRESSION_PROMPT,
            hooks: {
                sharedLibrary: path.join(IE_ROOT, "src/library.js"),
                onInput: path.join(IE_ROOT, "src/input.js"),
                onModelContext: path.join(IE_ROOT, "src/context.js"),
                onOutput: path.join(IE_ROOT, "src/output.js")
            }
        }
    }, async ({ client, adv, step }) => {
        await step("Attach EC, MUNDUS, Return by Death, SECRETS, DEADLINES, and DOMAIN", async () => {
            await client.attachAdventureScript(adv.shortId, "05_w3s9zrrvt");
            await client.attachAdventureScript(adv.shortId, "j7ySKyFos0zc");
            await client.attachAdventureScript(adv.shortId, "A40s4K__Mn5_");
            await client.attachAdventureScript(adv.shortId, "YhDEclmnfdcb");
            await client.attachAdventureScript(adv.shortId, "g8ZKivfypNMj");
            await client.attachAdventureScript(adv.shortId, "_3jqrV6FKwAD");
        });

        await step("Enable EC and drive territories, secrets, deadlines, and domain turns", async () => {
            await sendTurn(client, adv.id, adv.shortId, "/ec", "do");
            await sendTurn(client, adv.id, adv.shortId, "You travel to the Dockside Territory, where the Glimmerwood Syndicate keeps a secret ledger due before midnight.", "do");
            await sendTurn(client, adv.id, adv.shortId, "Elena whispers a secret about Marcus's hidden vault in the Old Quarter.", "do");
            await driveContinues(client, adv.id, adv.shortId, 2);
        });

        await step("Verify /ie -i and /ec -i diagnostics", async () => {
            const ieDiag = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const ieOut = (ieDiag.actionWindow || []).map(a => a.text || "").join("\n");
            assert(ieOut.includes("/IE info ->"), "Expected /ie -i to remain healthy");

            const ecDiag = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
            const ecOut = (ecDiag.actionWindow || []).map(a => a.text || "").join("\n");
            assert(ecOut.includes("ENTITY CARDS DIAGNOSTICS"), "Expected /ec -i to remain healthy");
        });
    });
}

async function main() {
    const meta = getRepoBuildMeta(IE_ROOT, path.join(IE_ROOT, "src/library.js"));
    await runBatch1(meta);
    await runBatch2(meta);
}

main().catch(err => {
    console.error("\n  ✖ YAPPER CARD-GEN LIVE TEST FAILED:", err);
    process.exit(1);
});
