/* Turns a finished test (questions + the user's answers/timings) into every number the
   results screen and dashboard need: totals, category AND fine-grained subtype breakdowns,
   the official-CCAT-shaped top-level rollup (Verbal / Maths & Logic / Spatial), marks lost
   to wrong vs unanswered questions, and the timing-outlier lists used to teach pacing. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  function freshCatRow() { return { correct: 0, total: 0, timeMs: 0, attempted: 0 }; }

  // answers: plain object keyed by question.id -> { selectedIndex: number|null, timeSpentMs: number, flagged: bool }
  function scoreAttempt(test, answers) {
    var questions = test.questions;
    var total = questions.length;
    var attempted = 0, correct = 0, unanswered = 0;

    var byCategory = {}; // 6-bucket breakdown (existing internal granularity)
    CCAT.CATEGORY_ORDER.forEach(function (c) { byCategory[c] = freshCatRow(); });

    var byTopCategory = {}; // official-CCAT-shaped 3-way rollup
    CCAT.TOP_CATEGORY_ORDER.forEach(function (c) { byTopCategory[c] = freshCatRow(); });

    var bySubtype = {}; // finest-grained: one row per Train-Me family / logic pattern

    var totalTimeMs = 0;
    var perQuestionResults = [];

    questions.forEach(function (q) {
      var a = answers[q.id] || {};
      var cat = q.bucket || q.category;
      var topCat = CCAT.TOP_CATEGORY[cat] || 'mathsLogic';
      if (!byCategory[cat]) byCategory[cat] = freshCatRow();
      if (!byTopCategory[topCat]) byTopCategory[topCat] = freshCatRow();

      var famKey = CCAT.familyKeyForSubtype ? CCAT.familyKeyForSubtype(q.subtype) : q.subtype;
      if (!bySubtype[famKey]) bySubtype[famKey] = freshCatRow();

      byCategory[cat].total++;
      byTopCategory[topCat].total++;
      bySubtype[famKey].total++;

      var hasAnswer = a.selectedIndex !== undefined && a.selectedIndex !== null;
      var timeMs = a.timeSpentMs || 0;
      totalTimeMs += timeMs;
      byCategory[cat].timeMs += timeMs;
      byTopCategory[topCat].timeMs += timeMs;
      bySubtype[famKey].timeMs += timeMs;

      var isCorrect = false;
      if (hasAnswer) {
        attempted++;
        byCategory[cat].attempted++;
        byTopCategory[topCat].attempted++;
        bySubtype[famKey].attempted++;
        isCorrect = a.selectedIndex === q.correctIndex;
        if (isCorrect) { correct++; byCategory[cat].correct++; byTopCategory[topCat].correct++; bySubtype[famKey].correct++; }
      } else {
        unanswered++;
      }

      var targetTimeSec = CCAT.targetTimeFor ? CCAT.targetTimeFor(cat, q.difficulty) : 20;

      perQuestionResults.push({
        id: q.id, category: cat, topCategory: topCat, subtype: q.subtype, familyKey: famKey, difficulty: q.difficulty,
        question: q.question, prompt: q.prompt, promptIsHtml: q.promptIsHtml, optionsHtml: q.optionsHtml, options: q.options,
        correctIndex: q.correctIndex, selectedIndex: hasAnswer ? a.selectedIndex : null,
        isCorrect: isCorrect, attempted: hasAnswer, timeSpentMs: timeMs, flagged: !!a.flagged,
        explanation: q.explanation, fastMethod: q.fastMethod, visual: q.visual, targetTimeSec: targetTimeSec
      });
    });

    var incorrect = attempted - correct;
    var avgTimeSec = total > 0 ? (totalTimeMs / total / 1000) : 0;
    var accuracyOfAttempted = attempted > 0 ? Math.round((correct / attempted) * 1000) / 10 : null;

    function derivePercents(rows) {
      var out = {};
      Object.keys(rows).forEach(function (k) { out[k] = rows[k].total > 0 ? (rows[k].correct / rows[k].total) : null; });
      return out;
    }
    function deriveAvgTime(rows) {
      var out = {};
      Object.keys(rows).forEach(function (k) { out[k] = rows[k].total > 0 ? (rows[k].timeMs / rows[k].total / 1000) : 0; });
      return out;
    }

    var categoryPercents = derivePercents(byCategory);
    var avgTimeByCategory = deriveAvgTime(byCategory);
    var topCategoryPercents = derivePercents(byTopCategory);
    var avgTimeByTopCategory = deriveAvgTime(byTopCategory);

    var scoredCats = Object.keys(categoryPercents).filter(function (c) { return categoryPercents[c] !== null && byCategory[c].total > 0; });
    var easiestCategory = null, weakestCategory = null;
    if (scoredCats.length > 0) {
      easiestCategory = scoredCats.reduce(function (best, c) { return categoryPercents[c] > categoryPercents[best] ? c : best; }, scoredCats[0]);
      weakestCategory = scoredCats.reduce(function (worst, c) { return categoryPercents[c] < categoryPercents[worst] ? c : worst; }, scoredCats[0]);
    }

    var mostTimeQuestions = perQuestionResults.slice().sort(function (a, b) { return b.timeSpentMs - a.timeSpentMs; }).slice(0, 5);

    var avgTimeMsPerQuestion = total > 0 ? totalTimeMs / total : 0;
    // "should have skipped": attempted, wrong, AND took noticeably longer than either the
    // category's target pace or the test's own average - i.e. time spent that did not pay off.
    var shouldHaveSkipped = perQuestionResults
      .filter(function (r) { return r.attempted && !r.isCorrect && r.timeSpentMs > Math.max(avgTimeMsPerQuestion * 1.4, r.targetTimeSec * 1.5 * 1000, 20000); })
      .sort(function (a, b) { return b.timeSpentMs - a.timeSpentMs; });

    var over30sQuestions = perQuestionResults.filter(function (r) { return r.timeSpentMs > 30000; }).sort(function (a, b) { return b.timeSpentMs - a.timeSpentMs; });
    var correctUnder10sQuestions = perQuestionResults.filter(function (r) { return r.attempted && r.isCorrect && r.timeSpentMs > 0 && r.timeSpentMs < 10000; });

    return {
      total: total, attempted: attempted, correct: correct, incorrect: incorrect, unanswered: unanswered,
      percentCorrect: total > 0 ? Math.round((correct / total) * 1000) / 10 : 0,
      accuracyOfAttempted: accuracyOfAttempted,
      marksLostIncorrect: incorrect, marksLostUnanswered: unanswered,

      categoryBreakdown: byCategory,
      avgTimeByCategory: avgTimeByCategory,
      topCategoryBreakdown: byTopCategory,
      avgTimeByTopCategory: avgTimeByTopCategory,
      subtypeBreakdown: bySubtype,

      avgTimeSec: avgTimeSec,
      easiestCategory: easiestCategory, weakestCategory: weakestCategory,
      mostTimeQuestions: mostTimeQuestions,
      shouldHaveSkipped: shouldHaveSkipped,
      over30sQuestions: over30sQuestions,
      correctUnder10sQuestions: correctUnder10sQuestions,
      perQuestionResults: perQuestionResults,
      totalTimeMs: totalTimeMs
    };
  }

  CCAT.scoring = { scoreAttempt: scoreAttempt };
})(typeof window !== 'undefined' ? window : global);
