/* Odd-one-out / rule-identification generators, split by modality:
   word groups (verbal), numeric rules (sequence/quantitative), and simple
   shape attributes (spatial). Each variant is built so the "odd" item is
   the unique violator of a rule the other four provably satisfy. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var D = CCAT.data;
  var U = CCAT.util;

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Word odd-one-out ----------
  function generateOddOneOutWord(rng, difficulty) {
    for (var attempt = 0; attempt < 15; attempt++) {
      var group = rng.pick(D.wordGroups);
      var count = difficulty === 'easy' ? 3 : 4;
      var picked = rng.sample(group.items, Math.min(count, group.items.length));
      var options = picked.concat([group.foreignItem]);
      if (options.length < 4) continue;
      var optionObjs = options.map(function (w) { return { text: w, ok: w === group.foreignItem }; });
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
      return {
        category: 'verbal', subtype: 'oddoneout-word', difficulty: difficulty,
        prompt: '',
        question: 'Which word does NOT belong with the others?',
        options: shuffled.map(function (o) { return capitalize(o.text); }),
        correctIndex: correctIndex,
        explanation: 'The other options are all ' + group.theme + '. "' + capitalize(group.foreignItem) + '" belongs to a different group instead (' + group.foreignTheme + '), so it does not belong here.',
        fastMethod: 'Name the shared category out loud in one or two words, then check each option against that exact label.'
      };
    }
    return null;
  }

  // ---------- Number odd-one-out ----------
  function isPrime(n) {
    if (n < 2) return false;
    for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }

  var NUMBER_RULES = [
    { name: 'multiples of 3', test: function (n) { return n % 3 === 0; }, range: [3, 90], step: 3 },
    { name: 'multiples of 4', test: function (n) { return n % 4 === 0; }, range: [4, 96], step: 4 },
    { name: 'multiples of 5', test: function (n) { return n % 5 === 0; }, range: [5, 95], step: 5 },
    { name: 'multiples of 6', test: function (n) { return n % 6 === 0; }, range: [6, 96], step: 6 },
    { name: 'multiples of 7', test: function (n) { return n % 7 === 0; }, range: [7, 98], step: 7 },
    { name: 'even numbers', test: function (n) { return n % 2 === 0; }, range: [2, 98], step: 2 },
    { name: 'odd numbers', test: function (n) { return n % 2 === 1; }, range: [1, 99], step: 2 },
    { name: 'perfect squares', test: function (n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }, squares: true },
    { name: 'prime numbers', test: isPrime, primes: true }
  ];

  function generateOddOneOutNumber(rng, difficulty) {
    for (var attempt = 0; attempt < 20; attempt++) {
      var rule = rng.pick(NUMBER_RULES);
      var members = [];
      if (rule.squares) {
        var startN = rng.int(2, 6);
        for (var i = 0; i < 6; i++) members.push(Math.pow(startN + i, 2));
      } else if (rule.primes) {
        var primesList = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
        members = rng.sample(primesList, 6).sort(function (a, b) { return a - b; });
      } else {
        var lo = rule.range[0], hi = rule.range[1], step = rule.step;
        var count = Math.floor((hi - lo) / step) + 1;
        var picks = rng.sample(U.range(0, count - 1), 6).sort(function (a, b) { return a - b; });
        members = picks.map(function (i) { return lo + i * step; });
      }
      members = U.uniq(members);
      if (members.length < 5) continue;
      var groupVals = rng.sample(members, difficulty === 'easy' ? 3 : 4);

      // pick a violator close to the same numeric range but failing the rule
      var lowBound = Math.min.apply(null, groupVals), highBound = Math.max.apply(null, groupVals);
      var violator = null;
      for (var tries = 0; tries < 40; tries++) {
        var candidate = rng.int(Math.max(1, lowBound - 10), highBound + 10);
        if (!rule.test(candidate) && groupVals.indexOf(candidate) === -1) { violator = candidate; break; }
      }
      if (violator === null) continue;

      var options = groupVals.concat([violator]);
      var optionObjs = options.map(function (n) { return { v: n, ok: n === violator }; });
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'sequence', subtype: 'oddoneout-number', difficulty: difficulty,
        prompt: '',
        question: 'Which number does NOT belong with the others?\n\n' + shuffled.map(function (o) { return o.v; }).join(',  '),
        options: shuffled.map(function (o) { return String(o.v); }),
        correctIndex: correctIndex,
        explanation: 'All the other numbers are ' + rule.name + '; ' + violator + ' is not.',
        fastMethod: 'Test each number against a simple rule (divisibility, odd/even, perfect square) - the rule that four of them share is the pattern; whichever number breaks it is the answer.'
      };
    }
    return null;
  }

  // ---------- Shape odd-one-out ----------
  function generateOddOneOutShape(rng, difficulty) {
    var S = CCAT.svgShapes;
    if (!S) return null;
    var attribute = rng.pick(['color', 'shape', 'size']);
    var shapes = S.MATRIX_SHAPES, colors = S.MATRIX_COLORS;

    function cellSVG(shapeName, color, scale) {
      var size = Math.round(70 * (scale || 1));
      return S.shapeCellSVG(shapeName, color, size);
    }

    var optionSpecs = [];
    if (attribute === 'color') {
      var commonColor = rng.pick(colors), oddColor = rng.pick(colors.filter(function (c) { return c !== commonColor; }));
      var commonShapeForColor = rng.pick(shapes);
      for (var i = 0; i < 4; i++) optionSpecs.push({ shape: commonShapeForColor, color: commonColor, scale: 1, ok: false });
      optionSpecs.push({ shape: commonShapeForColor, color: oddColor, scale: 1, ok: true });
    } else if (attribute === 'shape') {
      var commonShape = rng.pick(shapes), oddShape = rng.pick(shapes.filter(function (s) { return s !== commonShape; }));
      var commonColorForShape = rng.pick(colors);
      for (var j = 0; j < 4; j++) optionSpecs.push({ shape: commonShape, color: commonColorForShape, scale: 1, ok: false });
      optionSpecs.push({ shape: oddShape, color: commonColorForShape, scale: 1, ok: true });
    } else {
      var s2 = rng.pick(shapes), c2 = rng.pick(colors);
      for (var k = 0; k < 4; k++) optionSpecs.push({ shape: s2, color: c2, scale: 1, ok: false });
      optionSpecs.push({ shape: s2, color: c2, scale: 0.55, ok: true });
    }

    var shuffled = rng.shuffle(optionSpecs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
    var attrLabel = attribute === 'color' ? 'colour' : attribute === 'shape' ? 'shape' : 'size';

    return {
      category: 'spatial', subtype: 'oddoneout-shape', difficulty: difficulty, allowDuplicateOptionText: true,
      prompt: '', promptIsHtml: true,
      question: 'Which figure does NOT belong with the others?',
      optionsHtml: shuffled.map(function (o) { return cellSVG(o.shape, o.color, o.scale); }),
      correctIndex: correctIndex,
      explanation: 'Every other figure shares the same ' + attrLabel + '; the odd one out differs only in ' + attrLabel + '.',
      fastMethod: 'Compare the options one attribute at a time (shape, then colour, then size) rather than judging the whole picture at once.'
    };
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.oddOneOutWord = generateOddOneOutWord;
  CCAT.generators.oddOneOutNumber = generateOddOneOutNumber;
  CCAT.generators.oddOneOutShape = generateOddOneOutShape;
})(typeof window !== 'undefined' ? window : global);
