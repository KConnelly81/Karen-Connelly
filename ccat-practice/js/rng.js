/* Seeded RNG + small math/array helpers shared by every generator.
   Works in both browser (<script>) and Node (require) via globalThis. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  // mulberry32 - fast, small, good-enough statistical quality for practice question generation
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStringToInt(str) {
    str = String(str);
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  }

  function makeSeed() {
    return (Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0;
  }

  function RNG(seed) {
    var numericSeed;
    if (seed === undefined || seed === null || seed === '') {
      numericSeed = makeSeed();
    } else if (typeof seed === 'number') {
      numericSeed = seed >>> 0;
    } else {
      numericSeed = hashStringToInt(seed);
    }
    this.seed = numericSeed;
    this._next = mulberry32(numericSeed);
    this._callCount = 0;
  }

  RNG.prototype.float = function () {
    this._callCount++;
    return this._next();
  };

  // Derive an independent-looking sub-stream so different generator modules
  // drawing from the same master RNG don't need to worry about call-order coupling.
  RNG.prototype.fork = function (label) {
    var mixed = (this.seed ^ hashStringToInt(String(label) + ':' + this._callCount)) >>> 0;
    this._callCount++;
    return new RNG(mixed);
  };

  RNG.prototype.int = function (min, max) {
    // inclusive of min and max
    return Math.floor(this.float() * (max - min + 1)) + min;
  };

  RNG.prototype.pick = function (arr) {
    return arr[this.int(0, arr.length - 1)];
  };

  RNG.prototype.bool = function (pTrue) {
    return this.float() < (pTrue === undefined ? 0.5 : pTrue);
  };

  RNG.prototype.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = this.int(0, i);
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  };

  // sample n distinct items without replacement
  RNG.prototype.sample = function (arr, n) {
    return this.shuffle(arr).slice(0, n);
  };

  RNG.prototype.sign = function () {
    return this.bool(0.5) ? 1 : -1;
  };

  CCAT.RNG = RNG;
  CCAT.hashStringToInt = hashStringToInt;

  CCAT.util = {
    range: function (a, b) { var out = []; for (var i = a; i <= b; i++) out.push(i); return out; },
    round2: function (n) { return Math.round(n * 100) / 100; },
    gcd: function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; },
    uniq: function (arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); },
    clamp: function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); },
    fmtTime: function (totalSeconds) {
      totalSeconds = Math.max(0, Math.round(totalSeconds));
      var m = Math.floor(totalSeconds / 60);
      var s = totalSeconds % 60;
      return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
    }
  };
})(typeof window !== 'undefined' ? window : global);
