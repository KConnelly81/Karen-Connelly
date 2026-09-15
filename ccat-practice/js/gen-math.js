/* Math word problems + percentages/ratios/fractions/arithmetic-reasoning generator.
   Every correct answer is computed programmatically from the generated numbers -
   nothing is hard-coded - and distractors are built from named common-error patterns
   so they stay plausible without ever accidentally equalling the correct value. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var D = CCAT.data;
  var U = CCAT.util;

  function money(n) { return '$' + fmtNum(n); }
  function fmtNum(n) {
    var rounded = Math.round(n * 100) / 100;
    if (Math.abs(rounded - Math.round(rounded)) < 1e-9) return String(Math.round(rounded));
    return rounded.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  }
  function pct(n) { return fmtNum(n) + '%'; }

  // Build a clean options array from a numeric correct answer + numeric distractor values,
  // formatting with `fmt`, removing accidental duplicates/collisions with the correct value,
  // and topping up with small jittered values if a computed distractor collides.
  function buildNumericOptions(rng, correctVal, distractorVals, fmt, maxOptions) {
    var seen = new Set();
    var vals = [];
    function add(v) {
      var key = fmt(v);
      if (seen.has(key)) return false;
      seen.add(key);
      vals.push(v);
      return true;
    }
    add(correctVal);
    distractorVals.forEach(add);
    var guard = 0;
    while (vals.length < maxOptions && guard < 40) {
      guard++;
      var jitter = correctVal * (0.1 + rng.float() * 0.3) * rng.sign();
      if (correctVal === 0) jitter = (1 + rng.int(1, 9)) * rng.sign();
      add(U.round2(correctVal + jitter));
    }
    var objs = vals.slice(0, maxOptions).map(function (v) { return { text: fmt(v), ok: v === correctVal }; });
    var shuffled = rng.shuffle(objs);
    return { options: shuffled.map(function (o) { return o.text; }), correctIndex: shuffled.findIndex(function (o) { return o.ok; }) };
  }

  function person(rng) { return rng.pick(D.names); }
  function company(rng) { return rng.pick(D.companies); }

  // ---------------- Percentage templates ----------------
  function tplPercentOf(rng, difficulty) {
    var base = rng.int(difficulty === 'easy' ? 2 : 3, difficulty === 'difficult' ? 40 : 20) * (difficulty === 'easy' ? 10 : 5);
    var percentVal = rng.pick(difficulty === 'easy' ? [10, 20, 25, 50] : [5, 12, 15, 18, 24, 35, 40, 60, 75]);
    var correct = base * percentVal / 100;
    var distractors = [
      base * percentVal / 1000,           // decimal-shift slip
      base * (100 - percentVal) / 100,    // complement slip
      base + percentVal,                  // treated % as flat add
      correct * 2
    ];
    var built = buildNumericOptions(rng, U.round2(correct), distractors.map(U.round2), fmtNum, 5);
    return {
      category: 'math', subtype: 'percent-of', difficulty: difficulty,
      question: 'What is ' + percentVal + '% of ' + base + '?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: percentVal + '% of ' + base + ' = (' + percentVal + ' ÷ 100) × ' + base + ' = ' + fmtNum(correct) + '.',
      fastMethod: 'Find 10% by moving the decimal point one place, then scale up or down to reach ' + percentVal + '%.'
    };
  }

  function tplPercentIncreaseDecrease(rng, difficulty) {
    var base = rng.int(4, 40) * 5;
    var percentVal = rng.pick([5, 10, 15, 20, 25, 30, 40]);
    var increase = rng.bool(0.5);
    var correct = increase ? base * (1 + percentVal / 100) : base * (1 - percentVal / 100);
    var distractors = [
      base * percentVal / 100,
      increase ? base * (1 - percentVal / 100) : base * (1 + percentVal / 100),
      base + percentVal
    ];
    var built = buildNumericOptions(rng, U.round2(correct), distractors.map(U.round2), money, 5);
    var subject = rng.bool(0.5) ? 'price of an item' : 'monthly budget for ' + company(rng);
    return {
      category: 'math', subtype: 'percent-change', difficulty: difficulty,
      question: 'The ' + subject + ' is ' + money(base) + '. It ' + (increase ? 'increases' : 'decreases') + ' by ' + percentVal + '%. What is the new amount?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'New amount = ' + money(base) + ' × (1 ' + (increase ? '+' : '-') + ' ' + percentVal + '/100) = ' + money(correct) + '.',
      fastMethod: 'Work out ' + percentVal + '% of the original amount first, then ' + (increase ? 'add' : 'subtract') + ' it - do not just add ' + percentVal + ' as if it were a dollar figure.'
    };
  }

  function tplFindOriginalFromPercent(rng, difficulty) {
    var original = rng.int(4, 40) * 5;
    var percentVal = rng.pick([10, 20, 25, 40, 50]);
    var increase = rng.bool(0.5);
    var current = increase ? original * (1 + percentVal / 100) : original * (1 - percentVal / 100);
    current = U.round2(current);
    var correct = original;
    var wrongViaFlatPercent = increase ? current - current * percentVal / 100 : current + current * percentVal / 100;
    var distractors = [U.round2(wrongViaFlatPercent), U.round2(current * (increase ? (1 - percentVal / 100) : (1 + percentVal / 100))), U.round2(current)];
    var built = buildNumericOptions(rng, correct, distractors, money, 5);
    return {
      category: 'math', subtype: 'percent-reverse', difficulty: difficulty,
      question: 'After a ' + percentVal + '% ' + (increase ? 'increase' : 'decrease') + ', a price is now ' + money(current) + '. What was the original price?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Original × (1 ' + (increase ? '+' : '-') + ' ' + percentVal + '/100) = ' + money(current) + ', so original = ' + money(current) + ' ÷ (1 ' + (increase ? '+' : '-') + ' ' + percentVal + '/100) = ' + money(correct) + '.',
      fastMethod: 'Never just apply the reverse percentage to the new figure - divide by the growth factor (e.g. ÷1.20 to undo a 20% increase), don’t subtract 20% of the new figure.'
    };
  }

  // ---------------- Ratio templates ----------------
  function tplRatioSplit(rng, difficulty) {
    var a = rng.int(2, 7), b = rng.int(2, 7);
    while (b === a) b = rng.int(2, 7);
    var g = U.gcd(a, b);
    a = a / g; b = b / g;
    var units = rng.int(3, 12);
    var total = (a + b) * units * (difficulty === 'difficult' ? rng.int(2, 5) : 1);
    var shareA = total * a / (a + b);
    var correct = shareA;
    var distractors = [total * b / (a + b), total / (a + b), total * a / b];
    var built = buildNumericOptions(rng, U.round2(correct), distractors.map(U.round2), money, 5);
    var p1 = person(rng), p2 = person(rng);
    return {
      category: 'math', subtype: 'ratio-split', difficulty: difficulty,
      question: money(total) + ' is split between ' + p1 + ' and ' + p2 + ' in the ratio ' + a + ':' + b + ' (' + p1 + ' to ' + p2 + '). How much does ' + p1 + ' receive?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Total parts = ' + a + ' + ' + b + ' = ' + (a + b) + '. ' + p1 + '’s share = ' + a + '/' + (a + b) + ' × ' + money(total) + ' = ' + money(correct) + '.',
      fastMethod: 'Add the ratio parts to get the total number of "shares", find the value of one share, then multiply by the person’s number of shares.'
    };
  }

  function tplRatioScale(rng, difficulty) {
    var a = rng.int(2, 9), b = rng.int(2, 12);
    var scale = rng.int(2, 6);
    var newA = a * scale;
    var correct = b * scale;
    var distractors = [b + scale, b * a, Math.round(b / scale) || b, b * (scale - 1)];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    var item1 = rng.pick(['flour', 'sugar', 'staff', 'machines']);
    var item2 = rng.pick(['sugar', 'butter', 'volunteers', 'output units']);
    return {
      category: 'math', subtype: 'ratio-scale', difficulty: difficulty,
      question: 'A recipe/process needs ' + item1 + ' and ' + item2 + ' in the ratio ' + a + ':' + b + '. If ' + newA + ' units of ' + item1 + ' are used (keeping the same ratio), how many units of ' + item2 + ' are needed?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: newA + ' ÷ ' + a + ' = ' + scale + ', so ' + item2 + ' needed = ' + b + ' × ' + scale + ' = ' + correct + '.',
      fastMethod: 'Find the scale factor from the given quantity, then apply that same factor to the other side of the ratio.'
    };
  }

  // ---------------- Fraction templates ----------------
  function tplFractionOf(rng, difficulty) {
    var num = rng.int(1, 6), den = rng.int(num + 1, num + 6);
    var multiplier = rng.int(2, 12);
    var base = den * multiplier;
    var correct = base * num / den;
    var distractors = [base * den / num, base - correct, base * (den - num) / den];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'fraction-of', difficulty: difficulty,
      question: 'What is ' + num + '/' + den + ' of ' + base + '?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: base + ' ÷ ' + den + ' = ' + (base / den) + ', then × ' + num + ' = ' + correct + '.',
      fastMethod: 'Divide by the denominator first (to find one part), then multiply by the numerator - dividing by the whole fraction at once invites errors.'
    };
  }

  // ---------------- Work-rate / distance-speed-time / average ----------------
  function tplWorkRate(rng, difficulty) {
    var x = rng.pick([2, 3, 4, 6, 8, 12]);
    var y = rng.pick([2, 3, 4, 6, 8, 12].filter(function (v) { return v !== x; }));
    var correct = U.round2((x * y) / (x + y));
    var distractors = [U.round2((x + y) / 2), x + y, Math.abs(x - y)];
    var built = buildNumericOptions(rng, correct, distractors, function (n) { return fmtNum(n) + ' hours'; }, 5);
    var p1 = person(rng), p2 = person(rng);
    return {
      category: 'math', subtype: 'work-rate', difficulty: difficulty,
      question: p1 + ' can finish a task alone in ' + x + ' hours. ' + p2 + ' can finish the same task alone in ' + y + ' hours. Working together at a constant rate, how long will it take them?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: p1 + '’s rate is 1/' + x + ' of the task per hour, ' + p2 + '’s is 1/' + y + '. Combined rate = 1/' + x + ' + 1/' + y + ' = ' + (x + y) + '/' + (x * y) + ' per hour, so time = ' + (x * y) + '/' + (x + y) + ' ≈ ' + correct + ' hours.',
      fastMethod: 'Combined time for two workers = (A × B) ÷ (A + B). It is always less than the faster worker’s solo time - use that to sanity-check your answer.'
    };
  }

  function tplDistanceSpeedTime(rng, difficulty) {
    var speed = rng.pick([30, 40, 45, 50, 60, 70, 80, 90]);
    var time = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    var distance = speed * time;
    var askFor = rng.pick(['time', 'speed', 'distance']);
    var correct, question, explanation, fmt;
    if (askFor === 'time') {
      correct = time; fmt = function (n) { return fmtNum(n) + ' hours'; };
      question = 'A vehicle travels ' + distance + ' miles at a constant speed of ' + speed + ' mph. How long does the journey take?';
      explanation = 'Time = distance ÷ speed = ' + distance + ' ÷ ' + speed + ' = ' + fmtNum(time) + ' hours.';
    } else if (askFor === 'speed') {
      correct = speed; fmt = function (n) { return fmtNum(n) + ' mph'; };
      question = 'A vehicle travels ' + distance + ' miles in ' + time + ' hours at a constant speed. What is that speed?';
      explanation = 'Speed = distance ÷ time = ' + distance + ' ÷ ' + time + ' = ' + speed + ' mph.';
    } else {
      correct = distance; fmt = function (n) { return fmtNum(n) + ' miles'; };
      question = 'A vehicle travels at a constant ' + speed + ' mph for ' + time + ' hours. How far does it travel?';
      explanation = 'Distance = speed × time = ' + speed + ' × ' + time + ' = ' + distance + ' miles.';
    }
    var distractors = askFor === 'time' ? [speed / distance, distance / (speed * 2), time * 2] :
      askFor === 'speed' ? [distance * time, speed / 2, speed * 2] :
        [speed / time, distance / 2, distance * 2];
    var built = buildNumericOptions(rng, U.round2(correct), distractors.map(U.round2), fmt, 5);
    return {
      category: 'math', subtype: 'distance-speed-time', difficulty: difficulty,
      question: question, options: built.options, correctIndex: built.correctIndex,
      explanation: explanation,
      fastMethod: 'Remember the triangle: Distance = Speed × Time. Cover the one you want to find and read off the other two.'
    };
  }

  function tplAverage(rng, difficulty) {
    var n = difficulty === 'easy' ? 3 : (difficulty === 'difficult' ? 6 : 4);
    var vals = [];
    for (var i = 0; i < n; i++) vals.push(rng.int(10, 95));
    var sum = vals.reduce(function (a, b) { return a + b; }, 0);
    var correct = U.round2(sum / n);
    var distractors = [U.round2(sum / (n - 1)), U.round2(sum / (n + 1)), Math.max.apply(null, vals), Math.min.apply(null, vals)];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'average', difficulty: difficulty,
      question: 'A team recorded the following scores: ' + vals.join(', ') + '. What is the average score?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Average = sum ÷ count = ' + vals.join(' + ') + ' = ' + sum + ', then ' + sum + ' ÷ ' + n + ' = ' + correct + '.',
      fastMethod: 'Add every value once, then divide by exactly how many values there are - a common slip is dividing by the wrong count.'
    };
  }

  function tplProportion(rng, difficulty) {
    var units1 = rng.int(2, 6), output1 = rng.int(units1 * 5, units1 * 20);
    while (output1 % units1 !== 0) output1++;
    var perUnit = output1 / units1;
    var units2 = rng.int(units1 + 1, units1 + 8);
    var correct = perUnit * units2;
    var distractors = [output1 + units2, output1 * units2, perUnit * (units2 - units1)];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    var item = rng.pick(['machines', 'staff members', 'printers', 'volunteers']);
    var product = rng.pick(['units', 'packages', 'reports', 'orders']);
    return {
      category: 'math', subtype: 'proportion', difficulty: difficulty,
      question: units1 + ' ' + item + ' produce ' + output1 + ' ' + product + ' in an hour, all working at the same constant rate. How many ' + product + ' would ' + units2 + ' ' + item + ' produce in an hour?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Rate per ' + item.slice(0, -1) + ' = ' + output1 + ' ÷ ' + units1 + ' = ' + perUnit + '. For ' + units2 + ': ' + perUnit + ' × ' + units2 + ' = ' + correct + '.',
      fastMethod: 'Find the rate for ONE unit first, then scale it up - never scale the total directly by a mismatched factor.'
    };
  }

  function tplSumDifference(rng, difficulty) {
    var smaller = rng.int(5, 60);
    var diff = rng.int(2, 30);
    var larger = smaller + diff;
    var sum = smaller + larger;
    var correct = smaller;
    var distractors = [larger, U.round2(sum / 2), diff];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'sum-difference', difficulty: difficulty,
      question: 'Two numbers add up to ' + sum + '. One number is ' + diff + ' more than the other. What is the smaller number?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'If the smaller number is x, the larger is x + ' + diff + '. So x + (x + ' + diff + ') = ' + sum + ' → 2x = ' + (sum - diff) + ' → x = ' + correct + '.',
      fastMethod: 'Subtract the difference from the total first, then halve what is left to get the smaller number.'
    };
  }

  function tplSimpleInterest(rng, difficulty) {
    var principal = rng.pick([500, 800, 1000, 1200, 1500, 2000, 2500]);
    var rate = rng.pick([2, 3, 4, 5, 6, 8]);
    var years = rng.int(1, 4);
    var correct = principal * rate * years / 100;
    var distractors = [principal * rate / 100, U.round2(principal * (Math.pow(1 + rate / 100, years) - 1)), principal * rate * years / 1000];
    var built = buildNumericOptions(rng, U.round2(correct), distractors.map(U.round2), money, 5);
    return {
      category: 'math', subtype: 'simple-interest', difficulty: difficulty,
      question: 'An amount of ' + money(principal) + ' is invested at ' + rate + '% simple annual interest for ' + years + ' year' + (years > 1 ? 's' : '') + '. How much interest is earned in total?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Simple interest = Principal × Rate × Time ÷ 100 = ' + principal + ' × ' + rate + ' × ' + years + ' ÷ 100 = ' + money(correct) + '.',
      fastMethod: 'With simple interest the yearly amount never changes - find one year’s interest, then multiply by the number of years.'
    };
  }

  function tplDiscountChain(rng, difficulty) {
    var price = rng.pick([40, 60, 80, 100, 120, 150, 200]);
    var d1 = rng.pick([10, 15, 20, 25]);
    var d2 = rng.pick([5, 10, 15, 20]);
    var correct = U.round2(price * (1 - d1 / 100) * (1 - d2 / 100));
    var commonError = U.round2(price * (1 - (d1 + d2) / 100));
    var distractors = [commonError, U.round2(price * (1 - d1 / 100)), U.round2(price - d1 - d2)];
    var built = buildNumericOptions(rng, correct, distractors, money, 5);
    return {
      category: 'math', subtype: 'discount-chain', difficulty: difficulty,
      question: 'An item priced at ' + money(price) + ' is discounted by ' + d1 + '%, and then a further ' + d2 + '% is taken off the reduced price. What is the final price?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'First discount: ' + money(price) + ' × (1 - ' + d1 + '/100) = ' + money(price * (1 - d1 / 100)) + '. Second discount applies to THAT amount: × (1 - ' + d2 + '/100) = ' + money(correct) + '. (Simply adding the two percentages gives ' + money(commonError) + ', which is the classic wrong answer.)',
      fastMethod: 'Apply successive percentage discounts one at a time, each to the current running price - never add the percentages together first.'
    };
  }

  // ---------------- Missing-value-from-average (the classic "average x count = total" shortcut) ----------------
  function tplAverageMissing(rng, difficulty) {
    var n = difficulty === 'easy' ? 3 : (difficulty === 'difficult' ? 5 : 4);
    var known = [];
    for (var i = 0; i < n - 1; i++) known.push(rng.int(10, 90));
    var missing = rng.int(10, 90);
    var total = known.reduce(function (a, b) { return a + b; }, 0) + missing;
    var avg = U.round2(total / n);
    // re-derive the correct missing value FROM the (possibly rounded) average, so the question
    // is always internally consistent even after rounding
    var correct = U.round2(avg * n - known.reduce(function (a, b) { return a + b; }, 0));
    var distractors = [U.round2(avg), U.round2(avg * (n - 1) - known.reduce(function (a, b) { return a + b; }, 0)), U.round2(total / n + (known[0] || 0))];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'average-missing', difficulty: difficulty,
      question: 'The average of ' + n + ' numbers is ' + avg + '. ' + (n - 1) + ' of them are ' + known.join(', ') + '. What is the remaining number?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Total of all ' + n + ' numbers = average × count = ' + avg + ' × ' + n + ' = ' + U.round2(avg * n) + '. Subtract the known numbers (' + known.join(' + ') + ' = ' + known.reduce(function (a, b) { return a + b; }, 0) + '): ' + U.round2(avg * n) + ' − ' + known.reduce(function (a, b) { return a + b; }, 0) + ' = ' + correct + '.',
      fastMethod: 'Shortcut: average × number of items = total. Get the total first, then subtract every known value - never try to solve for the missing number directly.'
    };
  }

  // ---------------- Basic algebra ----------------
  function tplLinearEquation(rng, difficulty) {
    var x = rng.int(2, 15);
    var a = rng.int(2, difficulty === 'easy' ? 6 : 9);
    var b = rng.int(1, 20) * rng.sign();
    var result = a * x + b;
    var bText = b >= 0 ? ' + ' + b : ' − ' + Math.abs(b);
    var correct = x;
    var distractors = [x + 1, x - 1, U.round2((result + b) / a), U.round2(result / a)];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'algebra-linear', difficulty: difficulty,
      question: 'If ' + a + 'x' + bText + ' = ' + result + ', what is x?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: (b >= 0 ? 'Subtract ' + b : 'Add ' + Math.abs(b)) + ' ' + (b >= 0 ? 'from' : 'to') + ' both sides: ' + a + 'x = ' + (result - b) + '. Divide by ' + a + ': x = ' + correct + '.',
      fastMethod: 'Undo the operations in reverse order: move the added/subtracted number to the other side first, then divide by the coefficient of x.'
    };
  }

  function tplTwoStepWordAlgebra(rng, difficulty) {
    var x = rng.int(3, 12);
    var multiplier = rng.int(2, 5);
    var extra = rng.int(3, 25);
    var total = multiplier * x + extra;
    var p1 = person(rng);
    var correct = x;
    var distractors = [total - extra, U.round2(total / multiplier), x + extra, x * multiplier];
    var built = buildNumericOptions(rng, correct, distractors, fmtNum, 5);
    return {
      category: 'math', subtype: 'algebra-word', difficulty: difficulty,
      question: p1 + ' buys some notebooks priced the same, then pays an extra $' + extra + ' for a bag. In total ' + p1 + ' spends $' + total + ', and each notebook costs $' + multiplier + '. How many notebooks did ' + p1 + ' buy?',
      options: built.options, correctIndex: built.correctIndex,
      explanation: 'Let x = number of notebooks. ' + multiplier + 'x + ' + extra + ' = ' + total + ' → ' + multiplier + 'x = ' + (total - extra) + ' → x = ' + correct + '.',
      fastMethod: 'Strip away the flat extra cost first (subtract it from the total), then divide by the per-item price.'
    };
  }

  var TEMPLATES_BY_NAME = {
    'percent-of': tplPercentOf,
    'percent-change': tplPercentIncreaseDecrease,
    'percent-reverse': tplFindOriginalFromPercent,
    'ratio-split': tplRatioSplit,
    'ratio-scale': tplRatioScale,
    'fraction-of': tplFractionOf,
    'work-rate': tplWorkRate,
    'distance-speed-time': tplDistanceSpeedTime,
    average: tplAverage,
    'average-missing': tplAverageMissing,
    proportion: tplProportion,
    'sum-difference': tplSumDifference,
    'simple-interest': tplSimpleInterest,
    'discount-chain': tplDiscountChain,
    'algebra-linear': tplLinearEquation,
    'algebra-word': tplTwoStepWordAlgebra
  };

  var TEMPLATES = [
    tplPercentOf, tplPercentOf, tplPercentIncreaseDecrease, tplFindOriginalFromPercent,
    tplRatioSplit, tplRatioScale, tplFractionOf, tplWorkRate, tplDistanceSpeedTime,
    tplAverage, tplAverageMissing, tplProportion, tplSumDifference, tplSimpleInterest, tplDiscountChain,
    tplLinearEquation, tplTwoStepWordAlgebra
  ];

  function generateMathQuestion(rng, difficulty, forceSubtype) {
    var pool = forceSubtype && TEMPLATES_BY_NAME[forceSubtype] ? [TEMPLATES_BY_NAME[forceSubtype]] : TEMPLATES;
    for (var attempt = 0; attempt < 15; attempt++) {
      var tpl = rng.pick(pool);
      try {
        var q = tpl(rng, difficulty);
        if (q && q.options && q.options.length >= 3 && U.uniq(q.options).length === q.options.length) {
          q.prompt = '';
          return q;
        }
      } catch (e) { /* retry with a different template/numbers */ }
    }
    return null;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.math = generateMathQuestion;
})(typeof window !== 'undefined' ? window : global);
