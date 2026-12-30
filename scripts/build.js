#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const CORE_PATH = path.join(ROOT_DIR, "src", "core.js");
const OUTPUT_PATH = path.join(ROOT_DIR, "src", "library.js");
const PKG_PATH = path.join(ROOT_DIR, "package.json");

const GETOPT_SUBMODULE_PATH = path.join(ROOT_DIR, "submodules", "aid-getopt", "library-aid-getopt.js");
const GETOPT_SIBLING_PATH = path.resolve(ROOT_DIR, "..", "aid-getopt", "library-aid-getopt.js");
const STDIO_VENDOR_PATH = path.join(ROOT_DIR, "vendor", "aid-stdio", "library-aid-stdio.js");
const STDIO_SIBLING_PATH = path.resolve(ROOT_DIR, "..", "aid-stdio", "library-aid-stdio.js");

function getGitHash(dir) {
    try {
        return execSync("git rev-parse --short HEAD", { cwd: dir, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    } catch (_) {
        return "unknown";
    }
}

function getTimestamp() {
    return new Date().toISOString().replace("T", " ").replace(/\..+/, "") + " UTC";
}

function loadBundledGetopt() {
    const srcPath = fs.existsSync(GETOPT_SUBMODULE_PATH)
        ? GETOPT_SUBMODULE_PATH
        : (fs.existsSync(GETOPT_SIBLING_PATH) ? GETOPT_SIBLING_PATH : null);
    if (!srcPath) {
        throw new Error("Could not locate submodules/aid-getopt/library-aid-getopt.js or ../aid-getopt/library-aid-getopt.js");
    }
    const raw = fs.readFileSync(srcPath, "utf8");
    const getoptHash = getGitHash(path.dirname(srcPath));

    let code = raw.replace(/^\/\/\s*={60,}[\s\S]*?\/\/\s*={60,}\s*/, "").trim();
    code = code.replace(
        /\n?\s*\/\/\s*Announce to Cross-Slot Coordination Protocol \(CSCP\) if available[\s\S]*?try\s*\{[\s\S]*?CSCP\.announce\([\s\S]*?\}\s*catch\s*\([^)]*\)\s*\{\s*\}/,
        ""
    );

    const wrapped = [
        "",
        "// ============================================================================",
        "// BUNDLED COMMAND PARSER (AID-GETOPT)",
        "// ============================================================================",
        "",
        code,
        ""
    ].join("\n");

    return { wrapped, getoptHash, srcPath };
}

function loadBundledStdio() {
    if (fs.existsSync(STDIO_SIBLING_PATH)) {
        fs.mkdirSync(path.dirname(STDIO_VENDOR_PATH), { recursive: true });
        fs.copyFileSync(STDIO_SIBLING_PATH, STDIO_VENDOR_PATH);
    }
    if (!fs.existsSync(STDIO_VENDOR_PATH)) {
        throw new Error("Could not locate vendor/aid-stdio/library-aid-stdio.js or ../aid-stdio/library-aid-stdio.js");
    }
    const raw = fs.readFileSync(STDIO_VENDOR_PATH, "utf8").replace(/^\/\/\s*={60,}[\s\S]*?\/\/\s*={60,}\s*/, "").trim();
    return [
        "",
        "// ============================================================================",
        "// BUNDLED I/O & MP RUNTIME (AID-STDIO)",
        "// ============================================================================",
        "",
        raw,
        ""
    ].join("\n");
}

const FRAMES_VENDOR_PATH = path.join(ROOT_DIR, "vendor", "aid-stdio", "frames-core.md");
const FRAMES_CANDIDATES = [
    path.resolve(ROOT_DIR, "..", "aid-dict-packs", "frames", "frames-core.md"),
    path.resolve(ROOT_DIR, "..", "aid-stdio", "examples", "dict-packs", "frames-core.md"),
    FRAMES_VENDOR_PATH
];

function loadEmbeddedFramesPack() {
    const found = FRAMES_CANDIDATES.find(p => fs.existsSync(p));
    if (!found) {
        throw new Error("Could not locate frames-core.md in ../aid-dict-packs/frames/, ../aid-stdio/examples/dict-packs/, or vendor/aid-stdio/");
    }
    if (path.resolve(found) !== path.resolve(FRAMES_VENDOR_PATH)) {
        fs.mkdirSync(path.dirname(FRAMES_VENDOR_PATH), { recursive: true });
        fs.copyFileSync(found, FRAMES_VENDOR_PATH);
    }
    const md = fs.readFileSync(FRAMES_VENDOR_PATH, "utf8");
    const descMatch = md.match(/\*\*Description:\*\*\s*```yaml\r?\n([\s\S]*?)\r?\n```/);
    if (!descMatch || !descMatch[1]) {
        throw new Error("Could not extract YAML description block from frames-core.md");
    }
    const yamlBody = descMatch[1]
        .split(/\r?\n/)
        .map(line => line.trimEnd())
        .filter(line => line.trim().length > 0 && !line.trim().startsWith("#"))
        .join("\n");
    return {
        id: "ie-frames-core",
        title: "Dict: IE Cognitive Frames",
        entry: [
            "id: ie-frames-core",
            "version: 1.0.0",
            "lang: *",
            "priority: 15",
            "mode: merge",
            "# Auto-seeded by Inner-Entity. Rename with [OFF] to disable.",
            "# Custom SysDict packs (priority: 20+) override these entries."
        ].join("\n"),
        description: yamlBody
    };
}

function loadAdapters() {
    const adaptersDir = path.join(ROOT_DIR, "src", "adapters");
    if (!fs.existsSync(adaptersDir)) {
        return "";
    }
    const files = fs.readdirSync(adaptersDir).filter(f => f.endsWith(".js")).sort();
    if (files.length === 0) {
        return "";
    }
    const parts = [
        "",
        "// ============================================================================",
        "// BUNDLED INTEROP ADAPTERS",
        "// ============================================================================",
        ""
    ];
    for (const file of files) {
        const raw = fs.readFileSync(path.join(adaptersDir, file), "utf8").trim();
        parts.push(`// Adapter: ${file}`);
        parts.push(`(function () {\n"use strict";\n${raw}\n})();`);
        parts.push("");
    }
    return parts.join("\n");
}

function main() {
    console.log("==================================================================");
    console.log("  BUILDING Inner-Entity Pure Modular Minds Artifact (src/library.js)");
    console.log("==================================================================");

    if (!fs.existsSync(CORE_PATH)) {
        console.error(`Error: Source file not found at ${CORE_PATH}`);
        process.exit(1);
    }

    const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
    const version = pkg.version || "3.0.0";
    const verUnderscore = version.replace(/\./g, "_");
    const gitHash = getGitHash(ROOT_DIR);
    const timestamp = getTimestamp();

    const { wrapped: getoptSection, getoptHash, srcPath: getoptSrcPath } = loadBundledGetopt();
    const stdioSection = loadBundledStdio();
    console.log(`   Version:    Ver.${verUnderscore} [minds]`);
    console.log(`   Git Commit: ${gitHash}`);
    console.log(`   AID-Getopt: ${getoptHash} (${path.relative(ROOT_DIR, getoptSrcPath)})`);
    console.log(`   Build Time: ${timestamp}`);

    let coreCode = fs.readFileSync(CORE_PATH, "utf8").trimEnd();
    const embeddedFramesPack = loadEmbeddedFramesPack();
    coreCode = coreCode.replace(
        /\/\* __EMBED_IE_CORE_FRAMES_PACK__ \*\/\s*null/,
        `Object.freeze(${JSON.stringify(embeddedFramesPack)})`
    );
    let combined = `${coreCode}\n${getoptSection}\n${stdioSection}`;

    const newBanner = `// ============================================================================
//
//                             USE THIS VERSION
//
//                      Inner Entity Minds (Ver.${verUnderscore})
//
//   Build Generation: ${timestamp}
//   Git Commit:       ${gitHash}
//   Submodules:       AID-Getopt: ${getoptHash}
//   Engine Flavor:    Minds (Pure Modular Character Cognition, CSCP v1.2)
//
//   Paste this whole file as your ENTIRE "Library" tab. Replace what is there,
//   do not add to it. If an older copy is left anywhere below,
//   JavaScript silently lets the later copy win and this one never runs.
//
//   Pair with standalone Entity-Cards & AID-Modules in AI Dungeon's Script
//   Manager to combine character minds with structured Named Entity Recognition.
//
//   To confirm this version is live, the "Inner Entity [ON|OFF]" card's first
//   line reads: === Inner Entity build Ver.${verUnderscore} ===
//
// ============================================================================`;

    combined = combined.replace(/\/\/\s*={60,}[\s\S]*?\/\/\s*={60,}/, newBanner);
    combined = combined.replace(
        /globalThis\.INNER_ENTITY_BUILD = "[^"]*";/,
        `globalThis.INNER_ENTITY_BUILD = "Ver.${verUnderscore}";\nglobalThis.INNER_ENTITY_BUILD_TIME = "${timestamp}";\nglobalThis.INNER_ENTITY_FLAVOR = "minds";\nglobalThis.INNER_ENTITY_GIT_HASH = "${gitHash}";\ntry { const _getHelpText = () => { try { const d = globalThis.AIDDict; const sc = typeof storyCards !== "undefined" && Array.isArray(storyCards) ? storyCards : []; const m = d && typeof d.getMap === "function" ? d.getMap("ie.ui", { storyCards: sc, lowercase: false }) : null; if (m && typeof m.help === "string" && m.help) return m.help; } catch (_) {} return IE_HELP_TEXT; }; const _helpText = IE_HELP_TEXT; const _diagText = "Inner Entity Ver.${verUnderscore} [minds] (${gitHash})"; const _iem = { name: "inner-entity", version: "${version}", flavor: "minds", gitHash: "${gitHash}", buildTime: "${timestamp}", author: "Randy Viosca (@Random_Variable) & LewdLeah", description: "Character mind simulation, monologues, and personality tracking", prefix: "/ie", aliases: ["/is"], configCards: ["Inner Entity"], helpSummary: "NPC mind simulation, internal monologues, and cognitive state", help: _getHelpText, diag: () => _diagText }; (globalThis.AID_MODULES ??= {})["inner-entity"] = _iem; if (typeof state !== "undefined") (state._aid_modules ??= {})["inner-entity"] = { name: _iem.name, version: _iem.version, flavor: _iem.flavor, gitHash: _iem.gitHash, buildTime: _iem.buildTime, author: _iem.author, description: _iem.description, prefix: _iem.prefix, aliases: _iem.aliases, configCards: _iem.configCards, helpSummary: _iem.helpSummary, help: _helpText, diag: _diagText }; if (typeof globalThis.AID?.register === "function") globalThis.AID.register(_iem); } catch (_) {}`
    );

    const adaptersSection = loadAdapters();
    if (adaptersSection) {
        combined = `${combined}\n${adaptersSection}`;
    }

    try {
        new vm.Script(combined);
        console.log("   ✔ Syntax validation passed for src/library.js");
    } catch (err) {
        console.error("   ✖ Syntax validation FAILED for src/library.js:", err);
        process.exit(1);
    }

    fs.writeFileSync(OUTPUT_PATH, combined, "utf8");
    const lineCount = combined.split("\n").length;
    const sizeKb = (Buffer.byteLength(combined, "utf8") / 1024).toFixed(1);
    console.log(`   ✔ Wrote src/library.js (${lineCount.toLocaleString()} lines, ${sizeKb} KB)`);
    console.log("==================================================================");
    console.log("  🎉 BUILD COMPLETE!");
    console.log("==================================================================");
}

main();
