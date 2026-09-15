/* Shared word/name/category data pools. Kept large and varied so generators
   can draw fresh combinations on every test. */
(function (root) {
  'use strict';
  var CCAT = root.CCAT = root.CCAT || {};

  CCAT.data = {

    // Fictional names for logic/word problems - gender-balanced, easy to read fast under time pressure
    names: [
      'Priya', 'Marcus', 'Elena', 'Tom', 'Aisha', 'Ben', 'Chloe', 'David',
      'Fatima', 'George', 'Hana', 'Ivan', 'Julia', 'Kenji', 'Laura', 'Mateo',
      'Nadia', 'Oscar', 'Petra', 'Quinn', 'Rosa', 'Sam', 'Tara', 'Umar',
      'Vera', 'Will', 'Xiu', 'Yusuf', 'Zara', 'Alex', 'Bianca', 'Carlos'
    ],

    companies: [
      'Northwind', 'Vertex', 'BluePeak', 'Solace', 'Ironbridge', 'Marlin',
      'Crestline', 'Auric', 'Havenly', 'Pinecrest', 'Ridgeway', 'Solstice'
    ],

    cities: [
      'Alden', 'Brookford', 'Castlemere', 'Denholm', 'Elmsworth', 'Fairhaven',
      'Gladstone', 'Harborview', 'Ironwood', 'Kingsmere', 'Lakecrest', 'Millbrook'
    ],

    // Generic, teachable category words for syllogisms (kept abstract/neutral so no
    // real-world knowledge can leak in and bias an answer)
    syllogismNouns: [
      'artists', 'bakers', 'cyclists', 'dancers', 'engineers', 'florists',
      'gardeners', 'hikers', 'inventors', 'jugglers', 'kayakers', 'lawyers',
      'musicians', 'nurses', 'opticians', 'painters', 'quilters', 'runners',
      'sailors', 'teachers', 'umpires', 'vets', 'welders', 'xylophonists',
      'yoga instructors', 'zookeepers', 'chefs', 'coders', 'drummers', 'editors',
      'farmers', 'guides', 'historians', 'illustrators', 'jewellers', 'keepers',
      'linguists', 'mechanics', 'novelists', 'oarsmen', 'pilots', 'quants'
    ],

    // small neutral object/attribute nouns usable as a third category in syllogisms
    syllogismAttributes: [
      'own a bicycle', 'play chess', 'speak French', 'live downtown', 'work weekends',
      'have a pet', 'drink coffee', 'wear glasses', 'travel often', 'read novels',
      'play an instrument', 'volunteer locally', 'know how to swim', 'garden at home',
      'commute by train', 'have visited Japan', 'collect stamps', 'run marathons'
    ],

    // Verbal analogy pairs, each tagged with a relation type so distractors can be
    // drawn from a DIFFERENT relation on purpose (the classic wrong-relation trap).
    analogyPairs: [
      { a: 'hot', b: 'cold', rel: 'antonym' },
      { a: 'fast', b: 'slow', rel: 'antonym' },
      { a: 'ancient', b: 'modern', rel: 'antonym' },
      { a: 'generous', b: 'stingy', rel: 'antonym' },
      { a: 'transparent', b: 'opaque', rel: 'antonym' },
      { a: 'timid', b: 'bold', rel: 'antonym' },
      { a: 'scarce', b: 'abundant', rel: 'antonym' },
      { a: 'genuine', b: 'fake', rel: 'antonym' },
      { a: 'expand', b: 'contract', rel: 'antonym' },
      { a: 'frugal', b: 'wasteful', rel: 'antonym' },

      { a: 'happy', b: 'joyful', rel: 'synonym' },
      { a: 'quick', b: 'swift', rel: 'synonym' },
      { a: 'begin', b: 'commence', rel: 'synonym' },
      { a: 'brave', b: 'courageous', rel: 'synonym' },
      { a: 'huge', b: 'enormous', rel: 'synonym' },
      { a: 'thrifty', b: 'economical', rel: 'synonym' },
      { a: 'candid', b: 'honest', rel: 'synonym' },
      { a: 'vague', b: 'ambiguous', rel: 'synonym' },
      { a: 'reluctant', b: 'unwilling', rel: 'synonym' },
      { a: 'diligent', b: 'hardworking', rel: 'synonym' },

      { a: 'finger', b: 'hand', rel: 'part-whole' },
      { a: 'page', b: 'book', rel: 'part-whole' },
      { a: 'branch', b: 'tree', rel: 'part-whole' },
      { a: 'wheel', b: 'car', rel: 'part-whole' },
      { a: 'key', b: 'keyboard', rel: 'part-whole' },
      { a: 'slice', b: 'pizza', rel: 'part-whole' },
      { a: 'chapter', b: 'novel', rel: 'part-whole' },
      { a: 'petal', b: 'flower', rel: 'part-whole' },
      { a: 'brick', b: 'wall', rel: 'part-whole' },
      { a: 'note', b: 'melody', rel: 'part-whole' },

      { a: 'chef', b: 'kitchen', rel: 'worker-place' },
      { a: 'pilot', b: 'cockpit', rel: 'worker-place' },
      { a: 'judge', b: 'courtroom', rel: 'worker-place' },
      { a: 'surgeon', b: 'operating theatre', rel: 'worker-place' },
      { a: 'farmer', b: 'field', rel: 'worker-place' },
      { a: 'teacher', b: 'classroom', rel: 'worker-place' },
      { a: 'librarian', b: 'library', rel: 'worker-place' },
      { a: 'barista', b: 'cafe', rel: 'worker-place' },

      { a: 'knife', b: 'cut', rel: 'tool-function' },
      { a: 'pen', b: 'write', rel: 'tool-function' },
      { a: 'broom', b: 'sweep', rel: 'tool-function' },
      { a: 'hammer', b: 'strike', rel: 'tool-function' },
      { a: 'camera', b: 'photograph', rel: 'tool-function' },
      { a: 'thermometer', b: 'measure temperature', rel: 'tool-function' },
      { a: 'key', b: 'unlock', rel: 'tool-function' },
      { a: 'needle', b: 'stitch', rel: 'tool-function' },

      { a: 'puppy', b: 'dog', rel: 'young-adult' },
      { a: 'kitten', b: 'cat', rel: 'young-adult' },
      { a: 'calf', b: 'cow', rel: 'young-adult' },
      { a: 'cub', b: 'lion', rel: 'young-adult' },
      { a: 'seedling', b: 'tree', rel: 'young-adult' },
      { a: 'foal', b: 'horse', rel: 'young-adult' },

      { a: 'author', b: 'book', rel: 'creator-creation' },
      { a: 'composer', b: 'symphony', rel: 'creator-creation' },
      { a: 'architect', b: 'building', rel: 'creator-creation' },
      { a: 'sculptor', b: 'statue', rel: 'creator-creation' },
      { a: 'director', b: 'film', rel: 'creator-creation' },
      { a: 'chef', b: 'dish', rel: 'creator-creation' },

      { a: 'flock', b: 'birds', rel: 'group-member' },
      { a: 'herd', b: 'cattle', rel: 'group-member' },
      { a: 'pack', b: 'wolves', rel: 'group-member' },
      { a: 'swarm', b: 'bees', rel: 'group-member' },
      { a: 'fleet', b: 'ships', rel: 'group-member' },
      { a: 'choir', b: 'singers', rel: 'group-member' },

      { a: 'drought', b: 'famine', rel: 'cause-effect' },
      { a: 'rain', b: 'flood', rel: 'cause-effect' },
      { a: 'practice', b: 'improvement', rel: 'cause-effect' },
      { a: 'spark', b: 'fire', rel: 'cause-effect' },
      { a: 'exercise', b: 'fitness', rel: 'cause-effect' },
      { a: 'neglect', b: 'decay', rel: 'cause-effect' },

      { a: 'warm', b: 'hot', rel: 'degree' },
      { a: 'annoyed', b: 'furious', rel: 'degree' },
      { a: 'drizzle', b: 'downpour', rel: 'degree' },
      { a: 'chuckle', b: 'guffaw', rel: 'degree' },
      { a: 'tap', b: 'slam', rel: 'degree' },
      { a: 'concerned', b: 'terrified', rel: 'degree' },

      { a: 'thermometer', b: 'temperature', rel: 'instrument-measured' },
      { a: 'clock', b: 'time', rel: 'instrument-measured' },
      { a: 'scale', b: 'weight', rel: 'instrument-measured' },
      { a: 'speedometer', b: 'speed', rel: 'instrument-measured' },
      { a: 'ruler', b: 'length', rel: 'instrument-measured' }
    ],

    // Vocabulary pool for synonym/antonym/odd-one-out/definition/context word questions:
    // word + a few true synonyms + true antonyms + neutral distractor words (same
    // part-of-speech) + a plain-English definition used by "word meaning" questions.
    vocabWords: [
      { word: 'meticulous', definition: 'showing great attention to detail; very careful and precise', synonyms: ['careful', 'precise', 'thorough'], antonyms: ['careless', 'sloppy', 'negligent'], neutral: ['loud', 'distant', 'yellow'] },
      { word: 'candid', definition: 'truthful and straightforward; not hiding one’s thoughts', synonyms: ['honest', 'frank', 'sincere'], antonyms: ['evasive', 'deceptive', 'guarded'], neutral: ['tall', 'quiet', 'metal'] },
      { word: 'ambiguous', definition: 'open to more than one interpretation; not clearly defined', synonyms: ['unclear', 'vague', 'uncertain'], antonyms: ['clear', 'definite', 'explicit'], neutral: ['heavy', 'round', 'early'] },
      { word: 'resilient', definition: 'able to recover quickly from difficulties; tough', synonyms: ['tough', 'adaptable', 'hardy'], antonyms: ['fragile', 'brittle', 'delicate'], neutral: ['salty', 'square', 'distant'] },
      { word: 'frugal', definition: 'sparing with money or resources; economical', synonyms: ['thrifty', 'economical', 'sparing'], antonyms: ['wasteful', 'extravagant', 'lavish'], neutral: ['narrow', 'silent', 'bright'] },
      { word: 'concise', definition: 'giving information clearly and in few words', synonyms: ['brief', 'succinct', 'terse'], antonyms: ['verbose', 'wordy', 'rambling'], neutral: ['warm', 'square', 'sour'] },
      { word: 'diligent', definition: 'showing steady, careful effort in work or duties', synonyms: ['hardworking', 'industrious', 'conscientious'], antonyms: ['lazy', 'idle', 'negligent'], neutral: ['circular', 'distant', 'salty'] },
      { word: 'transparent', definition: 'easy to see through or understand; open and honest', synonyms: ['clear', 'obvious', 'evident'], antonyms: ['opaque', 'hidden', 'obscure'], neutral: ['loud', 'heavy', 'early'] },
      { word: 'volatile', definition: 'liable to change rapidly and unpredictably', synonyms: ['unstable', 'erratic', 'unpredictable'], antonyms: ['stable', 'steady', 'consistent'], neutral: ['tall', 'square', 'sweet'] },
      { word: 'lenient', definition: 'more merciful or tolerant than expected; not strict', synonyms: ['mild', 'tolerant', 'merciful'], antonyms: ['strict', 'harsh', 'severe'], neutral: ['metal', 'round', 'distant'] },
      { word: 'coherent', definition: 'logical and consistent; easy to follow', synonyms: ['logical', 'consistent', 'clear'], antonyms: ['confusing', 'disjointed', 'incoherent'], neutral: ['salty', 'narrow', 'loud'] },
      { word: 'ubiquitous', definition: 'found everywhere; appearing very widely', synonyms: ['widespread', 'pervasive', 'everywhere'], antonyms: ['rare', 'scarce', 'uncommon'], neutral: ['heavy', 'quiet', 'square'] },
      { word: 'candour', definition: 'the quality of being open and honest', synonyms: ['honesty', 'frankness', 'openness'], antonyms: ['deceit', 'secrecy', 'evasiveness'], neutral: ['gravity', 'texture', 'width'] },
      { word: 'pragmatic', definition: 'dealing with things sensibly and practically', synonyms: ['practical', 'realistic', 'sensible'], antonyms: ['idealistic', 'impractical', 'unrealistic'], neutral: ['circular', 'distant', 'loud'] },
      { word: 'redundant', definition: 'no longer needed; superfluous', synonyms: ['unnecessary', 'superfluous', 'excess'], antonyms: ['essential', 'necessary', 'vital'], neutral: ['tall', 'salty', 'early'] },
      { word: 'skeptical', definition: 'not easily convinced; having doubts', synonyms: ['doubtful', 'unconvinced', 'wary'], antonyms: ['trusting', 'credulous', 'convinced'], neutral: ['round', 'metal', 'distant'] },
      { word: 'meagre', definition: 'lacking in quantity or richness; scant', synonyms: ['scant', 'sparse', 'insufficient'], antonyms: ['abundant', 'plentiful', 'ample'], neutral: ['loud', 'circular', 'warm'] },
      { word: 'tenacious', definition: 'holding firmly to a course of action; persistent', synonyms: ['persistent', 'determined', 'unyielding'], antonyms: ['irresolute', 'wavering', 'yielding'], neutral: ['square', 'salty', 'distant'] },
      { word: 'impartial', definition: 'treating all sides equally; not biased', synonyms: ['unbiased', 'neutral', 'fair'], antonyms: ['biased', 'prejudiced', 'partisan'], neutral: ['tall', 'metal', 'loud'] },
      { word: 'novice', definition: 'a person new to a skill or activity; a beginner', synonyms: ['beginner', 'amateur', 'trainee'], antonyms: ['expert', 'veteran', 'professional'], neutral: ['circular', 'warm', 'distant'] },
      { word: 'succinct', definition: 'briefly and clearly expressed', synonyms: ['brief', 'concise', 'compact'], antonyms: ['lengthy', 'rambling', 'verbose'], neutral: ['salty', 'square', 'quiet'] },
      { word: 'benevolent', definition: 'kind and generous; wishing others well', synonyms: ['kind', 'generous', 'charitable'], antonyms: ['malicious', 'cruel', 'unkind'], neutral: ['tall', 'round', 'loud'] },
      { word: 'obsolete', definition: 'no longer produced or used; out of date', synonyms: ['outdated', 'antiquated', 'defunct'], antonyms: ['current', 'modern', 'up-to-date'], neutral: ['salty', 'narrow', 'warm'] },
      { word: 'plausible', definition: 'seeming reasonable or probable; believable', synonyms: ['credible', 'believable', 'reasonable'], antonyms: ['implausible', 'unlikely', 'far-fetched'], neutral: ['circular', 'loud', 'metal'] },
      { word: 'stagnant', definition: 'showing no activity; not developing or progressing', synonyms: ['motionless', 'still', 'inactive'], antonyms: ['dynamic', 'flourishing', 'thriving'], neutral: ['salty', 'square', 'tall'] },
      { word: 'versatile', definition: 'able to adapt to many different functions or activities', synonyms: ['adaptable', 'flexible', 'multi-skilled'], antonyms: ['limited', 'specialised', 'inflexible'], neutral: ['distant', 'warm', 'round'] },
      { word: 'prudent', definition: 'acting with care and thought for the future; sensible', synonyms: ['sensible', 'cautious', 'wise'], antonyms: ['reckless', 'careless', 'rash'], neutral: ['loud', 'salty', 'circular'] },
      { word: 'inevitable', definition: 'certain to happen; unavoidable', synonyms: ['unavoidable', 'certain', 'inescapable'], antonyms: ['avoidable', 'uncertain', 'preventable'], neutral: ['tall', 'metal', 'narrow'] },
      { word: 'cordial', definition: 'warm and friendly in manner', synonyms: ['friendly', 'warm', 'amiable'], antonyms: ['hostile', 'unfriendly', 'cold'], neutral: ['square', 'distant', 'salty'] },
      { word: 'arbitrary', definition: 'based on random choice rather than reason or system', synonyms: ['random', 'unreasoned', 'capricious'], antonyms: ['reasoned', 'principled', 'justified'], neutral: ['loud', 'round', 'warm'] }
    ],

    // Contextual word-choice ("fill in the blank") sentence bank: one correct fit + plausible
    // near-miss distractors that are the wrong register, wrong polarity, or wrong shade of meaning.
    // Hand-authored (natural sentence generation isn't rule-based the way arithmetic is) but the
    // option SET, order and pairing with other question types is fully randomised per test.
    sentenceCompletions: [
      { sentence: 'Despite the ___ evidence against him, the defendant maintained his innocence.', correct: 'compelling', distractors: ['negligible', 'irrelevant', 'outdated', 'polite'] },
      { sentence: 'The manager’s ___ feedback left the team unsure whether the project had succeeded or failed.', correct: 'ambiguous', distractors: ['glowing', 'brutal', 'punctual', 'colourful'] },
      { sentence: 'Years of drought had left the once-fertile valley completely ___.', correct: 'barren', distractors: ['crowded', 'humid', 'affordable', 'lucrative'] },
      { sentence: 'The new policy was so ___ that even long-serving staff struggled to understand it.', correct: 'convoluted', distractors: ['brief', 'popular', 'cautious', 'seasonal'] },
      { sentence: 'Rather than admit the mistake, she tried to ___ responsibility onto her colleague.', correct: 'deflect', distractors: ['celebrate', 'measure', 'schedule', 'illustrate'] },
      { sentence: 'The committee praised her ___ leadership during the crisis, noting how calm she remained.', correct: 'composed', distractors: ['erratic', 'absent', 'expensive', 'colourful'] },
      { sentence: 'His ___ remarks during the meeting offended several clients.', correct: 'tactless', distractors: ['diplomatic', 'inaudible', 'lengthy', 'scheduled'] },
      { sentence: 'The startup’s growth was ___, doubling in size every few months.', correct: 'exponential', distractors: ['stagnant', 'seasonal', 'illegal', 'modest'] },
      { sentence: 'Even after the merger, the two departments remained largely ___ of one another.', correct: 'independent', distractors: ['fond', 'suspicious', 'jealous', 'reliant'] },
      { sentence: 'The auditor’s report was refreshingly ___, listing both strengths and failures without spin.', correct: 'candid', distractors: ['flattering', 'delayed', 'confidential', 'lengthy'] },
      { sentence: 'The old machinery was finally declared ___ and replaced with modern equipment.', correct: 'obsolete', distractors: ['profitable', 'portable', 'popular', 'affordable'] },
      { sentence: 'Given how ___ the budget was, the team had to cut several planned features.', correct: 'meagre', distractors: ['generous', 'flexible', 'confidential', 'seasonal'] },
      { sentence: 'The negotiator remained ___, refusing to raise his voice even as talks grew tense.', correct: 'unflappable', distractors: ['irritable', 'absent', 'unqualified', 'talkative'] },
      { sentence: 'Critics called the film’s plot ___, since three separate scenes contradicted each other.', correct: 'incoherent', distractors: ['predictable', 'lucrative', 'lighthearted', 'lengthy'] },
      { sentence: 'The new hire was praised for being ___, happily switching between marketing and support tasks.', correct: 'versatile', distractors: ['punctual', 'talkative', 'senior', 'cautious'] },
      { sentence: 'The evidence was only ___, so the jury could not reach a unanimous verdict.', correct: 'circumstantial', distractors: ['overwhelming', 'irrelevant', 'documented', 'public'] },
      { sentence: 'Her ___ approach to spending meant the department finished the year under budget.', correct: 'frugal', distractors: ['reckless', 'seasonal', 'popular', 'formal'] },
      { sentence: 'The witness’s account was ___ with what the security footage showed.', correct: 'consistent', distractors: ['irritated', 'unfamiliar', 'expensive', 'delayed'] },
      { sentence: 'The professor’s lecture was so ___ that most students left more confused than before.', correct: 'convoluted', distractors: ['brief', 'well-attended', 'punctual', 'affordable'] },
      { sentence: 'Although he disagreed with the decision, he gave a ___ nod and moved on.', correct: 'reluctant', distractors: ['delighted', 'confused', 'formal', 'public'] },
      { sentence: 'The report’s conclusions were ___ by three independent studies.', correct: 'corroborated', distractors: ['ignored', 'delayed', 'translated', 'shortened'] },
      { sentence: 'The team’s ___ planning meant they were ready long before the deadline.', correct: 'meticulous', distractors: ['careless', 'expensive', 'informal', 'seasonal'] },
      { sentence: 'His explanation only made the situation more ___.', correct: 'perplexing', distractors: ['profitable', 'punctual', 'affordable', 'seasonal'] },
      { sentence: 'The charity relies on ___ donations rather than one large annual gift.', correct: 'incremental', distractors: ['illegal', 'confidential', 'overseas', 'seasonal'] },
      { sentence: 'She remained ___ about the project’s chances, despite everyone else’s doubts.', correct: 'optimistic', distractors: ['unaware', 'punctual', 'formal', 'absent'] }
    ],

    // Attention-to-detail: realistic short business "codes" used to build matching tasks
    codePrefixes: ['INV', 'REF', 'ORD', 'PRJ', 'ACC', 'TCK', 'SKU', 'PO', 'CUST', 'BATCH'],

    // Vocabulary theme groups for odd-one-out word questions (each group shares a category;
    // the odd one belongs to a different but plausible-looking category)
    wordGroups: [
      { theme: 'fruits', items: ['apple', 'mango', 'papaya', 'apricot', 'guava'], foreignTheme: 'vegetables', foreignItem: 'spinach' },
      { theme: 'tools', items: ['hammer', 'wrench', 'chisel', 'pliers', 'screwdriver'], foreignTheme: 'kitchenware', foreignItem: 'spatula' },
      { theme: 'emotions', items: ['joy', 'anger', 'sorrow', 'fear', 'surprise'], foreignTheme: 'sensations', foreignItem: 'warmth' },
      { theme: 'musical instruments', items: ['violin', 'cello', 'viola', 'double bass', 'harp'], foreignTheme: 'percussion', foreignItem: 'drum' },
      { theme: 'weather phenomena', items: ['hurricane', 'blizzard', 'monsoon', 'drought', 'tornado'], foreignTheme: 'landforms', foreignItem: 'plateau' },
      { theme: 'units of time', items: ['minute', 'hour', 'day', 'week', 'month'], foreignTheme: 'units of length', foreignItem: 'metre' },
      { theme: 'modes of transport', items: ['bicycle', 'scooter', 'motorbike', 'car', 'bus'], foreignTheme: 'vessels', foreignItem: 'canoe' },
      { theme: 'precious stones', items: ['ruby', 'emerald', 'sapphire', 'topaz', 'amethyst'], foreignTheme: 'metals', foreignItem: 'platinum' },
      { theme: 'reading materials', items: ['novel', 'magazine', 'newspaper', 'brochure', 'pamphlet'], foreignTheme: 'writing tools', foreignItem: 'fountain pen' },
      { theme: 'cooking methods', items: ['boiling', 'roasting', 'grilling', 'steaming', 'frying'], foreignTheme: 'food storage', foreignItem: 'refrigeration' }
    ]
  };
})(typeof window !== 'undefined' ? window : global);
