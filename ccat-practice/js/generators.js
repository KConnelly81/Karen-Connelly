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
})(typeof window !== 'undefined' ? window : global);
