# Inner-Entity (IE) — Test Results

- **Status:** PASS
- **Timestamp:** `2026-12-23T07:33:52.586Z` (started `2026-12-23T07:32:09.324Z`)
- **Version:** `v3.2.0` | **Branch:** `feat/v4-0-6-hardening` | **Git:** `fff6ae0`
- **Build:** 2026-12-23 07:29:45 UTC
- **Runtime:** /IE version -> Inner Entity Ver.3_2_0 [minds] (git: fff6ae0)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` / Adventure `VbbjLbIkKwR6`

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
- ✔ /ie --toast thought + /ie --think "Charlie" >-toast + clean Brain card
- ✔ /ie --scene, --sanitize, --aliases toggles + /ie -i diagnostics
- ✔ FD redirection (/ie -i >-toast & /ie -i >llm)
