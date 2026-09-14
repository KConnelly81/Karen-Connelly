/* Assembles a full set of questions for any mode: the 50-question full test,
   quick drills, category drills, speed drills, and single logic-training
   questions. Owns: category distribution, difficulty distribution, retrying
   generators that fail validation, de-duplication within one test, and
   final answer-position randomization bookkeeping. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.util;

  var DEFAULT_CATEGORY_RANGES = {
    verbal: [10, 14], math: [9, 12], sequence: [5, 7], logic: [7, 10], attention: [3, 5], spatial: [5, 7]
  };

  // Scales the 50-question ranges to a different test length (e.g. 10 for Quick Drill, 20 for
  // Speed Drill), guaranteeing sum(min) <= total <= sum(max) so pickCategoryCounts always has a solution.
  function scaleRangesToTotal(baseRanges, total, categories) {
    var baseTotal = 50;
    var scaled = {};
    categories.forEach(function (cat) {
      var r = baseRanges[cat] || [0, total];
      var mn = Math.floor(r[0] * total / baseTotal);
      var mx = Math.max(mn, Math.ceil(r[1] * total / baseTotal));
      scaled[cat] = [mn, mx];
    });
    var sumMin = categories.reduce(function (s, c) { return s + scaled[c][0]; }, 0);
    var i = 0;
    while (sumMin > total && i < 10000) {
      var c1 = categories[i % categories.length];
      if (scaled[c1][0] > 0) { scaled[c1][0]--; sumMin--; }
      i++;
    }
    var sumMax = categories.reduce(function (s, c) { return s + scaled[c][1]; }, 0);
    var j = 0;
    while (sumMax < total && j < 10000) {
      var c2 = categories[j % categories.length];
      scaled[c2][1]++; sumMax++;
      j++;
    }
    return scaled;
  }

  // Validates a raw question object from a generator. Returns true if it is safe to use.
  function isValidQuestion(q) {
    if (!q || typeof q !== 'object') return false;
    var opts = q.optionsHtml || q.options;
    if (!Array.isArray(opts) || opts.length < 2 || opts.length > 5) return false;
    if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex >= opts.length) return false;
    if (!q.allowDuplicateOptionText) {
      if (U.uniq(opts).length !== opts.length) return false;
    }
    if (!q.question || !q.explanation) return false;
    if (!q.category) return false;
    return true;
  }

  function fingerprint(q) {
    // Hash the FULL text (question + prompt + options) rather than truncating, since for several
    // question types (odd-one-out, spatial/pattern SVGs) the distinguishing content comes after
    // a long shared prefix - truncating there would make every such question look identical.
    var opts = q.optionsHtml || q.options || [];
    var stem = (q.question || '') + '|' + (q.prompt || '') + '|' + opts.join('|');
    return (q.subtype || q.category) + '::' + CCAT.hashStringToInt(stem).toString(36);
  }

  // Picks target counts per category that sum exactly to `total`, respecting min/max ranges,
  // and varying from call to call (seeded) so no two tests use an identical distribution.
  function pickCategoryCounts(rng, total, ranges, categories) {
    var counts = {};
    var sumMin = 0;
    categories.forEach(function (c) { counts[c] = ranges[c][0]; sumMin += ranges[c][0]; });
    var remaining = total - sumMin;
    if (remaining < 0) throw new Error('category minimums exceed total questions');
    var guard = 0;
    while (remaining > 0 && guard < 10000) {
      guard++;
      var available = categories.filter(function (c) { return counts[c] < ranges[c][1]; });
      if (available.length === 0) { counts[rng.pick(categories)]++; remaining--; continue; } // relax caps if truly stuck
      var cat = rng.pick(available);
      counts[cat]++; remaining--;
    }
    return counts;
  }

  function difficultySchedule(rng, total) {
    var easy = Math.round(total * 0.25);
    var hard = Math.round(total * 0.25);
    var moderate = total - easy - hard;
    var arr = [];
    for (var i = 0; i < easy; i++) arr.push('easy');
    for (var j = 0; j < moderate; j++) arr.push('moderate');
    for (var k = 0; k < hard; k++) arr.push('difficult');
    return rng.shuffle(arr);
  }

  function generateOneFromBucket(rng, bucketName, difficulty, usedFingerprints) {
    var gens = CCAT.bucketGenerators[bucketName];
    if (!gens || gens.length === 0) return null;
    var attempts = 0;
    while (attempts < 25) {
      attempts++;
      var gen = rng.pick(gens);
      var q;
      try { q = gen(rng, difficulty); } catch (e) { q = null; }
      if (!isValidQuestion(q)) continue;
      var fp = fingerprint(q);
      if (usedFingerprints.has(fp)) continue;
      usedFingerprints.add(fp);
      q.bucket = bucketName;
      q.difficulty = q.difficulty || difficulty;
      return q;
    }
    // last resort: allow a fingerprint repeat rather than shrinking the test
    attempts = 0;
    while (attempts < 10) {
      attempts++;
      var gen2 = rng.pick(gens);
      var q2; try { q2 = gen2(rng, difficulty); } catch (e2) { q2 = null; }
      if (isValidQuestion(q2)) { q2.bucket = bucketName; q2.difficulty = q2.difficulty || difficulty; return q2; }
    }
    return null;
  }

  // options: { numQuestions, seed, categoryRanges, onlyCategory, difficulties (optional forced array) }
  function buildTest(options) {
    options = options || {};
    var numQuestions = options.numQuestions || 50;
    var rng = new CCAT.RNG(options.seed);
    var categories = options.onlyCategory ? [options.onlyCategory] : CCAT.CATEGORY_ORDER.slice();
    var counts;
    if (options.onlyCategory) {
      counts = {}; counts[options.onlyCategory] = numQuestions;
    } else {
      var ranges = options.categoryRanges || scaleRangesToTotal(DEFAULT_CATEGORY_RANGES, numQuestions, categories);
      counts = pickCategoryCounts(rng, numQuestions, ranges, categories);
    }
    var difficulties = options.difficulties || difficultySchedule(rng, numQuestions);

    // Build a flat list of (category, ) slots, one per question, then shuffle so categories interleave.
    var slots = [];
    categories.forEach(function (cat) {
      for (var i = 0; i < counts[cat]; i++) slots.push(cat);
    });
    slots = rng.shuffle(slots);

    var usedFingerprints = new Set();
    var questions = [];
    for (var idx = 0; idx < slots.length; idx++) {
      var difficulty = difficulties[idx] || 'moderate';
      var q = generateOneFromBucket(rng, slots[idx], difficulty, usedFingerprints);
      if (!q) continue; // extremely rare (bucket exhausted); test simply has one fewer question
      q.id = 'q' + (idx + 1) + '-' + CCAT.hashStringToInt(fingerprint(q)).toString(36);
      questions.push(q);
    }

    return {
      seed: rng.seed,
      questions: questions,
      categoryCounts: counts,
      generatedAt: Date.now()
    };
  }

  function buildQuickDrill(seed) { return buildTest({ numQuestions: 10, seed: seed }); }

  function buildCategoryDrill(category, count, seed) { return buildTest({ numQuestions: count || 15, seed: seed, onlyCategory: category }); }

  function buildSpeedDrill(seed) { return buildTest({ numQuestions: 20, seed: seed }); }

  function buildSingleLogicQuestion(rng, patternFilter) {
    var attempts = 0;
    while (attempts < 30) {
      attempts++;
      var kind = patternFilter || rng.pick(['syllogism', 'conditional', 'ordering']);
      var difficulty = rng.pick(['easy', 'moderate', 'moderate', 'difficult']);
      var q = CCAT.generators.logic(rng, difficulty, kind);
      if (isValidQuestion(q)) { q.bucket = 'logic'; return q; }
    }
    return null;
  }

  CCAT.testBuilder = {
    buildTest: buildTest,
    buildQuickDrill: buildQuickDrill,
    buildCategoryDrill: buildCategoryDrill,
    buildSpeedDrill: buildSpeedDrill,
    buildSingleLogicQuestion: buildSingleLogicQuestion,
    isValidQuestion: isValidQuestion,
    DEFAULT_CATEGORY_RANGES: DEFAULT_CATEGORY_RANGES
  };
})(typeof window !== 'undefined' ? window : global);
