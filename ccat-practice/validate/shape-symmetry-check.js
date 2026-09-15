/* Developer validation: every base shape used for rotation/reflection/transform-id questions
   must have NO rotational or reflective symmetry, otherwise two of the 8 possible
   (rotation x mirror) renderings would be visually indistinguishable - which would put two
   "different" options on screen that actually look identical. Run with:
     node validate/shape-symmetry-check.js
   Exits non-zero and prints details if any shape fails. */
(function () {
  'use strict';
  require('../js/rng.js');
  require('../js/gen-spatial.js');
  var S = global.CCAT.svgShapes;

  function transformPoints(points, deg, mirror) {
    var rad = deg * Math.PI / 180;
    var cos = Math.cos(rad), sin = Math.sin(rad);
    function rotateAbout(x, y, cx, cy) {
      var dx = x - cx, dy = y - cy;
      var rx = dx * cos - dy * sin, ry = dx * sin + dy * cos;
      return [rx + cx, ry + cy];
    }
    return points.map(function (p) {
      var x = p[0], y = p[1];
      if (mirror) x = 100 - x;
      var r = rotateAbout(x, y, 50, 50);
      return [Math.round(r[0] * 100) / 100, Math.round(r[1] * 100) / 100];
    });
  }
  function canon(pts) {
    return pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (p) { return p[0] + ',' + p[1]; }).join('|');
  }

  var failures = [];
  S.BASE_SHAPES.forEach(function (shape) {
    var seen = {};
    [0, 90, 180, 270].forEach(function (deg) {
      [false, true].forEach(function (mirror) {
        var sig = canon(transformPoints(shape.points, deg, mirror));
        var key = deg + '°' + (mirror ? ' + mirror' : '');
        if (seen[sig]) failures.push(shape.name + ': "' + key + '" looks identical to "' + seen[sig] + '"');
        seen[sig] = key;
      });
    });
  });

  if (failures.length > 0) {
    console.error('SHAPE SYMMETRY CHECK FAILED:');
    failures.forEach(function (f) { console.error('  - ' + f); });
    process.exit(1);
  } else {
    console.log('Shape symmetry check passed: all ' + S.BASE_SHAPES.length + ' base shapes have 8 visually distinct rotation/mirror renderings.');
    process.exit(0);
  }
})();
