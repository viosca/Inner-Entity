"use strict";

/**
 * Live Draft Cascade Regression: Inner-Entity + Entity-Cards + Hand-over IPC
 *
 * Runs against an unpublished [TEST-Cascade] draft scenario (viewPublished: false).
 * Attaches Entity-Cards (05_w3s9zrrvt) if available, creates a live
 * `Inner Self Hand-over: bonds` Story Card on the draft adventure, and verifies
 * live QuickJS multi-slot interop, Hand-out emission, /ie -i diagnostics, and holdTurn.
 */

const assert = require("assert");
const path = require("path");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    findCard,
    assertCard,
    runSuite
} = require("aid-testlib/live");

const IE_ROOT = path.resolve(__dirname, "../..");
const EC_PUBLISHED_SHORT_ID = "05_w3s9zrrvt";

async function main() {
    const libPath = path.join(IE_ROOT, "src/library.js");
    const meta = getRepoBuildMeta(IE_ROOT, libPath);

    console.log("==================================================================");
    console.log("  LIVE DRAFT CASCADE: Inner-Entity + EC + Hand-over IPC");
    console.log("==================================================================");

    await runSuite("Inner-Entity Cascade (IE + EC + Hand-over)", {
        meta,
        testbed: {
            key: "ie_cascade",
            title: "[TEST-Cascade] Inner-Entity Interop",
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

        await step("Attach Entity-Cards slot (05_w3s9zrrvt)", async () => {
            try {
                await client.attachAdventureScript(adv.shortId, EC_PUBLISHED_SHORT_ID);
            } catch (e) {
                console.log(`   (Note: attachAdventureScript skipped or already attached: ${e.message})`);
            }
        });

        await step("Create live 'Inner Self Hand-over: bonds' card", async () => {
            const curAdv = await client.getAdventure(adv.shortId);
            const curTurn = Number.isInteger(curAdv.actionCount) ? curAdv.actionCount : (curAdv.actionWindow || []).length;
            await client.createStoryCard({
                shortId: adv.shortId,
                contentType: "adventure",
                title: "Inner Self Hand-over: bonds",
                keys: "handover_bonds",
                type: "class",
                entry: "",
                description: `// Live cascade probe\n${JSON.stringify({
                    v: 1,
                    turn: curTurn,
                    people: [{ name: "Elena", aliases: ["El"], caps: ["Vale"] }],
                    lines: { Elena: "Keep your guard up around Detective Miller." },
                    scene: ["Elena"]
                })}`
            });
            await assertCard(client, adv.shortId, /^Inner Self Hand-over:\s*bonds$/i, "Expected Hand-over card on adventure");
        });

        await step("/ie -i shows active Interop hand-over", async () => {
            const updated = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const actions = (updated.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/Interop:\s*bonds:\s*v1/i.test(actions), `Expected 'Interop: bonds: v1' in /ie -i output, got:\n${actions}`);
        });

        let t2Turn = null;
        await step("Turn triggers Elena via Hand-over and emits 'Inner Self Hand-out'", async () => {
            await sendTurn(client, adv.id, adv.shortId, "look at Vale across the desk", "do");
            const handout = await assertCard(
                client,
                adv.shortId,
                /^Inner Self Hand-out$/i,
                "Expected 'Inner Self Hand-out' card created by live QuickJS"
            );
            const raw = String(handout.description || "");
            const jsonStr = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
            const parsed = JSON.parse(jsonStr);
            t2Turn = parsed.turn;
            assert.strictEqual(parsed.from, "Inner Self", "Expected Hand-out from='Inner Self'");
            assert.strictEqual(parsed.hook, "context", "Expected Hand-out hook='context'");
        });

        await step("holdTurn pauses IE cleanly on next turn and /ie -i still works", async () => {
            const curAdv = await client.getAdventure(adv.shortId);
            const curCount = Number.isInteger(curAdv.actionCount) ? curAdv.actionCount : (curAdv.actionWindow || []).length;
            const nextTurn = Number.isInteger(t2Turn) ? (t2Turn + 2) : (curCount + 1);
            const handover = await findCard(client, adv.shortId, /^Inner Self Hand-over:\s*bonds$/i);
            assert(handover, "Hand-over card must exist");
            await client.updateStoryCard(adv.shortId, handover, {
                description: `// Live cascade holdTurn probe\n${JSON.stringify({
                    v: 1,
                    turn: nextTurn,
                    holdTurn: nextTurn,
                    people: [{ name: "Elena", caps: ["Vale"] }],
                    scene: ["Elena"]
                })}`
            });
            await sendTurn(client, adv.id, adv.shortId, "nod slowly at Vale", "do");
            const handout = await assertCard(client, adv.shortId, /^Inner Self Hand-out$/i, "Expected Hand-out card on held turn");
            const raw = String(handout.description || "");
            const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
            assert.strictEqual(parsed.asked, null, "Expected Hand-out asked=null on held turn");

            const diagAdv = await sendTurn(client, adv.id, adv.shortId, "/ie -i");
            const actions = (diagAdv.actionWindow || []).map(a => a.text || "").join("\n");
            assert(/Interop:\s*bonds:\s*v1/i.test(actions), "Expected /ie -i to remain functional");
        });
    });
}

main().catch(err => {
    console.error("\n  ✖ CASCADE TEST FAILED:", err);
    process.exit(1);
});
