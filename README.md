# Answer Ledger
An offline LLM evaluation workbench for comparing pasted responses against a fixed, illustrative baseline. Replace any candidate answer to rerun the suite immediately. Try “pen and ruler” in the second case. The score moves from 2/3 to 3/3. Restore sample answers to reset.

## Run
With Node 20+ run `node --test` here. With Python 3 run `python -m http.server 8000` and visit http://localhost:8000/. GitHub Pages can serve the same files from the repository root.

## How grading works
grading.mjs defines three cases and checks a normalized label, whole English words, and a numeric JSON field. app.mjs binds edits to per-case explanations and a suite total. Edits live in the current tab until refresh. The examples are authored fixtures. A passing keyword check can still accept a factually wrong answer. No inference service or API key is involved.

## Design references
[Promptfoo deterministic metrics](https://www.promptfoo.dev/docs/configuration/expected-outputs/deterministic/) informed explicit, rule-specific verdicts. [OpenAI Evals](https://github.com/openai/evals) informed the fixed collection of examples and repeatable suite score. Original prompts, code and editorial comparison layout.
