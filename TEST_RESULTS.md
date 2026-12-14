# Inner-Entity (IE) — Test Results

- **Status:** PASS
- **Timestamp:** `2026-12-14T06:04:55.343Z` (started `2026-12-14T06:02:02.171Z`)
- **Version:** `v3.2.0` | **Branch:** `main` | **Git:** `110a158`
- **Build:** 2026-12-14 06:01:50 UTC
- **Runtime:** /IE version -> Inner Entity Ver.3_2_0 [minds] (git: 110a158)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` / Adventure `Y5fHzctaetuM`

## Unit Suites
- test_lifecycle.js
- test_cscp_inner_entity.js
- test_waterfall_matrix.js

## Live Regression Checks
- ✔ /ie -v (Do mode)
- ✔ /ie -v (Story mode + clean continue)
- ✔ /ie -h
- ✔ /ie -a "Charlie" (Story Card gate refusal)
- ✔ /ie -a "Charlie" (register with existing card)
- ✔ /ie --think + /ie --cancel
- ✔ Say mode: /ie -think "Elena Vale" (merged trailing quote)
- ✔ /ie --toast thought + /ie --think "Charlie" + continue (clean prose + Brain card + toast)
- ✔ /ie --scene, --sanitize, --aliases toggles + /ie -i diagnostics
