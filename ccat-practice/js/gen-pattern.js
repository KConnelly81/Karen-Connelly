/* Pattern recognition generator: rotation sequences, polygon side-count
   progressions, and colour-cycle sequences. Every "next in the sequence"
   value is derived from an explicit closed-form rule. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var S = CCAT.svgShapes;

  function polygonSVG(sides, color, size) {
    size = size || 80;
    var cx = 50, cy = 50, r = 35;
    var pts = [];
    for (var i = 0; i < sides; i++) {
      var angle = -Math.PI / 2 + i * (2 * Math.PI / sides);
      pts.push((cx + r * Math.cos(angle)).toFixed(1) + ',' + (cy + r * Math.sin(angle)).toFixed(1));
    }
    return S.svgWrap('<polygon points="' + pts.join(' ') + '" fill="' + color + '" stroke="#1f2937" stroke-width="3" stroke-linejoin="round"/>', size);
  }

  function sequenceRow(frames) {
    return '<div class="seq-row">' + frames.map(function (f) { return '<span class="seq-frame">' + f + '</span>'; }).join('<span class="seq-arrow">→</span>') + '</div>';
  }

  // ---------- 1. Rotation sequence ----------
  function genRotationSequence(rng, difficulty) {
    var shape = rng.pick(S.BASE_SHAPES);
    var increment = rng.pick(difficulty === 'easy' ? [90] : [45, 90, 60, 120]);
    var startDeg = rng.pick([0, 30, 45, 90]) % 360;
    var shownFrames = 4;
    var degs = []; for (var i = 0; i < shownFrames; i++) degs.push((startDeg + i * increment) % 360);
    var correctDeg = (startDeg + shownFrames * increment) % 360;

    var framesHtml = degs.map(function (d) { return S.renderShape(shape.points, { rotateDeg: d, fill: '#4f46e5', size: 70 }); });

    // distractor degrees: wrong increments and a mirrored trap, all reduced mod 360 and de-duplicated
    var wrongDegCandidates = [
      (correctDeg + increment) % 360,
      (correctDeg - increment + 360) % 360,
      (startDeg + shownFrames * increment + 30) % 360,
      (correctDeg + 180) % 360
    ];
    var seen = new Set([correctDeg]);
    var distractorConfigs = [];
    wrongDegCandidates.forEach(function (d) { if (!seen.has(d)) { seen.add(d); distractorConfigs.push({ deg: d, mirror: false }); } });
    // add a mirrored-correct-angle trap if we still need options
    if (distractorConfigs.length < 4) distractorConfigs.push({ deg: correctDeg, mirror: true });
    while (distractorConfigs.length < 4) {
      var d2 = rng.int(0, 359);
      if (!seen.has(d2)) { seen.add(d2); distractorConfigs.push({ deg: d2, mirror: false }); }
    }
    distractorConfigs = distractorConfigs.slice(0, 4);

    var optionObjs = [{ cfg: { deg: correctDeg, mirror: false }, ok: true }].concat(distractorConfigs.map(function (c) { return { cfg: c, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'pattern-rotation', difficulty: difficulty,
      prompt: sequenceRow(framesHtml) + '<span class="seq-note">The shape rotates by a fixed amount each step.</span>',
      promptIsHtml: true,
      question: 'Which option continues the sequence (no mirroring)?',
      optionsHtml: shuffled.map(function (o) { return S.renderShape(shape.points, { rotateDeg: o.cfg.deg, mirror: o.cfg.mirror, fill: '#4f46e5', size: 70 }); }),
      correctIndex: correctIndex,
      explanation: 'The shape rotates ' + increment + '° clockwise at every step. Continuing from ' + degs[shownFrames - 1] + '° by another ' + increment + '° gives ' + correctDeg + '°.',
      fastMethod: 'Measure the turn between the first two frames, then just keep adding that same amount - do not re-measure from scratch each time.'
    };
  }

  // ---------- 2. Polygon side-count progression ----------
  function genSidesProgression(rng, difficulty) {
    var startSides = rng.int(3, 4);
    var step = 1;
    var color = rng.pick(['#4f46e5', '#ea580c', '#0891b2', '#16a34a']);
    var shownFrames = difficulty === 'easy' ? 3 : 4;
    var sidesShown = []; for (var i = 0; i < shownFrames; i++) sidesShown.push(startSides + i * step);
    var correctSides = startSides + shownFrames * step;

    var framesHtml = sidesShown.map(function (n) { return polygonSVG(n, color, 65); });
    var wrongCandidates = CCAT.util.uniq([correctSides + 1, correctSides - 1, correctSides + 2, sidesShown[shownFrames - 1]]).filter(function (n) { return n !== correctSides && n >= 3; });
    var distractorSides = wrongCandidates.slice(0, 4);
    while (distractorSides.length < 4) { var extra = correctSides + distractorSides.length + 2; if (distractorSides.indexOf(extra) === -1) distractorSides.push(extra); }

    var optionObjs = [{ n: correctSides, ok: true }].concat(distractorSides.map(function (n) { return { n: n, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'pattern-sides', difficulty: difficulty,
      prompt: sequenceRow(framesHtml) + '<span class="seq-note">Each shape has one more side than the last.</span>',
      promptIsHtml: true,
      question: 'Which option continues the sequence?',
      optionsHtml: shuffled.map(function (o) { return polygonSVG(o.n, color, 65); }),
      correctIndex: correctIndex,
      explanation: 'The number of sides increases by 1 each step: ' + sidesShown.join(', ') + ', so the next shape has ' + correctSides + ' sides.',
      fastMethod: 'Count the sides of the last two shapes shown and find the difference, then apply that same difference once more.'
    };
  }

  // ---------- 3. Colour-cycle progression ----------
  function genColorCycle(rng, difficulty) {
    var palette = rng.shuffle(S.MATRIX_COLORS.slice());
    var shapeName = rng.pick(S.MATRIX_SHAPES);
    var shownFrames = difficulty === 'difficult' ? 5 : 4;
    var colorsShown = []; for (var i = 0; i < shownFrames; i++) colorsShown.push(palette[i % palette.length]);
    var correctColor = palette[shownFrames % palette.length];

    var framesHtml = colorsShown.map(function (c) { return S.shapeCellSVG(shapeName, c, 65); });
    var otherColors = palette.filter(function (c) { return c !== correctColor; });
    var distractorColors = otherColors.slice(0, 2);
    while (distractorColors.length < 4) {
      var extraPalette = ['#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];
      var candidate = extraPalette[distractorColors.length % extraPalette.length];
      if (distractorColors.indexOf(candidate) === -1 && candidate !== correctColor) distractorColors.push(candidate);
      else distractorColors.push(candidate + '');
    }
    distractorColors = CCAT.util.uniq(distractorColors).slice(0, 4);

    var optionObjs = [{ c: correctColor, ok: true }].concat(distractorColors.map(function (c) { return { c: c, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'pattern-color', difficulty: difficulty,
      prompt: sequenceRow(framesHtml) + '<span class="seq-note">The colour repeats in a fixed cycle of ' + palette.length + '.</span>',
      promptIsHtml: true,
      question: 'Which colour comes next in the cycle?',
      optionsHtml: shuffled.map(function (o) { return S.shapeCellSVG(shapeName, o.c, 65); }),
      correctIndex: correctIndex,
      explanation: 'The colours repeat in a cycle of ' + palette.length + ' (' + palette.map(S.colorName).join(' → ') + ' → repeat). Position ' + (shownFrames + 1) + ' in the cycle is ' + S.colorName(correctColor) + '.',
      fastMethod: 'Work out the cycle length from where the colours first repeat, then use position number mod cycle length to jump straight to the answer.'
    };
  }

  var PATTERN_SUBTYPE_FN = { 'pattern-rotation': genRotationSequence, 'pattern-sides': genSidesProgression, 'pattern-color': genColorCycle };

  function generatePatternQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && PATTERN_SUBTYPE_FN[forceSubtype]) return PATTERN_SUBTYPE_FN[forceSubtype](rng, difficulty);
    var roll = rng.float();
    if (roll < 0.4) return genRotationSequence(rng, difficulty);
    if (roll < 0.7) return genSidesProgression(rng, difficulty);
    return genColorCycle(rng, difficulty);
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.pattern = generatePatternQuestion;
})(typeof window !== 'undefined' ? window : global);
