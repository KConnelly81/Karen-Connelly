/* Logic question generator: categorical syllogisms, conditional reasoning,
   and ordering/sequencing puzzles. Every question is derived from a finite
   model built with js/engine.js, so "must be true / could be true / cannot
   be true" verdicts are exact, not guessed. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var E = CCAT.logicEngine;
  var D = CCAT.data;

  function svgEl(w, h, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" xmlns="http://www.w3.org/2000/svg" font-family="inherit">' + inner + '</svg>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  // ---------- text rendering for categorical statements ----------
  function catText(stmt, categories) {
    var subj = categories[stmt.subj], pred = categories[stmt.pred];
    if (stmt.type === 'all') return 'All ' + subj + ' are ' + pred + '.';
    if (stmt.type === 'no') return 'No ' + subj + ' are ' + pred + '.';
    if (stmt.type === 'some') return 'Some ' + subj + ' are ' + pred + '.';
    if (stmt.type === 'somenot') return 'Some ' + subj + ' are not ' + pred + '.';
  }

  function allPairCandidates(n) {
    // ordered pairs (subj, pred), subj != pred
    var pairs = [];
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (i !== j) pairs.push([i, j]);
    return pairs;
  }

  var STMT_TYPES = ['all', 'no', 'some', 'somenot'];

  function buildCandidateStatements(n) {
    var out = [];
    allPairCandidates(n).forEach(function (pair) {
      STMT_TYPES.forEach(function (t) { out.push({ type: t, subj: pair[0], pred: pair[1] }); });
    });
    return out;
  }

  // ---------- visual diagram (rectangle-in-rectangle Venn, matches spec's ASCII style) ----------
  function relationBetween(model, validModels, subjIdx, predIdx) {
    var allNecessary = E.classifyCategoricalStatement(model, validModels, { type: 'all', subj: subjIdx, pred: predIdx }).verdict === E.NECESSARY;
    var allReverseNecessary = E.classifyCategoricalStatement(model, validModels, { type: 'all', subj: predIdx, pred: subjIdx }).verdict === E.NECESSARY;
    var noNecessary = E.classifyCategoricalStatement(model, validModels, { type: 'no', subj: subjIdx, pred: predIdx }).verdict === E.NECESSARY;
    var someNecessary = E.classifyCategoricalStatement(model, validModels, { type: 'some', subj: subjIdx, pred: predIdx }).verdict === E.NECESSARY;
    var someNotNecessary = E.classifyCategoricalStatement(model, validModels, { type: 'somenot', subj: subjIdx, pred: predIdx }).verdict === E.NECESSARY;
    if (allNecessary && allReverseNecessary) return 'identical';
    if (allNecessary) return 'subset'; // subj fully inside pred
    if (allReverseNecessary) return 'superset'; // pred fully inside subj
    if (noNecessary) return 'disjoint';
    if (someNecessary && someNotNecessary) return 'overlap'; // guaranteed partial overlap
    return 'undetermined';
  }

  function vennSVG(subjLabel, predLabel, relation) {
    var w = 320, h = 170;
    var subj = esc(subjLabel), pred = esc(predLabel);
    var body;
    if (relation === 'subset') {
      body = '<rect x="10" y="10" width="300" height="150" rx="10" fill="#eef2ff" stroke="#6366f1" stroke-width="2"/>' +
        '<text x="20" y="28" font-size="13" fill="#4338ca">' + pred + '</text>' +
        '<rect x="70" y="55" width="180" height="90" rx="8" fill="#fff" stroke="#4f46e5" stroke-width="2"/>' +
        '<text x="90" y="105" font-size="13" fill="#1e1b4b">' + subj + '</text>';
    } else if (relation === 'superset') {
      body = '<rect x="10" y="10" width="300" height="150" rx="10" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/>' +
        '<text x="20" y="28" font-size="13" fill="#9a3412">' + subj + '</text>' +
        '<rect x="70" y="55" width="180" height="90" rx="8" fill="#fff" stroke="#c2410c" stroke-width="2"/>' +
        '<text x="90" y="105" font-size="13" fill="#7c2d12">' + pred + '</text>';
    } else if (relation === 'identical') {
      body = '<rect x="40" y="30" width="240" height="110" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>' +
        '<text x="70" y="90" font-size="13" fill="#064e3b">' + subj + ' = ' + pred + '</text>';
    } else if (relation === 'disjoint') {
      body = '<rect x="10" y="35" width="130" height="100" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>' +
        '<text x="25" y="90" font-size="13" fill="#7f1d1d">' + subj + '</text>' +
        '<rect x="180" y="35" width="130" height="100" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="195" y="90" font-size="13" fill="#1e3a8a">' + pred + '</text>';
    } else if (relation === 'overlap') {
      body = '<rect x="10" y="35" width="180" height="100" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="2" fill-opacity="0.55"/>' +
        '<rect x="130" y="35" width="180" height="100" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2" fill-opacity="0.55"/>' +
        '<text x="25" y="60" font-size="13" fill="#7f1d1d">' + subj + '</text>' +
        '<text x="230" y="60" font-size="13" fill="#1e3a8a">' + pred + '</text>' +
        '<text x="150" y="95" font-size="11" fill="#374151">overlap guaranteed</text>';
    } else {
      body = '<rect x="10" y="35" width="170" height="100" rx="8" fill="#f9fafb" stroke="#9ca3af" stroke-width="2" stroke-dasharray="5,4"/>' +
        '<rect x="140" y="35" width="170" height="100" rx="8" fill="#f9fafb" stroke="#9ca3af" stroke-width="2" stroke-dasharray="5,4" fill-opacity="0.6"/>' +
        '<text x="25" y="60" font-size="13" fill="#374151">' + subj + '</text>' +
        '<text x="220" y="60" font-size="13" fill="#374151">' + pred + '</text>' +
        '<text x="55" y="150" font-size="11" fill="#6b7280">exact overlap not determined by the premises</text>';
    }
    return svgEl(w, h, body);
  }

  var VERDICT_NOTE = {
    subset: 'every member of the first group is guaranteed to be in the second',
    superset: 'every member of the second group is guaranteed to be in the first',
    identical: 'the two groups are guaranteed to contain exactly the same members',
    disjoint: 'the two groups are guaranteed to share no members',
    overlap: 'the two groups are guaranteed to overlap partially, with each also having members outside the other',
    undetermined: 'the premises do not fix how much (if at all) the two groups overlap'
  };

  // ---------- 1. Categorical syllogism generator ----------
  var QUESTION_MODES = ['mustbetrue', 'cannotbetrue', 'couldbetrue', 'notfollow', 'sufficiency'];

  function genSyllogism(rng, difficulty) {
    for (var attempt = 0; attempt < 40; attempt++) {
      var n = difficulty === 'easy' ? 2 : (rng.bool(0.75) ? 3 : 2);
      var catNames = rng.sample(D.syllogismNouns, n);
      var model = E.buildCategoricalModel(catNames);

      var premises = [];
      if (n === 2) {
        premises.push({ type: rng.pick(difficulty === 'easy' ? ['all', 'no'] : STMT_TYPES), subj: 0, pred: 1 });
      } else {
        // classic 3-term chain via a shared middle term: premise1 links cat0-cat1, premise2 links cat1-cat2
        var types = difficulty === 'difficult' ? STMT_TYPES : (difficulty === 'easy' ? ['all', 'no'] : ['all', 'no', 'some']);
        premises.push({ type: rng.pick(types), subj: 0, pred: 1 });
        premises.push({ type: rng.pick(types), subj: 1, pred: 2 });
        if (difficulty === 'difficult' && rng.bool(0.35)) {
          premises.push({ type: rng.pick(STMT_TYPES), subj: 0, pred: 2 });
        }
      }

      var built = E.categoricalConstraintsFromPremises(model, premises);
      if (built.validModels.length === 0) continue; // contradictory premises, retry

      var candidates = buildCandidateStatements(n).filter(function (c) {
        // exclude candidates that are a trivial restatement of a premise - either the exact
        // premise, or (since "No A are B" and "Some A are B" are symmetric in meaning) its converse
        return !premises.some(function (p) {
          var exact = p.type === c.type && p.subj === c.subj && p.pred === c.pred;
          var symmetricType = (p.type === 'no' || p.type === 'some');
          var converse = symmetricType && p.type === c.type && p.subj === c.pred && p.pred === c.subj;
          return exact || converse;
        });
      });

      var classified = candidates.map(function (c) {
        return { stmt: c, text: catText(c, catNames), verdict: E.classifyCategoricalStatement(model, built.validModels, c).verdict };
      });
      // dedupe by text
      var seenText = {};
      classified = classified.filter(function (c) { if (seenText[c.text]) return false; seenText[c.text] = true; return true; });

      var necessary = classified.filter(function (c) { return c.verdict === E.NECESSARY; });
      var impossible = classified.filter(function (c) { return c.verdict === E.IMPOSSIBLE; });
      var contingent = classified.filter(function (c) { return c.verdict === E.CONTINGENT; });

      var mode = rng.pick(QUESTION_MODES);
      var q = tryBuildSyllogismQuestion(rng, mode, premises, catNames, necessary, impossible, contingent, model, built.validModels);
      if (q) {
        q.difficulty = difficulty;
        return q;
      }
    }
    return null; // caller retries with a fresh call
  }

  function premiseBlock(premises, catNames) {
    return premises.map(function (p) { return catText(p, catNames); }).join('\n');
  }

  function tryBuildSyllogismQuestion(rng, mode, premises, catNames, necessary, impossible, contingent, model, validModels) {
    var prompt = premiseBlock(premises, catNames) + '\n\nAssume the statements above are true.';
    var question, correct, wrongPool, explanationLead;

    if (mode === 'mustbetrue' || mode === 'notfollow2') {
      if (necessary.length < 1 || (impossible.length + contingent.length) < 3) return null;
      question = 'Which statement MUST be true?';
      correct = rng.pick(necessary);
      wrongPool = impossible.concat(contingent);
      explanationLead = 'This is the only option guaranteed true in every scenario consistent with the statements.';
    } else if (mode === 'cannotbetrue') {
      if (impossible.length < 1 || (necessary.length + contingent.length) < 3) return null;
      question = 'Which statement CANNOT be true?';
      correct = rng.pick(impossible);
      wrongPool = necessary.concat(contingent);
      explanationLead = 'This is the only option that is impossible given the statements - it contradicts them in every scenario.';
    } else if (mode === 'couldbetrue') {
      if (contingent.length < 1 || impossible.length < 3) return null;
      question = 'Which statement COULD be true (though it is not guaranteed)?';
      correct = rng.pick(contingent);
      wrongPool = impossible;
      explanationLead = 'This option is possible in at least one scenario consistent with the statements, but not forced by them. Every other option is impossible in ALL such scenarios.';
    } else if (mode === 'notfollow') {
      if ((impossible.length + contingent.length) < 1 || necessary.length < 3) return null;
      question = 'Which statement does NOT necessarily follow from the statements above?';
      correct = rng.pick(impossible.concat(contingent));
      wrongPool = necessary;
      explanationLead = 'Every other option is a valid, guaranteed conclusion. This one is not guaranteed by the statements.';
    } else if (mode === 'sufficiency') {
      // pick one candidate at random from whichever bucket is non-empty and ask sufficiency style
      var all3 = necessary.concat(impossible).concat(contingent);
      if (all3.length < 1) return null;
      var target = rng.pick(all3);
      var opts3 = rng.shuffle([
        { text: 'Must be true', ok: target.verdict === E.NECESSARY },
        { text: 'Must be false', ok: target.verdict === E.IMPOSSIBLE },
        { text: 'Cannot be determined from the statements given', ok: target.verdict === E.CONTINGENT }
      ]);
      var correctIdx3 = opts3.findIndex(function (o) { return o.ok; });
      var relation3 = relationBetween(model, validModels, target.stmt.subj, target.stmt.pred);
      return {
        category: 'logic', subtype: 'syllogism-sufficiency',
        prompt: prompt + '\n\nStatement to evaluate: "' + target.text + '"',
        question: 'Based only on the statements above, can we determine whether this is true?',
        options: opts3.map(function (o) { return o.text; }),
        correctIndex: correctIdx3,
        explanation: 'The statement "' + target.text + '" is ' + (target.verdict === E.NECESSARY ? 'guaranteed true' : target.verdict === E.IMPOSSIBLE ? 'guaranteed false' : 'true in some but not all scenarios consistent with the statements, so it cannot be pinned down either way') + '. ' + VERDICT_NOTE_SENTENCE(relation3, catNames[target.stmt.subj], catNames[target.stmt.pred]),
        fastMethod: 'Sketch the two groups mentioned. If one circle must sit fully inside/outside the other in every valid picture you can draw, it\'s determined; if you can draw it two different ways, it can\'t be.',
        visual: vennSVG(catNames[target.stmt.subj], catNames[target.stmt.pred], relation3)
      };
    } else {
      return null;
    }

    if (!correct || wrongPool.length < 3) return null;
    var wrongs = rng.sample(wrongPool, Math.min(4, wrongPool.length));
    if (wrongs.length < 3) return null;
    var optionObjs = [{ text: correct.text, ok: true }].concat(wrongs.map(function (w) { return { text: w.text, ok: false }; }));
    optionObjs = optionObjs.slice(0, 5);
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    var relation = relationBetween(model, validModels, correct.stmt.subj, correct.stmt.pred);
    return {
      category: 'logic', subtype: 'syllogism-' + mode,
      prompt: prompt,
      question: question,
      options: shuffled.map(function (o) { return o.text; }),
      correctIndex: correctIndex,
      explanation: explanationLead + ' Correct answer: "' + correct.text + '". ' + VERDICT_NOTE_SENTENCE(relation, catNames[correct.stmt.subj], catNames[correct.stmt.pred]),
      fastMethod: 'Draw two overlapping circles for the categories in the correct answer and test whether the premises force, forbid, or merely allow that picture.',
      visual: vennSVG(catNames[correct.stmt.subj], catNames[correct.stmt.pred], relation)
    };
  }

  function VERDICT_NOTE_SENTENCE(relation, a, b) {
    return 'Relationship between "' + a + '" and "' + b + '": ' + VERDICT_NOTE[relation] + '.';
  }

  // ---------- 2. Conditional / propositional reasoning generator ----------
  var CLAUSE_POOL = [
    'the shipment arrives on time', 'the client signs the contract', 'the server restarts',
    'the budget is approved', 'the meeting is rescheduled', 'the invoice is paid',
    'the design is finalised', 'the test suite passes', 'the flight is delayed',
    'the backup completes', 'the report is submitted', 'the vendor confirms the order',
    'the survey reaches 100 responses', 'the prototype is approved', 'the launch date slips',
    'the feature is deprioritised', 'the audit is completed', 'the account is verified',
    'the warehouse restocks', 'the campaign goes live', 'the discount is applied',
    'the ticket is escalated', 'the release is rolled back', 'the training is completed'
  ];

  function sentenceFor(name, truth) { return truth ? capitalize(name) + '.' : 'It is NOT true that ' + name + '.'; }
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function genConditional(rng, difficulty) {
    for (var attempt = 0; attempt < 40; attempt++) {
      var count = difficulty === 'difficult' ? 4 : 3;
      var clauses = rng.sample(CLAUSE_POOL, count);
      var varNames = clauses.map(function (_, i) { return 'V' + i; });
      var model = E.buildPropositionalModel(varNames);

      var premiseFns = [];
      var premiseTexts = [];
      var structure = difficulty === 'easy' ? 'chain2' : rng.pick(['chain2', 'chain3', 'common', 'unless']);

      function implication(i, j, negJ) {
        premiseFns.push(function (v) { return !v(varNames[i]) || (negJ ? !v(varNames[j]) : v(varNames[j])); });
        premiseTexts.push('If ' + clauses[i] + ', then ' + (negJ ? 'it is NOT true that ' + clauses[j] : clauses[j]) + '.');
      }
      function unless(i, j) {
        // "i cannot occur unless j occurs" == i -> j
        premiseFns.push(function (v) { return !v(varNames[i]) || v(varNames[j]); });
        premiseTexts.push(capitalize(clauses[i]) + ' cannot happen unless ' + clauses[j] + '.');
      }

      if (structure === 'chain2' || count === 3 && structure !== 'common') {
        implication(0, 1, rng.bool(0.2));
        implication(1, 2, rng.bool(0.2));
      } else if (structure === 'chain3') {
        implication(0, 1, false);
        implication(1, 2, false);
        implication(2, 3, rng.bool(0.25));
      } else if (structure === 'common') {
        implication(0, 1, false);
        implication(2, 1, rng.bool(0.3));
      } else if (structure === 'unless') {
        unless(0, 1);
        if (count > 2) implication(2, 0, rng.bool(0.3));
      }

      var validModels = E.propConstraintsFromPremises(model, premiseFns);
      if (validModels.length === 0) continue;

      // add a "given" fact about one variable to sharpen the scenario (sometimes omit for pure entailment)
      var giveFact = rng.bool(0.8);
      var givenIdx = -1, givenTruth = true, givenModels = validModels, givenText = '';
      if (giveFact) {
        givenIdx = rng.int(0, count - 1);
        givenTruth = rng.bool(0.5);
        var gi = givenIdx, gt = givenTruth;
        var filtered = validModels.filter(function (bits) { return E.bit(bits, gi) === gt; });
        if (filtered.length === 0) continue; // given fact contradicts premises in every model, skip
        givenModels = filtered;
        givenText = 'Suppose we learn that: ' + sentenceFor(clauses[givenIdx], givenTruth);
      }

      // classify all literals (each var true/false) excluding the given one
      var literalCandidates = [];
      for (var i = 0; i < count; i++) {
        if (i === givenIdx) continue;
        literalCandidates.push({ idx: i, truth: true, text: sentenceFor(clauses[i], true) });
        literalCandidates.push({ idx: i, truth: false, text: sentenceFor(clauses[i], false) });
      }
      var classified = literalCandidates.map(function (c) {
        var verdict = E.classify(givenModels, function (bits) { return E.bit(bits, c.idx) === c.truth; }).verdict;
        return { text: c.text, verdict: verdict };
      });
      var necessary = classified.filter(function (c) { return c.verdict === E.NECESSARY; });
      var impossible = classified.filter(function (c) { return c.verdict === E.IMPOSSIBLE; });
      var contingent = classified.filter(function (c) { return c.verdict === E.CONTINGENT; });

      var mode = rng.pick(['mustbetrue', 'cannotbetrue', 'couldbetrue', 'sufficiency']);
      var promptHeader = premiseTexts.join('\n') + (giveFact ? '\n' + givenText : '');
      var q = buildConditionalQuestion(rng, mode, promptHeader, necessary, impossible, contingent, premiseTexts);
      if (q) { q.difficulty = difficulty; return q; }
    }
    return null;
  }

  function buildConditionalQuestion(rng, mode, promptHeader, necessary, impossible, contingent, premiseTexts) {
    var question, correct, wrongPool, lead;
    if (mode === 'mustbetrue') {
      if (necessary.length < 1 || (impossible.length + contingent.length) < 3) return null;
      question = 'Which of the following MUST be true?';
      correct = rng.pick(necessary);
      wrongPool = impossible.concat(contingent);
      lead = 'This is the only outcome forced by the statements (via chained if-then reasoning).';
    } else if (mode === 'cannotbetrue') {
      if (impossible.length < 1 || (necessary.length + contingent.length) < 3) return null;
      question = 'Which of the following CANNOT be true?';
      correct = rng.pick(impossible);
      wrongPool = necessary.concat(contingent);
      lead = 'This outcome directly contradicts what the statements force to be true.';
    } else if (mode === 'couldbetrue') {
      if (contingent.length < 1 || impossible.length < 3) return null;
      question = 'Which of the following COULD be true, but is not certain?';
      correct = rng.pick(contingent);
      wrongPool = impossible;
      lead = 'This outcome is allowed by the statements but not forced by them - a classic case where knowing the "then" does not confirm the "if" (or vice versa).';
    } else {
      var pool = necessary.concat(impossible).concat(contingent);
      if (pool.length < 1) return null;
      var target = rng.pick(pool);
      var opts = rng.shuffle([
        { text: 'Must be true', ok: target.verdict === E.NECESSARY },
        { text: 'Must be false', ok: target.verdict === E.IMPOSSIBLE },
        { text: 'Cannot be determined from the statements given', ok: target.verdict === E.CONTINGENT }
      ]);
      var ci = opts.findIndex(function (o) { return o.ok; });
      return {
        category: 'logic', subtype: 'conditional-sufficiency',
        prompt: promptHeader + '\n\nStatement to evaluate: "' + target.text + '"',
        question: 'Based only on the statements above, can we determine whether this is true?',
        options: opts.map(function (o) { return o.text; }),
        correctIndex: ci,
        explanation: explainVerdict(target.verdict, target.text),
        fastMethod: 'Trace the if-then chain forward from any given fact (modus ponens) and backward from any denied outcome (modus tollens). Never assume the reverse of a stated "if-then" also holds.'
      };
    }
    if (!correct || wrongPool.length < 3) return null;
    var wrongs = rng.sample(wrongPool, Math.min(4, wrongPool.length));
    if (wrongs.length < 3) return null;
    var optionObjs = [{ text: correct.text, ok: true }].concat(wrongs.map(function (w) { return { text: w.text, ok: false }; })).slice(0, 5);
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
    return {
      category: 'logic', subtype: 'conditional-' + mode,
      prompt: promptHeader,
      question: question,
      options: shuffled.map(function (o) { return o.text; }),
      correctIndex: correctIndex,
      explanation: lead + ' Correct answer: "' + correct.text + '".',
      fastMethod: 'Chain the if-then statements step by step. Only trust a conclusion if you can walk a direct chain of arrows (A→B→C) to it - never infer the reverse direction.'
    };
  }

  function explainVerdict(verdict, text) {
    if (verdict === E.NECESSARY) return 'The statement "' + text + '" must be true - it is forced by the chain of if-then statements.';
    if (verdict === E.IMPOSSIBLE) return 'The statement "' + text + '" must be false - it directly contradicts the chain of if-then statements.';
    return 'The statement "' + text + '" cannot be pinned down - it is true in some scenarios consistent with the statements and false in others.';
  }

  // ---------- 3. Ordering / sequencing generator ----------
  function genOrdering(rng, difficulty) {
    for (var attempt = 0; attempt < 40; attempt++) {
      var n = difficulty === 'easy' ? 4 : (difficulty === 'difficult' ? 6 : 5);
      var pool = rng.bool(0.5) ? D.names : D.cities;
      var items = rng.sample(pool, n);
      var subjectLabel = pool === D.names ? 'people finish a race' : 'towns are visited on a tour';
      var verb = pool === D.names ? 'finished' : 'was visited';

      var constraintCount = difficulty === 'easy' ? n - 1 : (difficulty === 'difficult' ? n - 3 : n - 2);
      constraintCount = Math.max(2, constraintCount);
      var constraints = [];
      var constraintTexts = [];
      var usedPairs = {};
      var kindsUsed = 0;
      var tries = 0;
      while (kindsUsed < constraintCount && tries < 60) {
        tries++;
        var kind = rng.pick(['before', 'immediatelyBefore', 'notFirst', 'notLast', 'position']);
        if (kind === 'before' || kind === 'immediatelyBefore') {
          var i = rng.int(0, n - 1), j = rng.int(0, n - 1);
          if (i === j) continue;
          var key = kind + ':' + i + ':' + j;
          if (usedPairs[key]) continue;
          usedPairs[key] = true;
          (function (i, j, immediate) {
            constraints.push(function (order) {
              var pi = order.indexOf(items[i]), pj = order.indexOf(items[j]);
              return immediate ? (pj === pi + 1) : (pi < pj);
            });
          })(i, j, kind === 'immediatelyBefore');
          constraintTexts.push(items[i] + (kind === 'immediatelyBefore' ? ' finished immediately before ' : ' finished before ') + items[j] + '.');
          kindsUsed++;
        } else if (kind === 'notFirst' || kind === 'notLast') {
          var k = rng.int(0, n - 1);
          var key2 = kind + ':' + k;
          if (usedPairs[key2]) continue;
          usedPairs[key2] = true;
          (function (k, first) {
            constraints.push(function (order) { return first ? order[0] !== items[k] : order[order.length - 1] !== items[k]; });
          })(k, kind === 'notFirst');
          constraintTexts.push(items[k] + (kind === 'notFirst' ? ' did not finish first.' : ' did not finish last.'));
          kindsUsed++;
        } else if (kind === 'position') {
          var m = rng.int(0, n - 1);
          var pos = rng.int(1, n);
          var key3 = 'pos:' + m;
          if (usedPairs[key3]) continue;
          usedPairs[key3] = true;
          (function (m, pos) {
            constraints.push(function (order) { return order.indexOf(items[m]) === pos - 1; });
          })(m, pos);
          constraintTexts.push(items[m] + ' finished in position ' + pos + '.');
          kindsUsed++;
        }
      }
      if (constraintTexts.length < 2) continue;

      var validOrders = E.validOrderings(items, constraints);
      if (validOrders.length === 0) continue; // contradictory, retry

      // candidate statements: X before Y, X immediately before Y, X in position k, X first, X last
      var candidates = [];
      for (var a = 0; a < n; a++) {
        for (var b = 0; b < n; b++) {
          if (a === b) continue;
          candidates.push({ text: items[a] + ' finished before ' + items[b] + '.', fn: (function (a, b) { return function (o) { return o.indexOf(items[a]) < o.indexOf(items[b]); }; })(a, b) });
          candidates.push({ text: items[a] + ' finished immediately before ' + items[b] + '.', fn: (function (a, b) { return function (o) { return o.indexOf(items[b]) === o.indexOf(items[a]) + 1; }; })(a, b) });
        }
        for (var p = 1; p <= n; p++) {
          candidates.push({ text: items[a] + ' finished in position ' + p + '.', fn: (function (a, p) { return function (o) { return o.indexOf(items[a]) === p - 1; }; })(a, p) });
        }
      }
      var seen = {};
      candidates = candidates.filter(function (c) { if (seen[c.text]) return false; seen[c.text] = true; return true; });
      var classified = candidates.map(function (c) {
        return { text: c.text, verdict: E.classify(validOrders, c.fn).verdict };
      });
      var necessary = classified.filter(function (c) { return c.verdict === E.NECESSARY; });
      var impossible = classified.filter(function (c) { return c.verdict === E.IMPOSSIBLE; });
      var contingent = classified.filter(function (c) { return c.verdict === E.CONTINGENT; });

      var scenario = (pool === D.names ? 'In a race, ' + n + ' runners (' : (n + ' towns (')) +
        items.join(', ') + (pool === D.names ? ') crossed the finish line one after another, with no ties.' : ') were each visited exactly once, in some order.');
      var prompt = scenario + '\n' + constraintTexts.join('\n');

      var mode = rng.pick(['mustbetrue', 'cannotbetrue', 'couldbetrue', 'sufficiency']);
      var q = buildOrderingQuestion(rng, mode, prompt, necessary, impossible, contingent, validOrders.length);
      if (q) { q.difficulty = difficulty; return q; }
    }
    return null;
  }

  function buildOrderingQuestion(rng, mode, prompt, necessary, impossible, contingent, modelCount) {
    var question, correct, wrongPool, lead;
    if (mode === 'mustbetrue') {
      if (necessary.length < 1 || (impossible.length + contingent.length) < 3) return null;
      question = 'Which of the following MUST be true?';
      correct = rng.pick(necessary);
      wrongPool = impossible.concat(contingent);
      lead = 'This is the only statement true in every ordering consistent with the clues.';
    } else if (mode === 'cannotbetrue') {
      if (impossible.length < 1 || (necessary.length + contingent.length) < 3) return null;
      question = 'Which of the following CANNOT be true?';
      correct = rng.pick(impossible);
      wrongPool = necessary.concat(contingent);
      lead = 'This statement is inconsistent with the clues in every possible ordering.';
    } else if (mode === 'couldbetrue') {
      if (contingent.length < 1 || impossible.length < 3) return null;
      question = 'Which of the following COULD be true, but is not certain?';
      correct = rng.pick(contingent);
      wrongPool = impossible;
      lead = 'This statement holds in at least one ordering consistent with the clues, but not in all of them.';
    } else {
      var pool = necessary.concat(impossible).concat(contingent);
      if (pool.length < 1) return null;
      var target = rng.pick(pool);
      var opts = rng.shuffle([
        { text: 'Must be true', ok: target.verdict === E.NECESSARY },
        { text: 'Must be false', ok: target.verdict === E.IMPOSSIBLE },
        { text: 'Cannot be determined from the clues given', ok: target.verdict === E.CONTINGENT }
      ]);
      var ci = opts.findIndex(function (o) { return o.ok; });
      return {
        category: 'logic', subtype: 'ordering-sufficiency',
        prompt: prompt + '\n\nStatement to evaluate: "' + target.text + '"',
        question: 'Based only on the clues above, can we determine whether this is true?',
        options: opts.map(function (o) { return o.text; }),
        correctIndex: ci,
        explanation: (modelCount === 1 ? 'The clues pin down exactly one valid order, so ' : (modelCount + ' different orders satisfy every clue, so ')) + explainOrderVerdict(target.verdict, target.text),
        fastMethod: 'Draw a row of blank slots and place the most restrictive clue (an exact position, or "immediately before") first, then fit the rest around it.'
      };
    }
    if (!correct || wrongPool.length < 3) return null;
    var wrongs = rng.sample(wrongPool, Math.min(4, wrongPool.length));
    if (wrongs.length < 3) return null;
    var optionObjs = [{ text: correct.text, ok: true }].concat(wrongs.map(function (w) { return { text: w.text, ok: false }; })).slice(0, 5);
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
    return {
      category: 'logic', subtype: 'ordering-' + mode,
      prompt: prompt,
      question: question,
      options: shuffled.map(function (o) { return o.text; }),
      correctIndex: correctIndex,
      explanation: lead + ' Correct answer: "' + correct.text + '".',
      fastMethod: 'Draw a row of blank slots for each position, place fixed-position clues first, then use before/after clues to narrow the rest.'
    };
  }

  function explainOrderVerdict(verdict, text) {
    if (verdict === E.NECESSARY) return 'the statement "' + text + '" holds in every one of them, so it must be true.';
    if (verdict === E.IMPOSSIBLE) return 'the statement "' + text + '" fails in every one of them, so it must be false.';
    return 'the statement "' + text + '" holds in some but not all of them, so it cannot be determined.';
  }

  // ---------- public entry point ----------
  function generateLogicQuestion(rng, difficulty, forceSubtype) {
    var kind = forceSubtype || rng.pick(['syllogism', 'syllogism', 'conditional', 'conditional', 'ordering']);
    var q = null;
    if (kind === 'syllogism') q = genSyllogism(rng, difficulty);
    else if (kind === 'conditional') q = genConditional(rng, difficulty);
    else q = genOrdering(rng, difficulty);
    if (!q) {
      // fall back through the other kinds rather than fail outright
      q = genSyllogism(rng, difficulty) || genConditional(rng, difficulty) || genOrdering(rng, difficulty);
    }
    if (q) q.category = 'logic';
    return q;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.logic = generateLogicQuestion;
  CCAT.logicInternal = { genSyllogism: genSyllogism, genConditional: genConditional, genOrdering: genOrdering, vennSVG: vennSVG };
})(typeof window !== 'undefined' ? window : global);
