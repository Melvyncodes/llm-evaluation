# Answer Ledger

Run and compare local LLM responses on twelve small, deterministic support tasks. The benchmark covers classification, extraction, exact JSON shapes, arithmetic, abstention and citation selection. The browser workbench has an explicitly hand-authored baseline, editable candidates and a report importer. A toy baseline is not a model result.

[Open the browser workbench](https://melvyncodes.github.io/llm-evaluation/).

## Benchmark your models

Requires Node.js 22+ and a [local Ollama](https://ollama.com/) server with at least one installed model. Use the exact tags from `ollama list`. A one-time model download may be needed; inference runs on your computer, not a paid API.

```sh
node eval.mjs --model FIRST_INSTALLED_TAG --model SECOND_INSTALLED_TAG > results.json
node --test
```

Import `results.json` in the demo, choose a run, and review each contract. You can also interpret the JSON directly. Nonzero exit means a transport/protocol error was observed; a JSON report is still saved for diagnosis. Wrong answers are graded failures, not process errors. Per-case elapsed time includes local service overhead and possible model loading. Run reports can contain generated text; don't share them without reviewing.

## Scoring

- One request per case and model. Both models receive the same question and output shape, never the reference values. Fixed seed and zero temperature improve reproducibility, but kernels and model releases can still differ.
- Expected JSON keys, types and values must match. Arrays distinguish missing, duplicate and extra terms. The two-object case is order independent; escalation steps are ordered. Only exact normalized labels are accepted, not substring hits such as “neither pen nor ruler.”
- The browser validates version, model IDs, report size and case coverage. It recomputes verdicts instead of trusting imported scores. Unavailable responses are flagged separately; they are not counted as passes.
- This suite uses authored fictional prompts. It measures compliance with twelve reference contracts, not general quality, fairness, safety, or unconstrained reasoning. Exact string grading can reject valid paraphrases. Standard JSON parsing uses last-key-wins for repeated keys.
- Tests verify the CLI against a mock model server on the real loopback port, grader negatives, accounting, and corrupted report behavior. These fixtures do not make any claims about the scores of downloaded weights.

No accounts, analytics or hosted model endpoint are required by the workbench.
