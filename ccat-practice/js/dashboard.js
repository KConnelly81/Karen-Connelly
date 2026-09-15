/* The 48-hour prep dashboard: current/best/target score, countdown to the real test,
   last-5 scores, a recommendation engine that weighs BOTH accuracy and time cost (not just
   "your lowest %"), and a study-plan checklist that reacts to time remaining and whether
   recent performance is trending up or down. Pure render/compute module - main.js wires the
   buttons this produces to actual mode launches. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.ui;

  var MS_PER_HOUR = 3600000;

  function getExamDate() {
    var iso = CCAT.storage.getExamDateTime();
    if (!iso) return null;
    var d = new Date(iso);
    return isNaN(d.getTime()) ? null : d;
  }

  function hoursUntilExam() {
    var d = getExamDate();
    if (!d) return null;
    return (d.getTime() - Date.now()) / MS_PER_HOUR;
  }

  function fmtCountdown(hours) {
    if (hours === null) return 'not set';
    if (hours <= 0) return 'now / already started';
    var h = Math.floor(hours);
    var m = Math.round((hours - h) * 60);
    if (m === 60) { h++; m = 0; }
    return h + 'h ' + (m < 10 ? '0' + m : m) + 'm';
  }

  // ---------------- Recommendation engine (accuracy AND time cost) ----------------
  // Aggregates recent scored attempts' per-family stats, then scores each family by BOTH how
  // many marks it is costing (accuracy gap x how often that family appears in a real test) AND
  // whether time spent on it is disproportionate to the payoff - producing genuinely different
  // advice for "you're just getting these wrong" vs "you're burning time you don't have".
  function aggregateFamilyStats(records) {
    var agg = {}; // familyKey -> {correct, total, timeMs}
    records.forEach(function (r) {
      Object.keys(r.subtypeScores || {}).forEach(function (key) {
        var s = r.subtypeScores[key];
        if (!agg[key]) agg[key] = { correct: 0, total: 0, timeMs: 0 };
        agg[key].correct += s.correct; agg[key].total += s.total;
        agg[key].timeMs += (typeof s.timeMs === 'number' ? s.timeMs : (s.avgTimeSec || 0) * s.total * 1000);
      });
    });
    return agg;
  }

  function typicalQuestionCountForBucket(bucket) {
    var r = CCAT.testBuilder.DEFAULT_CATEGORY_RANGES[bucket];
    return r ? (r[0] + r[1]) / 2 : 6;
  }

  function computeRecommendations(maxCount) {
    var history = CCAT.storage.loadHistory().filter(function (r) { return r.subtypeScores && Object.keys(r.subtypeScores).length > 0; });
    if (history.length === 0) return { ready: false, items: [] };
    var recent = history.slice(-8);
    var agg = aggregateFamilyStats(recent);

    // Shrink each family's accuracy toward the overall mean, weighted by how few questions of
    // that family we've actually seen - otherwise a family with just 2-3 attempts can show a
    // wildly noisy 0%/100% purely by chance and wrongly outrank a genuinely weak area that
    // simply has a bigger, more reliable sample.
    var overallCorrect = 0, overallTotal = 0;
    Object.keys(agg).forEach(function (k) { overallCorrect += agg[k].correct; overallTotal += agg[k].total; });
    var overallAccuracy = overallTotal > 0 ? overallCorrect / overallTotal : 0.5;
    var SHRINKAGE_WEIGHT = 6;

    var scored = Object.keys(agg).filter(function (k) { return agg[k].total >= 4; }).map(function (key) {
      var fam = CCAT.familyById[key];
      var bucket = fam ? fam.bucket : 'math';
      var label = fam ? fam.label : key;
      var a = agg[key];
      var rawAccuracy = a.correct / a.total;
      var accuracy = (a.correct + SHRINKAGE_WEIGHT * overallAccuracy) / (a.total + SHRINKAGE_WEIGHT);
      var avgTimeSec = a.timeMs / a.total / 1000;
      var target = CCAT.targetTimeFor(bucket, 'moderate');
      var typicalCount = typicalQuestionCountForBucket(bucket);
      var marksLostLow = Math.max(0, Math.round((1 - accuracy) * typicalCount - 1));
      var marksLostHigh = Math.max(marksLostLow + 1, Math.round((1 - accuracy) * typicalCount + 1));
      var isPacingIssue = avgTimeSec > target * 1.35 && accuracy < 0.75;
      var isAccuracyIssue = accuracy < 0.7;
      // opportunity score: weight accuracy gap heavily, add a bonus when pacing is also broken,
      // and a small confidence bonus for larger samples so a well-established weakness outranks
      // a small, noisier sample with a similar raw score.
      var confidenceBonus = 1 + Math.min(a.total, 20) / 40;
      var opportunity = ((1 - accuracy) * typicalCount + (isPacingIssue ? 2 : 0)) * confidenceBonus;
      return {
        key: key, label: label, bucket: bucket, accuracy: accuracy, avgTimeSec: avgTimeSec, target: target,
        marksLostLow: marksLostLow, marksLostHigh: marksLostHigh, isPacingIssue: isPacingIssue, isAccuracyIssue: isAccuracyIssue,
        opportunity: opportunity, sampleSize: a.total
      };
    }).filter(function (s) { return s.isAccuracyIssue || s.isPacingIssue; })
      .sort(function (a, b) { return b.opportunity - a.opportunity; });

    var items = scored.slice(0, maxCount || 2).map(function (s) {
      var text;
      if (s.isPacingIssue && s.isAccuracyIssue) {
        text = 'Your highest opportunity right now is ' + s.label.toLowerCase() + '. You are getting only ' + Math.round(s.accuracy * 100) + '% right AND averaging ' + s.avgTimeSec.toFixed(0) + 's per question (target: ' + s.target + 's) - you are losing approximately ' + s.marksLostLow + '–' + s.marksLostHigh + ' potential marks here, partly to wrong answers and partly to slow pacing. Practise rapid skip/guess decisions on the hard ones instead of grinding them out.';
      } else if (s.isPacingIssue) {
        text = 'You are spending too long on ' + s.label.toLowerCase() + ' (averaging ' + s.avgTimeSec.toFixed(0) + 's vs a ' + s.target + 's target) without the accuracy to justify it. Practise rapid skip/guess decisions here rather than pushing through.';
      } else {
        text = 'Your highest opportunity right now is ' + s.label.toLowerCase() + '. You are only getting ' + Math.round(s.accuracy * 100) + '% of these right, which is costing you approximately ' + s.marksLostLow + '–' + s.marksLostHigh + ' potential marks on a full test.';
      }
      return { text: text, family: s };
    });

    return { ready: true, items: items };
  }

  // ---------------- 48-hour study plan ----------------
  function countAttemptsSince(history, sinceTime, modes) {
    return history.filter(function (r) {
      return new Date(r.date).getTime() >= sinceTime && (!modes || modes.indexOf(r.mode) !== -1);
    }).length;
  }

  function computeStudyPlan() {
    var examDate = getExamDate();
    var now = Date.now();
    var history = CCAT.storage.loadHistory();
    var fullHistory = history.filter(function (r) { return r.mode === 'full'; });

    // falling-performance guard: compare the last two FULL simulations
    var fallingPerformance = false;
    if (fullHistory.length >= 2) {
      var last = fullHistory[fullHistory.length - 1], prev = fullHistory[fullHistory.length - 2];
      if (last.percentCorrect < prev.percentCorrect - 3) fallingPerformance = true;
    }

    var windowStart = examDate ? examDate.getTime() - 48 * MS_PER_HOUR : now - 1;
    var day2Start = examDate ? examDate.getTime() - 24 * MS_PER_HOUR : now + MS_PER_HOUR;
    var finalHoursStart = examDate ? examDate.getTime() - 4 * MS_PER_HOUR : now + 2 * MS_PER_HOUR;

    var hLeft = hoursUntilExam();
    var currentPhase = hLeft === null ? 'day1' : (hLeft > 24 ? 'day1' : (hLeft > 4 ? 'day2' : 'final'));

    function step(label, mode, sinceTime, modes, needed) {
      var done = countAttemptsSince(history, sinceTime, modes) >= (needed || 1);
      return { label: label, mode: mode, done: done };
    }

    var day1 = {
      name: 'DAY 1', active: currentPhase === 'day1',
      steps: [
        step('Baseline (Full Test)', 'full', windowStart, ['full'], 1),
        step('Targeted training (weakest area)', 'trainme', windowStart, ['trainme', 'adaptive'], 1),
        step('Short break', null, windowStart, [], 0),
        step('Targeted training (second weak area)', 'trainme', windowStart, ['trainme', 'adaptive'], 2),
        step('Full simulation', 'full', windowStart, ['full'], (fullHistory.length > 0 ? 2 : 1)),
        step('Review mistakes', 'review', windowStart, [], 0)
      ]
    };
    var day2 = {
      name: 'DAY 2', active: currentPhase === 'day2',
      steps: [
        step('Warm-up (Quick Drill)', 'quick', day2Start, ['quick'], 1),
        step('Weak-area drills (Adaptive Training)', 'adaptive', day2Start, ['adaptive', 'trainme'], 1),
        step('Full simulation', 'full', day2Start, ['full'], 1),
        step('Review', 'review', day2Start, [], 0),
        step('Final light practice', 'quick', day2Start, ['quick', 'trainme'], 2)
      ]
    };
    var final = {
      name: 'FINAL HOURS', active: currentPhase === 'final',
      steps: [
        { label: 'No marathon testing', mode: null, done: true },
        step('Short warm-up only (Quick Drill, 10Q)', 'quick', finalHoursStart, ['quick'], 1),
        { label: 'Focus on pacing and confidence, not new content', mode: null, done: true }
      ]
    };

    var warning = null;
    if (fallingPerformance && currentPhase !== 'final') {
      warning = 'Your last two full simulations dipped rather than improved. Don’t stack another full test back-to-back - switch to Adaptive Training or Train Me on your weakest area, then attempt a full simulation once you feel sharper.';
    }

    return { phases: [day1, day2, final], currentPhase: currentPhase, warning: warning, hoursUntilExam: hLeft };
  }

  // ---------------- Rendering ----------------
  function scoreLine(record) {
    if (!record) return '—';
    return record.correct + '/' + record.total + ' (' + record.percentCorrect + '%)';
  }

  function render(container, callbacks) {
    U.clear(container);
    var stats = CCAT.storage.computeStats('full');
    var target = CCAT.storage.getTargetScore();
    var examIso = CCAT.storage.getExamDateTime();
    var hLeft = hoursUntilExam();

    var wrap = U.el('div', { class: 'dashboard-wrap' });

    wrap.appendChild(U.el('div', { class: 'dashboard-title', text: 'CCAT 48-HOUR PREP' }));

    var heroGrid = U.el('div', { class: 'stats-grid dashboard-hero' }, [
      U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: stats.latest ? scoreLine(stats.latest) : '—' }), U.el('div', { class: 'stat-label', text: 'CURRENT SCORE' })]),
      U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: stats.best ? scoreLine(stats.best) : '—' }), U.el('div', { class: 'stat-label', text: 'BEST SCORE' })]),
      U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: target + ' / 50' }), U.el('div', { class: 'stat-label', text: 'TARGET SCORE' })]),
      U.el('div', { class: 'stat-box' }, [U.el('div', { class: 'stat-value', text: fmtCountdown(hLeft) }), U.el('div', { class: 'stat-label', text: 'TIME UNTIL TEST' })])
    ]);
    wrap.appendChild(heroGrid);

    // settings row: exam date/time + target score, editable inline
    var settingsRow = U.el('div', { class: 'dashboard-settings' });
    var examLabel = U.el('label', { class: 'seed-label', text: 'Exam date & time' });
    var examInput = U.el('input', { type: 'datetime-local', id: 'exam-datetime-input' });
    if (examIso) { var d = new Date(examIso); examInput.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
    examInput.addEventListener('change', function () {
      if (examInput.value) { CCAT.storage.setExamDateTime(new Date(examInput.value).toISOString()); callbacks.onRefresh(); }
    });
    examLabel.appendChild(examInput);
    settingsRow.appendChild(examLabel);

    var targetLabel = U.el('label', { class: 'seed-label', text: 'Target score' });
    var targetInput = U.el('input', { type: 'number', min: '0', max: '50', value: String(target) });
    targetInput.addEventListener('change', function () {
      var v = parseInt(targetInput.value, 10);
      if (!isNaN(v)) { CCAT.storage.setTargetScore(v); callbacks.onRefresh(); }
    });
    targetLabel.appendChild(targetInput);
    settingsRow.appendChild(targetLabel);
    wrap.appendChild(settingsRow);

    // last 5 scores
    wrap.appendChild(U.el('h3', { text: 'LAST 5 SCORES' }));
    var lastFive = stats.trend.slice(-5);
    if (lastFive.length === 0) {
      wrap.appendChild(U.el('p', { class: 'muted-note', text: 'No full-test attempts recorded yet.' }));
    } else {
      var lastFiveRow = U.el('div', { class: 'last-five-row' });
      lastFive.forEach(function (t) {
        lastFiveRow.appendChild(U.el('div', { class: 'last-five-pill', text: t.correct + '/' + t.total }));
      });
      wrap.appendChild(lastFiveRow);
    }

    // recommendation engine
    wrap.appendChild(U.el('h3', { text: 'WHAT TO PRACTISE NEXT' }));
    var rec = computeRecommendations(2);
    if (!rec.ready) {
      wrap.appendChild(U.el('p', { class: 'muted-note', text: 'Take a Quick Drill, Category Drill, or Full Test first - recommendations need at least a couple of attempts to identify real patterns (rather than guessing from one lucky or unlucky question).' }));
    } else if (rec.items.length === 0) {
      wrap.appendChild(U.el('p', { class: 'muted-note', text: 'No single family stands out as a big opportunity right now - your accuracy and pacing are fairly even across areas. Use Adaptive Training or a Full Simulation to keep sharpening broadly.' }));
    } else {
      rec.items.forEach(function (item) {
        var box = U.el('div', { class: 'recommendation-box' });
        box.appendChild(U.el('p', { text: item.text }));
        box.appendChild(U.el('button', { class: 'btn btn-primary', text: 'Train this now →', onclick: function () { callbacks.onTrainFamily(item.family.key); } }));
        wrap.appendChild(box);
      });
    }

    // 48-hour study plan
    wrap.appendChild(U.el('h3', { text: '48-HOUR STUDY PLAN' }));
    var plan = computeStudyPlan();
    if (plan.warning) {
      wrap.appendChild(U.el('div', { class: 'plan-warning', text: plan.warning }));
    }
    plan.phases.forEach(function (phase) {
      var phaseBox = U.el('div', { class: 'plan-phase' + (phase.active ? ' plan-phase-active' : '') });
      phaseBox.appendChild(U.el('div', { class: 'plan-phase-title', text: phase.name + (phase.active ? '  (current)' : '') }));
      var list = U.el('ul', { class: 'plan-step-list' });
      phase.steps.forEach(function (s) {
        var li = U.el('li', { class: s.done ? 'plan-step-done' : 'plan-step-pending' });
        li.appendChild(U.el('span', { text: (s.done ? '✓ ' : '○ ') + s.label }));
        list.appendChild(li);
      });
      phaseBox.appendChild(list);
      wrap.appendChild(phaseBox);
    });

    container.appendChild(wrap);
  }

  // ---------------- Next 30-minute plan (built from ONE test's own results, right after it) ----------------
  function topicIdForFamily(familyKey) {
    var match = CCAT.TRAIN_TOPICS.filter(function (t) { return t.families.indexOf(familyKey) !== -1; });
    return match.length > 0 ? match[0].id : null;
  }

  function buildNext30MinPlan(result) {
    var subtypeRows = Object.keys(result.subtypeBreakdown || {}).map(function (key) {
      var row = result.subtypeBreakdown[key];
      var fam = CCAT.familyById[key];
      return { key: key, label: fam ? fam.label : key, bucket: fam ? fam.bucket : 'math', correct: row.correct, total: row.total, timeMs: row.timeMs };
    }).filter(function (r) { return r.total >= 2; });

    var weakest = subtypeRows.slice().sort(function (a, b) { return (a.correct / a.total) - (b.correct / b.total); }).slice(0, 2);

    var plan = [];
    weakest.forEach(function (w, i) {
      var topicId = topicIdForFamily(w.key);
      plan.push({ minutes: 10, label: (i === 0 ? '10 min' : '10 min') + ' ' + w.label.toLowerCase(), topicId: topicId, type: 'trainme' });
    });

    // pacing offender: the top-level category with the worst overrun vs target, if any
    var worstPacingCat = null, worstOverrun = 1.2;
    Object.keys(result.categoryBreakdown || {}).forEach(function (cat) {
      var row = result.categoryBreakdown[cat];
      if (row.total < 2) return;
      var avgSec = row.timeMs / row.total / 1000;
      var target = CCAT.targetTimeFor(cat, 'moderate');
      var overrun = avgSec / target;
      if (overrun > worstOverrun) { worstOverrun = overrun; worstPacingCat = cat; }
    });
    if (worstPacingCat) {
      plan.push({ minutes: 5, label: '5 min ' + (CCAT.CATEGORY_LABELS[worstPacingCat] || worstPacingCat).toLowerCase() + ' pacing (shortcuts + rapid skip/guess)', topicId: null, type: 'trainme-bucket', bucket: worstPacingCat });
    } else {
      plan.push({ minutes: 5, label: '5 min percentage/averages shortcuts refresh', topicId: 'percentages', type: 'trainme' });
    }
    plan.push({ minutes: 5, label: '5 min 18-Second Drill (pacing reinforcement)', topicId: null, type: 'recognition' });

    return plan;
  }

  CCAT.dashboard = {
    render: render,
    computeRecommendations: computeRecommendations,
    computeStudyPlan: computeStudyPlan,
    buildNext30MinPlan: buildNext30MinPlan,
    hoursUntilExam: hoursUntilExam
  };
})(typeof window !== 'undefined' ? window : global);
