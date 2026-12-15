"use strict";

/**
 * Live Draft I/O Redirection Suite: 0>, 1>, 2>, 3>
 *
 * Exercises bash-style FD redirections in live AI Dungeon QuickJS
 * (viewPublished: false):
 *   1. /ie -i 0>null >toast (suppresses action echo, delivers to state.message)
 *   2. /ie -v >null 2>null   (silences both action output and toast)
 *   3. /ie -h >toast         (measures multi-line toast delivery in live AID)
 *   4. /ie -i >llm           (injects diagnostics into onModelContext & runs AI)
 *   5. /ie -v 0>action 2>&1  (keeps action & routes output to actionWindow)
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

async function main() {
    const libPath = path.join(IE_ROOT, "src/library.js");
    const meta = getRepoBuildMeta(IE_ROOT, libPath);

    console.log("==================================================================");
    console.log("  LIVE DRAFT I/O REDIRECTION SUITE (FD 0, 1, 2, 3)");
    console.log("==================================================================");

    await runSuite("I/O Redirection (Live Draft)", {
        meta,
        testbed: {
            key: "ie_fd_live",
            title: "[TEST-FD] Inner-Entity I/O Redirection",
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

        await step("/ie -i 0>null >toast (private toast delivery)", async () => {
            const res = await sendTurn(client, adv.id, adv.shortId, "/ie -i 0>null >toast");
            const lastTwo = (res.actionWindow || []).slice(-2);
            const joined = lastTwo.map(a => a.text || "").join("\n");
            assert(!/\/IE info ->/i.test(joined), "Expected /IE info NOT to appear in actionWindow");
            assert(!/\/ie -i/i.test(lastTwo[0]?.text || ""), "Expected 0>null to suppress /ie -i echo");
            const msg = res.gameState?.message || "";
            console.log(`   gameState.message length: ${msg.length}`);
            assert(/\/IE info ->/i.test(msg), `Expected /IE info in gameState.message, got: ${msg}`);
        });

        await step("/ie -v >null 2>null (total silence)", async () => {
            const res = await sendTurn(client, adv.id, adv.shortId, "/ie -v >null 2>null");
            const lastTwo = (res.actionWindow || []).slice(-2);
            const joined = lastTwo.map(a => a.text || "").join("\n");
            assert(!/\/IE version ->/i.test(joined), "Expected >null to suppress actionWindow output");
            assert(!/\/IE version ->/i.test(res.gameState?.message || ""), "Expected 2>null to suppress /IE version toast");
        });

        await step("/ie -h >toast (multi-line toast size check)", async () => {
            const res = await sendTurn(client, adv.id, adv.shortId, "/ie -h >toast");
            const msg = res.gameState?.message || "";
            console.log(`   /ie -h gameState.message length: ${msg.length}`);
            assert(/\/IE help ->/i.test(msg), "Expected /IE help in gameState.message");
        });

        await step("/ie -i >llm (inject into context & run AI turn)", async () => {
            const res = await sendTurn(client, adv.id, adv.shortId, "/ie -i >llm");
            const last = (res.actionWindow || []).slice(-1)[0];
            assert(last && last.type === "continue" && last.text.trim().length > 0, "Expected AI prose continuation on >llm turn");
            assert(!/\/IE info ->/i.test(last.text), "Expected >llm not to dump /IE info as raw command output");
        });

        await step("/ie -v 0>action 2>&1 (action output)", async () => {
            const res = await sendTurn(client, adv.id, adv.shortId, "/ie -v 0>action 2>&1");
            const joined = (res.actionWindow || []).slice(-2).map(a => a.text || "").join("\n");
            assert(/\/IE version ->/i.test(joined), "Expected /IE version in actionWindow");
        });
    });
}

main().catch(err => {
    console.error("\n  ✖ LIVE FD SUITE FAILED:", err);
    process.exit(1);
});
