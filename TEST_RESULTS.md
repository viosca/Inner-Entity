# Inner Entity — Test Results

Latest verified test run on branch `feat/scene-presence-and-hardening`:

- **Timestamp:** `2026-12-14T05:35:03Z`
- **Build:** `Ver.3_2_0 [minds]` (`src/library.js`)
- **Draft Testbed:** Scenario `TjmtlNhiq34d` (`[TEST-Regression] Inner-Entity`) / Adventure `UxTxRyYUWb_v`

## Automated Unit & Multi-VM Suites (`npm test`) — PASS (100%)
- **`unittest/test_lifecycle.js`:**
  - ✔ Suite 1: Pure Modular Inner Entity lifecycle, `/ie -v`, `/ie -h`, `/ie -i`, Do/Say/smart-dash parsing, `SysConfig`/`SysTask`, `[ON]`/`[OFF]` & `6B` respawn, output passthrough, legacy `InnerSelf()` compatibility
  - ✔ Suite 2: Scoped `MainSettings.InnerEntity` / `InnerSelf` configuration
  - ✔ Suite 3: `/ie --add`, `--think`, `--cancel`/`--abort`, and `[OFF]` guards
  - ✔ Suite 4: `IE::<OP>::<character>::<payload>` toast filtering, `/ie --toast`, and coexistence
  - ✔ Suite 5: Scene-presence filtering, `Name (Alias)` `6B` respawn & `/ie --think <alias>`, split-thought & leak sanitization, CLI toggles (`--scene`, `--sanitize`, `--aliases`), and `hookErrors` ring buffer
- **`unittest/test_cscp_inner_entity.js`:**
  - ✔ `loadCSCP()`, standalone announce, duplicate Minds yielding, 4-slot ecosystem grand unification, multi-VM card isolation & YAML continuation, and 3-slot `[Disabled]` reconciler
- **`unittest/test_waterfall_matrix.js`:**
  - ✔ All 16 static waterfall matrix permutations (`EC` / `IE` / `AM` × `OC=false/true`) + 2 dynamic 8-phase slot enable/disable/reorder adventures

## Live Draft Regression (`npm run test:live`) — PASS (100%)
- ✔ `/ie -v` (Do & Story modes + clean continue leak check)
- ✔ `/ie -h` (verified `--scene`, `--sanitize`, `--aliases` documented)
- ✔ `/ie -a "Charlie"` (Story Card gate + add), `/ie --think`, `/ie --cancel`
- ✔ Say-mode `/ie -a "Elena Vale"` and `/ie -think "Elena Vale"`
- ✔ `/ie --toast thought` + live thought generation turn
- ✔ `/ie --scene`, `--sanitize`, `--aliases` live off/on toggles
- ✔ `/ie -i` diagnostics (`Scene Presence: On`, `Output Sanitize: On`, `Alias Parsing: On`)
