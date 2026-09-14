/* localStorage-backed progress history. Stores a trimmed summary per
   attempt (no heavy SVG markup) so years of history stays lightweight;
   the full in-memory test+answers is what review mode uses right after
   an attempt finishes. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  var KEY = 'ccat_practice_history_v1';
  var MAX_RECORDS = 500;

  function safeParse(json, fallback) {
    try { var v = JSON.parse(json); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; }
  }

  function loadHistory() {
    if (typeof localStorage === 'undefined') return [];
    return safeParse(localStorage.getItem(KEY), []);
  }

  function saveHistory(list) {
    if (typeof localStorage === 'undefined') return;
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_RECORDS))); } catch (e) { /* storage full or unavailable - fail silently */ }
  }

  function recordAttempt(mode, test, result, onlyCategory) {
    var record = {
      id: 'a' + Date.now() + '-' + Math.floor(Math.random() * 1e6),
      date: new Date().toISOString(),
      mode: mode, // 'full' | 'quick' | 'category' | 'speed'
      seed: test.seed,
      onlyCategory: onlyCategory || null,
      total: result.total, attempted: result.attempted, correct: result.correct,
      incorrect: result.incorrect, unanswered: result.unanswered, percentCorrect: result.percentCorrect,
      avgTimeSec: result.avgTimeSec,
      categoryScores: {}
    };
    Object.keys(result.categoryBreakdown).forEach(function (cat) {
      var c = result.categoryBreakdown[cat];
      if (c.total > 0) record.categoryScores[cat] = { correct: c.correct, total: c.total };
    });
    var history = loadHistory();
    history.push(record);
    saveHistory(history);
    return record;
  }

  function clearHistory() { saveHistory([]); }

  function computeStats(mode) {
    var history = loadHistory().filter(function (r) { return !mode || r.mode === mode; });
    if (history.length === 0) {
      return { count: 0, best: null, latest: null, avgLastFive: null, trend: [], categoryTrend: {} };
    }
    var best = history.reduce(function (b, r) { return r.percentCorrect > b.percentCorrect ? r : b; }, history[0]);
    var latest = history[history.length - 1];
    var lastFive = history.slice(-5);
    var avgLastFive = Math.round((lastFive.reduce(function (s, r) { return s + r.percentCorrect; }, 0) / lastFive.length) * 10) / 10;
    var trend = history.slice(-20).map(function (r) { return { date: r.date, percentCorrect: r.percentCorrect, correct: r.correct, total: r.total }; });

    var categoryTrend = {};
    CCAT.CATEGORY_ORDER.forEach(function (cat) {
      var points = history.filter(function (r) { return r.categoryScores[cat]; }).slice(-10).map(function (r) {
        var c = r.categoryScores[cat];
        return { date: r.date, correct: c.correct, total: c.total, pct: Math.round((c.correct / c.total) * 100) };
      });
      if (points.length > 0) categoryTrend[cat] = points;
    });

    return { count: history.length, best: best, latest: latest, avgLastFive: avgLastFive, trend: trend, categoryTrend: categoryTrend };
  }

  CCAT.storage = {
    KEY: KEY,
    loadHistory: loadHistory,
    recordAttempt: recordAttempt,
    clearHistory: clearHistory,
    computeStats: computeStats
  };
})(typeof window !== 'undefined' ? window : global);
