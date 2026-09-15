/* Number sequence generator. Every sequence is produced from an explicit,
   programmatic rule (never hand-typed), and the "correct" next value is
   computed from that same rule so it can never drift out of sync. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.util;

  function uniqNums(arr) {
    var seen = new Set(); var out = [];
    arr.forEach(function (v) { var k = String(v); if (!seen.has(k)) { seen.add(k); out.push(v); } });
    return out;
  }

  function finish(rng, seq, correct, distractorCandidates, ruleDesc, fastMethod, difficulty, missingIndex) {
    var pool = uniqNums(distractorCandidates.filter(function (v) { return v !== correct; }));
    var guard = 0;
    while (pool.length < 4 && guard < 60) {
      guard++;
      var jitter = (correct === 0 ? rng.int(1, 9) : Math.round(correct * (0.1 + rng.float() * 0.4))) * rng.sign();
      var candidate = correct + jitter;
      if (candidate !== correct && pool.indexOf(candidate) === -1) pool.push(candidate);
    }
    var fallback = 1;
    while (pool.length < 4) { // deterministic top-up guarantees we always reach 4 distinct distractors
      var c1 = correct + fallback, c2 = correct - fallback;
      if (c1 !== correct && pool.indexOf(c1) === -1) pool.push(c1);
      if (pool.length < 4 && c2 !== correct && pool.indexOf(c2) === -1) pool.push(c2);
      fallback++;
    }
    var distractors = rng.sample(pool, 4);
    var optionObjs = [{ v: correct, ok: true }].concat(distractors.map(function (v) { return { v: v, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    var display = seq.map(function (v, i) { return i === missingIndex ? '?' : String(v); });
    var promptQuestion = missingIndex === seq.length - 1
      ? 'What number comes next in this sequence?'
      : 'What number is missing from this sequence?';

    return {
      category: 'sequence', subtype: ruleDesc.tag, difficulty: difficulty,
      prompt: '', question: display.join(',  ') + '\n\n' + promptQuestion,
      options: shuffled.map(function (o) { return String(o.v); }),
      correctIndex: correctIndex,
      explanation: ruleDesc.explain(correct),
      fastMethod: fastMethod
    };
  }

  // ---- rule generators: each returns {terms: [...], correct, ruleDesc:{tag, explain}, fast} ----

  function ruleArithmetic(rng, difficulty) {
    var start = rng.int(-10, 20);
    var step = rng.pick(difficulty === 'easy' ? [1, 2, 3, 5, 10] : [-6, -4, -3, -2, 2, 3, 4, 6, 7, 8, 9, 11]);
    var len = 6;
    var terms = []; for (var i = 0; i < len; i++) terms.push(start + i * step);
    var correct = start + len * step;
    var distractors = [correct + step, correct - step, correct + 1, terms[len - 1] + step * 2];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'arithmetic', explain: function (c) { return 'Each term increases by a constant amount (' + (step >= 0 ? '+' : '') + step + '). Next term = ' + terms[len - 1] + ' ' + (step >= 0 ? '+' : '-') + ' ' + Math.abs(step) + ' = ' + c + '.'; } },
      fast: 'Find the difference between consecutive terms - if it is constant, just add it once more.'
    };
  }

  function ruleGeometric(rng, difficulty) {
    var ratio = rng.pick(difficulty === 'easy' ? [2, 3] : [2, 3, 4, -2]);
    var start = rng.pick([1, 2, 3, 4, 5]);
    var len = 5;
    var terms = []; var v = start; for (var i = 0; i < len; i++) { terms.push(v); v = v * ratio; }
    var correct = v;
    var distractors = [terms[len - 1] * ratio + ratio, terms[len - 1] + (terms[len - 1] - terms[len - 2]), terms[len - 1] * (ratio + 1), correct / ratio];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'geometric', explain: function (c) { return 'Each term is multiplied by ' + ratio + ' to get the next. ' + terms[len - 1] + ' × ' + ratio + ' = ' + c + '.'; } },
      fast: 'Divide any term by the previous one - if the ratio is constant, multiply the last term by that ratio.'
    };
  }

  function ruleAlternatingStep(rng, difficulty) {
    var start = rng.int(0, 15);
    var d1 = rng.pick([2, 3, 4, 5]);
    var d2 = rng.pick([-3, -2, 2, 6, 7, 8].filter(function (v) { return v !== d1; }));
    var len = 6;
    var terms = [start]; var steps = [];
    for (var i = 1; i < len; i++) { var d = (i % 2 === 1) ? d1 : d2; steps.push(d); terms.push(terms[i - 1] + d); }
    var nextStep = (len % 2 === 1) ? d1 : d2;
    var correct = terms[len - 1] + nextStep;
    var distractors = [terms[len - 1] + d1, terms[len - 1] + d2, correct + 1, terms[len - 1] - nextStep];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'alternating', explain: function (c) { return 'The additions alternate between ' + (d1 >= 0 ? '+' + d1 : d1) + ' and ' + (d2 >= 0 ? '+' + d2 : d2) + '. The next step is ' + (nextStep >= 0 ? '+' + nextStep : nextStep) + ', giving ' + terms[len - 1] + ' ' + (nextStep >= 0 ? '+' : '-') + ' ' + Math.abs(nextStep) + ' = ' + c + '.'; } },
      fast: 'Write the difference between each pair of consecutive terms underneath - alternating patterns become obvious once you see the two repeating step sizes.'
    };
  }

  function ruleQuadraticDiffs(rng, difficulty) {
    // second differences constant -> classic "difference of differences" pattern
    var start = rng.int(0, 10);
    var d0 = rng.int(1, 5);
    var accel = rng.pick([1, 2, 3]);
    var len = 6;
    var terms = [start]; var d = d0;
    for (var i = 1; i < len; i++) { terms.push(terms[i - 1] + d); d += accel; }
    var correct = terms[len - 1] + d;
    var distractors = [terms[len - 1] + d - accel, terms[len - 1] + d + accel, terms[len - 1] * 2 - terms[len - 2], correct + 1];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'quadratic-diff', explain: function (c) { return 'The GAPS between terms grow by ' + accel + ' each time (' + d0 + ', ' + (d0 + accel) + ', ' + (d0 + 2 * accel) + ', ...). The next gap is ' + d + ', so ' + terms[len - 1] + ' + ' + d + ' = ' + c + '.'; } },
      fast: 'List the gaps between consecutive terms. If the gaps themselves form a simple increasing pattern, extend that pattern one more step and add it to the last term.'
    };
  }

  function ruleFibonacciLike(rng, difficulty) {
    var a = rng.int(1, 6), b = rng.int(1, 8);
    var len = 7;
    var terms = [a, b];
    for (var i = 2; i < len; i++) terms.push(terms[i - 1] + terms[i - 2]);
    var correct = terms[len - 1] + terms[len - 2];
    var distractors = [terms[len - 1] * 2, terms[len - 1] + terms[len - 3], correct + 1, terms[len - 1] + terms[len - 2] - 1];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'fibonacci', explain: function (c) { return 'Each term is the sum of the two terms before it: ' + terms[len - 1] + ' + ' + terms[len - 2] + ' = ' + c + '.'; } },
      fast: 'Check whether each term equals the sum of the two before it - if so, just add the last two terms shown.'
    };
  }

  function ruleMultiplyAdd(rng, difficulty) {
    var m = rng.pick([2, 3]);
    var c = rng.pick([-3, -2, -1, 1, 2, 3]);
    var start = rng.int(1, 5);
    var len = 5;
    var terms = [start];
    for (var i = 1; i < len; i++) terms.push(terms[i - 1] * m + c);
    var correct = terms[len - 1] * m + c;
    var distractors = [terms[len - 1] * m, terms[len - 1] * m - c, correct + m, terms[len - 1] * (m + 1) + c];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'multiply-add', explain: function (v) { return 'Each term = previous term × ' + m + ' ' + (c >= 0 ? '+ ' + c : '- ' + Math.abs(c)) + '. ' + terms[len - 1] + ' × ' + m + ' ' + (c >= 0 ? '+' : '-') + ' ' + Math.abs(c) + ' = ' + v + '.'; } },
      fast: 'Test "previous × something ± something" - try small multipliers (×2, ×3) first and see what constant makes every step match.'
    };
  }

  function ruleSquares(rng, difficulty) {
    var offset = rng.int(-3, 5);
    var startN = rng.int(1, 4);
    var len = 6;
    var terms = []; for (var i = 0; i < len; i++) terms.push(Math.pow(startN + i, 2) + offset);
    var correct = Math.pow(startN + len, 2) + offset;
    var distractors = [Math.pow(startN + len, 2), terms[len - 1] + (terms[len - 1] - terms[len - 2]) + 2, correct - 2, correct + 2];
    return {
      terms: terms, correct: correct, distractors: distractors,
      ruleDesc: { tag: 'squares', explain: function (c) { return 'These are consecutive perfect squares' + (offset !== 0 ? (offset > 0 ? ' plus ' + offset : ' minus ' + Math.abs(offset)) : '') + ': ' + (startN + len) + '²' + (offset !== 0 ? (offset > 0 ? ' + ' + offset : ' - ' + Math.abs(offset)) : '') + ' = ' + c + '.'; } },
      fast: 'Check if the terms match n² for consecutive n (1,4,9,16,25...) possibly shifted by a constant.'
    };
  }

  var GENERATORS = [ruleArithmetic, ruleGeometric, ruleAlternatingStep, ruleQuadraticDiffs, ruleFibonacciLike, ruleMultiplyAdd, ruleSquares];

  var RULE_BY_NAME = {
    arithmetic: ruleArithmetic, geometric: ruleGeometric, alternating: ruleAlternatingStep,
    'quadratic-diff': ruleQuadraticDiffs, fibonacci: ruleFibonacciLike, 'multiply-add': ruleMultiplyAdd, squares: ruleSquares
  };

  function generateSequenceQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && RULE_BY_NAME[forceSubtype]) {
      for (var a = 0; a < 15; a++) {
        var r;
        try { r = RULE_BY_NAME[forceSubtype](rng, difficulty); } catch (e) { continue; }
        if (!r) continue;
        var mi = r.terms.length;
        return finish(rng, r.terms.concat([r.correct]), r.correct, r.distractors, r.ruleDesc, r.fast, difficulty, mi);
      }
      return null;
    }
    var easyPool = [ruleArithmetic, ruleGeometric, ruleSquares];
    var pool = difficulty === 'easy' ? easyPool : GENERATORS;
    for (var attempt = 0; attempt < 20; attempt++) {
      var gen = rng.pick(pool);
      var result;
      try { result = gen(rng, difficulty); } catch (e) { continue; }
      if (!result) continue;
      var missingIndex = result.terms.length; // the trailing "next" slot
      var seqForDisplay = result.terms.concat([result.correct]);
      return finish(rng, seqForDisplay, result.correct, result.distractors, result.ruleDesc, result.fast, difficulty, missingIndex);
    }
    return null;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.sequence = generateSequenceQuestion;
})(typeof window !== 'undefined' ? window : global);
