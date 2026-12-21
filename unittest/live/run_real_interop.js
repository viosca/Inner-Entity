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
    { name: "BONDS", shortId: "RepPsnDwdRkg" },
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
            const hasBondsSettings = cards.some(c => /^Bonds\s+Settings$/i.test((c.title || "").trim()));
            const hasNemeSettings = cards.some(c => /^Neme\.?sys\s+Settings$/i.test((c.title || "").trim()));
            const hasStats = cards.some(c => /^Stats(?:\s*:|\s+Settings\b)/i.test((c.title || "").trim()));
            const hasIE = cards.some(c => /^Inner\s+Entity\s*\[/i.test((c.title || "").trim()));
            assert(hasBondsSettings, "Expected 'Bonds Settings' card from real BONDS v2 script");
            assert(hasNemeSettings, "Expected 'Neme.sys Settings' card from real Neme.sys v2 script");
            assert(hasStats, "Expected Stats cards from real Stats v2 script");
            assert(hasIE, "Expected Inner Entity SysConfig card");
        });

        await step("/ie -i diagnostics remain active (no standDown) alongside Neme.sys v2 & Stats v2", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const actions = (updated.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/Auto-Cards Linked:\s*Yes/i.test(actions), "Expected Auto-Cards Linked: Yes");
            assert(!/Standing down/i.test(actions), "IE must NOT stand down alongside Neme.sys v2 / Stats v2");
        });

        await step("/ec -i diagnostics remain healthy alongside all scripts", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/ec -i");
            const actions = (updated.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/ENTITY CARDS DIAGNOSTICS/i.test(actions), `Expected EC diagnostics in /ec -i, got:\n${actions}`);
        });

        await step("Stress turn: FD redirection & follow-up story turn with all 5 scripts active", async () => {
            await sendTurn(client, adv.id, adv.shortId, "/ie -v >-toast", "do");
            const followUp = await sendTurn(client, adv.id, adv.shortId, "You ask Elena if she trusts Vance.", "do");
            const followOut = (followUp.actionWindow || []).map(a => a.text || "").join("\n");
            assert(followOut.trim().length > 0, "Expected normal story continuation after >-toast in 5-script cascade");
        });
    });
}

main().catch(err => {
    console.error("\n  ✖ REAL-SCRIPT INTEROP TEST FAILED:", err);
    process.exit(1);
});
