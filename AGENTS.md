# AI Development & Operational Rules for AI Dungeon Tooling

## Latitude Platform Etiquette & Publishing Safety Policy

### 1. Never Publicly Publish Scenarios or Scripts Without `--force`
- **Strict Prohibition:** AI agents and automated scripts must **never** call `publishScenario` or trigger public publication flows unless explicitly commanded by the user and confirmed with an explicit `--force` flag or `{ force: true }`.
- **Quota & Compute Respect:** Every scenario publication triggers an asynchronous moderation pipeline on Latitude's backend (evaluating script code, prompts, and metadata via LLM and safety classifiers). Latitude enforces a strict daily limit (10 AI moderation checks per user per 24 hours). Automated publishing loops exhaust this quota rapidly and impose unnecessary compute load on Latitude's servers.
- **Catalog Cleanliness:** Publishing updates community listings and discoverability feeds. Experimental test scripts, dev snapshots, and regression runs must never pollute the public scenario catalog.

### 2. Always Develop and Run Testbeds in Draft Mode (`viewPublished: false`)
- **Direct Playability:** In AI Dungeon, scenario creators do not need to publish scenarios to play them or test scripts. An unpublished scenario draft can be instantiated into an adventure at any time via `playAdventure(scenarioShortId, { viewPublished: false })`.
- **Live Draft Execution:** AI Dungeon's QuickJS execution environment directly executes the scenario creator's draft scripts (`state(viewPublished: false)`). All interactive testing, unit tests, and regression harnesses must execute against draft states.
- **Cascade Testing:** Multi-script waterfall cascades must be tested either:
  1. By attaching modular scripts to an unpublished host scenario with the tested script loaded directly as the scenario's draft script, or
  2. By creating ephemeral unpublished test scenarios that are discarded after test completion.

### 3. Graceful Handling of Moderation & Rate Limits
- If `getAiModerationUsageOfUser` shows the daily quota is exhausted (or an error occurs during moderation), stop immediately and report to the user rather than spinning in retries.
- Only when the user explicitly commands a publish with `--force` (or `{ force: true }`) and encounters moderation staleness, the agent may reserve **at most one** moderation ticket per target scenario after checking `getAiModerationUsageOfUser` for sufficient remaining quota.

### 4. Incremental-Only Release Notes & Community Announcements
- **Delta Only (No Restating Prior Releases):** AI Dungeon Update Titles/Bodies and community release posts (Discord/Reddit, including minor and patch releases) must highlight **only what changed since the previous announced/published release**. Do not repeat or re-summarize features from earlier releases so readers don't have to reread the same notes.
- **Keep Patch Notes Concise:** For patch/sync updates (`x.y.z+1`), keep the Update Body and Discord/Reddit update brief (just the incremental delta or a short bundled note).