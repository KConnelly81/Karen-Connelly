/* Mode entry points. The four multi-question modes (Full Test, Quick Drill,
   Category Drill, Speed Drill) all build a test via testBuilder and hand it
   to app.runTest with mode-specific config. Logic Training Mode is its own
   one-question-at-a-time loop with immediate feedback, implemented here. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  function startFullTest(seed) {
    var test = CCAT.testBuilder.buildTest({ numQuestions: 50, seed: seed || undefined });
    CCAT.app.runTest(test, {
      mode: 'full', overallTimeSeconds: 15 * 60, perQuestionTimeSeconds: null,
      allowPrevious: true, allowFlag: true, allowSkip: true, autoAdvanceOnExpire: false
    });
  }

  function startQuickDrill() {
    var test = CCAT.testBuilder.buildQuickDrill();
    CCAT.app.runTest(test, {
      mode: 'quick', overallTimeSeconds: null, perQuestionTimeSeconds: null,
      allowPrevious: true, allowFlag: true, allowSkip: true, autoAdvanceOnExpire: false
    });
  }

  function startCategoryDrill(category, count) {
    var test = CCAT.testBuilder.buildCategoryDrill(category, count);
    CCAT.app.runTest(test, {
      mode: 'category', overallTimeSeconds: null, perQuestionTimeSeconds: null,
      allowPrevious: true, allowFlag: true, allowSkip: true, autoAdvanceOnExpire: false,
      onlyCategory: category
    });
  }

  function startSpeedDrill() {
    var test = CCAT.testBuilder.buildSpeedDrill();
    CCAT.app.runTest(test, {
      mode: 'speed', overallTimeSeconds: null, perQuestionTimeSeconds: 18,
      allowPrevious: false, allowFlag: false, allowSkip: true, autoAdvanceOnExpire: true
    });
  }

  function startAdaptiveTraining() {
    var test = CCAT.testBuilder.buildAdaptiveTraining({ numQuestions: 20 });
    CCAT.app.runTest(test, {
      mode: 'adaptive', overallTimeSeconds: null, perQuestionTimeSeconds: null,
      allowPrevious: true, allowFlag: true, allowSkip: true, autoAdvanceOnExpire: false
    });
  }

  // ---------- Logic Training Mode ----------
  var logicTrainingState = { rng: null, patternFilter: null, current: null, answered: false };

  function startLogicTraining(patternFilter) {
    logicTrainingState.rng = new CCAT.RNG();
    logicTrainingState.patternFilter = patternFilter || null;
    CCAT.app.showView('view-logic-training');
    nextLogicQuestion();
  }

  function nextLogicQuestion() {
    var q = CCAT.testBuilder.buildSingleLogicQuestion(logicTrainingState.rng, logicTrainingState.patternFilter || undefined);
    logicTrainingState.current = q;
    logicTrainingState.answered = false;
    renderLogicTraining();
  }

  function renderLogicTraining() {
    var container = document.getElementById('logic-training-content');
    CCAT.ui.clear(container);
    var U = CCAT.ui;
    var q = logicTrainingState.current;
    if (!q) {
      container.appendChild(U.el('p', { text: 'Could not generate a question - please try again.' }));
      return;
    }
    var wrap = U.el('div', { class: 'logic-training-wrap' });
    wrap.appendChild(U.el('div', { class: 'review-header' }, [
      U.el('h2', { text: 'Logic Training' }),
      U.el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: function () { CCAT.app.showView('view-menu'); } })
    ]));
    wrap.appendChild(U.el('div', { class: 'badge', text: (CCAT.LOGIC_PATTERNS[q.subtype] || q.subtype) }));

    var card = U.el('div', { class: 'question-card' });
    var promptDiv = U.el('div', { class: 'q-prompt' });
    promptDiv.innerHTML = U.nl2br(q.prompt || '');
    card.appendChild(promptDiv);
    var qtext = U.el('div', { class: 'q-text' });
    qtext.innerHTML = U.nl2br(q.question);
    card.appendChild(qtext);

    var optionsDiv = U.el('div', { class: 'q-options' });
    var letters = ['A', 'B', 'C', 'D', 'E'];
    q.options.forEach(function (opt, i) {
      var btn = U.el('button', {
        class: 'option-btn',
        onclick: function () { handleLogicAnswer(i); }
      });
      btn.appendChild(U.el('span', { class: 'option-letter', text: letters[i] || String(i + 1) }));
      btn.appendChild(U.el('span', { class: 'option-content', text: opt }));
      optionsDiv.appendChild(btn);
    });
    card.appendChild(optionsDiv);
    wrap.appendChild(card);

    wrap.appendChild(U.el('div', { id: 'logic-feedback' }));

    container.appendChild(wrap);
  }

  function handleLogicAnswer(selectedIndex) {
    if (logicTrainingState.answered) return;
    logicTrainingState.answered = true;
    var q = logicTrainingState.current;
    var isCorrect = selectedIndex === q.correctIndex;

    var buttons = document.querySelectorAll('#logic-training-content .option-btn');
    buttons.forEach(function (btn, i) {
      btn.disabled = true;
      if (i === q.correctIndex) btn.classList.add('option-correct-highlight');
      else if (i === selectedIndex) btn.classList.add('option-wrong-highlight');
    });

    var U = CCAT.ui;
    var feedback = document.getElementById('logic-feedback');
    CCAT.ui.clear(feedback);
    feedback.appendChild(U.el('div', { class: 'badge ' + (isCorrect ? 'badge-correct' : 'badge-incorrect'), text: isCorrect ? 'Correct!' : 'Not quite' }));
    if (q.visual) {
      var visualDiv = U.el('div', { class: 'review-visual' });
      visualDiv.innerHTML = q.visual;
      feedback.appendChild(visualDiv);
    }
    var expl = U.el('div', { class: 'review-explanation' });
    expl.innerHTML = '<strong>Explanation:</strong> ' + U.escapeHtml(q.explanation);
    feedback.appendChild(expl);
    var fast = U.el('div', { class: 'review-fastmethod' });
    fast.innerHTML = '<strong>Fastest approach:</strong> ' + U.escapeHtml(q.fastMethod);
    feedback.appendChild(fast);

    feedback.appendChild(U.el('button', { class: 'btn btn-primary', text: 'Next Question →', onclick: nextLogicQuestion }));
  }

  CCAT.modes = {
    startFullTest: startFullTest,
    startQuickDrill: startQuickDrill,
    startCategoryDrill: startCategoryDrill,
    startSpeedDrill: startSpeedDrill,
    startLogicTraining: startLogicTraining,
    startAdaptiveTraining: startAdaptiveTraining
  };
})(typeof window !== 'undefined' ? window : global);
