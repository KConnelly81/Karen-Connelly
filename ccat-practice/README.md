# CCAT-Style Cognitive Aptitude Practice

A standalone, browser-based practice app for CCAT-style cognitive aptitude
tests (built for Experienced Product Manager assessment prep). All
questions are original and algorithmically generated - nothing is copied
from any proprietary test.

## Start practicing

Open **`index.html`** directly in a browser (double-click it, or serve the
folder with any static file server). No build step, no install, no
dependencies, no network access required.

## What's inside

- **Full Practice Test**: 50 questions, 15-minute countdown, auto-submits
  at zero, manual early submit, question navigator (answered/unanswered/
  flagged), Previous/Next/Skip/Flag. Optionally enter a test seed to
  replay the exact same test later.
- **Quick Drill**: 10 questions, no timer.
- **Category Drill**: pick one category (Logic, Maths, Verbal, Sequences,
  Spatial, Attention) and drill it alone.
- **Logic Training Mode**: one logic question at a time with an immediate
  visual + plain-English explanation after every answer.
- **Speed Drill**: 20 questions, 18 seconds each, auto-advances on expiry.
- **Results & Review**: score, per-category breakdown, timing analytics
  (avg time per question/category, easiest/weakest category, questions
  answered wrong despite spending a long time on them), and a full
  question-by-question review with explanations and visual diagrams.
- **Progress**: attempt history stored in `localStorage`, best/latest/
  average-of-last-5 scores, score trend and per-category trend.

## Architecture (`js/`)

- `rng.js` - seeded PRNG + array/math helpers (every test's randomness is
  reproducible from its seed).
- `engine.js` - a generic finite-model reasoning engine: enumerates every
  model consistent with a set of premises (categorical, propositional, or
  ordering) and classifies any candidate statement as **necessary**,
  **impossible**, or **contingent**. This is what makes the logic
  questions mathematically rigorous rather than hand-authored guesses.
- `data.js` - word banks, name pools, category pools used by generators.
- `gen-*.js` - one file per question family (logic, analogies, vocabulary,
  maths, sequences, attention-to-detail, spatial, pattern, odd-one-out).
  Each exposes a `CCAT.generators.<name>(rng, difficulty)` function that
  returns a fully-formed, validated question object.
- `generators.js` - registry grouping generators into the six scored
  buckets (Verbal, Maths, Sequences, Logic, Attention, Spatial).
- `testBuilder.js` - assembles a set of questions for any mode: category
  distribution, difficulty mix (25/50/25), de-duplication within a test,
  retries on invalid output.
- `timer.js`, `scoring.js`, `storage.js`, `ui.js`, `modes.js`, `main.js` -
  countdown timers, results/analytics computation, `localStorage`
  persistence, DOM rendering, mode entry points, and the app's state
  machine, respectively.

## Extending it

Add a new question type by writing a new `gen-*.js` file that returns
`{ category, subtype, difficulty, question, options/optionsHtml,
correctIndex, explanation, fastMethod }`, then register it in
`generators.js`'s `CCAT.bucketGenerators`. `testBuilder.js` will start
drawing from it automatically.
