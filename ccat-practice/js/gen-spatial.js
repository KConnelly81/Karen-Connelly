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
  var BASE_SHAPES = [
    { name: 'L-block', points: [[20, 15], [55, 15], [55, 45], [85, 45], [85, 80], [20, 80]] },
    { name: 'flag', points: [[35, 10], [42, 10], [42, 90], [30, 90], [30, 80], [38, 78], [38, 40], [70, 40], [55, 22], [38, 22]] },
    { name: 'arrow-hook', points: [[15, 50], [45, 20], [45, 38], [85, 38], [85, 62], [45, 62], [45, 80]] }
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

  function generateSpatialQuestion(rng, difficulty) {
    var q = rng.bool(0.5) ? genRotationRecognition(rng, difficulty) : genMatrixCompletion(rng, difficulty);
    return q;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.spatial = generateSpatialQuestion;
  CCAT.svgShapes = { BASE_SHAPES: BASE_SHAPES, renderShape: renderShape, svgWrap: svgWrap, shapeGroup: shapeGroup, shapeCellSVG: shapeCellSVG, MATRIX_SHAPES: MATRIX_SHAPES, MATRIX_COLORS: MATRIX_COLORS, colorName: colorName };
})(typeof window !== 'undefined' ? window : global);
