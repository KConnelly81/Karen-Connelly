/* Generic finite-model reasoning engines used by the logic generators.
   These give mathematically rigorous classification of statements as
   NECESSARY (must be true), IMPOSSIBLE (cannot be true), or CONTINGENT
   (could be true, could be false) given a set of premises - by exhaustively
   enumerating every model consistent with the premises. No guessing,
   no hard-coded syllogism tables. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  var NECESSARY = 'NECESSARY';   // true in every satisfying model  -> "must be true"
  var IMPOSSIBLE = 'IMPOSSIBLE'; // true in no satisfying model     -> "cannot be true"
  var CONTINGENT = 'CONTINGENT'; // true in some, false in others   -> "could be true (not certain)"

  // ---------- Boolean-model engine (categorical syllogisms + propositional/conditional logic) ----------
  // A model is an assignment of true/false to `numVars` boolean variables, represented as an
  // integer bitmask 0..(2^numVars - 1). Constraints are functions(bits) => boolean.
  function enumerateModels(numVars, constraints) {
    var total = 1 << numVars;
    var models = [];
    for (var bits = 0; bits < total; bits++) {
      var ok = true;
      for (var i = 0; i < constraints.length; i++) {
        if (!constraints[i](bits)) { ok = false; break; }
      }
      if (ok) models.push(bits);
    }
    return models;
  }

  function bit(bits, idx) { return ((bits >> idx) & 1) === 1; }

  // Classify a candidate statement (function(bits) => boolean) against the set of valid models.
  // Returns { verdict, trueCount, falseCount, total }
  function classify(validModels, statementFn) {
    var t = 0, f = 0;
    for (var i = 0; i < validModels.length; i++) {
      if (statementFn(validModels[i])) t++; else f++;
    }
    var verdict;
    if (t === validModels.length) verdict = NECESSARY;
    else if (f === validModels.length) verdict = IMPOSSIBLE;
    else verdict = CONTINGENT;
    return { verdict: verdict, trueCount: t, falseCount: f, total: validModels.length };
  }

  // ---------- Categorical (Venn-region) engine ----------
  // Supports 2 or 3 named categories. Builds all 2^n disjoint regions (n = 2 or 3 categories),
  // one boolean variable per region = "this region is non-empty". Premises constrain regions
  // to be forced-empty (All/No) or add a disjunctive "at least one of these regions is non-empty"
  // constraint (Some/Some-not). We then brute-force every combination of the *undetermined*
  // region flags to find every model consistent with all premises.
  function buildCategoricalModel(categories) {
    // categories: array of category names, length 2 or 3
    var n = categories.length;
    var regionCount = 1 << n; // one var per region
    // regionMembership[r][catIndex] = true if region r is inside category catIndex
    var regions = [];
    for (var r = 0; r < regionCount; r++) {
      var membership = [];
      for (var c = 0; c < n; c++) membership.push(((r >> c) & 1) === 1);
      regions.push(membership);
    }
    return { categories: categories, n: n, regionCount: regionCount, regions: regions };
  }

  function regionsWhere(model, predicate) {
    var out = [];
    for (var r = 0; r < model.regionCount; r++) {
      if (predicate(model.regions[r])) out.push(r);
    }
    return out;
  }

  // Premise shape: { type: 'all'|'no'|'some'|'somenot', subj: catIndex, pred: catIndex }
  function categoricalConstraintsFromPremises(model, premises) {
    var forcedEmpty = {}; // region -> true
    var existential = []; // array of arrays of region indices (at least one must be nonempty)

    premises.forEach(function (p) {
      if (p.type === 'all') {
        // every region where subj=true and pred=false must be empty
        regionsWhere(model, function (m) { return m[p.subj] && !m[p.pred]; }).forEach(function (r) { forcedEmpty[r] = true; });
      } else if (p.type === 'no') {
        // every region where subj=true and pred=true must be empty
        regionsWhere(model, function (m) { return m[p.subj] && m[p.pred]; }).forEach(function (r) { forcedEmpty[r] = true; });
      } else if (p.type === 'some') {
        var regs = regionsWhere(model, function (m) { return m[p.subj] && m[p.pred]; });
        existential.push(regs);
      } else if (p.type === 'somenot') {
        var regs2 = regionsWhere(model, function (m) { return m[p.subj] && !m[p.pred]; });
        existential.push(regs2);
      }
    });

    // Build boolean-var constraints: var index = region index (0..regionCount-1)
    var constraints = [];
    Object.keys(forcedEmpty).forEach(function (rStr) {
      var r = parseInt(rStr, 10);
      constraints.push(function (bits) { return !bit(bits, r); });
    });
    existential.forEach(function (regs) {
      // at least one region in `regs` that is NOT forced empty must be nonempty.
      // if every region in regs is forced empty, the premise set is contradictory (caller should discard).
      constraints.push(function (bits) {
        for (var i = 0; i < regs.length; i++) { if (bit(bits, regs[i])) return true; }
        return false;
      });
    });

    var validModels = enumerateModels(model.regionCount, constraints);
    return { validModels: validModels, forcedEmpty: forcedEmpty };
  }

  // Build a statement-evaluator for a categorical conclusion, e.g. "All A are B" / "Some C are not A"
  function categoricalStatement(model, stmt) {
    if (stmt.type === 'all') {
      return function (bits) {
        var offending = regionsWhere(model, function (m) { return m[stmt.subj] && !m[stmt.pred]; });
        return offending.every(function (r) { return !bit(bits, r); });
      };
    }
    if (stmt.type === 'no') {
      return function (bits) {
        var offending = regionsWhere(model, function (m) { return m[stmt.subj] && m[stmt.pred]; });
        return offending.every(function (r) { return !bit(bits, r); });
      };
    }
    if (stmt.type === 'some') {
      var regs = regionsWhere(model, function (m) { return m[stmt.subj] && m[stmt.pred]; });
      return function (bits) { return regs.some(function (r) { return bit(bits, r); }); };
    }
    if (stmt.type === 'somenot') {
      var regs2 = regionsWhere(model, function (m) { return m[stmt.subj] && !m[stmt.pred]; });
      return function (bits) { return regs2.some(function (r) { return bit(bits, r); }); };
    }
    throw new Error('unknown statement type ' + stmt.type);
  }

  function classifyCategoricalStatement(model, validModels, stmt) {
    return classify(validModels, categoricalStatement(model, stmt));
  }

  // ---------- Propositional (conditional) engine ----------
  // Variables are named propositions (e.g. "A happens"). Premises are implication/negation/
  // conjunction rules expressed directly as boolean functions over a bit assignment, where
  // bit i corresponds to varNames[i] being true.
  function buildPropositionalModel(varNames) {
    return { varNames: varNames, n: varNames.length };
  }

  function propConstraintsFromPremises(model, premiseFns) {
    // premiseFns: array of function(bits, v) => boolean, where v(name) reads that var's truth value
    function reader(bits) {
      return function (name) {
        var idx = model.varNames.indexOf(name);
        if (idx === -1) throw new Error('unknown var ' + name);
        return bit(bits, idx);
      };
    }
    var constraints = premiseFns.map(function (fn) {
      return function (bits) { return fn(reader(bits)); };
    });
    return enumerateModels(model.n, constraints);
  }

  function classifyPropositionalStatement(model, validModels, stmtFn) {
    function reader(bits) {
      return function (name) {
        var idx = model.varNames.indexOf(name);
        return bit(bits, idx);
      };
    }
    return classify(validModels, function (bits) { return stmtFn(reader(bits)); });
  }

  // ---------- Ordering / sequencing engine (permutation enumeration) ----------
  function permutations(items) {
    if (items.length <= 1) return [items];
    var result = [];
    for (var i = 0; i < items.length; i++) {
      var rest = items.slice(0, i).concat(items.slice(i + 1));
      permutations(rest).forEach(function (p) { result.push([items[i]].concat(p)); });
    }
    return result;
  }

  // constraints: array of function(order) => boolean, where order is an array of item names,
  // order[0] = first/earliest position.
  function validOrderings(items, constraints) {
    var all = permutations(items);
    return all.filter(function (order) {
      return constraints.every(function (c) { return c(order); });
    });
  }

  function classifyOrderingStatement(validOrders, stmtFn) {
    return classify(validOrders.map(function (o, i) { return i; }), function (i) { return stmtFn(validOrders[i]); });
    // note: classify() only needs an array + predicate over its elements; reuse via index trick
  }

  CCAT.logicEngine = {
    NECESSARY: NECESSARY,
    IMPOSSIBLE: IMPOSSIBLE,
    CONTINGENT: CONTINGENT,
    enumerateModels: enumerateModels,
    classify: classify,
    bit: bit,
    buildCategoricalModel: buildCategoricalModel,
    categoricalConstraintsFromPremises: categoricalConstraintsFromPremises,
    classifyCategoricalStatement: classifyCategoricalStatement,
    categoricalStatement: categoricalStatement,
    regionsWhere: regionsWhere,
    buildPropositionalModel: buildPropositionalModel,
    propConstraintsFromPremises: propConstraintsFromPremises,
    classifyPropositionalStatement: classifyPropositionalStatement,
    permutations: permutations,
    validOrderings: validOrderings,
    classifyOrderingStatement: classifyOrderingStatement
  };
})(typeof window !== 'undefined' ? window : global);
