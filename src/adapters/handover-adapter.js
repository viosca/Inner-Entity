/**
 * Story-Card Hand-over / Hand-out Protocol Adapter
 *
 * Bridges external peer scripts using the `Inner Self Hand-over: <Name>` /
 * `Inner Self Hand-out` Story-Card IPC convention (BONDs, NEMESIS, etc.) and
 * protects generic `{tag: ...}` / `{none}` / `NEMESIS RECORD` / `(bond = ...)`
 * output syntax through Inner-Entity's generic Interop Port.
 */
const HANDOVER_TITLE_RX = /^\s*Inner Self Hand-over:\s*(.+?)\s*$/i;
const HANDOUT_TITLE = "Inner Self Hand-out";
const HANDOUT_KEYS = "innerself_handout";
const BONDS_CONFIG_RX = /^\s*(?:Inner Self\s*\/\s*)?Bonds Config\s*$/i;
const BONDS_V2_CARD_RX = /^\s*(?:(?:Inner Self\s*\/\s*)?Bonds\s+(?:Settings|Diagnostics|Task(?:\s*\(do not edit\))?|record\s+data\b.*)|(?:\u2665\s*)?Bond\s*[-:]+\s*.+)$/i;
const NEMESIS_CONFIG_RX = /^\s*(?:Configure\s+Nemesis|\u2694\s*Nemesis\b|\u2699\s*Nemesis\b)\s*$/i;
const NEMESIS_V2_CARD_RX = /^\s*(?:Neme\.?sys\b.*|Nemesis\s*(?::\s*.+|Roster|Facts|Settings|Diagnostics|Task.*)|Mundus\s*(?::\s*.+|\s+(?:Settings|Diagnostics|Task.*))|Stats(?:\s*:.*|\s+(?:Settings|Data|Diagnostics|Task)\b)|Animus\s*(?::\s*.+|\s+(?:Settings|Diagnostics|Task.*))|Return\s+by\s+Death|Time\s+Loop|Current\s+Loop)\s*$/i;
const DEC20_ECOSYSTEM_CARD_RX = /^\s*(?:Mind:\s*.+|Atlas:\s*.+|Territory:\s*.+|Faction:\s*.+|Loop\s+Settings|(?:Secrets|Deadlines|Time\s+Loop)\s+Bridge|Current\s+Territory|Your\s+Realm|Active\s+(?:Secrets|Deadlines)|Inner\s+Self\s+Settings)\s*$/i;
const LOCA_LOLA_CARD_RX = /^\s*(?:Loca-?LoLa|Localized\s+Languages)\b/i;
const OTHER_MIND_ENGINE_RX = /^\s*(?:Inner\s+Self\s+Settings|Animus\s+Settings)\s*$/i;
const GENERIC_SYS_TITLE_RX = /^\s*(?:Configure\s+.+|.+\s+(?:Settings|Diagnostics|record\s+data)|.+\s+Task(?:\s*[—–-]*\s*\(do not edit\)|\s+—\s+do\s+not\s+edit))\s*$/i;
const FOREIGN_TASK_TITLE_RX = /\bTask(?:\s*[—–-]*\s*\(do not edit\)|\s+—\s+do\s+not\s+edit)\s*$|^(?:Bonds|Neme\.?sys|Stats|Mundus|Animus|Auto-?Cards)\s+Task\b/i;
const FOREIGN_TASK_KEYS_RX = /\{[a-z0-9_-]+:task\}|[a-z0-9_-]+-task\b/i;
const IE_OWN_TASK_RX = /inner\s*(?:self|entity)(?:\s*thought|\s*task|task)/i;

const FOREIGN_OP_BOND_RX = /^[(\[{]\s*bond\s*=/i;
const FOREIGN_OP_RECORD_RX = /^[(\[{]\s*(?:name|title|status)\s*:[^)\]}\n]*?[;|]\s*(?:title|status|gives|limits|open)\s*:/i;
const NEMESIS_FIELD_LINE_RX = /^[\t >*_#-]*(?:status|physical|capabilities|position|relationships|history|drive|return|urgency)\**[\t ]*:/i;
const KEEP_GENERIC_TAG_RX = /\{\s*(?:bond|bondscene)\s*:|\(\s*bond\s*=|\{\s*[A-Za-z][A-Za-z' -]{0,30}:\s*(?![\x60"'\u201C\u2018])[^{}\n]*\}|\{\s*none\s*\}/i;
const NEMESIS_BEGIN_RX = /NEMESIS\s+RECORD\s+BEGIN|<<NEMESIS>>/i;
const NEMESIS_END_RX = /NEMESIS\s+RECORD\s+END|<<\/(?:END)?NEMESIS>>|<<ENDNEMESIS>>/i;
const IGNORED_BRAIN_KEY_RX = /^(?:bonds?|bond_(?:memory|record|update)|bonds_memory|(?:[a-z0-9_]*_)?gives_way|nemesis(?:_(?:record|update|memory))?|mode|status|physical|capabilities|position|relationships|history|drive|return|urgency|reason)$/;

function stripZWS(s) {
    return String(s || "").replace(/[\u200B-\u200D]/g, "").trim();
}

function cleanWordList(arr, max = 64) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const item of arr) {
        if (typeof item !== "string") continue;
        const clean = stripZWS(item);
        if (clean && clean.length <= 40) {
            out.push(clean);
            if (out.length >= max) break;
        }
    }
    return out;
}

function parseHandoverJson(rawDesc) {
    const text = String(rawDesc || "");
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first === -1 || last <= first) return null;
    try {
        const parsed = JSON.parse(text.slice(first, last + 1));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
        return parsed;
    } catch (_) {
        return null;
    }
}

function upsertHandoutCard(cards, snapshot) {
    if (!Array.isArray(cards)) return;
    let card = cards.find(c => c && String(c.title || "").trim() === HANDOUT_TITLE) || null;
    if (!card && typeof addStoryCard === "function") {
        const made = addStoryCard(HANDOUT_KEYS, "", "class", HANDOUT_TITLE, "");
        if (made !== false) {
            card = cards.find(c => c && String(c.title || "").trim() === HANDOUT_TITLE) || null;
        }
    }
    if (!card) {
        card = {
            title: HANDOUT_TITLE,
            keys: HANDOUT_KEYS,
            entry: "",
            type: "class",
            description: ""
        };
        cards.push(card);
    }
    const payload = {
        v: 1,
        from: "Inner Self",
        turn: Number.isInteger(snapshot.turn) ? snapshot.turn : -1,
        hook: "context",
        asked: snapshot.asked || null,
        key: snapshot.key || null,
        build: String(snapshot.build || "")
    };
    card.keys = HANDOUT_KEYS;
    card.entry = "";
    card.type = card.type || "class";
    card.description = `// Inner Self hand-out v1. Written every context hook; edits are overwritten.\n${JSON.stringify(payload)}`;
}

if (typeof registerInteropAdapter === "function") {
    registerInteropAdapter({
        id: "handover-adapter",
        collect(ctx = {}) {
            const cards = Array.isArray(ctx.storyCards) ? ctx.storyCards : [];
            const now = Number.isInteger(ctx.turn) ? ctx.turn : -1;
            const handoverCards = [];
            let hasBondsConfig = false;
            let hasNemesisConfig = false;
            let hasOtherMindEngine = false;
            let hasForeignTask = false;

            for (const c of cards) {
                if (!c || typeof c !== "object") continue;
                const title = String(c.title || "");
                const keys = String(c.keys || "");
                if (HANDOVER_TITLE_RX.test(title)) handoverCards.push(c);
                if (BONDS_CONFIG_RX.test(title)) hasBondsConfig = true;
                if (NEMESIS_CONFIG_RX.test(title)) hasNemesisConfig = true;
                if (OTHER_MIND_ENGINE_RX.test(title)) hasOtherMindEngine = true;
                const isOwnTask = IE_OWN_TASK_RX.test(title) || IE_OWN_TASK_RX.test(keys);
                const isForeignTask = !isOwnTask && (
                    c.type === "SysTask" ||
                    FOREIGN_TASK_TITLE_RX.test(title) ||
                    FOREIGN_TASK_KEYS_RX.test(keys)
                );
                if (
                    isForeignTask &&
                    String(c.entry || "").trim().length >= 12 &&
                    !String(c.description || "").includes("[continue-standby]")
                ) {
                    hasForeignTask = true;
                }
            }

            const handedNames = [];
            const extraAgents = [];
            const seenExtra = new Set();
            const retiredAgents = [];
            const mutedAgents = [];
            const frozenAgents = [];
            const promptHints = new Map();
            const statusLines = [];
            let yieldTurn = hasForeignTask;
            let compactPrompt = false;

            for (const card of handoverCards) {
                const match = HANDOVER_TITLE_RX.exec(String(card.title || ""));
                const from = (match ? match[1] : "peer").slice(0, 40);
                handedNames.push(from);
                const o = parseHandoverJson(card.description);
                if (!o) {
                    statusLines.push(`${from}: invalid JSON`);
                    continue;
                }
                if (!Number.isInteger(o.v) || o.v < 1) {
                    statusLines.push(`${from}: unsupported v=${JSON.stringify(o.v)}`);
                    continue;
                }
                if (Array.isArray(o.people)) {
                    for (const p of o.people.slice(0, 64)) {
                        if (!p || typeof p.name !== "string") continue;
                        const name = stripZWS(p.name);
                        const lower = name.toLowerCase();
                        if (!name || name.length > 40 || seenExtra.has(lower)) continue;
                        seenExtra.add(lower);
                        const aliases = [
                            ...cleanWordList(p.aliases, 8),
                            ...cleanWordList(p.caps, 4)
                        ];
                        extraAgents.push({ name, aliases });
                    }
                }
                retiredAgents.push(...cleanWordList(o.retired));
                mutedAgents.push(...cleanWordList(o.quiet));
                frozenAgents.push(...cleanWordList(o.noGrowth));
                if (o.lines && typeof o.lines === "object" && !Array.isArray(o.lines)) {
                    for (const [k, v] of Object.entries(o.lines)) {
                        if (typeof v !== "string") continue;
                        const keyLower = String(k).trim().toLowerCase();
                        const hint = v.replace(/[()[\]{}]/g, "").trim().slice(0, 300);
                        if (keyLower && hint && !promptHints.has(keyLower)) {
                            promptHints.set(keyLower, hint);
                        }
                    }
                }
                if (Number.isInteger(o.holdTurn) && o.holdTurn === now) {
                    yieldTurn = true;
                }
                if (o.compact === true) {
                    compactPrompt = true;
                }
                const fresh = Number.isInteger(o.turn) && (now - o.turn) >= 0 && (now - o.turn) <= 2;
                const sceneWords = fresh && Array.isArray(o.scene) ? cleanWordList(o.scene, 12) : [];
                statusLines.push(
                    `${from}: v${o.v} t${Number.isInteger(o.turn) ? o.turn : "?"}${fresh ? "" : " (old)"}` +
                    (sceneWords.length > 0 ? ` scene [${sceneWords.join(", ")}]` : "")
                );
            }

            const hasHanded = re => handedNames.some(n => re.test(n));
            if (hasOtherMindEngine) {
                statusLines.push("External Mind Engine: detected (standing down)");
            }
            const standDown = Boolean(
                hasOtherMindEngine ||
                (hasBondsConfig && !hasHanded(/^bonds$/i)) ||
                (hasNemesisConfig && !hasHanded(/^neme\.?sys$/i))
            );

            const foreignOpMatchers = [
                (span, lineBefore) => {
                    const s = String(span || "");
                    if (FOREIGN_OP_BOND_RX.test(s) || FOREIGN_OP_RECORD_RX.test(s) || KEEP_GENERIC_TAG_RX.test(s)) return true;
                    if (hasNemesisConfig && NEMESIS_FIELD_LINE_RX.test(String(lineBefore || ""))) return true;
                    return false;
                }
            ];

            const foreignKeepLineMatchers = [
                (line, idx, _lines, st) => {
                    const s = String(line || "");
                    if (NEMESIS_BEGIN_RX.test(s)) {
                        st.nemesisOpenLine = idx;
                    }
                    const inNemesis = Number.isInteger(st.nemesisOpenLine) && st.nemesisOpenLine >= 0;
                    const keep = inNemesis || KEEP_GENERIC_TAG_RX.test(s);
                    if (NEMESIS_END_RX.test(s) || (inNemesis && (idx - st.nemesisOpenLine) >= 40)) {
                        st.nemesisOpenLine = -1;
                    }
                    return keep;
                }
            ];

            return {
                yieldTurn,
                standDown,
                extraAgents,
                mutedAgents,
                retiredAgents,
                frozenAgents,
                promptHints,
                compactPrompt,
                foreignOpMatchers,
                foreignKeepLineMatchers,
                ignoredBrainKeys: [IGNORED_BRAIN_KEY_RX],
                protectedCardTitleMatchers: [
                    HANDOVER_TITLE_RX,
                    /^\s*Inner Self Hand-out\s*$/i,
                    BONDS_CONFIG_RX,
                    BONDS_V2_CARD_RX,
                    NEMESIS_CONFIG_RX,
                    NEMESIS_V2_CARD_RX,
                    DEC20_ECOSYSTEM_CARD_RX,
                    LOCA_LOLA_CARD_RX,
                    GENERIC_SYS_TITLE_RX
                ],
                statusLines,
                onContextTurn: handoverCards.length > 0
                    ? snapshot => upsertHandoutCard(cards, snapshot)
                    : null
            };
        }
    });
}
