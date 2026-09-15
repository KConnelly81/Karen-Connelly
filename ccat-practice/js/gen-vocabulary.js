/* Vocabulary / word-relationship generator: nearest-synonym, nearest-opposite,
   and "which word breaks the group" questions built from data.vocabWords. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};
  var D = CCAT.data;

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function distractorFillerWords(rng, entry, excludeSet, count) {
    var pool = [];
    entry.antonyms.forEach(function (w) { pool.push(w); });
    entry.neutral.forEach(function (w) { pool.push(w); });
    D.vocabWords.forEach(function (e) {
      if (e === entry) return;
      pool.push(e.word);
      e.neutral.forEach(function (w) { pool.push(w); });
    });
    pool = CCAT.util.uniq(pool).filter(function (w) { return !excludeSet.has(w); });
    return rng.sample(pool, Math.min(count, pool.length));
  }

  function genSynonym(rng, difficulty, wantAntonym) {
    for (var attempt = 0; attempt < 25; attempt++) {
      var entry = rng.pick(D.vocabWords);
      var correctBucket = wantAntonym ? entry.antonyms : entry.synonyms;
      if (correctBucket.length === 0) continue;
      var correct = rng.pick(correctBucket);
      var excludeSet = new Set([entry.word, correct]);
      var numOptions = difficulty === 'easy' ? 4 : 5;
      var distractors = [];
      // include the "trap" word: the true opposite bucket item, since it's the classic wrong answer
      var trapBucket = wantAntonym ? entry.synonyms : entry.antonyms;
      if (trapBucket.length > 0) {
        var trap = rng.pick(trapBucket);
        if (!excludeSet.has(trap)) { distractors.push(trap); excludeSet.add(trap); }
      }
      var filler = distractorFillerWords(rng, entry, excludeSet, numOptions - 1 - distractors.length);
      distractors = distractors.concat(filler);
      if (distractors.length < numOptions - 1) continue;
      distractors = distractors.slice(0, numOptions - 1);

      var optionObjs = [{ text: correct, ok: true }].concat(distractors.map(function (w) { return { text: w, ok: false }; }));
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'verbal', subtype: wantAntonym ? 'vocab-antonym' : 'vocab-synonym', difficulty: difficulty,
        prompt: '',
        question: 'Which word means most nearly the ' + (wantAntonym ? 'OPPOSITE OF' : 'SAME AS') + ' "' + entry.word.toUpperCase() + '"?',
        options: shuffled.map(function (o) { return capitalize(o.text); }),
        correctIndex: correctIndex,
        explanation: '"' + capitalize(correct) + '" is the closest ' + (wantAntonym ? 'opposite' : 'synonym') + ' of "' + entry.word + '". ' +
          (trapBucketNote(wantAntonym, entry, correct)),
        fastMethod: 'Put the target word in a short sentence, then swap in each option - the one that keeps ' + (wantAntonym ? 'the sentence meaning the opposite' : 'the sentence meaning the same thing') + ' is correct.'
      };
    }
    return null;
  }

  function trapBucketNote(wantAntonym, entry, correct) {
    var otherBucket = wantAntonym ? entry.synonyms : entry.antonyms;
    if (otherBucket.length === 0) return '';
    return 'Watch out for words like "' + otherBucket[0] + '" - that is a ' + (wantAntonym ? 'synonym' : 'antonym') + ' of "' + entry.word + '", the opposite of what the question asks for.';
  }

  function genOddOneOutMeaning(rng, difficulty) {
    for (var attempt = 0; attempt < 25; attempt++) {
      var entry = rng.pick(D.vocabWords);
      if (entry.synonyms.length < 3) continue;
      var groupWords = rng.sample(entry.synonyms, Math.min(3, entry.synonyms.length));
      // pull one more synonym from elsewhere if we have < 3 unique here (rare) - otherwise proceed
      var oddSourceIsAntonym = rng.bool(0.6);
      var oddPool = oddSourceIsAntonym ? entry.antonyms : entry.neutral;
      if (oddPool.length === 0) continue;
      var odd = rng.pick(oddPool);
      var groupPlusOdd = groupWords.concat([odd]);
      if (CCAT.util.uniq(groupPlusOdd).length !== groupPlusOdd.length) continue;

      var need = difficulty === 'easy' ? 4 : 5;
      var options = groupPlusOdd.slice();
      if (options.length < need) {
        // extras must also be synonyms of entry.word to keep group coherent
        var moreSyn = entry.synonyms.filter(function (w) { return options.indexOf(w) === -1; });
        moreSyn.forEach(function (w) { if (options.length < need) options.push(w); });
      }
      options = options.slice(0, need);
      if (options.indexOf(odd) === -1) continue; // odd got trimmed out, retry

      var optionObjs = options.map(function (w) { return { text: w, ok: w === odd }; });
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'verbal', subtype: 'vocab-odd-meaning', difficulty: difficulty,
        prompt: '',
        question: 'All but one of these words mean roughly the same as "' + entry.word.toUpperCase() + '". Which one does NOT belong?',
        options: shuffled.map(function (o) { return capitalize(o.text); }),
        correctIndex: correctIndex,
        explanation: '"' + capitalize(odd) + '" ' + (oddSourceIsAntonym ? 'is actually an OPPOSITE of "' + entry.word + '"' : 'is unrelated in meaning to "' + entry.word + '"') + ', while every other option is a synonym of "' + entry.word + '".',
        fastMethod: 'Mentally sort the options into "means the same" vs "does not" - the odd one out is whichever does not fit the same-meaning group.'
      };
    }
    return null;
  }

  function genDefinitionMatch(rng, difficulty) {
    for (var attempt = 0; attempt < 25; attempt++) {
      var entry = rng.pick(D.vocabWords);
      if (!entry.definition) continue;
      var excludeSet = new Set([entry.word]);
      var numOptions = difficulty === 'easy' ? 4 : 5;
      var distractorPool = D.vocabWords.filter(function (e) { return e !== entry; }).map(function (e) { return e.word; });
      var distractors = rng.sample(distractorPool, numOptions - 1);
      if (distractors.length < numOptions - 1) continue;

      var optionObjs = [{ text: entry.word, ok: true }].concat(distractors.map(function (w) { return { text: w, ok: false }; }));
      var shuffled = rng.shuffle(optionObjs);
      var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

      return {
        category: 'verbal', subtype: 'vocab-definition', difficulty: difficulty,
        prompt: '',
        question: 'Which word means: "' + entry.definition + '"?',
        options: shuffled.map(function (o) { return capitalize(o.text); }),
        correctIndex: correctIndex,
        explanation: '"' + capitalize(entry.word) + '" means ' + entry.definition + '.',
        fastMethod: 'Turn the definition into your own one-word guess BEFORE looking at the options, then match it - this stops the wrong options from anchoring your thinking.'
      };
    }
    return null;
  }

  function genSentenceCompletion(rng, difficulty) {
    var item = rng.pick(D.sentenceCompletions);
    var numDistractors = difficulty === 'easy' ? 3 : 4;
    var distractors = rng.sample(item.distractors, Math.min(numDistractors, item.distractors.length));
    var optionObjs = [{ text: item.correct, ok: true }].concat(distractors.map(function (w) { return { text: w, ok: false }; }));
    var shuffled = rng.shuffle(optionObjs);
    var correctIndex = shuffled.findIndex(function (o) { return o.ok; });

    return {
      category: 'verbal', subtype: 'vocab-context', difficulty: difficulty,
      prompt: '',
      question: 'Choose the word that best completes the sentence:\n\n' + item.sentence,
      options: shuffled.map(function (o) { return capitalize(o.text); }),
      correctIndex: correctIndex,
      explanation: '"' + capitalize(item.correct) + '" is the only option that fits both the meaning and the tone of the sentence.',
      fastMethod: 'Read the sentence and predict the kind of word needed (positive/negative, strong/mild) before reading the options - then pick the option matching that prediction.'
    };
  }

  var SUBTYPE_FN = {
    synonym: function (rng, difficulty) { return genSynonym(rng, difficulty, false); },
    antonym: function (rng, difficulty) { return genSynonym(rng, difficulty, true); },
    'odd-meaning': genOddOneOutMeaning,
    definition: genDefinitionMatch,
    context: genSentenceCompletion
  };

  function generateVocabularyQuestion(rng, difficulty, forceSubtype) {
    if (forceSubtype && SUBTYPE_FN[forceSubtype]) {
      return SUBTYPE_FN[forceSubtype](rng, difficulty);
    }
    var roll = rng.float();
    var q;
    if (roll < 0.3) q = genSynonym(rng, difficulty, false);
    else if (roll < 0.55) q = genSynonym(rng, difficulty, true);
    else if (roll < 0.7) q = genOddOneOutMeaning(rng, difficulty);
    else if (roll < 0.85) q = genDefinitionMatch(rng, difficulty);
    else q = genSentenceCompletion(rng, difficulty);
    if (!q) q = genSynonym(rng, difficulty, false) || genSynonym(rng, difficulty, true) || genOddOneOutMeaning(rng, difficulty) || genDefinitionMatch(rng, difficulty) || genSentenceCompletion(rng, difficulty);
    return q;
  }

  CCAT.generators = CCAT.generators || {};
  CCAT.generators.vocabulary = generateVocabularyQuestion;
})(typeof window !== 'undefined' ? window : global);
