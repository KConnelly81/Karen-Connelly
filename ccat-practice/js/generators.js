/* Generator registry: groups the individual generator functions into the six
   scored buckets used throughout the app (results screen, category drill,
   logic training). Adding a new generator later just means pushing it into
   the relevant bucket array here. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var G = CCAT.generators;

  CCAT.bucketGenerators = {
    verbal: [G.analogy, G.vocabulary, G.oddOneOutWord],
    math: [G.math],
    sequence: [G.sequence, G.oddOneOutNumber],
    logic: [G.logic],
    attention: [G.attention],
    spatial: [G.spatial, G.pattern, G.oddOneOutShape]
  };

  CCAT.CATEGORY_ORDER = ['verbal', 'math', 'sequence', 'logic', 'attention', 'spatial'];

  CCAT.CATEGORY_LABELS = {
    verbal: 'Verbal / Analogies',
    math: 'Maths / Word Problems',
    sequence: 'Number Sequences',
    logic: 'Logic',
    attention: 'Attention to Detail',
    spatial: 'Spatial / Pattern'
  };

  // logic subtype -> friendly label, used by Logic Training Mode's pattern picker
  CCAT.LOGIC_PATTERNS = {
    'syllogism-mustbetrue': 'Categorical syllogisms (ALL / NO / SOME)',
    'syllogism-cannotbetrue': 'Categorical syllogisms (ALL / NO / SOME)',
    'syllogism-couldbetrue': 'Categorical syllogisms (ALL / NO / SOME)',
    'syllogism-notfollow': 'Categorical syllogisms (ALL / NO / SOME)',
    'syllogism-sufficiency': 'Categorical syllogisms (ALL / NO / SOME)',
    'conditional-mustbetrue': 'Conditional reasoning (IF...THEN)',
    'conditional-cannotbetrue': 'Conditional reasoning (IF...THEN)',
    'conditional-couldbetrue': 'Conditional reasoning (IF...THEN)',
    'conditional-sufficiency': 'Conditional reasoning (IF...THEN)',
    'ordering-mustbetrue': 'Ordering / sequencing puzzles',
    'ordering-cannotbetrue': 'Ordering / sequencing puzzles',
    'ordering-couldbetrue': 'Ordering / sequencing puzzles',
    'ordering-sufficiency': 'Ordering / sequencing puzzles'
  };

  // ---------------------------------------------------------------------------------------
  // Official-CCAT-shaped top-level reporting categories (Verbal / Maths & Logic / Spatial).
  // The app keeps its finer 6-bucket split (and even finer per-family split below) for
  // internal analytics and training, but every results/dashboard screen that speaks in the
  // candidate's own test's terms rolls up to these three. "Attention to detail" isn't an
  // official CCAT category name; it's folded into Spatial here because it is the same
  // fast-visual-scanning skill, while remaining its own bucket internally.
  CCAT.TOP_CATEGORY = {
    verbal: 'verbal', math: 'mathsLogic', sequence: 'mathsLogic', logic: 'mathsLogic',
    attention: 'spatial', spatial: 'spatial'
  };
  CCAT.TOP_CATEGORY_ORDER = ['verbal', 'mathsLogic', 'spatial'];
  CCAT.TOP_CATEGORY_LABELS = { verbal: 'Verbal', mathsLogic: 'Maths & Logic', spatial: 'Spatial' };

  // Target answer time (seconds) - the pace needed to realistically finish 50 Qs in 15 minutes
  // (18s/question average) while leaving a little extra room for the harder tiers.
  CCAT.TARGET_TIME_SEC = {
    verbal: { easy: 10, moderate: 14, difficult: 18 },
    math: { easy: 14, moderate: 20, difficult: 28 },
    sequence: { easy: 12, moderate: 18, difficult: 24 },
    logic: { easy: 16, moderate: 24, difficult: 32 },
    attention: { easy: 10, moderate: 14, difficult: 18 },
    spatial: { easy: 12, moderate: 18, difficult: 24 }
  };
  CCAT.targetTimeFor = function (bucket, difficulty) {
    var row = CCAT.TARGET_TIME_SEC[bucket] || CCAT.TARGET_TIME_SEC.math;
    return row[difficulty] || row.moderate;
  };

  // ---------------------------------------------------------------------------------------
  // Family registry: the finest-grained, individually-drillable question families. This is
  // the single source of truth used by Train Me, Adaptive Training, and the dashboard's
  // recommendation engine. Every family maps to one exact generator invocation (bucket +
  // forced subtype) so a session can drill ONE specific skill rather than a whole bucket.
  CCAT.FAMILIES = [
    // ---- Verbal ----
    { id: 'analogy-fill-blank', label: 'Analogies (fill in the blank)', bucket: 'verbal', gen: function (rng, d) { return G.analogy(rng, d, 'fill-blank'); } },
    { id: 'analogy-same-relationship', label: 'Analogies (matching relationship)', bucket: 'verbal', gen: function (rng, d) { return G.analogy(rng, d, 'same-relationship'); } },
    { id: 'vocab-synonym', label: 'Synonyms', bucket: 'verbal', gen: function (rng, d) { return G.vocabulary(rng, d, 'synonym'); } },
    { id: 'vocab-antonym', label: 'Antonyms', bucket: 'verbal', gen: function (rng, d) { return G.vocabulary(rng, d, 'antonym'); } },
    { id: 'vocab-odd-meaning', label: 'Word meaning odd-one-out', bucket: 'verbal', gen: function (rng, d) { return G.vocabulary(rng, d, 'odd-meaning'); } },
    { id: 'vocab-definition', label: 'Word meaning (definitions)', bucket: 'verbal', gen: function (rng, d) { return G.vocabulary(rng, d, 'definition'); } },
    { id: 'vocab-context', label: 'Contextual word choice', bucket: 'verbal', gen: function (rng, d) { return G.vocabulary(rng, d, 'context'); } },
    { id: 'oddoneout-word', label: 'Word relationships (odd one out)', bucket: 'verbal', gen: G.oddOneOutWord },

    // ---- Maths & Logic: arithmetic/word-problem family ----
    { id: 'percent-of', label: 'Percentages (of a number)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'percent-of'); } },
    { id: 'percent-change', label: 'Percentage increase/decrease', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'percent-change'); } },
    { id: 'percent-reverse', label: 'Percentages (find the original)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'percent-reverse'); } },
    { id: 'ratio-split', label: 'Ratios (splitting a total)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'ratio-split'); } },
    { id: 'ratio-scale', label: 'Ratios (scaling up/down)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'ratio-scale'); } },
    { id: 'fraction-of', label: 'Fractions of a number', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'fraction-of'); } },
    { id: 'average', label: 'Averages', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'average'); } },
    { id: 'average-missing', label: 'Averages (find the missing value)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'average-missing'); } },
    { id: 'proportion', label: 'Proportions', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'proportion'); } },
    { id: 'work-rate', label: 'Work-rate word problems', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'work-rate'); } },
    { id: 'distance-speed-time', label: 'Distance / speed / time', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'distance-speed-time'); } },
    { id: 'sum-difference', label: 'Sum & difference word problems', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'sum-difference'); } },
    { id: 'simple-interest', label: 'Simple interest', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'simple-interest'); } },
    { id: 'discount-chain', label: 'Successive percentage discounts', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'discount-chain'); } },
    { id: 'algebra-linear', label: 'Basic algebra (solve for x)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'algebra-linear'); } },
    { id: 'algebra-word', label: 'Basic algebra (word problems)', bucket: 'math', gen: function (rng, d) { return G.math(rng, d, 'algebra-word'); } },

    // ---- Maths & Logic: number sequences ----
    { id: 'seq-arithmetic', label: 'Number sequences (arithmetic)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'arithmetic'); } },
    { id: 'seq-geometric', label: 'Number sequences (geometric)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'geometric'); } },
    { id: 'seq-alternating', label: 'Number sequences (alternating step)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'alternating'); } },
    { id: 'seq-quadratic-diff', label: 'Number sequences (growing gaps)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'quadratic-diff'); } },
    { id: 'seq-fibonacci', label: 'Number sequences (sum of two before)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'fibonacci'); } },
    { id: 'seq-multiply-add', label: 'Number sequences (× then ±)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'multiply-add'); } },
    { id: 'seq-squares', label: 'Number sequences (perfect squares)', bucket: 'sequence', gen: function (rng, d) { return G.sequence(rng, d, 'squares'); } },
    { id: 'oddoneout-number', label: 'Number rules (odd one out)', bucket: 'sequence', gen: G.oddOneOutNumber },

    // ---- Maths & Logic: deductive reasoning ----
    { id: 'syllogism', label: 'Syllogisms (ALL / NO / SOME)', bucket: 'logic', gen: function (rng, d) { return G.logic(rng, d, 'syllogism'); } },
    { id: 'conditional', label: 'Conditional reasoning (IF...THEN)', bucket: 'logic', gen: function (rng, d) { return G.logic(rng, d, 'conditional'); } },
    { id: 'ordering', label: 'Ordering / sequencing logic', bucket: 'logic', gen: function (rng, d) { return G.logic(rng, d, 'ordering'); } },

    // ---- Spatial ----
    { id: 'spatial-rotation', label: 'Spatial rotation', bucket: 'spatial', gen: function (rng, d) { return G.spatial(rng, d, 'rotation'); } },
    { id: 'spatial-reflection', label: 'Spatial reflection (mirror image)', bucket: 'spatial', gen: function (rng, d) { return G.spatial(rng, d, 'reflection'); } },
    { id: 'spatial-matrix', label: 'Spatial pattern matrices', bucket: 'spatial', gen: function (rng, d) { return G.spatial(rng, d, 'matrix'); } },
    { id: 'spatial-transform-id', label: 'Spatial transformations (name the change)', bucket: 'spatial', gen: function (rng, d) { return G.spatial(rng, d, 'transform-id'); } },
    { id: 'pattern-rotation', label: 'Pattern recognition (rotating shapes)', bucket: 'spatial', gen: function (rng, d) { return G.pattern(rng, d, 'pattern-rotation'); } },
    { id: 'pattern-sides', label: 'Pattern recognition (side-count progression)', bucket: 'spatial', gen: function (rng, d) { return G.pattern(rng, d, 'pattern-sides'); } },
    { id: 'pattern-color', label: 'Pattern recognition (colour cycles)', bucket: 'spatial', gen: function (rng, d) { return G.pattern(rng, d, 'pattern-color'); } },
    { id: 'oddoneout-shape', label: 'Shape outlier identification', bucket: 'spatial', gen: G.oddOneOutShape },

    // ---- Attention to detail (reported under Spatial at the top level) ----
    { id: 'exact-match', label: 'Attention to detail (exact match)', bucket: 'attention', gen: function (rng, d) { return G.attention(rng, d, 'exact-match'); } },
    { id: 'odd-different', label: 'Attention to detail (spot the difference)', bucket: 'attention', gen: function (rng, d) { return G.attention(rng, d, 'odd-different'); } },
    { id: 'char-count', label: 'Attention to detail (character counting)', bucket: 'attention', gen: function (rng, d) { return G.attention(rng, d, 'char-count'); } }
  ];

  CCAT.familyById = {};
  CCAT.FAMILIES.forEach(function (f) { CCAT.familyById[f.id] = f; f.topCategory = CCAT.TOP_CATEGORY[f.bucket]; });

  var LOGIC_MODE_SUFFIXES = ['-mustbetrue', '-cannotbetrue', '-couldbetrue', '-notfollow', '-sufficiency'];

  // Maps a raw question.subtype (as generators actually set it) to the family registry's id.
  // Most generators set subtype == family id directly; a few (sequence rule tags, spatial
  // subtypes, and every logic question-mode variant) need a small translation, handled here
  // in one place so scoring/dashboard/train-me never have to duplicate this logic.
  CCAT.familyKeyForSubtype = function (subtype) {
    if (!subtype) return 'unknown';
    if (CCAT.familyById[subtype]) return subtype;
    if (CCAT.familyById['seq-' + subtype]) return 'seq-' + subtype;
    if (CCAT.familyById['spatial-' + subtype]) return 'spatial-' + subtype;
    for (var i = 0; i < LOGIC_MODE_SUFFIXES.length; i++) {
      if (subtype.indexOf(LOGIC_MODE_SUFFIXES[i]) !== -1) {
        var base = subtype.split(LOGIC_MODE_SUFFIXES[i])[0];
        if (CCAT.familyById[base]) return base;
      }
    }
    return subtype;
  };

  CCAT.familyLabel = function (subtypeOrFamilyId) {
    var key = CCAT.familyKeyForSubtype(subtypeOrFamilyId);
    return CCAT.familyById[key] ? CCAT.familyById[key].label : (subtypeOrFamilyId || 'General');
  };
})(typeof window !== 'undefined' ? window : global);
