# Inner-Entity (IE) — Test Results

- **Status:** PASS
- **Timestamp:** `2026-12-25T07:44:14.055Z` (started `2026-12-25T07:42:11.016Z`)
- **Version:** `v3.2.0` | **Branch:** `feat/v4-0-6-hardening` | **Git:** `8a37018`
- **Build:** 2026-12-25 06:22:57 UTC
- **Runtime:** /IE version -> Inner Entity Ver.3_2_0 [minds] (git: b83578b)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` / Adventure `eJlzO4CB8Aoq`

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
