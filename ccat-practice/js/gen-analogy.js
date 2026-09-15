/* Verbal analogy generator: A:B :: C:? and "same relationship" pair-matching,
   drawn from a relation-tagged word-pair bank in data.js so distractors can
   be deliberately built from a DIFFERENT relation (the classic trap). */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var D = CCAT.data;

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function genFillBlank(rng, difficulty) {
    for (var attempt = 0; attempt < 25; attempt++) {
      var stem = rng.pick(D.analogyPairs);
      var sameRel = D.analogyPairs.filter(function (p) { return p.rel === stem.rel && p !== stem && p.a !== stem.a && p.b !== stem.b; });
      if (sameRel.length === 0) continue;
      var target = rng.pick(sameRel);
      var reversed = rng.bool(0.35);
      var stemA = reversed ? stem.b : stem.a, stemB = reversed ? stem.a : stem.b;
      var targetA = reversed ? target.b : target.a, targetC = reversed ? target.a : target.b;
      var correctAnswer = targetC;

      var excludeSet = new Set([stemA, stemB, targetA, correctAnswer]);
      var otherRelPairs = D.analogyPairs.filter(function (p) { return p.rel !== stem.rel; });
      var distractorPool = [];
      rng.shuffle(otherRelPairs).forEach(function (p) {
        if (!excludeSet.has(p.a)) distractorPool.push(p.a);
        if (!excludeSet.has(p.b)) distractorPool.push(p.b);
      });
      distractorPool = CCAT.util.uniq(distractorPool);
      var numDistractors = difficulty === 'easy' ? 3 : 4;
      if (distractorPool.length < numDistractors) continue;
      var distractors = rng.sample(distractorPool, numDistractors);

      var optionObjs = [{ text: correctAnswer, ok: true }].concat(distractors.map(function (w) { return { text: w, ok: false }; }));
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'verbal', subtype: 'analogy-fill-blank', difficulty: difficulty,
        prompt: '',
        question: capitalize(stemA) + ' is to ' + stemB + ' as ' + targetA + ' is to ___?',
        options: shuffled.map(function (o) { return capitalize(o.text); }),
        correctIndex: correctIndex,
        explanation: 'The relationship is "' + relationLabel(stem.rel) + '": ' + stemA + ' relates to ' + stemB + ' the same way ' + targetA + ' relates to ' + correctAnswer + '.',
        fastMethod: 'State the relationship between the first pair in a short sentence (e.g. "___ is the opposite of ___") and test which option makes the second pair fit the same sentence.'
      };
    }
    return null;
  }

  function genSamePair(rng, difficulty) {
    for (var attempt = 0; attempt < 25; attempt++) {
      var stem = rng.pick(D.analogyPairs);
      var sameRel = D.analogyPairs.filter(function (p) { return p.rel === stem.rel && p !== stem; });
      if (sameRel.length === 0) continue;
      var correctPair = rng.pick(sameRel);
      var otherRelPairs = rng.shuffle(D.analogyPairs.filter(function (p) { return p.rel !== stem.rel; }));
      var numDistractors = difficulty === 'easy' ? 3 : 4;
      if (otherRelPairs.length < numDistractors) continue;
      var distractorPairs = otherRelPairs.slice(0, numDistractors);

      var optionObjs = [{ pair: correctPair, ok: true }].concat(distractorPairs.map(function (p) { return { pair: p, ok: false }; }));
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'verbal', subtype: 'analogy-same-relationship', difficulty: difficulty,
        prompt: '',
        question: 'Which pair of words has the SAME relationship as ' + capitalize(stem.a) + ' : ' + stem.b + ' ?',
        options: shuffled.map(function (o) { return capitalize(o.pair.a) + ' : ' + o.pair.b; }),
        correctIndex: correctIndex,
        explanation: 'The relationship in "' + stem.a + ' : ' + stem.b + '" is "' + relationLabel(stem.rel) + '". "' + correctPair.a + ' : ' + correctPair.b + '" shares that same relationship; the other pairs show different relationships.',
        fastMethod: 'Name the relationship in words first, then check each pair against that exact rule rather than against surface similarity.'
      };
    }
    return null;
  }

  function relationLabel(rel) {
    var map = {
      antonym: 'opposites', synonym: 'means the same as', 'part-whole': 'part of a whole',
      'worker-place': 'a worker and where they work', 'tool-function': 'a tool and its function',
      'young-adult': 'a young animal/plant and its adult form', 'creator-creation': 'a creator and what they create',
      'group-member': 'a collective noun and its members', 'cause-effect': 'a cause and its effect',
      degree: 'a difference of degree/intensity', 'instrument-measured': 'an instrument and what it measures'
    };
    return map[rel] || rel;
  }

  var SUBTYPE_FN = { 'fill-blank': genFillBlank, 'same-relationship': genSamePair };

  function generateAnalogyQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && SUBTYPE_FN[forceSubtype]) return SUBTYPE_FN[forceSubtype](rng, difficulty);
    var q = rng.bool(0.6) ? genFillBlank(rng, difficulty) : genSamePair(rng, difficulty);
    if (!q) q = genFillBlank(rng, difficulty) || genSamePair(rng, difficulty);
    return q;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.analogy = generateAnalogyQuestion;
})(typeof window !== 'undefined' ? window : global);
