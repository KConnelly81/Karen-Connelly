/* Attention-to-detail generator: exact string/code matching and character
   counting. Reference strings are built programmatically and mutations are
   applied algorithmically, so every "identical" claim is verified in code
   rather than eyeballed. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var D = CCAT.data;

  var LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I/O to avoid confusion with 1/0
  var DIGITS = '0123456789';

  function randChar(rng, charset, exclude) {
    var c;
    do { c = charset[rng.int(0, charset.length - 1)]; } while (exclude && c === exclude);
    return c;
  }

  function makeCode(rng, difficulty) {
    var prefix = rng.pick(D.codePrefixes);
    var digitLen = difficulty === 'easy' ? 4 : (difficulty === 'difficult' ? 7 : 5);
    var letterLen = difficulty === 'difficult' ? 2 : 0;
    var digits = ''; for (var i = 0; i < digitLen; i++) digits += randChar(rng, DIGITS);
    var letters = ''; for (var j = 0; j < letterLen; j++) letters += randChar(rng, LETTERS);
    return prefix + '-' + digits + (letters ? '-' + letters : '');
  }

  function mutateOnce(rng, str) {
    var attempts = 0;
    while (attempts < 20) {
      attempts++;
      var kind = rng.pick(['swap', 'changeDigit', 'changeLetter', 'caseFlip']);
      var chars = str.split('');
      if (kind === 'swap') {
        var idxs = [];
        for (var i = 0; i < chars.length - 1; i++) if (chars[i] !== chars[i + 1]) idxs.push(i);
        if (idxs.length === 0) continue;
        var i0 = rng.pick(idxs);
        var tmp = chars[i0]; chars[i0] = chars[i0 + 1]; chars[i0 + 1] = tmp;
      } else if (kind === 'changeDigit') {
        var digitIdxs = []; chars.forEach(function (c, i) { if (/[0-9]/.test(c)) digitIdxs.push(i); });
        if (digitIdxs.length === 0) continue;
        var di = rng.pick(digitIdxs);
        chars[di] = randChar(rng, DIGITS, chars[di]);
      } else if (kind === 'changeLetter') {
        var letterIdxs = []; chars.forEach(function (c, i) { if (/[A-Z]/.test(c)) letterIdxs.push(i); });
        if (letterIdxs.length === 0) continue;
        var li = rng.pick(letterIdxs);
        chars[li] = randChar(rng, LETTERS, chars[li]);
      } else if (kind === 'caseFlip') {
        var letterIdxs2 = []; chars.forEach(function (c, i) { if (/[A-Za-z]/.test(c)) letterIdxs2.push(i); });
        if (letterIdxs2.length === 0) continue;
        var li2 = rng.pick(letterIdxs2);
        chars[li2] = chars[li2] === chars[li2].toLowerCase() ? chars[li2].toUpperCase() : chars[li2].toLowerCase();
      }
      var result = chars.join('');
      if (result !== str) return result;
    }
    return str + '*'; // guaranteed-different last resort (should not normally trigger)
  }

  function genExactMatch(rng, difficulty) {
    for (var attempt = 0; attempt < 15; attempt++) {
      var reference = makeCode(rng, difficulty);
      var seen = new Set([reference]);
      var variants = [];
      var ok = true;
      for (var i = 0; i < 4; i++) {
        var v = mutateOnce(rng, reference);
        var tries2 = 0;
        while (seen.has(v) && tries2 < 10) { v = mutateOnce(rng, reference); tries2++; }
        if (seen.has(v)) { ok = false; break; }
        seen.add(v); variants.push(v);
      }
      if (!ok) continue;
      var optionObjs = [{ text: reference, ok: true }].concat(variants.map(function (v) { return { text: v, ok: false }; }));
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
      return {
        category: 'attention', subtype: 'exact-match', difficulty: difficulty,
        prompt: 'Reference code:\n' + reference,
        question: 'Which of the following options is EXACTLY IDENTICAL to the reference code above?',
        options: shuffled.map(function (o) { return o.text; }),
        correctIndex: correctIndex,
        explanation: 'Only "' + reference + '" matches character-for-character. Every other option has one small difference (a swapped, changed, or re-cased character) from the reference.',
        fastMethod: 'Compare the options in short chunks (e.g. 3-4 characters at a time) against the reference rather than reading the whole string at once.'
      };
    }
    return null;
  }

  function genOddOneDifferent(rng, difficulty) {
    for (var attempt = 0; attempt < 15; attempt++) {
      var base = makeCode(rng, difficulty);
      var odd = mutateOnce(rng, base);
      if (odd === base) continue;
      var options = [base, base, base, base, odd];
      var optionObjs = options.map(function (o, i) { return { text: o, ok: i === 4 }; });
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
      return {
        category: 'attention', subtype: 'odd-different', difficulty: difficulty, allowDuplicateOptionText: true,
        prompt: '',
        question: 'Four of these five codes are identical. Which ONE is different?',
        options: shuffled.map(function (o) { return o.text; }),
        correctIndex: correctIndex,
        explanation: '"' + odd + '" differs from the other four (which all read "' + base + '") by one character.',
        fastMethod: 'Scan the same character position down all five options together, rather than reading each code fully before moving to the next.'
      };
    }
    return null;
  }

  var COUNT_WORDS = [
    'accommodation', 'assessment', 'committee', 'occurrence', 'necessary', 'embarrassment',
    'questionnaire', 'possession', 'recommendation', 'millennium', 'parallel', 'successful',
    'installment', 'accumulated', 'bookkeeping', 'mississippi', 'referral', 'personnel'
  ];

  function genCharacterCount(rng, difficulty) {
    var word = rng.pick(COUNT_WORDS);
    var uniqueLetters = CCAT.util.uniq(word.split(''));
    var letter = rng.pick(uniqueLetters);
    var correctCount = word.split('').filter(function (c) { return c === letter; }).length;
    var candidates = CCAT.util.uniq([correctCount - 2, correctCount - 1, correctCount + 1, correctCount + 2, correctCount + 3].filter(function (n) { return n >= 0 && n !== correctCount; }));
    var distractors = rng.sample(candidates, Math.min(4, candidates.length));
    while (distractors.length < 4) { var extra = correctCount + distractors.length + 2; if (distractors.indexOf(extra) === -1) distractors.push(extra); }
    var optionObjs = [{ v: correctCount, ok: true }].concat(distractors.map(function (v) { return { v: v, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });
    return {
      category: 'attention', subtype: 'char-count', difficulty: difficulty,
      prompt: '',
      question: 'How many times does the letter "' + letter.toUpperCase() + '" appear in the word "' + word.toUpperCase() + '"?',
      options: shuffled.map(function (o) { return String(o.v); }),
      correctIndex: correctIndex,
      explanation: '"' + word.toUpperCase() + '" contains the letter "' + letter.toUpperCase() + '" exactly ' + correctCount + ' time' + (correctCount === 1 ? '' : 's') + '.',
      fastMethod: 'Point at each letter in turn (even just with your eyes) and count only the target letter - do not try to count by scanning at a glance.'
    };
  }

  var ATTENTION_SUBTYPE_FN = { 'exact-match': genExactMatch, 'odd-different': genOddOneDifferent, 'char-count': genCharacterCount };

  function generateAttentionQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && ATTENTION_SUBTYPE_FN[forceSubtype]) return ATTENTION_SUBTYPE_FN[forceSubtype](rng, difficulty);
    var roll = rng.float();
    var q;
    if (roll < 0.45) q = genExactMatch(rng, difficulty);
    else if (roll < 0.8) q = genOddOneDifferent(rng, difficulty);
    else q = genCharacterCount(rng, difficulty);
    if (!q) q = genExactMatch(rng, difficulty) || genOddOneDifferent(rng, difficulty) || genCharacterCount(rng, difficulty);
    return q;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.attention = generateAttentionQuestion;
})(typeof window !== 'undefined' ? window : global);
