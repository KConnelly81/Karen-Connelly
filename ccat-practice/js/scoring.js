/* Turns a finished test (questions + the user's answers/timings) into the
   results-screen numbers: totals, category breakdown, timing analytics,
   and the "answered wrong despite spending time" list. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  // answers: plain object keyed by question.id -> { selectedIndex: number|null, timeSpentMs: number, flagged: bool }
  function scoreAttempt(test, answers) {
    var questions = test.questions;
    var total = questions.length;
    var attempted = 0, correct = 0, unanswered = 0;
    var byCategory = {}; // cat -> {correct, total, timeMs, attempted}
    CCAT.CATEGORY_ORDER.forEach(function (c) { byCategory[c] = { correct: 0, total: 0, timeMs: 0, attempted: 0 }; });

    var totalTimeMs = 0;
    var perQuestionResults = [];

    questions.forEach(function (q) {
      var a = answers[q.id] || {};
      var cat = q.bucket || q.category;
      if (!byCategory[cat]) byCategory[cat] = { correct: 0, total: 0, timeMs: 0, attempted: 0 };
      byCategory[cat].total++;

      var hasAnswer = a.selectedIndex !== undefined && a.selectedIndex !== null;
      var timeMs = a.timeSpentMs || 0;
      totalTimeMs += timeMs;
      byCategory[cat].timeMs += timeMs;

      var isCorrect = false;
      if (hasAnswer) {
        attempted++;
        byCategory[cat].attempted++;
        isCorrect = a.selectedIndex === q.correctIndex;
        if (isCorrect) { correct++; byCategory[cat].correct++; }
      } else {
        unanswered++;
      }

      perQuestionResults.push({
        id: q.id, category: cat, subtype: q.subtype, difficulty: q.difficulty,
        question: q.question, prompt: q.prompt, promptIsHtml: q.promptIsHtml, optionsHtml: q.optionsHtml, options: q.options,
        correctIndex: q.correctIndex, selectedIndex: hasAnswer ? a.selectedIndex : null,
        isCorrect: isCorrect, attempted: hasAnswer, timeSpentMs: timeMs, flagged: !!a.flagged,
        explanation: q.explanation, fastMethod: q.fastMethod, visual: q.visual
      });
    });

    var incorrect = attempted - correct;
    var avgTimeSec = total > 0 ? (totalTimeMs / total / 1000) : 0;

    var avgTimeByCategory = {};
    var categoryPercents = {};
    Object.keys(byCategory).forEach(function (cat) {
      var c = byCategory[cat];
      avgTimeByCategory[cat] = c.total > 0 ? (c.timeMs / c.total / 1000) : 0;
      categoryPercents[cat] = c.total > 0 ? (c.correct / c.total) : null;
    });

    var scoredCats = Object.keys(categoryPercents).filter(function (c) { return categoryPercents[c] !== null && byCategory[c].total > 0; });
    var easiestCategory = null, weakestCategory = null;
    if (scoredCats.length > 0) {
      easiestCategory = scoredCats.reduce(function (best, c) { return categoryPercents[c] > categoryPercents[best] ? c : best; }, scoredCats[0]);
      weakestCategory = scoredCats.reduce(function (worst, c) { return categoryPercents[c] < categoryPercents[worst] ? c : worst; }, scoredCats[0]);
    }

    var mostTimeQuestions = perQuestionResults.slice().sort(function (a, b) { return b.timeSpentMs - a.timeSpentMs; }).slice(0, 5);

    var avgTimeMsPerQuestion = total > 0 ? totalTimeMs / total : 0;
    var incorrectDespiteTime = perQuestionResults
      .filter(function (r) { return r.attempted && !r.isCorrect && r.timeSpentMs > Math.max(avgTimeMsPerQuestion * 1.4, 20000); })
      .sort(function (a, b) { return b.timeSpentMs - a.timeSpentMs; });

    return {
      total: total, attempted: attempted, correct: correct, incorrect: incorrect, unanswered: unanswered,
      percentCorrect: total > 0 ? Math.round((correct / total) * 1000) / 10 : 0,
      categoryBreakdown: byCategory,
      avgTimeSec: avgTimeSec,
      avgTimeByCategory: avgTimeByCategory,
      easiestCategory: easiestCategory, weakestCategory: weakestCategory,
      mostTimeQuestions: mostTimeQuestions,
      incorrectDespiteTime: incorrectDespiteTime,
      perQuestionResults: perQuestionResults,
      totalTimeMs: totalTimeMs
    };
  }

  CCAT.scoring = { scoreAttempt: scoreAttempt };
})(typeof window !== 'undefined' ? window : global);
