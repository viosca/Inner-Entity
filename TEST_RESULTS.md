# Inner-Entity (IE) — Test Results

- **Status:** PASS
- **Timestamp:** `2026-12-14T07:16:27.655Z` (started `2026-12-14T07:13:48.195Z`)
- **Version:** `v3.2.0` | **Branch:** `feat/bonds-nemesis-interop` | **Git:** `69083f6`
- **Build:** 2026-12-14 07:09:14 UTC
- **Runtime:** /IE version -> Inner Entity Ver.3_2_0 [minds] (git: 0dfc452)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` / Adventure `GSTc-gwmWp7o`

## Unit Suites
- test_lifecycle.js
- test_cscp_inner_entity.js
- test_waterfall_matrix.js
- test_interop_adapter.js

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
