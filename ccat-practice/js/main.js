/* App state machine: view switching, running any multi-question test
   (full/quick/category/speed all share this engine via config), time
   tracking per question, submission, and menu wiring. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.ui;

  var app = {
    test: null,
    config: null,
    answers: {},
    currentIndex: 0,
    overallTimer: null,
    perQuestionTimer: null,
    questionEnterTime: null,
    refs: null,

    init: function () {
      this.refs = {
        prompt: document.getElementById('q-prompt'),
        text: document.getElementById('q-text'),
        options: document.getElementById('q-options'),
        categoryBadge: document.getElementById('q-category-badge'),
        difficultyBadge: document.getElementById('q-difficulty-badge')
      };
      this.bindMenu();
      this.showView('view-menu');
    },

    bindMenu: function () {
      var self = this;
      var select = document.getElementById('category-drill-select');
      CCAT.CATEGORY_ORDER.forEach(function (cat) {
        var opt = document.createElement('option');
        opt.value = cat; opt.textContent = CCAT.CATEGORY_LABELS[cat];
        select.appendChild(opt);
      });

      document.getElementById('btn-start-full').addEventListener('click', function () {
        var seed = document.getElementById('seed-input').value.trim();
        CCAT.modes.startFullTest(seed || undefined);
      });
      document.getElementById('btn-start-quick').addEventListener('click', function () { CCAT.modes.startQuickDrill(); });
      document.getElementById('btn-start-category').addEventListener('click', function () {
        var cat = select.value;
        var count = parseInt(document.getElementById('category-drill-count').value, 10) || 15;
        CCAT.modes.startCategoryDrill(cat, count);
      });
      document.getElementById('btn-start-logic-training').addEventListener('click', function () {
        var pattern = document.getElementById('logic-pattern-select').value;
        CCAT.modes.startLogicTraining(pattern || null);
      });
      document.getElementById('btn-start-speed').addEventListener('click', function () { CCAT.modes.startSpeedDrill(); });
      document.getElementById('btn-start-adaptive').addEventListener('click', function () { CCAT.modes.startAdaptiveTraining(); });
      document.getElementById('btn-start-trainme').addEventListener('click', function () { self.showView('view-train-me'); CCAT.trainMe.start(); });
      document.getElementById('btn-start-recognition').addEventListener('click', function () { self.showView('view-recognition'); CCAT.recognitionDrill.start(); });
      document.getElementById('btn-view-progress').addEventListener('click', function () { self.showProgress(); });

      document.getElementById('btn-prev').addEventListener('click', function () { self.prevQuestion(); });
      document.getElementById('btn-next').addEventListener('click', function () { self.nextQuestion(); });
      document.getElementById('btn-skip').addEventListener('click', function () { self.skipQuestion(); });
      document.getElementById('btn-flag').addEventListener('click', function () { self.toggleFlag(); });
      document.getElementById('btn-submit').addEventListener('click', function () { self.confirmSubmit(); });
    },

    showView: function (id) {
      document.querySelectorAll('.view').forEach(function (v) { v.hidden = true; });
      document.getElementById(id).hidden = false;
      if (id === 'view-menu') this.refreshDashboard();
    },

    refreshDashboard: function () {
      var self = this;
      CCAT.dashboard.render(document.getElementById('dashboard-content'), {
        onRefresh: function () { self.refreshDashboard(); },
        onTrainFamily: function (familyKey) { self.startTopicForFamily(familyKey); }
      });
    },

    // ---------- running a multi-question test ----------
    runTest: function (test, config) {
      this.test = test;
      this.config = config;
      this.answers = {};
      this.currentIndex = 0;
      test.questions.forEach(function (q) { this.answers[q.id] = { selectedIndex: null, timeSpentMs: 0, flagged: false }; }, this);
      this.testStartTime = Date.now();
      this.milestonesFired = {};
      document.getElementById('endgame-banner').hidden = true;
      document.getElementById('milestone-toast').hidden = true;

      document.getElementById('btn-prev').style.display = config.allowPrevious ? '' : 'none';
      document.getElementById('btn-skip').style.display = config.allowSkip ? '' : 'none';
      document.getElementById('btn-flag').style.display = config.allowFlag ? '' : 'none';

      this.showView('view-test');

      if (config.overallTimeSeconds) {
        var self = this;
        this.overallTimer = new CCAT.Timer(config.overallTimeSeconds, function (remaining) { self.onOverallTick(remaining); }, function () { self.finalizeTest(true); });
        this.overallTimer.start();
        document.getElementById('test-timer').hidden = false;
      } else {
        if (this.overallTimer) this.overallTimer.stop();
        document.getElementById('test-timer').hidden = true;
      }

      this.renderCurrent();
    },

    onOverallTick: function (remainingSeconds) {
      var el2 = document.getElementById('timer-value');
      el2.textContent = CCAT.util.fmtTime(remainingSeconds);
      var wrap = document.getElementById('test-timer');
      wrap.classList.toggle('timer-urgent', remainingSeconds <= 60);
      if (this.config.mode === 'full') this.checkTimingMilestones(remainingSeconds);
    },

    // Unobtrusive progress milestones plus an unmissable (but never automatic) endgame reminder.
    // Fires each threshold exactly once per test via this.milestonesFired.
    checkTimingMilestones: function (remainingSeconds) {
      var self = this;
      [720, 540, 360, 180].forEach(function (threshold) {
        if (remainingSeconds <= threshold && !self.milestonesFired[threshold]) {
          self.milestonesFired[threshold] = true;
          self.showMilestoneToast(Math.round(threshold / 60) + ' minutes remaining');
        }
      });

      var banner = document.getElementById('endgame-banner');
      if (remainingSeconds <= 60) {
        var unanswered = this.test.questions.filter(function (q) { return this.answers[q.id].selectedIndex === null; }, this).length;
        if (remainingSeconds <= 20) {
          banner.textContent = unanswered > 0
            ? '⚠ ' + unanswered + ' QUESTION' + (unanswered === 1 ? '' : 'S') + ' UNANSWERED - ENTER YOUR BEST GUESSES NOW'
            : '✓ Everything is answered - use the remaining time to review flagged questions.';
          banner.classList.toggle('endgame-banner-critical', unanswered > 0);
        } else {
          banner.textContent = '⚠ 60 SECONDS LEFT - DO NOT LEAVE QUESTIONS UNANSWERED';
          banner.classList.remove('endgame-banner-critical');
        }
        banner.hidden = false;
      } else {
        banner.hidden = true;
      }
    },

    showMilestoneToast: function (message) {
      var toast = document.getElementById('milestone-toast');
      toast.textContent = message.toUpperCase();
      toast.hidden = false;
      clearTimeout(this._milestoneToastTimer);
      this._milestoneToastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
    },

    startPerQuestionTimer: function () {
      var self = this;
      if (this.perQuestionTimer) this.perQuestionTimer.stop();
      if (!this.config.perQuestionTimeSeconds) return;
      this.perQuestionTimer = new CCAT.Timer(this.config.perQuestionTimeSeconds, function (remaining) {
        document.getElementById('timer-value').textContent = CCAT.util.fmtTime(remaining);
        document.getElementById('test-timer').classList.toggle('timer-urgent', remaining <= 5);
      }, function () {
        if (self.config.autoAdvanceOnExpire) self.autoAdvanceFromExpiry();
      });
      document.getElementById('test-timer').hidden = false;
      this.perQuestionTimer.start();
    },

    autoAdvanceFromExpiry: function () {
      this.flushTime();
      if (this.currentIndex < this.test.questions.length - 1) {
        this.currentIndex++;
        this.questionEnterTime = Date.now();
        this.renderCurrent();
      } else {
        this.finalizeTest(true);
      }
    },

    flushTime: function () {
      if (this.questionEnterTime === null) return;
      var q = this.test.questions[this.currentIndex];
      var elapsed = Date.now() - this.questionEnterTime;
      this.answers[q.id].timeSpentMs += elapsed;
      this.questionEnterTime = null;
    },

    // Re-renders the current question's DOM (options, navigator, flag label) without touching
    // questionEnterTime or any timer. Used both by renderCurrent (below) and by in-place UI
    // updates (selecting an option, toggling flag) that must NOT reset the active-time clock -
    // doing so was the cause of a timing bug where every click silently discarded all the time
    // spent reading/deliberating before it.
    refreshQuestionUI: function () {
      var q = this.test.questions[this.currentIndex];
      var self = this;
      U.renderQuestion(this.refs, q, this.currentIndex, this.test.questions.length, this.answers[q.id], function (i) { self.selectAnswer(i); });
      U.renderNavigator(document.getElementById('question-navigator'), this.test.questions, this.answers, this.currentIndex, function (i) { self.goToQuestion(i); });
      var flagBtn = document.getElementById('btn-flag');
      flagBtn.textContent = this.answers[q.id].flagged ? 'Unflag' : 'Flag for Review';
      document.getElementById('btn-prev').disabled = this.currentIndex === 0;
      document.getElementById('btn-next').textContent = this.currentIndex === this.test.questions.length - 1 ? 'Finish' : 'Next →';
    },

    // Called only when actually navigating to a question (including the first one): this is the
    // one place that starts the active-time clock for the question now being shown.
    renderCurrent: function () {
      this.refreshQuestionUI();
      this.questionEnterTime = Date.now();
      if (this.config.perQuestionTimeSeconds) this.startPerQuestionTimer();
    },

    goToQuestion: function (index) {
      if (index === this.currentIndex) return;
      this.flushTime();
      this.currentIndex = index;
      this.renderCurrent();
    },

    nextQuestion: function () {
      if (this.currentIndex >= this.test.questions.length - 1) { this.confirmSubmit(); return; }
      this.goToQuestion(this.currentIndex + 1);
    },

    prevQuestion: function () {
      if (this.currentIndex === 0) return;
      this.goToQuestion(this.currentIndex - 1);
    },

    skipQuestion: function () {
      var n = this.test.questions.length;
      for (var offset = 1; offset <= n; offset++) {
        var idx = (this.currentIndex + offset) % n;
        var q = this.test.questions[idx];
        if (this.answers[q.id].selectedIndex === null) { this.goToQuestion(idx); return; }
      }
      // everything answered - just move forward or submit if at the end
      this.nextQuestion();
    },

    selectAnswer: function (optionIndex) {
      var q = this.test.questions[this.currentIndex];
      this.answers[q.id].selectedIndex = optionIndex;
      this.refreshQuestionUI();
    },

    toggleFlag: function () {
      var q = this.test.questions[this.currentIndex];
      this.answers[q.id].flagged = !this.answers[q.id].flagged;
      this.refreshQuestionUI();
    },

    confirmSubmit: function () {
      var unanswered = this.test.questions.filter(function (q) { return this.answers[q.id].selectedIndex === null; }, this).length;
      if (unanswered > 0) {
        var ok = confirm('You have ' + unanswered + ' unanswered question' + (unanswered === 1 ? '' : 's') + '. Submit anyway?');
        if (!ok) return;
      }
      this.finalizeTest(false);
    },

    finalizeTest: function (wasAuto) {
      this.flushTime();
      if (this.overallTimer) this.overallTimer.stop();
      if (this.perQuestionTimer) this.perQuestionTimer.stop();
      var result = CCAT.scoring.scoreAttempt(this.test, this.answers);
      // Independent cross-check: wall-clock time from first question shown to submission,
      // separate from the sum of per-question active times, so a mismatch would be visible.
      result.wallClockElapsedMs = Date.now() - this.testStartTime;
      CCAT.storage.recordAttempt(this.config.mode, this.test, result, this.config.onlyCategory || null);
      this.lastResult = result;
      this.showResults(result);
    },

    showResults: function (result) {
      var self = this;
      this.showView('view-results');
      U.renderResults(document.getElementById('results-content'), result, {
        onReview: function () { self.showReview(); },
        onRetake: function () { self.retake(); },
        onMenu: function () { self.showView('view-menu'); },
        onStartPlanItem: function (item) { self.startPlanItem(item); }
      });
    },

    startTopicForFamily: function (familyKey) {
      var match = CCAT.TRAIN_TOPICS.filter(function (t) { return t.families.indexOf(familyKey) !== -1; });
      var topicId = match.length > 0 ? match[0].id : null;
      this.showView('view-train-me');
      if (topicId) CCAT.trainMe.startTopic(topicId); else CCAT.trainMe.start();
    },

    startTopicForBucket: function (bucket) {
      var match = CCAT.TRAIN_TOPICS.filter(function (t) { var fam = CCAT.familyById[t.families[0]]; return fam && fam.bucket === bucket; });
      this.showView('view-train-me');
      if (match.length > 0) CCAT.trainMe.startTopic(match[0].id); else CCAT.trainMe.start();
    },

    startPlanItem: function (item) {
      if (item.type === 'trainme' && item.topicId) { this.showView('view-train-me'); CCAT.trainMe.startTopic(item.topicId); }
      else if (item.type === 'trainme-bucket') this.startTopicForBucket(item.bucket);
      else if (item.type === 'recognition') { this.showView('view-recognition'); CCAT.recognitionDrill.start(); }
      else { this.showView('view-train-me'); CCAT.trainMe.start(); }
    },

    retake: function () {
      var cfg = this.config;
      if (cfg.mode === 'full') CCAT.modes.startFullTest();
      else if (cfg.mode === 'quick') CCAT.modes.startQuickDrill();
      else if (cfg.mode === 'speed') CCAT.modes.startSpeedDrill();
      else if (cfg.mode === 'adaptive') CCAT.modes.startAdaptiveTraining();
      else if (cfg.mode === 'category') CCAT.modes.startCategoryDrill(cfg.onlyCategory, this.test.questions.length);
    },

    showReview: function () {
      var self = this;
      this.showView('view-review');
      U.renderReview(document.getElementById('review-content'), this.lastResult.perQuestionResults, {
        onBack: function () { self.showResults(self.lastResult); }
      });
    },

    showProgress: function () {
      var self = this;
      this.showView('view-progress');
      var stats = CCAT.storage.computeStats('full');
      U.renderProgress(document.getElementById('progress-content'), stats, {
        onBack: function () { self.showView('view-menu'); }
      });
    }
  };

  CCAT.app = app;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () { app.init(); });
  }
})(typeof window !== 'undefined' ? window : global);
