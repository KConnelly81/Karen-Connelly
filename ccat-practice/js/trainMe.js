/* TRAIN ME mode: teach one question family at a time. Flow per topic:
   rule -> worked example -> 1 untimed Q (+ immediate explanation) -> 3 similar untimed Qs
   -> a timed set at the topic's real target pace -> an improvement summary, stored so
   progress on that specific topic can be tracked across sessions. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.ui;

  // ---------------- Topic registry: teaching content grouped by shared method ----------------
  // Each topic pulls practice questions from one or more of the fine-grained generator families
  // (js/generators.js) that all use the same underlying technique.
  CCAT.TRAIN_TOPICS = [
    {
      id: 'analogies', label: 'Analogies', families: ['analogy-fill-blank', 'analogy-same-relationship'],
      rule: 'An analogy question gives you a pair of words with some relationship (opposite, part-to-whole, tool-to-function, cause-to-effect...) and asks you to complete a second pair with the SAME relationship - not just any related word.',
      worked: { question: 'HOT is to COLD as FAST is to ___?', steps: ['State the relationship in one short sentence: "HOT is the opposite of COLD."', 'Apply that exact sentence to the second pair: "FAST is the opposite of ___."', 'The opposite of FAST is SLOW.'], answer: 'SLOW' },
      shortcut: 'Always name the relationship in words BEFORE looking at the options. "___ is the opposite of ___", "___ is part of ___", "___ is used to ___" - then test each option against that exact sentence, not against vague similarity.'
    },
    {
      id: 'synonyms', label: 'Synonyms', families: ['vocab-synonym'],
      rule: 'Pick the word that means the SAME as the target word - the options usually include a near-miss that means the OPPOSITE, to catch anyone skimming.',
      worked: { question: 'Which word means most nearly the SAME as "FRUGAL"?  (A) Wasteful (B) Thrifty (C) Generous', steps: ['"Frugal" means careful with money.', '"Wasteful" and "Generous" both suggest spending freely - the opposite feel.', '"Thrifty" matches "careful with money" exactly.'], answer: 'Thrifty' },
      shortcut: 'Drop the target word into a short sentence, then swap in each option. The option that keeps the sentence meaning THE SAME THING is correct - if an option flips the meaning, it is the antonym trap.'
    },
    {
      id: 'antonyms', label: 'Antonyms', families: ['vocab-antonym'],
      rule: 'Pick the word that means the OPPOSITE of the target word. The classic trap option is a SYNONYM of the target word, included specifically to catch a rushed read of the question.',
      worked: { question: 'Which word means most nearly the OPPOSITE of "LENIENT"?  (A) Mild (B) Strict (C) Tolerant', steps: ['"Lenient" means easy-going, not strict.', '"Mild" and "Tolerant" are actually synonyms of lenient - the trap.', '"Strict" is the true opposite.'], answer: 'Strict' },
      shortcut: 'Before reading the options, silently say the opposite of the target word yourself. Then just find the option that matches your own word - this stops the synonym trap from ever getting a foothold.'
    },
    {
      id: 'vocab-meaning', label: 'Word meaning', families: ['vocab-definition', 'vocab-odd-meaning'],
      rule: 'These test whether you know a word’s actual meaning, either by matching it to a plain-English definition or by spotting the one word in a group that does NOT share the group’s meaning.',
      worked: { question: 'Which word means: "showing great attention to detail; very careful and precise"?  (A) Careless (B) Meticulous (C) Casual', steps: ['Turn the definition into your own guess first: "careful, precise" -> something like "meticulous" or "thorough".', 'Match your guess to the options.', '"Meticulous" fits; the other two mean roughly the opposite.'], answer: 'Meticulous' },
      shortcut: 'Guess the word yourself from the definition BEFORE reading the options - this stops wrong options from anchoring your thinking, which is the main way these get missed under time pressure.'
    },
    {
      id: 'vocab-context', label: 'Contextual word choice', families: ['vocab-context'],
      rule: 'A sentence has one word missing. You need the option that fits BOTH the logical meaning and the tone (positive/negative, formal/casual) of the sentence - not just a word that is vaguely related.',
      worked: { question: 'Despite the ___ evidence against him, the defendant maintained his innocence.  (A) Negligible (B) Compelling (C) Polite', steps: ['"Despite" signals a contrast - the evidence must be STRONG for it to be notable that he still claims innocence.', '"Negligible" (weak) doesn’t create that contrast. "Polite" doesn’t make sense for evidence.', '"Compelling" (strong) fits the contrast set up by "despite".'], answer: 'Compelling' },
      shortcut: 'Before reading the options, predict the KIND of word needed (strong/weak, positive/negative) from the sentence’s own logic - words like "despite", "although", "because" are your biggest clues.'
    },
    {
      id: 'word-relationships', label: 'Word relationships (odd one out)', families: ['oddoneout-word'],
      rule: 'Four or five words share a category; one belongs to a DIFFERENT (often similar-looking) category. You are testing category membership, not just "which word seems different".',
      worked: { question: 'Apple, Mango, Papaya, Spinach, Guava - which does not belong?', steps: ['Apple, Mango, Papaya, Guava are all fruits.', 'Spinach is a vegetable, not a fruit.'], answer: 'Spinach' },
      shortcut: 'Say the shared category out loud in one or two words first, then check every option against that exact label - "close enough" categories (vegetable vs fruit) are the whole trick.'
    },

    {
      id: 'percentages', label: 'Percentages', families: ['percent-of', 'percent-change', 'percent-reverse', 'discount-chain'],
      rule: 'Percentages are just "out of 100". To find X% of N, convert X% to a decimal (divide by 100) and multiply by N. For a percentage CHANGE, find the amount of change first, then add or subtract it - never just add the percentage number to the original figure.',
      worked: { question: 'A $120 item is discounted by 20%. What is the new price?', steps: ['20% of 120 = (20 ÷ 100) × 120 = 24.', 'Subtract the discount from the original: 120 − 24 = 96.', 'Shortcut version: 120 × (1 − 0.20) = 120 × 0.80 = 96.'], answer: '$96' },
      shortcut: 'Multiply by (1 − rate) for a decrease or (1 + rate) for an increase in ONE step, rather than calculating the change and then adding/subtracting separately - it is faster and avoids sign errors. For successive discounts, apply them one at a time to the running total - never add the percentages together.'
    },
    {
      id: 'ratios', label: 'Ratios', families: ['ratio-split', 'ratio-scale'],
      rule: 'A ratio like 3:5 means "3 parts to 5 parts" - 8 parts in total. To split an amount, find the value of ONE part, then multiply by however many parts each side gets.',
      worked: { question: '$400 is split in the ratio 3:5. How much is the larger share?', steps: ['Total parts = 3 + 5 = 8.', 'Value of one part = 400 ÷ 8 = 50.', 'Larger share = 5 parts × 50 = 250.'], answer: '$250' },
      shortcut: 'Add the ratio numbers to get total parts, divide the total amount by that to get "one part", then multiply - never divide the total by one of the ratio numbers directly.'
    },
    {
      id: 'fractions', label: 'Fractions', families: ['fraction-of'],
      rule: 'To find a fraction of a number, divide by the denominator (bottom number) FIRST to get "one part", then multiply by the numerator (top number).',
      worked: { question: 'What is 3/8 of 40?', steps: ['40 ÷ 8 = 5 (this is one-eighth).', '5 × 3 = 15 (this is three-eighths).'], answer: '15' },
      shortcut: 'Divide first, multiply second - dividing by the whole fraction at once is where mistakes creep in under time pressure.'
    },
    {
      id: 'averages', label: 'Averages', families: ['average', 'average-missing'],
      rule: 'Average = total ÷ count. The reverse is just as useful: total = average × count. Use the reverse version whenever you’re given an average and asked to find a total or a missing value.',
      worked: { question: 'The average of 4 numbers is 20. Three of them are 15, 22, 18. What is the 4th?', steps: ['Total of all 4 = average × count = 20 × 4 = 80.', 'Sum of the known 3 = 15 + 22 + 18 = 55.', 'Missing number = 80 − 55 = 25.'], answer: '25' },
      shortcut: 'Shortcut: average × number of items = total. Get the total first, then subtract every known value - do not try to solve for the missing number directly from the average.'
    },
    {
      id: 'proportions', label: 'Proportions', families: ['proportion'],
      rule: 'Proportion problems scale a rate up or down. Find the rate for ONE unit first, then multiply by however many units you actually need.',
      worked: { question: '3 machines produce 90 units/hour. How many units would 5 machines produce?', steps: ['Rate per machine = 90 ÷ 3 = 30 units/hour.', '5 machines: 30 × 5 = 150.'], answer: '150' },
      shortcut: 'Always reduce to "per one" first. Scaling the total directly by a mismatched factor is the most common error here.'
    },
    {
      id: 'work-rate', label: 'Work-rate problems', families: ['work-rate'],
      rule: 'If A takes x hours alone and B takes y hours alone, their combined time working together is (x × y) ÷ (x + y) - always FASTER than the quicker person alone, which is a good sanity check.',
      worked: { question: 'A finishes a job alone in 4 hours, B in 6 hours. How long together?', steps: ['Combined time = (4 × 6) ÷ (4 + 6) = 24 ÷ 10 = 2.4 hours.', 'Check: 2.4 is less than 4 (the faster solo time) - makes sense.'], answer: '2.4 hours' },
      shortcut: 'Memorise the formula: (A × B) ÷ (A + B). If your answer comes out LONGER than the faster person’s solo time, you’ve made an error.'
    },
    {
      id: 'distance-speed-time', label: 'Distance / speed / time', families: ['distance-speed-time'],
      rule: 'Distance = Speed × Time. Cover up whichever one you need to find and read off the relationship between the other two (like the classic "DST triangle").',
      worked: { question: 'A car travels 150 miles at 50 mph. How long does it take?', steps: ['Time = Distance ÷ Speed.', '150 ÷ 50 = 3 hours.'], answer: '3 hours' },
      shortcut: 'Distance over Speed-times-Time: cover the one you want, multiply or divide whatever is left showing.'
    },
    {
      id: 'algebra', label: 'Basic algebra', families: ['algebra-linear', 'algebra-word'],
      rule: 'Solve for x by undoing operations in REVERSE order: undo addition/subtraction first, then undo multiplication/division.',
      worked: { question: 'If 3x + 7 = 22, what is x?', steps: ['Subtract 7 from both sides: 3x = 15.', 'Divide by 3: x = 5.'], answer: '5' },
      shortcut: 'Work backwards through the order of operations: last operation applied to x gets undone FIRST. For word problems, strip away any flat extra cost before dividing by the per-item price.'
    },
    {
      id: 'sum-interest', label: 'Sum/difference & simple interest', families: ['sum-difference', 'simple-interest'],
      rule: 'For "two numbers add to X, one is Y more than the other": subtract the difference from the total, then halve what’s left to get the SMALLER number. For simple interest: Interest = Principal × Rate × Time ÷ 100 - it never compounds.',
      worked: { question: 'Two numbers add to 50. One is 12 more than the other. What is the smaller number?', steps: ['Subtract the difference: 50 − 12 = 38.', 'Halve it: 38 ÷ 2 = 19 (the smaller number).', 'Check: 19 + 31 = 50, and 31 − 19 = 12. ✓'], answer: '19' },
      shortcut: 'Total minus difference, then halve - much faster than setting up and solving the equation from scratch.'
    },

    {
      id: 'sequences', label: 'Number sequences', families: ['seq-arithmetic', 'seq-geometric', 'seq-alternating', 'seq-quadratic-diff', 'seq-fibonacci', 'seq-multiply-add', 'seq-squares'],
      rule: 'Find the RULE connecting each term to the next: constant addition, constant multiplication, an alternating pattern, growing gaps, or each term built from the ones before it. Write the differences (or ratios) between consecutive terms underneath the sequence - the rule usually jumps out immediately.',
      worked: { question: '3, 6, 12, 24, 48, ?', steps: ['Check differences: 3, 6, 12, 24 - not constant, so not simple addition.', 'Check ratios instead: 6÷3=2, 12÷6=2, 24÷12=2 - constant ratio of 2.', 'Next term = 48 × 2 = 96.'], answer: '96' },
      shortcut: 'Test addition first (constant difference), then multiplication (constant ratio), then "gaps between the gaps" (quadratic), then "sum of the two before" (Fibonacci-style). Most sequences reveal themselves within the first two tests.'
    },
    {
      id: 'number-rules', label: 'Number rules (odd one out)', families: ['oddoneout-number'],
      rule: 'Four or five numbers share a property (multiples of a number, perfect squares, primes, even/odd); one does not. Test simple, common rules first.',
      worked: { question: '90, 15, 27, 78, 14 - which does not belong?', steps: ['Check multiples of 3: 90✓, 15✓, 27✓, 78✓, 14✗ (14 ÷ 3 is not whole).', '14 is the odd one out.'], answer: '14' },
      shortcut: 'Test divisibility by small numbers (2, 3, 5) first, then check odd/even and perfect squares - most number-rule questions use one of these.'
    },

    {
      id: 'syllogisms', label: 'Syllogisms (ALL / NO / SOME)', families: ['syllogism'],
      rule: 'ALL A are B means every A is inside B (but NOT that every B is an A). NO A are B means the two groups never overlap. SOME A are B means at least one thing is in both, but says nothing about the rest. Draw two circles for the two groups mentioned in the answer you’re checking, and ask: does the picture HAVE to look that way, given the statements?',
      worked: { question: 'All bakers are cyclists. Some cyclists are gardeners. Does it follow that "Some bakers are gardeners"?', steps: ['Draw bakers fully inside cyclists (from "All bakers are cyclists").', '"Some cyclists are gardeners" only guarantees an overlap SOMEWHERE inside cyclists - it could be entirely outside the bakers circle.', 'So we cannot be sure bakers and gardeners overlap - it COULD be true, but it does not have to be.'], answer: 'Cannot be determined' },
      shortcut: 'Never assume "All A are B" reverses to "All B are A", and never assume two separate "Some" facts about the same middle group must overlap with EACH OTHER - sketch it to check.'
    },
    {
      id: 'conditional', label: 'Conditional reasoning (IF...THEN)', families: ['conditional'],
      rule: '"If A, then B" only guarantees something in TWO directions: if A is true, B must be true (modus ponens); if B is false, A must be false (modus tollens). Knowing B is true tells you NOTHING certain about A (that’s the "affirming the consequent" trap), and knowing A is false tells you nothing certain about B either ("denying the antecedent").',
      worked: { question: 'If the flight is delayed, the audit is completed. Given the audit is NOT completed, what follows?', steps: ['The statement says delayed → completed.', 'We are told completed is FALSE.', 'By modus tollens, delayed must also be FALSE - the flight was not delayed.'], answer: 'The flight was not delayed' },
      shortcut: 'Chain the arrows forward from a fact you’re given, or backward from a denied outcome. Never infer the reverse direction of a single "if-then" statement.'
    },
    {
      id: 'ordering', label: 'Ordering / sequencing logic', families: ['ordering'],
      rule: 'Draw a row of blank slots (one per position). Place any clue that fixes an EXACT position first, then use "before/after" and "immediately before" clues to narrow down the rest.',
      worked: { question: 'Five runners finish a race. Vera is 3rd. Chloe finishes immediately after Vera. Who is 4th?', steps: ['Slots: 1 2 [Vera] 4 5.', '"Immediately after Vera" means the very next slot: position 4.', 'Chloe is 4th.'], answer: 'Chloe' },
      shortcut: 'Fixed-position clues first, then relative clues - trying to use relative clues before you have an anchor point wastes time.'
    },

    {
      id: 'spatial-rotation', label: 'Spatial rotation', families: ['spatial-rotation', 'pattern-rotation'],
      rule: 'A rotation turns a shape around a fixed point without flipping it - its "handedness" never changes. Track ONE distinctive feature (a notch, a hook, a corner) and watch which direction it travels.',
      rulePlain: 'What changed: POSITION (the shape turned) - not its size, shape, or shading.',
      worked: { question: 'A shape has a hook pointing up. After a 90° clockwise rotation, where does the hook point?', steps: ['90° clockwise moves "up" to "right".', 'The hook now points right.'], answer: 'Right' },
      shortcut: 'Pick one feature and mentally walk it around the clock face by the stated angle - do not try to re-picture the whole shape at once.'
    },
    {
      id: 'spatial-reflection', label: 'Spatial reflection (mirror image)', families: ['spatial-reflection'],
      rule: 'A reflection flips a shape’s handedness - like looking in a mirror. A rotation can never produce a true reflection unless the shape itself happens to be symmetric. This is the single most commonly confused pair in spatial reasoning.',
      rulePlain: 'What changed: the shape was FLIPPED, not turned - left and right swap places.',
      worked: { question: 'An "L" shape’s foot points right. What does its mirror image look like?', steps: ['A true mirror image swaps left and right entirely.', 'The foot now points left, and internal details are reversed too, not just rotated.'], answer: 'Foot points left, fully mirrored' },
      shortcut: 'Check handedness, not silhouette: an asymmetric detail (a small notch, an arrow) will appear on the OPPOSITE side in a true reflection - in a rotation it stays on the same relative side, just moved around.'
    },
    {
      id: 'spatial-matrix', label: 'Spatial pattern matrices', families: ['spatial-matrix'],
      rule: 'In a 3x3 grid, each row and each column follows its own consistent rule (often: every shape and every colour appears exactly once per row and per column, like a mini Sudoku).',
      rulePlain: 'What changed: look only at the row and column meeting at the blank cell.',
      worked: { question: 'A row has a red circle and a blue square, with the third cell blank. The colours used are red, blue, green and shapes are circle, square, triangle. What goes in the blank?', steps: ['The row is missing green (row has red, blue only so far) and missing triangle (row has circle, square only).', 'The blank cell must be a green triangle.'], answer: 'Green triangle' },
      shortcut: 'Ignore the whole grid - just find what shape AND colour is missing from the specific row and column that meet at the blank cell.'
    },
    {
      id: 'spatial-transform', label: 'Naming spatial transformations', families: ['spatial-transform-id'],
      rule: 'Any change between two shapes is a combination of at most two things: a rotation (by how many degrees) and/or a reflection (flipped or not). Answer those two yes/no-and-how-much questions and you have named the transformation.',
      rulePlain: 'What changed: ask (1) was it flipped? (2) how many quarter-turns?',
      worked: { question: 'Shape A points up. Shape B is the same outline but points down AND is mirrored. What transformation occurred?', steps: ['Down from up is a 180° turn.', 'It is also mirrored.', 'Combined: "Reflected, then rotated 180°".'], answer: 'Reflected, then rotated 180°' },
      shortcut: 'Decide flip (yes/no) and turn amount SEPARATELY, then combine them into one description - trying to name the whole transformation in one glance leads to guessing.'
    },
    {
      id: 'pattern-progressions', label: 'Pattern progressions (sides & colour)', families: ['pattern-sides', 'pattern-color'],
      rule: 'A row of shapes changes by ONE simple, repeatable rule each step: the side-count goes up by a fixed amount, or the colour cycles through a fixed list and then repeats.',
      rulePlain: 'What changed: NUMBER (of sides) or colour, not necessarily rotation.',
      worked: { question: 'Triangle, square, pentagon, hexagon, ? - what comes next?', steps: ['Sides: 3, 4, 5, 6 - increasing by 1 each time.', 'Next shape has 7 sides: a heptagon.'], answer: 'Heptagon (7 sides)' },
      shortcut: 'Count the feature that is obviously changing (sides, or position in a colour list), find the step size, and extend it by exactly one more step.'
    },
    {
      id: 'shape-outlier', label: 'Shape outlier identification', families: ['oddoneout-shape'],
      rule: 'Four figures share one attribute (same colour, same shape, or same size); one figure differs in exactly that attribute. Compare one attribute at a time rather than judging the whole picture at once.',
      rulePlain: 'What changed: usually just ONE of colour / shape / size.',
      worked: { question: 'Four blue triangles and one blue square - which is the outlier?', steps: ['Colour is the same across all five (blue) - not the differentiator.', 'Shape differs: four triangles, one square.'], answer: 'The square' },
      shortcut: 'Check colour first, then shape, then size, in that fixed order - the outlier will jump out on whichever pass actually differs.'
    },

    {
      id: 'attention', label: 'Attention to detail', families: ['exact-match', 'odd-different', 'char-count'],
      rule: 'These test careful, systematic scanning rather than any reasoning skill: matching codes character-by-character, spotting the one different item among near-duplicates, or counting a specific character.',
      rulePlain: 'The trick is method, not speed: scan in small chunks, not the whole string at once.',
      worked: { question: 'Which matches "INV-4178123-TQ"? Options include "INV-4178123-TQ" and "INV-4178120-TQ".', steps: ['Compare in chunks: "INV-4178123" vs "INV-4178120" - the last digit differs (3 vs 0).', 'Only the exact match option has every character identical.'], answer: 'The option with 4178123 (last digit 3)' },
      shortcut: 'Compare 3-4 characters at a time against the reference instead of reading the whole string and "eyeballing" it - chunked comparison is both faster and more reliable under time pressure.'
    }
  ];

  CCAT.topicById = {};
  CCAT.TRAIN_TOPICS.forEach(function (t) { CCAT.topicById[t.id] = t; });

  // ---------------- Flow engine ----------------
  var state = {
    topic: null, rng: null, stage: null, // 'learn' | 'untimed1' | 'similar' | 'timed' | 'summary'
    similarIndex: 0, similarResults: [],
    timedIndex: 0, timedResults: [], timedTotal: 5,
    current: null, currentStartTime: null, answered: false
  };

  function startTopic(topicId) {
    state.topic = CCAT.topicById[topicId];
    state.rng = new CCAT.RNG();
    state.stage = 'learn';
    state.similarIndex = 0; state.similarResults = [];
    state.timedIndex = 0; state.timedResults = [];
    render();
  }

  function pickFamily() {
    var families = state.topic.families;
    var famId = families[state.rng.int(0, families.length - 1)];
    return CCAT.familyById[famId];
  }

  function nextQuestion(difficulty) {
    var fam = pickFamily();
    var q = null, attempts = 0;
    while (!q && attempts < 10) { q = fam.gen(state.rng, difficulty); attempts++; }
    state.current = q;
    state.currentStartTime = Date.now();
    state.answered = false;
  }

  function goStage(stage) {
    state.stage = stage;
    if (stage === 'untimed1') nextQuestion('easy');
    else if (stage === 'similar') nextQuestion(state.rng.bool(0.5) ? 'easy' : 'moderate');
    else if (stage === 'timed') nextQuestion('moderate');
    render();
  }

  function handleAnswer(selectedIndex) {
    if (state.answered) return;
    state.answered = true;
    var q = state.current;
    var timeMs = Date.now() - state.currentStartTime;
    var isCorrect = selectedIndex === q.correctIndex;
    var targetTimeSec = CCAT.targetTimeFor(q.bucket || q.category, q.difficulty);

    if (state.stage === 'similar') state.similarResults.push({ isCorrect: isCorrect, timeMs: timeMs });
    if (state.stage === 'timed') state.timedResults.push({ isCorrect: isCorrect, timeMs: timeMs, beatTarget: timeMs <= targetTimeSec * 1000 });

    renderFeedback(q, selectedIndex, isCorrect, timeMs, targetTimeSec);
  }

  function handleTimedExpiry() {
    if (state.answered) return;
    state.answered = true;
    var q = state.current;
    var targetTimeSec = CCAT.targetTimeFor(q.bucket || q.category, q.difficulty);
    state.timedResults.push({ isCorrect: false, timeMs: targetTimeSec * 1000 * 2, beatTarget: false, expired: true });
    renderFeedback(q, null, false, targetTimeSec * 1000 * 2, targetTimeSec);
  }

  function proceedAfterFeedback() {
    if (state.stage === 'untimed1') { goStage('similar'); return; }
    if (state.stage === 'similar') {
      state.similarIndex++;
      if (state.similarIndex >= 3) { goStage('timed'); } else { nextQuestion(state.rng.bool(0.5) ? 'easy' : 'moderate'); render(); }
      return;
    }
    if (state.stage === 'timed') {
      state.timedIndex++;
      if (state.timedIndex >= state.timedTotal) { finishTopic(); } else { nextQuestion('moderate'); render(); }
      return;
    }
  }

  function finishTopic() {
    var untimedCorrect = state.similarResults.filter(function (r) { return r.isCorrect; }).length;
    var timedCorrect = state.timedResults.filter(function (r) { return r.isCorrect; }).length;
    var timedAvgSec = state.timedResults.reduce(function (s, r) { return s + r.timeMs; }, 0) / state.timedResults.length / 1000;
    var beatTargetCount = state.timedResults.filter(function (r) { return r.beatTarget; }).length;

    var entry = {
      date: new Date().toISOString(),
      untimedAccuracy: Math.round((untimedCorrect / state.similarResults.length) * 100),
      timedAccuracy: Math.round((timedCorrect / state.timedResults.length) * 100),
      timedAvgSec: Math.round(timedAvgSec * 10) / 10,
      beatTargetCount: beatTargetCount, timedTotal: state.timedResults.length
    };
    CCAT.storage.recordFamilyProgress(state.topic.id, entry);
    state.stage = 'summary';
    state.lastEntry = entry;
    render();
  }

  // ---------------- Rendering ----------------
  function renderTopicPicker(container, onBack) {
    U.clear(container);
    var wrap = U.el('div', { class: 'trainme-wrap' });
    wrap.appendChild(U.el('div', { class: 'review-header' }, [
      U.el('h2', { text: 'Train Me' }),
      U.el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: onBack })
    ]));
    wrap.appendChild(U.el('p', { class: 'muted-note', text: 'Pick a question family to learn its method, then practise it with immediate feedback, building up to timed pace.' }));

    var groups = { verbal: 'VERBAL', mathsLogic: 'MATHS & LOGIC', spatial: 'SPATIAL' };
    Object.keys(groups).forEach(function (topCat) {
      var topicsInGroup = CCAT.TRAIN_TOPICS.filter(function (t) {
        var fam = CCAT.familyById[t.families[0]];
        return fam && fam.topCategory === topCat;
      });
      if (topicsInGroup.length === 0) return;
      wrap.appendChild(U.el('h3', { text: groups[topCat] }));
      var grid = U.el('div', { class: 'topic-grid' });
      topicsInGroup.forEach(function (t) {
        var progress = CCAT.storage.getFamilyProgress()[t.id];
        var last = progress && progress.length > 0 ? progress[progress.length - 1] : null;
        var card = U.el('button', { class: 'topic-card', onclick: function () { startTopic(t.id); } });
        card.appendChild(U.el('div', { class: 'topic-card-label', text: t.label }));
        card.appendChild(U.el('div', { class: 'topic-card-progress', text: last ? ('Last: ' + last.timedAccuracy + '% timed, ' + last.timedAvgSec + 's avg') : 'Not practised yet' }));
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
    });

    container.appendChild(wrap);
  }

  function renderLearnScreen(container) {
    U.clear(container);
    var t = state.topic;
    var wrap = U.el('div', { class: 'trainme-wrap' });
    wrap.appendChild(U.el('div', { class: 'review-header' }, [
      U.el('h2', { text: t.label }),
      U.el('button', { class: 'btn btn-ghost', text: 'Choose a different topic', onclick: function () { state.topic = null; render(); } })
    ]));

    var ruleBox = U.el('div', { class: 'learn-box' });
    ruleBox.appendChild(U.el('h3', { text: 'THE RULE' }));
    ruleBox.appendChild(U.el('p', { text: t.rule }));
    if (t.rulePlain) ruleBox.appendChild(U.el('p', { class: 'muted-note', text: t.rulePlain }));
    wrap.appendChild(ruleBox);

    var workedBox = U.el('div', { class: 'learn-box' });
    workedBox.appendChild(U.el('h3', { text: 'WORKED EXAMPLE' }));
    workedBox.appendChild(U.el('p', { class: 'q-text', text: t.worked.question }));
    var stepsList = U.el('ol', { class: 'worked-steps' });
    t.worked.steps.forEach(function (s) { stepsList.appendChild(U.el('li', { text: s })); });
    workedBox.appendChild(stepsList);
    workedBox.appendChild(U.el('p', {}, [U.el('strong', { text: 'Answer: ' }), document.createTextNode(t.worked.answer)]));
    wrap.appendChild(workedBox);

    var shortcutBox = U.el('div', { class: 'learn-box shortcut-box' });
    shortcutBox.appendChild(U.el('h3', { text: 'SHORTCUT' }));
    shortcutBox.appendChild(U.el('p', { text: t.shortcut }));
    wrap.appendChild(shortcutBox);

    wrap.appendChild(U.el('button', { class: 'btn btn-primary', text: 'Start practice →', onclick: function () { goStage('untimed1'); } }));
    container.appendChild(wrap);
  }

  function renderQuestionScreen(container, opts) {
    U.clear(container);
    var q = state.current;
    var wrap = U.el('div', { class: 'trainme-wrap' });
    wrap.appendChild(U.el('div', { class: 'review-header' }, [
      U.el('h2', { text: state.topic.label }),
      U.el('span', { class: 'badge', text: opts.stageLabel })
    ]));
    if (opts.timerNode) wrap.appendChild(opts.timerNode);

    var card = U.el('div', { class: 'question-card' });
    if (q.prompt) {
      var promptDiv = U.el('div', { class: 'q-prompt' });
      if (q.promptIsHtml) promptDiv.innerHTML = q.prompt; else promptDiv.innerHTML = U.nl2br(q.prompt);
      card.appendChild(promptDiv);
    }
    var qtext = U.el('div', { class: 'q-text' }); qtext.innerHTML = U.nl2br(q.question);
    card.appendChild(qtext);

    var optionsDiv = U.el('div', { class: 'q-options' });
    var opts2 = q.optionsHtml || q.options;
    var isHtmlOpt = !!q.optionsHtml;
    var letters = ['A', 'B', 'C', 'D', 'E'];
    opts2.forEach(function (opt, i) {
      var btn = U.el('button', { class: 'option-btn' + (isHtmlOpt ? ' option-visual' : ''), onclick: function () { handleAnswer(i); } });
      btn.appendChild(U.el('span', { class: 'option-letter', text: letters[i] || String(i + 1) }));
      var cSpan = U.el('span', { class: 'option-content' });
      if (isHtmlOpt) cSpan.innerHTML = opt; else cSpan.textContent = opt;
      btn.appendChild(cSpan);
      optionsDiv.appendChild(btn);
    });
    card.appendChild(optionsDiv);
    wrap.appendChild(card);
    wrap.appendChild(U.el('div', { id: 'trainme-feedback' }));
    container.appendChild(wrap);
  }

  function renderFeedback(q, selectedIndex, isCorrect, timeMs, targetTimeSec) {
    var buttons = document.querySelectorAll('#view-train-me .option-btn');
    buttons.forEach(function (btn, i) {
      btn.disabled = true;
      if (i === q.correctIndex) btn.classList.add('option-correct-highlight');
      else if (i === selectedIndex) btn.classList.add('option-wrong-highlight');
    });
    if (state.timedTimer) { state.timedTimer.stop(); }

    var feedback = document.getElementById('trainme-feedback');
    U.clear(feedback);
    feedback.appendChild(U.el('div', { class: 'badge ' + (isCorrect ? 'badge-correct' : 'badge-incorrect'), text: isCorrect ? 'Correct!' : 'Not quite' }));
    if (q.visual) {
      var visualDiv = U.el('div', { class: 'review-visual' });
      visualDiv.innerHTML = q.visual;
      feedback.appendChild(visualDiv);
    }
    var meta = U.el('div', { class: 'feedback-meta-grid' }, [
      metaBox('CORRECT ANSWER', (q.optionsHtml ? '(shown above, outlined green)' : q.options[q.correctIndex])),
      metaBox('YOUR TIME', (timeMs / 1000).toFixed(1) + 's'),
      metaBox('TARGET TIME', targetTimeSec + 's')
    ]);
    feedback.appendChild(meta);
    var expl = U.el('div', { class: 'review-explanation' });
    expl.innerHTML = '<strong>WHY:</strong> ' + U.escapeHtml(q.explanation);
    feedback.appendChild(expl);
    var fast = U.el('div', { class: 'review-fastmethod' });
    fast.innerHTML = '<strong>FASTEST WAY TO SOLVE THIS:</strong> ' + U.escapeHtml(q.fastMethod);
    feedback.appendChild(fast);

    feedback.appendChild(U.el('button', { class: 'btn btn-primary', text: 'Continue →', onclick: proceedAfterFeedback }));
  }

  function metaBox(label, value) { return U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: value }), U.el('div', { class: 'stat-label', text: label })]); }

  function renderSummary(container) {
    U.clear(container);
    var e = state.lastEntry;
    var wrap = U.el('div', { class: 'trainme-wrap' });
    wrap.appendChild(U.el('h2', { text: state.topic.label + ' - session summary' }));
    var grid = U.el('div', { class: 'stats-grid' }, [
      metaBox('Untimed accuracy', e.untimedAccuracy + '%'),
      metaBox('Timed accuracy', e.timedAccuracy + '%'),
      metaBox('Avg. timed pace', e.timedAvgSec + 's'),
      metaBox('Beat target time', e.beatTargetCount + ' / ' + e.timedTotal)
    ]);
    wrap.appendChild(grid);

    var history = CCAT.storage.getFamilyProgress()[state.topic.id] || [];
    if (history.length > 1) {
      var prev = history[history.length - 2];
      var diff = e.timedAccuracy - prev.timedAccuracy;
      var timeDiff = prev.timedAvgSec - e.timedAvgSec;
      wrap.appendChild(U.el('p', { class: 'muted-note', text: 'Compared to your last session on this topic: accuracy ' + (diff >= 0 ? '+' : '') + diff + ' points, pace ' + (timeDiff >= 0 ? 'faster by ' + timeDiff.toFixed(1) : 'slower by ' + Math.abs(timeDiff).toFixed(1)) + 's.' }));
    }

    var actions = U.el('div', { class: 'results-actions' }, [
      U.el('button', { class: 'btn btn-primary', text: 'Practise this again', onclick: function () { startTopic(state.topic.id); } }),
      U.el('button', { class: 'btn', text: 'Choose a different topic', onclick: function () { state.topic = null; render(); } }),
      U.el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: function () { CCAT.app.showView('view-menu'); } })
    ]);
    wrap.appendChild(actions);
    container.appendChild(wrap);
  }

  function render() {
    var container = document.getElementById('train-me-content');
    if (!state.topic) { renderTopicPicker(container, function () { CCAT.app.showView('view-menu'); }); return; }
    if (state.stage === 'learn') { renderLearnScreen(container); return; }
    if (state.stage === 'summary') { renderSummary(container); return; }

    var stageLabels = { untimed1: 'UNTIMED PRACTICE', similar: 'SIMILAR QUESTION ' + (state.similarIndex + 1) + ' OF 3', timed: 'TIMED QUESTION ' + (state.timedIndex + 1) + ' OF ' + state.timedTotal };
    var opts = { stageLabel: stageLabels[state.stage] };

    if (state.stage === 'timed') {
      var targetSec = CCAT.targetTimeFor(state.current.bucket || state.current.category, state.current.difficulty);
      var timerDiv = U.el('div', { class: 'trainme-timer', id: 'trainme-timer-display' }, [document.createTextNode('TIME REMAINING ' + CCAT.util.fmtTime(targetSec))]);
      opts.timerNode = timerDiv;
      renderQuestionScreen(container, opts);
      if (state.timedTimer) state.timedTimer.stop();
      state.timedTimer = new CCAT.Timer(targetSec, function (remaining) {
        var el2 = document.getElementById('trainme-timer-display');
        if (el2) { el2.textContent = 'TIME REMAINING ' + CCAT.util.fmtTime(remaining); el2.classList.toggle('timer-urgent', remaining <= 5); }
      }, function () { handleTimedExpiry(); });
      state.timedTimer.start();
    } else {
      renderQuestionScreen(container, opts);
    }
  }

  function start() { state.topic = null; render(); }

  CCAT.trainMe = { start: start, startTopic: startTopic };
})(typeof window !== 'undefined' ? window : global);
