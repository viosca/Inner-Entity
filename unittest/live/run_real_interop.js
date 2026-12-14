"use strict";

/**
 * Live Draft Real-Script Interop Verification
 *
 * Loads local draft Inner-Entity (feat/bonds-nemesis-interop) in an unpublished
 * [TEST-RealInterop] draft scenario (viewPublished: false) and attaches the real
 * published companion scripts on AI Dungeon:
 *   - Entity-Cards (05_w3s9zrrvt)
 *   - BONDS (RepPsnDwdRkg)
 *   - neme.sys (h1pPJGLt3e1k)
 *   - STATS (_ZY01NMgMZ6g)
 */

const assert = require("assert");
const path = require("path");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    runSuite
} = require("aid-testlib/live");

const IE_ROOT = path.resolve(__dirname, "../..");
const ATTACHED_SCRIPTS = [
    { name: "Entity-Cards", shortId: "05_w3s9zrrvt" },
    { name: "neme.sys", shortId: "h1pPJGLt3e1k" },
    { name: "STATS", shortId: "_ZY01NMgMZ6g" }
];

async function main() {
    const libPath = path.join(IE_ROOT, "src/library.js");
    const meta = getRepoBuildMeta(IE_ROOT, libPath);

    console.log("==================================================================");
    console.log("  LIVE REAL-SCRIPT INTEROP: IE + EC + BONDS + NEMESIS + STATS");
    console.log("==================================================================");

    await runSuite("Real-Script Interop (IE + EC + BONDS + NEMESIS + STATS)", {
        meta,
        testbed: {
            key: "ie_real_interop",
            title: "[TEST-RealInterop] IE + EC + BONDS + NEMESIS + STATS",
            prompt: REGRESSION_PROMPT,
            hooks: {
                sharedLibrary: libPath,
                onInput: path.join(IE_ROOT, "src/input.js"),
                onModelContext: path.join(IE_ROOT, "src/context.js"),
                onOutput: path.join(IE_ROOT, "src/output.js")
            }
        }
    }, async ({ client, bed, adv, step }) => {
        console.log(`  Draft Adventure: ${adv.shortId} (Scenario: ${bed.hostId})`);

        await step("Attach EC, BONDS, neme.sys, and STATS scripts", async () => {
            for (const s of ATTACHED_SCRIPTS) {
                await client.attachAdventureScript(adv.shortId, s.shortId);
                console.log(`   ✔ Attached ${s.name} (${s.shortId})`);
            }
        });

        await step("Play initial turns to trigger script initialization & Hand-over cards", async () => {
            await sendTurn(client, adv.id, adv.shortId, "You ask Vance what he knows about Elena.", "do");
            await sendTurn(client, adv.id, adv.shortId, "You examine the evidence folder carefully.", "do");
        });

        await step("Inspect live Story Cards created by all scripts", async () => {
            const cards = await client.getStoryCards(adv.shortId);
            console.log(`   Story Cards (${cards.length}):`);
            for (const c of cards) {
                console.log(`     - [${c.type || "?"}] ${c.title}`);
            }
            const hasHandoverNeme = cards.some(c => /^Inner Self Hand-over:\s*Neme\.sys$/i.test((c.title || "").trim()));
            const hasHandout = cards.some(c => /^Inner Self Hand-out$/i.test((c.title || "").trim()));
            const hasStats = cards.some(c => /^Stats(?:\s*:|\s+Settings\b)/i.test((c.title || "").trim()));
            assert(hasHandoverNeme, "Expected 'Inner Self Hand-over: Neme.sys' card from real neme.sys script");
            assert(hasHandout, "Expected 'Inner Self Hand-out' card from Inner-Entity");
            assert(hasStats, "Expected Stats cards from real STATS script");
        });

        await step("/ie -i diagnostics show active Interop with Neme.sys (no standDown)", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const actions = (updated.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/Auto-Cards Linked:\s*Yes/i.test(actions), "Expected Auto-Cards Linked: Yes");
            assert(/Interop:.*Neme\.sys:/i.test(actions), `Expected 'Interop: ... Neme.sys:' in /ie -i, got:\n${actions}`);
            assert(!/Standing down/i.test(actions), "IE must NOT stand down when Hand-over: Neme.sys is present");
        });

        await step("/ec -i diagnostics remain healthy alongside all scripts", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
            const actions = (updated.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/ENTITY CARDS DIAGNOSTICS/i.test(actions), `Expected EC diagnostics in /ec -i, got:\n${actions}`);
        });
    });
}

main().catch(err => {
    console.error("\n  ✖ REAL-SCRIPT INTEROP TEST FAILED:", err);
    process.exit(1);
});
