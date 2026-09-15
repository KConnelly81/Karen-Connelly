/* 18-SECOND DRILL: trains the "recognise and move on" instinct, separately from Speed Drill
   (which only auto-advances). Here the user makes an explicit decision every question -
   ANSWER (lock in a considered choice) or GUESS & MOVE (take whatever's selected, or nothing,
   and move immediately) - and the end summary grades those DECISIONS, not just the score. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.ui;

  var DRILL_LENGTH = 20;
  var DURATION_SEC = 18;
  var GUESS_FAST_THRESHOLD_MS = 8000; // a guess made this fast is a genuinely good "recognise and bail" decision
  var SLOW_THRESHOLD_MS = 12000; // dwelling this long before finally answering/guessing wrong = should have skipped sooner

  var state = { test: null, index: 0, results: [], timer: null, startTime: null, decided: false };

  function start() {
    state.test = CCAT.testBuilder.buildTest({ numQuestions: DRILL_LENGTH });
    state.index = 0;
    state.results = [];
    CCAT.app.showView('view-recognition');
    renderQuestion();
  }

  function currentQuestion() { return state.test.questions[state.index]; }

  function renderQuestion() {
    state.decided = false;
    state.startTime = Date.now();
    var container = document.getElementById('recognition-content');
    U.clear(container);
    var q = currentQuestion();

    var wrap = U.el('div', { class: 'recognition-wrap' });
    wrap.appendChild(U.el('div', { class: 'test-topbar' }, [
      U.el('div', { class: 'test-progress', text: 'QUESTION ' + (state.index + 1) + ' OF ' + state.test.questions.length }),
      U.el('div', { class: 'test-timer', id: 'recognition-timer' }, [document.createTextNode('TIME REMAINING ' + CCAT.util.fmtTime(DURATION_SEC))])
    ]));

    var card = U.el('div', { class: 'question-card' });
    card.appendChild(U.el('div', { class: 'question-meta' }, [
      U.el('span', { class: 'badge', text: CCAT.CATEGORY_LABELS[q.bucket] || q.category }),
      U.el('span', { class: 'badge badge-muted', text: (q.difficulty || '').toUpperCase() })
    ]));
    if (q.prompt) {
      var promptDiv = U.el('div', { class: 'q-prompt' });
      if (q.promptIsHtml) promptDiv.innerHTML = q.prompt; else promptDiv.innerHTML = U.nl2br(q.prompt);
      card.appendChild(promptDiv);
    }
    var qtext = U.el('div', { class: 'q-text' }); qtext.innerHTML = U.nl2br(q.question);
    card.appendChild(qtext);

    var optionsDiv = U.el('div', { class: 'q-options', id: 'recognition-options' });
    var opts = q.optionsHtml || q.options;
    var isHtmlOpt = !!q.optionsHtml;
    var letters = ['A', 'B', 'C', 'D', 'E'];
    var selectedIndex = null;
    opts.forEach(function (opt, i) {
      var btn = U.el('button', {
        class: 'option-btn' + (isHtmlOpt ? ' option-visual' : ''),
        onclick: function () {
          selectedIndex = i;
          document.querySelectorAll('#recognition-options .option-btn').forEach(function (b) { b.classList.remove('option-selected'); });
          btn.classList.add('option-selected');
          state.selectedIndex = i;
        }
      });
      btn.appendChild(U.el('span', { class: 'option-letter', text: letters[i] || String(i + 1) }));
      var cSpan = U.el('span', { class: 'option-content' });
      if (isHtmlOpt) cSpan.innerHTML = opt; else cSpan.textContent = opt;
      btn.appendChild(cSpan);
      optionsDiv.appendChild(btn);
    });
    card.appendChild(optionsDiv);
    wrap.appendChild(card);

    state.selectedIndex = null;
    var toolbar = U.el('div', { class: 'recognition-toolbar' }, [
      U.el('button', { class: 'btn btn-ghost', text: 'GUESS & MOVE', onclick: function () { decide(true, false); } }),
      U.el('button', { class: 'btn btn-primary', text: 'ANSWER', onclick: function () { decide(false, false); } })
    ]);
    wrap.appendChild(toolbar);
    wrap.appendChild(U.el('p', { class: 'muted-note', text: 'Answer once you’re confident, or hit Guess & Move the moment you sense this one isn’t worth the time.' }));

    container.appendChild(wrap);

    if (state.timer) state.timer.stop();
    state.timer = new CCAT.Timer(DURATION_SEC, function (remaining) {
      var el = document.getElementById('recognition-timer');
      if (el) { el.textContent = 'TIME REMAINING ' + CCAT.util.fmtTime(remaining); el.classList.toggle('timer-urgent', remaining <= 5); }
    }, function () { decide(true, true); });
    state.timer.start();
  }

  function decide(isGuess, expired) {
    if (state.decided) return;
    state.decided = true;
    if (state.timer) state.timer.stop();
    var q = currentQuestion();
    var timeMs = Date.now() - state.startTime;
    var selectedIndex = state.selectedIndex !== undefined ? state.selectedIndex : null;
    var isCorrect = selectedIndex !== null && selectedIndex === q.correctIndex;
    state.results.push({
      id: q.id, category: q.bucket || q.category, difficulty: q.difficulty, question: q.question,
      isGuess: isGuess, expired: !!expired, selectedIndex: selectedIndex, correctIndex: q.correctIndex,
      isCorrect: isCorrect, timeMs: timeMs, explanation: q.explanation, fastMethod: q.fastMethod
    });
    state.index++;
    if (state.index >= state.test.questions.length) finish();
    else renderQuestion();
  }

  function finish() {
    if (state.timer) state.timer.stop();
    var results = state.results;
    var total = results.length;
    var correct = results.filter(function (r) { return r.isCorrect; }).length;

    var worthAttempting = results.filter(function (r) { return !r.isGuess && r.isCorrect; });
    var shouldHaveSkippedSooner = results.filter(function (r) { return !r.isCorrect && r.timeMs >= SLOW_THRESHOLD_MS; });
    var guessedAppropriately = results.filter(function (r) { return r.isGuess && !r.expired && r.timeMs <= GUESS_FAST_THRESHOLD_MS; });
    var timeWastedMs = results.filter(function (r) { return !r.isCorrect; }).reduce(function (s, r) { return s + r.timeMs; }, 0);

    var summary = {
      total: total, correct: correct, percentCorrect: total > 0 ? Math.round((correct / total) * 1000) / 10 : 0,
      worthAttempting: worthAttempting, shouldHaveSkippedSooner: shouldHaveSkippedSooner,
      guessedAppropriately: guessedAppropriately, timeWastedMs: timeWastedMs, results: results
    };

    // record to history so it also feeds the dashboard's recommendation engine and progress trend
    var answersForScoring = {};
    state.test.questions.forEach(function (q, i) {
      var r = results[i];
      answersForScoring[q.id] = r ? { selectedIndex: r.selectedIndex, timeSpentMs: r.timeMs, flagged: false } : { selectedIndex: null, timeSpentMs: 0, flagged: false };
    });
    var scored = CCAT.scoring.scoreAttempt(state.test, answersForScoring);
    CCAT.storage.recordAttempt('recognition', state.test, scored, null);

    renderSummary(summary);
  }

  function renderSummary(summary) {
    var container = document.getElementById('recognition-content');
    U.clear(container);
    var wrap = U.el('div', { class: 'recognition-wrap' });
    wrap.appendChild(U.el('h2', { text: '18-Second Drill - results' }));
    wrap.appendChild(U.el('div', { class: 'score-hero', text: summary.correct + ' / ' + summary.total }));

    var grid = U.el('div', { class: 'stats-grid' }, [
      statBox('Worth attempting', summary.worthAttempting.length, 'answered deliberately and correct'),
      statBox('Should have skipped sooner', summary.shouldHaveSkippedSooner.length, 'wrong after 12s+ of dwelling'),
      statBox('Guessed appropriately', summary.guessedAppropriately.length, 'recognised fast and moved on'),
      statBox('Time wasted on wrong answers', (summary.timeWastedMs / 1000).toFixed(0) + 's', 'total time spent on questions you got wrong')
    ]);
    wrap.appendChild(grid);

    function listSection(title, items, note) {
      wrap.appendChild(U.el('h3', { text: title }));
      if (items.length === 0) { wrap.appendChild(U.el('p', { class: 'muted-note', text: 'None this round.' })); return; }
      var list = U.el('ul', { class: 'flag-list' });
      items.forEach(function (r) {
        list.appendChild(U.el('li', { text: (CCAT.CATEGORY_LABELS[r.category] || r.category) + ' — ' + (r.timeMs / 1000).toFixed(1) + 's — "' + String(r.question).replace(/\n/g, ' ').slice(0, 70) + '"' }));
      });
      wrap.appendChild(list);
    }
    listSection('Questions where dwelling cost you (should have skipped sooner)', summary.shouldHaveSkippedSooner);
    listSection('Good "guess and move" decisions', summary.guessedAppropriately);

    wrap.appendChild(U.el('div', { class: 'results-actions' }, [
      U.el('button', { class: 'btn btn-primary', text: 'Run it again', onclick: start }),
      U.el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: function () { CCAT.app.showView('view-menu'); } })
    ]));

    container.appendChild(wrap);
  }

  function statBox(label, value, sub) {
    var box = U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: String(value) }), U.el('div', { class: 'stat-label', text: label })]);
    if (sub) box.appendChild(U.el('div', { class: 'stat-sub', text: sub }));
    return box;
  }

  CCAT.recognitionDrill = { start: start };
})(typeof window !== 'undefined' ? window : global);
