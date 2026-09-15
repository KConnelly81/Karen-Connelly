/* Pure(ish) DOM rendering helpers. Functions here take data and a target
   element and render into it; state/flow control lives in main.js. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function nl2br(s) {
    return escapeHtml(s).replace(/\n/g, '<br>');
  }

  // ---------- Question navigator strip ----------
  function renderNavigator(container, questions, answers, currentIndex, onJump) {
    clear(container);
    questions.forEach(function (q, i) {
      var a = answers[q.id] || {};
      var stateClass = 'nav-unanswered';
      if (a.selectedIndex !== undefined && a.selectedIndex !== null) stateClass = 'nav-answered';
      if (a.flagged) stateClass += ' nav-flagged';
      if (i === currentIndex) stateClass += ' nav-current';
      var btn = el('button', {
        class: 'nav-dot ' + stateClass,
        text: String(i + 1),
        title: 'Question ' + (i + 1) + (a.flagged ? ' (flagged)' : ''),
        onclick: function () { onJump(i); }
      });
      container.appendChild(btn);
    });
  }

  // ---------- Single question rendering ----------
  function renderQuestion(refs, q, index, total, savedAnswer, onSelect) {
    document.getElementById('q-current').textContent = String(index + 1);
    document.getElementById('q-total').textContent = String(total);

    var catLabel = (CCAT.CATEGORY_LABELS && CCAT.CATEGORY_LABELS[q.bucket]) || q.category;
    refs.categoryBadge.textContent = catLabel;
    refs.difficultyBadge.textContent = (q.difficulty || '').toUpperCase();
    refs.difficultyBadge.className = 'badge badge-muted diff-' + (q.difficulty || '');

    clear(refs.prompt);
    if (q.prompt) {
      if (q.promptIsHtml) refs.prompt.innerHTML = q.prompt;
      else refs.prompt.innerHTML = nl2br(q.prompt);
      refs.prompt.hidden = false;
    } else {
      refs.prompt.hidden = true;
    }

    refs.text.innerHTML = nl2br(q.question);

    clear(refs.options);
    var opts = q.optionsHtml || q.options;
    var isHtmlOpt = !!q.optionsHtml;
    var letters = ['A', 'B', 'C', 'D', 'E'];
    opts.forEach(function (opt, i) {
      var selected = savedAnswer && savedAnswer.selectedIndex === i;
      var btn = el('button', {
        class: 'option-btn' + (selected ? ' option-selected' : '') + (isHtmlOpt ? ' option-visual' : ''),
        onclick: function () { onSelect(i); }
      });
      var letterSpan = el('span', { class: 'option-letter', text: letters[i] || String(i + 1) });
      btn.appendChild(letterSpan);
      var contentSpan = el('span', { class: 'option-content' });
      if (isHtmlOpt) contentSpan.innerHTML = opt; else contentSpan.textContent = opt;
      btn.appendChild(contentSpan);
      refs.options.appendChild(btn);
    });
  }

  // ---------- Results screen ----------
  function pct(n, d) { return d > 0 ? Math.round((n / d) * 100) : 0; }

  function topCategoryRow(cat, breakdown, timeBreakdown) {
    var c = breakdown[cat];
    if (!c || c.total === 0) return null;
    var avgTime = timeBreakdown && timeBreakdown[cat] ? timeBreakdown[cat] : 0;
    return el('tr', {}, [
      el('td', { text: CCAT.TOP_CATEGORY_LABELS[cat] || cat }),
      el('td', { text: c.correct + ' / ' + c.total }),
      el('td', { text: pct(c.correct, c.total) + '%' }),
      el('td', { text: avgTime.toFixed(1) + 's' })
    ]);
  }

  function renderResults(container, result, opts) {
    clear(container);
    var wrap = el('div', { class: 'results-wrap' });

    wrap.appendChild(el('h2', { text: 'RAW SCORE' }));
    wrap.appendChild(el('div', { class: 'score-hero', text: result.correct + ' / ' + result.total }));
    wrap.appendChild(el('div', { class: 'score-sub', text: result.percentCorrect + '% of all questions · ' + (result.accuracyOfAttempted === null ? '—' : result.accuracyOfAttempted + '%') + ' accuracy of attempted questions' }));

    var statsGrid = el('div', { class: 'stats-grid' }, [
      statBox('Attempted', result.attempted),
      statBox('Correct', result.correct),
      statBox('Incorrect', result.incorrect),
      statBox('Unanswered', result.unanswered),
      statBox('Accuracy of attempted', result.accuracyOfAttempted === null ? '—' : result.accuracyOfAttempted + '%'),
      statBox('Avg. time / question', result.avgTimeSec.toFixed(1) + 's')
    ]);
    if (typeof result.wallClockElapsedMs === 'number') {
      statsGrid.appendChild(statBox('Total test time (wall clock)', CCAT.util.fmtTime(result.wallClockElapsedMs / 1000)));
    }
    wrap.appendChild(statsGrid);

    wrap.appendChild(el('h3', { text: 'MARKS LOST' }));
    wrap.appendChild(el('div', { class: 'stats-grid' }, [
      statBox('Lost to incorrect answers', result.marksLostIncorrect),
      statBox('Lost to unanswered questions', result.marksLostUnanswered),
      statBox('Easiest category', result.easiestCategory ? (CCAT.CATEGORY_LABELS[result.easiestCategory] || result.easiestCategory) : '—'),
      statBox('Weakest category', result.weakestCategory ? (CCAT.CATEGORY_LABELS[result.weakestCategory] || result.weakestCategory) : '—')
    ]));

    wrap.appendChild(el('h3', { text: 'BY CATEGORY (official CCAT groups)' }));
    var topTable = el('table', { class: 'category-table' });
    topTable.appendChild(el('thead', {}, [el('tr', {}, [el('th', { text: 'Category' }), el('th', { text: 'Correct' }), el('th', { text: 'Score' }), el('th', { text: 'Avg. time' })])]));
    var topBody = el('tbody');
    CCAT.TOP_CATEGORY_ORDER.forEach(function (cat) {
      var row = topCategoryRow(cat, result.topCategoryBreakdown, result.avgTimeByTopCategory);
      if (row) topBody.appendChild(row);
    });
    topTable.appendChild(topBody);
    wrap.appendChild(topTable);

    var details = el('details', { class: 'detail-disclosure' });
    details.appendChild(el('summary', { text: 'Detailed subcategory breakdown' }));
    var table = el('table', { class: 'category-table' });
    var thead = el('tr', {}, [el('th', { text: 'Category' }), el('th', { text: 'Correct' }), el('th', { text: 'Score' }), el('th', { text: 'Avg. time' })]);
    table.appendChild(el('thead', {}, [thead]));
    var tbody = el('tbody');
    CCAT.CATEGORY_ORDER.forEach(function (cat) {
      var c = result.categoryBreakdown[cat];
      if (!c || c.total === 0) return;
      tbody.appendChild(el('tr', {}, [
        el('td', { text: CCAT.CATEGORY_LABELS[cat] }), el('td', { text: c.correct + ' / ' + c.total }),
        el('td', { text: pct(c.correct, c.total) + '%' }), el('td', { text: (result.avgTimeByCategory[cat] || 0).toFixed(1) + 's' })
      ]));
    });
    table.appendChild(tbody);
    details.appendChild(table);
    wrap.appendChild(details);

    function timeList(title, items, note) {
      if (!items || items.length === 0) return;
      wrap.appendChild(el('h3', { text: title }));
      if (note) wrap.appendChild(el('p', { class: 'muted-note', text: note }));
      var list = el('ul', { class: 'flag-list' });
      items.slice(0, 6).forEach(function (r) {
        list.appendChild(el('li', { text: (CCAT.CATEGORY_LABELS[r.category] || r.category) + ' — ' + (r.timeSpentMs / 1000).toFixed(1) + 's — "' + truncate(r.question, 70) + '"' }));
      });
      wrap.appendChild(list);
    }
    timeList('QUESTIONS I SHOULD PROBABLY HAVE SKIPPED', result.shouldHaveSkipped, 'Wrong, and took much longer than the pace needed to finish on time - a candidate for "guess and move on" next time.');
    timeList('QUESTIONS OVER 30 SECONDS', result.over30sQuestions);
    timeList('ANSWERED CORRECTLY IN UNDER 10 SECONDS', result.correctUnder10sQuestions, 'Good pace - these show what "on target" looks like for you.');

    wrap.appendChild(el('h3', { text: 'NEXT 30-MINUTE TRAINING PLAN' }));
    var plan = CCAT.dashboard.buildNext30MinPlan(result);
    var planList = el('div', { class: 'plan-item-list' });
    plan.forEach(function (item) {
      var row = el('div', { class: 'plan-item-row' });
      row.appendChild(el('span', { text: item.label }));
      row.appendChild(el('button', { class: 'btn btn-primary', text: 'Start', onclick: function () { opts.onStartPlanItem(item); } }));
      planList.appendChild(row);
    });
    wrap.appendChild(planList);

    var actions = el('div', { class: 'results-actions' }, [
      el('button', { class: 'btn btn-primary', text: 'Review Answers', onclick: opts.onReview }),
      el('button', { class: 'btn', text: 'Retake (new test)', onclick: opts.onRetake }),
      el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: opts.onMenu })
    ]);
    wrap.appendChild(actions);

    container.appendChild(wrap);
  }

  function truncate(s, n) { s = String(s).replace(/\n/g, ' '); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function statBox(label, value) { return el('div', { class: 'stat-box' }, [el('div', { class: 'stat-value', text: String(value) }), el('div', { class: 'stat-label', text: label })]); }

  // ---------- Review screen ----------
  function renderReview(container, perQuestionResults, opts) {
    clear(container);
    var wrap = el('div', { class: 'review-wrap' });
    wrap.appendChild(el('div', { class: 'review-header' }, [
      el('h2', { text: 'Review' }),
      el('button', { class: 'btn btn-ghost', text: 'Back to Results', onclick: opts.onBack })
    ]));

    perQuestionResults.forEach(function (r, i) {
      var card = el('div', { class: 'review-card ' + (r.attempted ? (r.isCorrect ? 'review-correct' : 'review-incorrect') : 'review-unanswered') });
      card.appendChild(el('div', { class: 'review-meta' }, [
        el('span', { class: 'badge', text: 'Q' + (i + 1) }),
        el('span', { class: 'badge', text: CCAT.CATEGORY_LABELS[r.category] || r.category }),
        el('span', { class: 'badge badge-muted', text: (r.difficulty || '').toUpperCase() }),
        el('span', { class: 'badge badge-muted', text: (r.timeSpentMs / 1000).toFixed(1) + 's' }),
        el('span', { class: 'badge ' + (r.attempted ? (r.isCorrect ? 'badge-correct' : 'badge-incorrect') : 'badge-muted'), text: r.attempted ? (r.isCorrect ? 'Correct' : 'Incorrect') : 'Unanswered' })
      ]));
      if (r.prompt) {
        var promptDiv = el('div', { class: 'q-prompt' });
        promptDiv.innerHTML = r.promptIsHtml ? r.prompt : nl2br(r.prompt);
        card.appendChild(promptDiv);
      }
      var qtext = el('div', { class: 'q-text' }); qtext.innerHTML = nl2br(r.question);
      card.appendChild(qtext);

      var opts2 = r.optionsHtml || r.options;
      var isHtmlOpt = !!r.optionsHtml;
      var letters = ['A', 'B', 'C', 'D', 'E'];
      var optList = el('div', { class: 'q-options review-options' });
      opts2.forEach(function (opt, i2) {
        var cls = 'option-btn review-static';
        if (i2 === r.correctIndex) cls += ' option-correct-highlight';
        if (r.selectedIndex === i2 && i2 !== r.correctIndex) cls += ' option-wrong-highlight';
        var b = el('div', { class: cls });
        b.appendChild(el('span', { class: 'option-letter', text: letters[i2] || String(i2 + 1) }));
        var cSpan = el('span', { class: 'option-content' });
        if (isHtmlOpt) cSpan.innerHTML = opt; else cSpan.textContent = opt;
        b.appendChild(cSpan);
        if (i2 === r.correctIndex) b.appendChild(el('span', { class: 'tag-correct', text: 'Correct answer' }));
        else if (r.selectedIndex === i2) b.appendChild(el('span', { class: 'tag-wrong', text: 'Your answer' }));
        optList.appendChild(b);
      });
      card.appendChild(optList);

      if (r.visual) {
        var visualDiv = el('div', { class: 'review-visual' });
        visualDiv.innerHTML = r.visual;
        card.appendChild(visualDiv);
      }

      var correctAnswerText = r.optionsHtml ? '(the option outlined in green above)' : r.options[r.correctIndex];
      var metaGrid = el('div', { class: 'feedback-meta-grid' }, [
        el('div', { class: 'stat-box' }, [el('div', { class: 'stat-value', text: correctAnswerText }), el('div', { class: 'stat-label', text: 'CORRECT ANSWER' })]),
        el('div', { class: 'stat-box' }, [el('div', { class: 'stat-value', text: (r.timeSpentMs / 1000).toFixed(1) + 's' }), el('div', { class: 'stat-label', text: 'YOUR TIME' })]),
        el('div', { class: 'stat-box' }, [el('div', { class: 'stat-value', text: (r.targetTimeSec || '—') + 's' }), el('div', { class: 'stat-label', text: 'TARGET TIME' })])
      ]);
      card.appendChild(metaGrid);

      var expl = el('div', { class: 'review-explanation' });
      expl.innerHTML = '<strong>WHY:</strong> ' + escapeHtml(r.explanation);
      card.appendChild(expl);

      if (r.fastMethod) {
        var fast = el('div', { class: 'review-fastmethod' });
        fast.innerHTML = '<strong>FASTEST WAY TO SOLVE THIS:</strong> ' + escapeHtml(r.fastMethod);
        card.appendChild(fast);
      }

      wrap.appendChild(card);
    });

    container.appendChild(wrap);
  }

  // ---------- Progress / history screen ----------
  function sparkline(points, width, height) {
    width = width || 220; height = height || 40;
    if (points.length < 2) return '<svg width="' + width + '" height="' + height + '"></svg>';
    var max = 100, min = 0;
    var stepX = width / (points.length - 1);
    var coords = points.map(function (p, i) {
      var x = i * stepX;
      var y = height - ((p - min) / (max - min)) * height;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><polyline points="' + coords + '" fill="none" stroke="#4f46e5" stroke-width="2"/></svg>';
  }

  function renderProgress(container, stats, opts) {
    clear(container);
    var wrap = el('div', { class: 'progress-wrap' });
    wrap.appendChild(el('div', { class: 'review-header' }, [
      el('h2', { text: 'Progress' }),
      el('button', { class: 'btn btn-ghost', text: 'Back to Menu', onclick: opts.onBack })
    ]));

    if (stats.count === 0) {
      wrap.appendChild(el('p', { text: 'No attempts recorded yet - take a Full Test to start tracking progress.' }));
      container.appendChild(wrap);
      return;
    }

    var statsGrid = el('div', { class: 'stats-grid' }, [
      statBox('Best score', stats.best.correct + '/' + stats.best.total + ' (' + stats.best.percentCorrect + '%)'),
      statBox('Latest score', stats.latest.correct + '/' + stats.latest.total + ' (' + stats.latest.percentCorrect + '%)'),
      statBox('Avg of last 5', stats.avgLastFive + '%'),
      statBox('Attempts recorded', stats.count)
    ]);
    wrap.appendChild(statsGrid);

    wrap.appendChild(el('h3', { text: 'Score trend (most recent attempts)' }));
    var sparkDiv = el('div', { class: 'sparkline' });
    sparkDiv.innerHTML = sparkline(stats.trend.map(function (t) { return t.percentCorrect; }));
    wrap.appendChild(sparkDiv);

    wrap.appendChild(el('h3', { text: 'Attempt history' }));
    var table = el('table', { class: 'category-table' });
    var head = el('tr', {}, ['Attempt', 'Score', 'Logic', 'Maths', 'Verbal', 'Spatial', 'Date'].map(function (h) { return el('th', { text: h }); }));
    table.appendChild(el('thead', {}, [head]));
    var body = el('tbody');
    var history = CCAT.storage.loadHistory().filter(function (r) { return r.mode === 'full'; });
    history.slice().reverse().slice(0, 30).forEach(function (r, idx) {
      function catCell(cat) {
        var c = r.categoryScores[cat];
        return c ? (c.correct + '/' + c.total) : '—';
      }
      body.appendChild(el('tr', {}, [
        el('td', { text: '#' + (history.length - idx) }),
        el('td', { text: r.correct + '/' + r.total + ' (' + r.percentCorrect + '%)' }),
        el('td', { text: catCell('logic') }),
        el('td', { text: catCell('math') }),
        el('td', { text: catCell('verbal') }),
        el('td', { text: catCell('spatial') }),
        el('td', { text: new Date(r.date).toLocaleString() })
      ]));
    });
    table.appendChild(body);
    wrap.appendChild(table);

    wrap.appendChild(el('h3', { text: 'Category trend' }));
    var catTrendDiv = el('div', { class: 'category-trend-grid' });
    CCAT.CATEGORY_ORDER.forEach(function (cat) {
      var pts = stats.categoryTrend[cat];
      if (!pts || pts.length === 0) return;
      var box = el('div', { class: 'trend-box' });
      box.appendChild(el('div', { class: 'trend-label', text: CCAT.CATEGORY_LABELS[cat] }));
      var sparkBox = el('div');
      sparkBox.innerHTML = sparkline(pts.map(function (p) { return p.pct; }), 150, 32);
      box.appendChild(sparkBox);
      box.appendChild(el('div', { class: 'trend-latest', text: 'Latest: ' + pts[pts.length - 1].pct + '%' }));
      catTrendDiv.appendChild(box);
    });
    wrap.appendChild(catTrendDiv);

    wrap.appendChild(el('button', { class: 'btn btn-ghost', text: 'Clear history', onclick: function () { if (confirm('Clear all saved progress? This cannot be undone.')) { CCAT.storage.clearHistory(); opts.onBack(); } } }));

    container.appendChild(wrap);
  }

  CCAT.ui = {
    el: el, clear: clear, escapeHtml: escapeHtml, nl2br: nl2br,
    renderNavigator: renderNavigator, renderQuestion: renderQuestion,
    renderResults: renderResults, renderReview: renderReview, renderProgress: renderProgress
  };
})(typeof window !== 'undefined' ? window : global);
