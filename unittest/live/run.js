"use strict";

/**
 * Pre-Publish Live Regression for Inner-Entity (IE)
 *
 * Tests the local built src/library.js in a persistent unpublished
 * [TEST-Regression] draft scenario (viewPublished: false), keeping only the
 * latest adventure unless --keep is passed (or --ephemeral to delete on exit).
 */

const assert = require("assert");
const path = require("path");
const {
    REGRESSION_PROMPT,
    getRepoBuildMeta,
    sendTurn,
    sendAndExpect,
    findCard,
    assertCard,
    assertNoLeak,
    runSuite
} = require("aid-testlib/live");

const IE_ROOT = path.resolve(__dirname, "../..");

async function main() {
    const libPath = path.join(IE_ROOT, "src/library.js");
    const meta = getRepoBuildMeta(IE_ROOT, libPath);

    console.log("==================================================================");
    console.log("  PRE-PUBLISH REGRESSION: Inner-Entity (Live Draft)");
    console.log("==================================================================");

    await runSuite("Inner-Entity (IE)", {
        meta,
        reportPath: path.join(IE_ROOT, "TEST_RESULTS.md"),
        reportMeta: {
            unitSuites: [
                "test_lifecycle.js",
                "test_cscp_inner_entity.js",
                "test_waterfall_matrix.js",
                "test_interop_adapter.js",
                "test_fd_redirection.js",
                "test_interop_adapter.js"
            ]
        },
        testbed: {
            key: "ie",
            title: "[TEST-Regression] Inner-Entity",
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

        await step("/ie -v (Do mode)", async () => {
            const { text } = await sendAndExpect(client, adv, "/ie -v", "/IE version -> Inner Entity");
            meta.runtimeVersion = text.replace(/^\/IE version ->\s*/i, "").trim();
        });

        await step("/ie -v (Story mode + clean continue)", async () => {
            await sendAndExpect(
                client,
                adv,
                "/ie -v",
                text => /^\s*\/IE version -> Inner Entity/.test(text) && text.startsWith("\n"),
                { type: "story", message: "Expected newline-prefixed Story-mode /IE version output" }
            );
            const { text } = await sendAndExpect(client, adv, "", () => true, { type: "continue" });
            assertNoLeak(text, [/\/ie\b/i, /\/IE version/i], "Story-mode /ie leaked into next continue prose");
        });

        await step("/ie -h", async () => {
            await sendAndExpect(
                client,
                adv,
                "/ie -h",
                text => text.includes("--add") && text.includes("--think") && text.includes("--cancel") && text.includes("--toast"),
                { message: "Expected updated /ie -h help" }
            );
        });

        await step('/ie -a "Charlie" (Story Card gate refusal)', async () => {
            await sendAndExpect(client, adv, '/ie -a "Charlie"', 'No Story Card found for "Charlie"');
        });

        await client.createStoryCard({
            shortId: adv.shortId,
            contentType: "adventure",
            title: "Charlie",
            keys: "charlie",
            value: "The night watchman at the Dockside Warehouse.",
            type: "Person",
            description: ""
        });

        await step('/ie -a "Charlie" (register with existing card)', async () => {
            await sendAndExpect(client, adv, '/ie -a "Charlie"', 'Added "Charlie" to Inner Entity');
        });

        await step("/ie --think + /ie --cancel", async () => {
            await sendAndExpect(client, adv, '/ie --think "Charlie"', 'Thought queued for "Charlie"');
            await sendAndExpect(client, adv, "/ie --cancel", 'Cancelled queued thought for "Charlie"');
        });

        await step('Say mode: /ie -think "Elena Vale" (merged trailing quote)', async () => {
            await client.createStoryCard({
                shortId: adv.shortId,
                contentType: "adventure",
                title: "Elena Vale",
                keys: "elena vale,elena",
                value: "A sharp-eyed investigator.",
                type: "Person",
                description: ""
            });
            await sendAndExpect(client, adv, '/ie -a "Elena Vale"', 'Added "Elena Vale" to Inner Entity', { type: "say" });
            await sendAndExpect(client, adv, '/ie -think "Elena Vale"', 'Thought queued for "Elena Vale"', { type: "say" });
            await sendAndExpect(client, adv, "/ie --cancel", 'Cancelled queued thought for "Elena Vale"');
        });

        await step('/ie --toast thought + /ie --think "Charlie" >-toast + clean Brain card', async () => {
            await sendAndExpect(client, adv, "/ie --toast thought", "set to: thought");
            const ieCfg = await assertCard(client, adv.shortId, /^Inner Entity\s*\[/i, "Expected Inner Entity [ON] card");
            assert((ieCfg.description || "").includes("Charlie"), "Expected Charlie in Inner Entity [ON] card");
            assert(((ieCfg.value ?? ieCfg.entry) || "").includes("Toast brain operations: thought"), "Expected Toast brain operations: thought in SysConfig entry");

            // Run Brain-card thought formation in a clean draft adventure free of prior /ie CLI history
            // (Under Optimized Context, AID discards onModelContext text scrubbing and keeps prior /ie turns in history.)
            const playClean = await client.playAdventure(bed.hostId, { viewPublished: false });
            const cleanAdv = playClean.adventure;
            try {
                await client.createStoryCard({
                    shortId: cleanAdv.shortId,
                    contentType: "adventure",
                    title: "Charlie",
                    keys: "charlie",
                    value: "The night watchman at the Dockside Warehouse.",
                    type: "Person",
                    description: ""
                });
                await sendTurn(client, cleanAdv.id, cleanAdv.shortId, '/ie -a "Charlie" >-toast', "do");
                await sendTurn(client, cleanAdv.id, cleanAdv.shortId, '/ie --toast thought >-toast', "do");
                const cleanCfg = await findCard(client, cleanAdv.shortId, /^Inner Entity\s*\[/i);
                if (cleanCfg) {
                    const entry = String(cleanCfg.value ?? cleanCfg.entry ?? "")
                        .replace(/Thought formation chance per turn:\s*\d+%?/i, "Thought formation chance per turn: 100%")
                        .replace(/Half thought chance for Do\/Say\/Story:\s*\S+/i, "Half thought chance for Do/Say/Story: false");
                    await client.updateStoryCard(cleanAdv.shortId, cleanCfg, { value: entry });
                }
                await sendTurn(client, cleanAdv.id, cleanAdv.shortId, '/ie --think "Charlie" >-toast', "do");
                await sendTurn(client, cleanAdv.id, cleanAdv.shortId, "Charlie checks the padlock on the warehouse gate.", "do");
                const { text } = await sendAndExpect(
                    client,
                    cleanAdv,
                    "Charlie listens to the rain on the tin roof.",
                    () => true,
                    { type: "do" }
                );
                assertNoLeak(text, [/queued thought/i, /\/ie\b/i], "Story output leaked /ie command context");

                let brain = await findCard(client, cleanAdv.shortId, c => String(c.type || "").toLowerCase() === "brain");
                for (let attempt = 0; attempt < 2 && (!brain || (brain.description || "").trim() === "{}"); attempt++) {
                    await sendTurn(client, cleanAdv.id, cleanAdv.shortId, "Charlie shifts his weight and peers into the alley.", "do");
                    brain = await findCard(client, cleanAdv.shortId, c => String(c.type || "").toLowerCase() === "brain");
                }
                assert(brain && (brain.description || "").trim().length > 2, `Expected non-empty Brain card thoughts, got: ${brain?.description}`);
            } finally {
                await client.deleteAdventure(cleanAdv.shortId).catch(() => {});
            }
        });

        await step("/ie --scene, --sanitize, --aliases toggles + /ie -i diagnostics", async () => {
            await sendAndExpect(client, adv, "/ie --scene off", "Filter triggers by scene presence: Off");
            await sendAndExpect(client, adv, "/ie --scene on", "Filter triggers by scene presence: On");
            await sendAndExpect(client, adv, "/ie --sanitize off", "Clean split thoughts and prompt leaks: Off");
            await sendAndExpect(client, adv, "/ie --sanitize on", "Clean split thoughts and prompt leaks: On");
            await sendAndExpect(client, adv, "/ie --aliases off", "Parse character aliases in parentheses: Off");
            await sendAndExpect(client, adv, "/ie --aliases on", "Parse character aliases in parentheses: On");
            await sendAndExpect(
                client,
                adv,
                "/ie -i",
                text => text.includes("Toast Brain Ops: thought")
                    && text.includes("Scene Presence: On")
                    && text.includes("Output Sanitize: On")
                    && text.includes("Alias Parsing: On"),
                { message: "Expected full v3.2.0 diagnostics in /ie -i" }
            );
        });

        await step("FD redirection (/ie -i >-toast & /ie -i >llm)", async () => {
            const playFd = await client.playAdventure(bed.hostId, { viewPublished: false });
            const fdAdv = playFd.adventure;
            try {
                const toastAdv = await sendTurn(client, fdAdv.id, fdAdv.shortId, "/ie -i >-toast");
                assert(/\/IE info ->/i.test(toastAdv.gameState?.message || ""), `Expected /IE info in gameState.message via >-toast, got: ${JSON.stringify(toastAdv.gameState?.message)}`);
                const llmAdv = await sendTurn(client, fdAdv.id, fdAdv.shortId, "/ie -i >llm");
                const last = (llmAdv.actionWindow || []).slice(-1)[0];
                assert(last && last.type === "continue" && last.text.trim().length > 0 && !/\/IE info ->/i.test(last.text),
                    "Expected clean AI prose continuation on /ie -i >llm");
            } finally {
                await client.deleteAdventure(fdAdv.shortId).catch(() => {});
            }
        });

        console.log("\n  ✔ Inner-Entity pre-publish regression PASSED!");
    });
}

main().catch(err => {
    console.error("\n  ✖ Inner-Entity regression FAILED:", err);
    process.exit(1);
});
