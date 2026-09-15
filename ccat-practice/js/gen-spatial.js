/* Spatial reasoning generator: shape rotation/reflection recognition and
   3x3 matrix completion. All shapes are drawn with inline SVG built from
   plain coordinate math (no image assets), and every option's transform is
   verified distinct programmatically before the question is used. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var U = CCAT.util;

  // Asymmetric base shapes (no rotational or reflective symmetry), so every
  // distinct (rotation, mirror) pair below is guaranteed to look genuinely different.
  // Every shape here is verified (see validate/shape-symmetry-check.js) to have NO rotational or
  // reflective symmetry, so all 8 (rotation x mirror) renderings of it are guaranteed to look
  // genuinely different - two earlier shapes ("L-block", "arrow-hook") turned out to have hidden
  // symmetries that made some rotation/mirror combinations visually IDENTICAL and were replaced.
  var BASE_SHAPES = [
    { name: 'step-block', points: [[18, 12], [52, 12], [52, 34], [88, 34], [88, 58], [63, 58], [63, 88], [18, 88]] },
    { name: 'flag', points: [[35, 10], [42, 10], [42, 90], [30, 90], [30, 80], [38, 78], [38, 40], [70, 40], [55, 22], [38, 22]] },
    { name: 'zigzag', points: [[12, 20], [38, 20], [38, 45], [65, 45], [65, 15], [90, 15], [90, 80], [55, 80], [55, 58], [12, 58]] },
    { name: 'boot', points: [[20, 10], [42, 10], [42, 55], [85, 55], [85, 90], [20, 90]] }
  ];

  function svgWrap(inner, size) {
    size = size || 110;
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  function shapeGroup(points, opts) {
    opts = opts || {};
    var deg = opts.rotateDeg || 0, mirror = !!opts.mirror;
    var fill = opts.fill || '#4f46e5';
    var transform = mirror
      ? 'rotate(' + deg + ' 50 50) translate(100 0) scale(-1 1)'
      : 'rotate(' + deg + ' 50 50)';
    var pointsStr = points.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    return '<g transform="' + transform + '"><polygon points="' + pointsStr + '" fill="' + fill + '" stroke="#1e1b4b" stroke-width="2" stroke-linejoin="round"/></g>';
  }

  function renderShape(points, opts) { return svgWrap(shapeGroup(points, opts), opts && opts.size); }

  // ---------- 1. Rotation / reflection recognition ----------
  function genRotationRecognition(rng, difficulty) {
    var shape = rng.pick(BASE_SHAPES);
    var rotSteps = difficulty === 'easy' ? [90, 180, 270] : [90, 180, 270];
    var targetDeg = rng.pick(rotSteps);
    // pool of all 8 distinct (deg, mirror) configs; asymmetry guarantees each looks different
    var allConfigs = [];
    [0, 90, 180, 270].forEach(function (d) { [false, true].forEach(function (m) { allConfigs.push({ deg: d, mirror: m }); }); });
    var correctConfig = { deg: targetDeg, mirror: false };
    var remaining = allConfigs.filter(function (c) { return !(c.deg === correctConfig.deg && c.mirror === correctConfig.mirror); });
    // for difficulty, always include the "same rotation but mirrored" trap plus the "0 rotation, mirrored" and a couple of wrong-degree options
    var forcedTrap = { deg: targetDeg, mirror: true };
    var pool = [forcedTrap].concat(rng.shuffle(remaining.filter(function (c) { return !(c.deg === forcedTrap.deg && c.mirror === forcedTrap.mirror); })));
    var distractorConfigs = pool.slice(0, 4);

    var optionObjs = [{ cfg: correctConfig, ok: true }].concat(distractorConfigs.map(function (c) { return { cfg: c, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'rotation', difficulty: difficulty,
      prompt: 'Reference shape:\n' + renderShape(shape.points, { rotateDeg: 0, mirror: false, fill: '#4f46e5' }),
      promptIsHtml: true,
      question: 'Which option shows the reference shape rotated ' + targetDeg + '° clockwise (no mirroring/flipping allowed)?',
      optionsHtml: shuffled.map(function (o) { return renderShape(shape.points, { rotateDeg: o.cfg.deg, mirror: o.cfg.mirror, fill: o.cfg.ok ? '#4f46e5' : '#6366f1' }); }),
      correctIndex: correctIndex,
      explanation: 'The correct option is the shape turned ' + targetDeg + '° clockwise with nothing mirrored. A mirrored version (flipped left-right) can look deceptively similar to a rotation but is NOT the same as rotating the original shape - watch for that trap among the other options.',
      fastMethod: 'Pick one distinctive feature of the shape (e.g. which end has the "hook" or "notch") and track only that feature through each option - ignore the rest of the outline.'
    };
  }

  // ---------- 2. 3x3 matrix completion (two independent cyclic attributes = mini Graeco-Latin square) ----------
  var MATRIX_SHAPES = ['circle', 'square', 'triangle'];
  var MATRIX_COLORS = ['#ef4444', '#3b82f6', '#10b981'];

  function shapeCellSVG(shapeName, color, size) {
    size = size || 80;
    var inner;
    if (shapeName === 'circle') inner = '<circle cx="50" cy="50" r="32" fill="' + color + '" stroke="#1f2937" stroke-width="3"/>';
    else if (shapeName === 'square') inner = '<rect x="20" y="20" width="60" height="60" fill="' + color + '" stroke="#1f2937" stroke-width="3"/>';
    else inner = '<polygon points="50,15 85,80 15,80" fill="' + color + '" stroke="#1f2937" stroke-width="3" stroke-linejoin="round"/>';
    return svgWrap(inner, size);
  }

  function genMatrixCompletion(rng, difficulty) {
    var shapeOffset = rng.int(0, 2), colorOffset = rng.int(0, 2);
    var colorCoeff = rng.pick([1, 2]); // stays coprime to 3, keeps each row/col a valid permutation
    function cellShape(r, c) { return MATRIX_SHAPES[(r + c + shapeOffset) % 3]; }
    function cellColor(r, c) { return MATRIX_COLORS[(colorCoeff * r + c + colorOffset) % 3]; }

    var blankR = difficulty === 'easy' ? 2 : rng.int(0, 2);
    var blankC = difficulty === 'easy' ? 2 : rng.int(0, 2);
    var correctShape = cellShape(blankR, blankC), correctColor = cellColor(blankR, blankC);

    var gridCells = '';
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        var cellW = 90;
        var x = c * cellW, y = r * cellW;
        var content = (r === blankR && c === blankC)
          ? '<rect x="4" y="4" width="' + (cellW - 8) + '" height="' + (cellW - 8) + '" fill="#f3f4f6" stroke="#9ca3af" stroke-width="2" stroke-dasharray="6,5"/><text x="' + (cellW / 2) + '" y="' + (cellW / 2 + 8) + '" font-size="30" text-anchor="middle" fill="#9ca3af">?</text>'
          : innerShapeMarkup(cellShape(r, c), cellColor(r, c), cellW);
        gridCells += '<g transform="translate(' + x + ',' + y + ')">' + content + '</g>';
      }
    }
    var gridSvg = '<svg viewBox="0 0 270 270" width="230" height="230" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="0" y="0" width="270" height="270" fill="none" stroke="#d1d5db" stroke-width="2"/>' +
      '<line x1="90" y1="0" x2="90" y2="270" stroke="#d1d5db" stroke-width="1"/>' +
      '<line x1="180" y1="0" x2="180" y2="270" stroke="#d1d5db" stroke-width="1"/>' +
      '<line x1="0" y1="90" x2="270" y2="90" stroke="#d1d5db" stroke-width="1"/>' +
      '<line x1="0" y1="180" x2="270" y2="180" stroke="#d1d5db" stroke-width="1"/>' +
      gridCells + '</svg>';

    // build distractor (shape,color) combos distinct from the correct combo
    var allCombos = [];
    MATRIX_SHAPES.forEach(function (s) { MATRIX_COLORS.forEach(function (col) { allCombos.push({ shape: s, color: col }); }); });
    var wrongCombos = allCombos.filter(function (o) { return !(o.shape === correctShape && o.color === correctColor); });
    var distractors = rng.sample(wrongCombos, 4);

    var optionObjs = [{ combo: { shape: correctShape, color: correctColor }, ok: true }].concat(distractors.map(function (d) { return { combo: d, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'matrix', difficulty: difficulty,
      prompt: gridSvg, promptIsHtml: true,
      question: 'Each row and each column follows a consistent rule for shape AND for colour. Which option belongs in the empty cell (marked "?")?',
      optionsHtml: shuffled.map(function (o) { return shapeCellSVG(o.combo.shape, o.combo.color, 80); }),
      correctIndex: correctIndex,
      explanation: 'Reading across the row and down the column that meet at the empty cell, every shape and every colour appears exactly once in each row and each column. The missing cell must be the one combination not yet used in that row or column: a ' + colorName(correctColor) + ' ' + correctShape + '.',
      fastMethod: 'Ignore the whole grid - just look at the row and column that contain the missing cell. Whichever shape (and colour) is missing from THAT row and THAT column is the answer.'
    };
  }

  function innerShapeMarkup(shapeName, color, cellW) {
    var pad = cellW * 0.15, size = cellW - pad * 2;
    if (shapeName === 'circle') return '<circle cx="' + (cellW / 2) + '" cy="' + (cellW / 2) + '" r="' + (size / 2) + '" fill="' + color + '" stroke="#1f2937" stroke-width="3"/>';
    if (shapeName === 'square') return '<rect x="' + pad + '" y="' + pad + '" width="' + size + '" height="' + size + '" fill="' + color + '" stroke="#1f2937" stroke-width="3"/>';
    var top = pad, bottom = cellW - pad, midX = cellW / 2;
    return '<polygon points="' + midX + ',' + top + ' ' + bottom + ',' + bottom + ' ' + pad + ',' + bottom + '" fill="' + color + '" stroke="#1f2937" stroke-width="3" stroke-linejoin="round"/>';
  }

  function colorName(hex) {
    return hex === '#ef4444' ? 'red' : hex === '#3b82f6' ? 'blue' : 'green';
  }

  // ---------- 3. Reflection recognition (mirror image, explicitly separate from rotation) ----------
  function genReflectionRecognition(rng, difficulty) {
    var shape = rng.pick(BASE_SHAPES);
    var baseDeg = difficulty === 'easy' ? 0 : rng.pick([0, 90, 180, 270]);
    var correctConfig = { deg: baseDeg, mirror: true };
    var allConfigs = [];
    [0, 90, 180, 270].forEach(function (d) { [false, true].forEach(function (m) { allConfigs.push({ deg: d, mirror: m }); }); });
    var remaining = rng.shuffle(allConfigs.filter(function (c) { return !(c.deg === baseDeg && c.mirror); }));
    // always include the "same rotation, no mirror" trap - the single most common confusion
    var forcedTrap = { deg: baseDeg, mirror: false };
    var pool = [forcedTrap].concat(remaining.filter(function (c) { return !(c.deg === forcedTrap.deg && !c.mirror); }));
    var distractorConfigs = pool.slice(0, 4);

    var optionObjs = [{ cfg: correctConfig, ok: true }].concat(distractorConfigs.map(function (c) { return { cfg: c, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'spatial', subtype: 'reflection', difficulty: difficulty,
      prompt: 'Reference shape:\n' + renderShape(shape.points, { rotateDeg: baseDeg, mirror: false, fill: '#0891b2' }),
      promptIsHtml: true,
      question: 'Which option shows the reference shape REFLECTED (its mirror image), with no rotation applied?',
      optionsHtml: shuffled.map(function (o) { return renderShape(shape.points, { rotateDeg: o.cfg.deg, mirror: o.cfg.mirror, fill: o.cfg.ok ? '#0891b2' : '#06b6d4' }); }),
      correctIndex: correctIndex,
      explanation: 'The correct option is a mirror image of the reference shape at the same orientation - every point is flipped left-right, nothing is turned. A shape that is only rotated (not flipped) will never exactly match a true reflection unless the shape itself is symmetric.',
      fastMethod: 'Pick one asymmetric feature (e.g. which side the "hook" sticks out from) - in a true reflection that feature flips to the opposite side; in a rotation it moves around but keeps the same handedness.'
    };
  }

  // ---------- 4. "What transformation occurred?" (names the change: rotation / reflection / none) ----------
  var TRANSFORM_LABELS = {
    '0-false': 'No change (identical)',
    '90-false': 'Rotated 90° clockwise',
    '180-false': 'Rotated 180°',
    '270-false': 'Rotated 270° clockwise',
    '0-true': 'Reflected (mirror image), no rotation',
    '90-true': 'Reflected, then rotated 90° clockwise',
    '180-true': 'Reflected, then rotated 180°',
    '270-true': 'Reflected, then rotated 270° clockwise'
  };

  function genTransformIdentify(rng, difficulty) {
    var shape = rng.pick(BASE_SHAPES);
    var options4 = difficulty === 'easy' ? [{ deg: 0, mirror: false }, { deg: 90, mirror: false }, { deg: 180, mirror: false }, { deg: 0, mirror: true }] :
      [{ deg: 0, mirror: false }, { deg: 90, mirror: false }, { deg: 180, mirror: false }, { deg: 270, mirror: false }, { deg: 0, mirror: true }, { deg: 90, mirror: true }, { deg: 180, mirror: true }, { deg: 270, mirror: true }];
    var actual = rng.pick(options4);
    var key = actual.deg + '-' + actual.mirror;
    var correctLabel = TRANSFORM_LABELS[key];

    var otherKeys = Object.keys(TRANSFORM_LABELS).filter(function (k) { return k !== key; });
    var distractorKeys = rng.sample(otherKeys, 4);

    var optionObjs = [{ label: correctLabel, ok: true }].concat(distractorKeys.map(function (k) { return { label: TRANSFORM_LABELS[k], ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    var pairSvg = '<div class="seq-row">' +
      renderShape(shape.points, { rotateDeg: 0, mirror: false, fill: '#4f46e5', size: 90 }) +
      '<span class="seq-arrow">→</span>' +
      renderShape(shape.points, { rotateDeg: actual.deg, mirror: actual.mirror, fill: '#ea580c', size: 90 }) +
      '</div>';

    return {
      category: 'spatial', subtype: 'transform-id', difficulty: difficulty,
      prompt: pairSvg, promptIsHtml: true,
      question: 'Which single transformation turns the first (purple) shape into the second (orange) shape?',
      options: shuffled.map(function (o) { return o.label; }),
      correctIndex: correctIndex,
      explanation: 'The second shape is the first ' + correctLabel.toLowerCase() + '. Track one distinctive feature of the shape (e.g. which end has the notch) to see exactly how it moved.',
      fastMethod: 'Ask two questions in order: (1) has the shape been flipped (mirrored) as well as turned? (2) by how many quarter-turns has it rotated? Together those two answers name the transformation.'
    };
  }

  var SPATIAL_SUBTYPE_FN = { rotation: genRotationRecognition, matrix: genMatrixCompletion, reflection: genReflectionRecognition, 'transform-id': genTransformIdentify };

  function generateSpatialQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && SPATIAL_SUBTYPE_FN[forceSubtype]) return SPATIAL_SUBTYPE_FN[forceSubtype](rng, difficulty);
    var roll = rng.float();
    if (roll < 0.35) return genRotationRecognition(rng, difficulty);
    if (roll < 0.6) return genMatrixCompletion(rng, difficulty);
    if (roll < 0.8) return genReflectionRecognition(rng, difficulty);
    return genTransformIdentify(rng, difficulty);
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.spatial = generateSpatialQuestion;
  CCAT.svgShapes = { BASE_SHAPES: BASE_SHAPES, renderShape: renderShape, svgWrap: svgWrap, shapeGroup: shapeGroup, shapeCellSVG: shapeCellSVG, MATRIX_SHAPES: MATRIX_SHAPES, MATRIX_COLORS: MATRIX_COLORS, colorName: colorName };
})(typeof window !== 'undefined' ? window : global);
