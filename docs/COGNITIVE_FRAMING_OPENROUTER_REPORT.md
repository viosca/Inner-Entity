# Inner-Entity Cognitive Framing — OpenRouter Benchmark Report

This report documents multi-tier OpenRouter evaluations of `Inner-Entity`'s cognitive framing engine ([`unittest/test_cognitive_framing_openrouter.js`](../unittest/test_cognitive_framing_openrouter.js)) across **Lite**, **Fast Mid**, and **Frontier** model tiers, along with the prompt engineering iterations validated during testing.

---

## 1. Models & Observed Cost

| Tier | Model ID | Prompt (`/1M`) | Completion (`/1M`) | Est. 3-Scenario Run |
| :--- | :--- | ---: | ---: | ---: |
| **Lite** | `meta-llama/llama-3.1-8b-instruct` | \$0.0200 | \$0.0400 | ~\$0.00007 |
| **Fast Mid** | `openai/gpt-4o-mini` | \$0.1500 | \$0.6000 | ~\$0.00071 |
| **Frontier** | `deepseek/deepseek-chat` | \$0.2574 | \$1.0287 | ~\$0.00122 |

- **Observed spend:** The first 27 calls (3 × 3-scenario runs) totaled **\$0.00533** (~half a cent). A full 9-scenario + 2-turn dissonance sweep (30 API calls) costs under **\$0.007**.

---

## 2. Prompt Tuning Progression (3-Scenario Smoke Suite)

| Iteration | Change in `src/core.js` | `Brain` Stored | `Stripped` | Key Observations |
| :--- | :--- | :---: | :---: | :--- |
| **Baseline** | Original `(any_key_name = \`One thought sentence.\`)` + `"distinct, specific, easy to recall"` + always showing Sections 2 & 3 | `8/9` | `8/9` | `Llama 3.1 8B` echoed `"distinct"` / `"distinct_key"` and failed Covert Tradecraft (`Brain: {}`). `GPT-4o Mini` hit `3/3` format but drifted to 3rd-person on 2/3. |
| **Experiment (Reverted)** | Replaced template with `(topic_tag = \`I ...\`)` | `6/9` | `9/9` | Helped `Llama 3.1 8B` (`3/3`), but caused `GPT-4o Mini` to output `Brain: {}` on `3/3` scenarios. Reverted immediately. |
| **Kept Tweaks #1 & #2** | Kept `(any_key_name = \`One thought sentence.\`)`; added concrete key example `(e.g. harbor_debt, pulse_check)`; omitted Sections 2 (`RENAMING`) & 3 (`DELETING`) when `Brain` has `0` stored thoughts | **`9/9`** | **`9/9`** | `Llama 3.1 8B` rose to `3/3` stored thoughts with frame/sense cues (`pulse_check`, `ledger_overhaul`, `harbor_debt`); `GPT-4o Mini` & `DeepSeek V3` stayed `3/3` stored & stripped. |

---

## 3. Expanded 9-Scenario Matrix (Before vs. After `"Hold all in tension."`)

The 9 scenarios test:
1. Medical Triage + Nurturant Care (`triage, nurturant_parent` | `somatic, auditory, visual`)
2. Predatory Bookkeeping (`ledger, dominion` | `spatial, visual`)
3. Covert Tradecraft (`cipher, dead_drop` | `auditory, spatial`)
4. Biconceptual Tension (`strict_father, nurturant_parent` | `somatic, auditory`)
5. Sensory: Gustatory + Olfactory (`simmer, salt` | `olfactory, gustatory`)
6. Sensory: Kinesthetic + Tactile (`ballast, tempest` | `kinesthetic, tactile`)
7. 3-Frame Cross-Genre: Fantasy + Occult (`omen, ward, stewardship` | `olfactory, spatial, somatic`)
8. 3-Frame Cross-Genre: Sci-Fi + Wasteland (`telemetry, bunker, opportunism` | `visual, auditory`)
9. Moral Contrast: Courtroom (`mercy, verdict, burden` | `visual, auditory`)

### Aggregate Comparison (`27` runs per sweep)

**Before `"Hold all in tension."`:**

| Model | Brain Stored | Stripped | 1st-Person `"I"` | Anchor | Frame / Sense Cue | Strict Pass | Out Tokens |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | ---: |
| `meta-llama/llama-3.1-8b-instruct` | **9/9** | **9/9** | 6/9 | 7/9 | 3/9 | 1/9 | 1,912 |
| `openai/gpt-4o-mini` | **9/9** | **9/9** | 5/9 | 7/9 | 3/9 | 5/9 | 1,980 |
| `deepseek/deepseek-chat` | **9/9** | **9/9** | 8/9 | 8/9 | 6/9 | 5/9 | 1,898 |

**After adding `"Hold all in tension."` (when 2+ frames are active in `buildCognitiveFramingLine`):**

| Model | Brain Stored | Stripped | 1st-Person `"I"` | Anchor | Frame / Sense Cue | Strict Pass | Out Tokens |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | ---: |
| `meta-llama/llama-3.1-8b-instruct` | **9/9** | **9/9** | 4/9 | 5/9 | **5/9** (+2) | 1/9 | 1,917 |
| `openai/gpt-4o-mini` | **9/9** | **9/9** | **6/9** (+1) | **8/9** (+1) | **6/9** (+3) | **6/9** (+1) | 1,980 |
| `deepseek/deepseek-chat` | **9/9** | **9/9** | 6/9 | 7/9 | **6/9** | 4/9 | 1,917 |

*(Strict Pass requires leading `^\(key = \`...\`\)` without leading whitespace/formatting, stored `Brain` thought, clean prose strip, and 1st-person `"I"`/`"my"`/`"me"`. `InnerEntity("output")` successfully parsed and stripped **54/54** outputs across both 9-scenario sweeps.)*

---

## 4. Cognitive Dissonance Evaluation (Single-Turn & 2-Turn)

### Single-Turn Examples
- **Biconceptual (`strict_father, nurturant_parent` — Marshal Corin):**
  - *Before `"Hold all in tension."` (`DeepSeek V3`):* `corins_patience: I see Tomas' hands shaking like a drunkard's at dawn.` (collapsed toward `strict_father`)
  - *After `"Hold all in tension."` (`DeepSeek V3`):* `discipline_vs_empathy: I see Tomas' shaking hands and remember my first dropped rifle in the Kessian mud.` (blended discipline with remembered empathy in one sentence)
- **Moral Contrast (`mercy, verdict, burden` — Magistrate Rhea):**
  - *`GPT-4o Mini`:* `mercy_dilemma: The baker's apprentice, trembling before me, may yet be deserving of leniency.`

### 2-Turn Dissonance Sequence (`strict_father, nurturant_parent`)
Turn 1: Tomas drops his rifle during mud-slick drill. Turn 2: Tomas shields a wounded corporal from artillery shrapnel while Corin watches.

| Model | Turn 1 Stored Thought | Turn 2 Stored Thought |
| :--- | :--- | :--- |
| **`meta-llama/llama-3.1-8b-instruct`** | *(overwrote `pulse_check`)* | `pulse_check: 2 → Tomas' face is a picture of fear and disappointment.` |
| **`openai/gpt-4o-mini`** | `critical_observation: 1 → Tomas' clumsiness will not be tolerated in my unit.` | `critical_discipline: 2 → Tomas' recklessness has endangered us all.` |
| **`deepseek/deepseek-chat`** | `iron_discipline: 1 → I note Tomas' shaking hands would steady if he learned to embrace the pain as a whetstone.` | `tomas_potential: 2 → I see Tomas' instinct to shield others as a seed of true discipline.` |

---

## 5. Key Engineering Findings

1. **`InnerEntity("output")` extraction is `100%` reliable (`54/54`)** across Lite, Fast Mid, and Frontier tiers even when smaller models add minor leading whitespace or trailing prose quirks.
2. **Concrete key examples + omitting empty-brain key ops** (`RENAMING`/`DELETING`) eliminated `8B` format failures (`Brain: {}`) without needing a separate model-size setting.
3. **`"Hold all in tension."` measurably lifts frame/sense cue adherence** (`3/9` → `5/9` on `8B`, `3/9` → `6/9` on `GPT-4o Mini`) and unlocks single-turn + 2-turn biconceptual pivots on `DeepSeek V3`.
4. **Plot-hook nouns can override sensory framing:** In the `Culinary` scene (`"missing cellar ledger"`), models naturally prioritized `"ledger"` intrigue over `olfactory`/`gustatory` cues unless the scene's central conflict was itself sensory.

---

## 6. Reproducing This Report

```powershell
$env:OPENROUTER_API_KEY = "sk-or-v1-..."
npm run test:openrouter:framing
# Or specify custom models:
node unittest/test_cognitive_framing_openrouter.js --models "meta-llama/llama-3.1-8b-instruct,deepseek/deepseek-chat"
```
