# Inner-Entity (IE) — Test Results

- **Status:** PASS
- **Timestamp:** `2026-12-15T07:38:14.023Z` (started `2026-12-15T07:35:21.235Z`)
- **Version:** `v3.2.0` | **Branch:** `feat/fd-redirection` | **Git:** `fa8ff4e`
- **Build:** 2026-12-15 07:11:08 UTC
- **Runtime:** /IE version -> Inner Entity Ver.3_2_0 [minds] (git: 316d6d4)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` / Adventure `L80wKc3jge9O`

## Unit Suites
- test_lifecycle.js
- test_cscp_inner_entity.js
- test_waterfall_matrix.js
- test_interop_adapter.js
- test_fd_redirection.js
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
- ✔ FD redirection (/ie -i >-toast & /ie -i >llm)
