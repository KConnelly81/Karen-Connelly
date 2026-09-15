/* localStorage-backed progress history + user settings. Stores a trimmed summary per
   attempt (no heavy SVG markup) so years of history stays lightweight; the full in-memory
   test+answers is what review mode uses right after an attempt finishes.

   IMPORTANT: this is purely additive over the original schema. Old records only ever had
   {id, date, mode, seed, onlyCategory, total, attempted, correct, incorrect, unanswered,
   percentCorrect, avgTimeSec, categoryScores}; every new field below (subtypeScores,
   topCategoryScores, avgTimeByCategory, accuracyOfAttempted, wallClockElapsedMs) is read
   defensively (`|| {}` / `|| null`) everywhere so existing history keeps working unchanged -
   nothing is ever wiped or renamed. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  var KEY = 'ccat_practice_history_v1';
  var SETTINGS_KEY = 'ccat_practice_settings_v1';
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
      mode: mode, // 'full' | 'quick' | 'category' | 'speed' | 'adaptive' | 'trainme' | 'recognition'
      seed: test.seed,
      onlyCategory: onlyCategory || null,
      total: result.total, attempted: result.attempted, correct: result.correct,
      incorrect: result.incorrect, unanswered: result.unanswered, percentCorrect: result.percentCorrect,
      accuracyOfAttempted: result.accuracyOfAttempted !== undefined ? result.accuracyOfAttempted : null,
      avgTimeSec: result.avgTimeSec,
      wallClockElapsedMs: typeof result.wallClockElapsedMs === 'number' ? result.wallClockElapsedMs : null,
      categoryScores: {},
      topCategoryScores: {},
      subtypeScores: {},
      avgTimeByCategory: result.avgTimeByCategory || {}
    };
    Object.keys(result.categoryBreakdown || {}).forEach(function (cat) {
      var c = result.categoryBreakdown[cat];
      if (c.total > 0) record.categoryScores[cat] = { correct: c.correct, total: c.total };
    });
    Object.keys(result.topCategoryBreakdown || {}).forEach(function (cat) {
      var c = result.topCategoryBreakdown[cat];
      if (c.total > 0) record.topCategoryScores[cat] = { correct: c.correct, total: c.total, timeMs: c.timeMs, avgTimeSec: Math.round((c.timeMs / c.total / 1000) * 10) / 10 };
    });
    Object.keys(result.subtypeBreakdown || {}).forEach(function (key) {
      var c = result.subtypeBreakdown[key];
      if (c.total > 0) record.subtypeScores[key] = { correct: c.correct, total: c.total, timeMs: c.timeMs, avgTimeSec: Math.round((c.timeMs / c.total / 1000) * 10) / 10 };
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
      return { count: 0, best: null, latest: null, avgLastFive: null, trend: [], categoryTrend: {}, topCategoryTrend: {} };
    }
    var best = history.reduce(function (b, r) { return r.percentCorrect > b.percentCorrect ? r : b; }, history[0]);
    var latest = history[history.length - 1];
    var lastFive = history.slice(-5);
    var avgLastFive = Math.round((lastFive.reduce(function (s, r) { return s + r.percentCorrect; }, 0) / lastFive.length) * 10) / 10;
    var trend = history.slice(-20).map(function (r) { return { date: r.date, percentCorrect: r.percentCorrect, correct: r.correct, total: r.total }; });

    var categoryTrend = {};
    CCAT.CATEGORY_ORDER.forEach(function (cat) {
      var points = history.filter(function (r) { return r.categoryScores && r.categoryScores[cat]; }).slice(-10).map(function (r) {
        var c = r.categoryScores[cat];
        return { date: r.date, correct: c.correct, total: c.total, pct: Math.round((c.correct / c.total) * 100) };
      });
      if (points.length > 0) categoryTrend[cat] = points;
    });

    var topCategoryTrend = {};
    (CCAT.TOP_CATEGORY_ORDER || []).forEach(function (cat) {
      var points = history.filter(function (r) { return r.topCategoryScores && r.topCategoryScores[cat]; }).slice(-10).map(function (r) {
        var c = r.topCategoryScores[cat];
        return { date: r.date, correct: c.correct, total: c.total, pct: Math.round((c.correct / c.total) * 100) };
      });
      if (points.length > 0) topCategoryTrend[cat] = points;
    });

    return { count: history.length, best: best, latest: latest, avgLastFive: avgLastFive, trend: trend, categoryTrend: categoryTrend, topCategoryTrend: topCategoryTrend };
  }

  // ---------------- Settings (exam date/time, target score) ----------------
  function loadSettings() {
    if (typeof localStorage === 'undefined') return {};
    return safeParse(localStorage.getItem(SETTINGS_KEY), {});
  }
  function saveSettings(obj) {
    if (typeof localStorage === 'undefined') return;
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(obj)); } catch (e) { /* ignore */ }
  }
  function getExamDateTime() {
    var s = loadSettings();
    return s.examDateTime || null;
  }
  function setExamDateTime(isoString) {
    var s = loadSettings();
    s.examDateTime = isoString || null;
    saveSettings(s);
  }
  function getTargetScore() {
    var s = loadSettings();
    return typeof s.targetScore === 'number' ? s.targetScore : 35;
  }
  function setTargetScore(n) {
    var s = loadSettings();
    s.targetScore = n;
    saveSettings(s);
  }
  function getFamilyProgress() {
    var s = loadSettings();
    return s.familyProgress || {};
  }
  function recordFamilyProgress(familyId, entry) {
    var s = loadSettings();
    s.familyProgress = s.familyProgress || {};
    s.familyProgress[familyId] = s.familyProgress[familyId] || [];
    s.familyProgress[familyId].push(entry);
    s.familyProgress[familyId] = s.familyProgress[familyId].slice(-20);
    saveSettings(s);
  }

  CCAT.storage = {
    KEY: KEY,
    loadHistory: loadHistory,
    recordAttempt: recordAttempt,
    clearHistory: clearHistory,
    computeStats: computeStats,
    getExamDateTime: getExamDateTime,
    setExamDateTime: setExamDateTime,
    getTargetScore: getTargetScore,
    setTargetScore: setTargetScore,
    getFamilyProgress: getFamilyProgress,
    recordFamilyProgress: recordFamilyProgress
  };
})(typeof window !== 'undefined' ? window : global);
