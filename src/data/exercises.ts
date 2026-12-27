import type { KeyboardLayoutId } from '../types';

/**
 * Onboarding practical typing test passages (all written in English,
 * tailored to naturally exercise each physical keyboard layout's key placements).
 */
export const ONBOARDING_TEST_PASSAGES: Record<KeyboardLayoutId, string> = {
  CH: "Steady rhythm always beats rushing on the keyboard. Keep your fingers resting on the home row as you glide across each letter. Today we visited a small café in Zürich before taking the train past Genève. Good posture and calm focus build lasting muscle memory, even when typing words like résumé, façade, or déjà vu with crisp accuracy.",
  DE: "Steady rhythm always beats rushing on the keyboard. Keep your fingers resting on the home row as you glide across each letter. Today we walked down a quiet Straße in München before booking a train to Zürich. Good posture and calm focus build lasting muscle memory, even when typing words like über, naïve, or doppelgänger with crisp accuracy.",
  US: "Steady rhythm always beats rushing on the keyboard. Keep your fingers resting on the home row as you glide across each letter. Today we sketched a clean layout, reviewed our notes, and tested every key from left to right. Good posture and calm focus build lasting muscle memory; accuracy first, and steady speed will naturally follow.",
};

/**
 * Curated English word bank grouped by typing skill and layout features.
 */
export const WORD_BANK = {
  homeRowBasic: [
    'ask', 'sad', 'lad', 'dad', 'add', 'all', 'fall', 'hall', 'half', 'glad',
    'dash', 'flash', 'glass', 'shall', 'flask', 'salad', 'slash', 'flags',
    'jacks', 'ash', 'has', 'had', 'gas', 'jag', 'lag', 'sag', 'lass', 'gala',
  ],
  topRowWords: [
    'quiet', 'write', 'power', 'tower', 'water', 'route', 'outer', 'upper',
    'quite', 'quote', 'equip', 'type', 'port', 'pour', 'true', 'trip', 'tree',
    'wire', 'rope', 'pure', 'peer', 'tier', 'riot', 'root', 'your', 'zero',
  ],
  bottomRowWords: [
    'cabin', 'civic', 'vivid', 'comic', 'basic', 'magic', 'music', 'banjo',
    'brown', 'crown', 'climb', 'blank', 'zinc', 'zone', 'cozy', 'lazy', 'maze',
    'next', 'text', 'vibe', 'move', 'cave', 'wave', 'name', 'beam', 'calm',
  ],
  commonEnglish: [
    'craft', 'focus', 'steady', 'rhythm', 'muscle', 'memory', 'finger', 'smooth',
    'gentle', 'bright', 'simple', 'modern', 'signal', 'motion', 'screen', 'planet',
    'garden', 'coffee', 'bridge', 'window', 'pocket', 'harbor', 'silver', 'timber',
    'canvas', 'hammer', 'method', 'system', 'puzzle', 'rocket', 'vector', 'pixel',
    'arcade', 'chrono', 'ember', 'quartz', 'velvet', 'meadow', 'summit', 'beacon',
    'lantern', 'compass', 'journal', 'chapter', 'pattern', 'balance', 'clarity',
    'precision', 'velocity', 'practice', 'keyboard', 'training', 'progress',
  ],
  qwertzZYWords: [
    'zero', 'zone', 'zoom', 'zeal', 'zest', 'zinc', 'cozy', 'lazy', 'haze', 'maze',
    'yard', 'year', 'yell', 'yoga', 'yolk', 'your', 'youth', 'sync', 'myth', 'type',
    'rhythm', 'system', 'puzzle', 'breeze', 'freeze', 'zigzag', 'analyze', 'crystal',
  ],
  chSpecialSentences: [
    "Order a warm espresso at the café in Zürich and check the résumé on your desk.",
    "The façade of the old museum near Genève glows amber at dusk, creating déjà vu.",
    "A naïve explorer packed a café thermos, a crisp map of Zürich, and an extra coat.",
    "Keep your right pinky relaxed when tapping ö, ä, ü, and shifting cleanly for é, à, è, and ç.",
  ],
  deSpecialSentences: [
    "Walk down the quiet Straße in München toward the corner café before sunrise.",
    "Keep your right pinky steady on ö, ä, ü, and reach smoothly up for ß without looking down.",
    "A calm traveler rode from Zürich to München, reading an über detailed guide to pixel art.",
    "Precision on words like Straße, größer, naïve, and doppelgänger builds effortless control.",
  ],
  usSpecialSentences: [
    "Keep your right pinky anchored on ; and reach smoothly for ' [ ] and / without peeking.",
    "Good code reads clearly: list[0] = 'alpha'; check the path/to/file and verify every quote.",
    "Don't rush punctuation; crisp commas, colons, and apostrophes keep your rhythm unbroken.",
    "Type 'ready/set/go' cleanly: balance left-hand letters with right-pinky symbols like ; and '.",
  ],
  capitalizationSentences: [
    "Shift with the opposite hand: Press Right Shift for A, S, D, F and Left Shift for J, K, L.",
    "Monday through Friday, Maya practiced Ten Minutes each morning before opening New York Times.",
    "Craftsmanship rewards patience. Every Capital Letter should feel smooth, deliberate, and calm.",
    "Lucas and Claire traveled from Zurich to Berlin, then flew to Boston for the Pixel Craft Expo.",
  ],
  speedSprintPassages: [
    "Flow state arrives when your eyes read two words ahead while your fingers execute the current word automatically. Trust the home row bumps under your index fingers, keep your wrists light, and let each keystroke land with an even tempo.",
    "Fast touch typists do not slam the keys; they glide across the board with minimal finger lift. Maintain a quiet rhythm, breathe steadily, and prioritize clean accuracy over reckless bursts. Speed is the natural byproduct of zero hesitation.",
    "Every crisp keystroke reinforces the neural pathways between sight and touch. Stay anchored on your home keys, return your fingers after every reach, and watch your words per minute climb steadily day after day.",
  ],
};

/**
 * Generates a realistic, readable practice drill string targeting specific weak keys.
 */
export function buildWeakKeyDrill(weakKeys: string[], layout: KeyboardLayoutId): string {
  const cleanKeys = weakKeys
    .map((k) => k.toLowerCase())
    .filter((k) => k.trim().length === 1)
    .slice(0, 5);

  const fallback = layout === 'US' ? ['p', 'z', ';', 'q'] : ['p', 'y', 'z', 'ö'];
  const targets = cleanKeys.length > 0 ? cleanKeys : fallback;

  const allWords = [
    ...WORD_BANK.commonEnglish,
    ...WORD_BANK.topRowWords,
    ...WORD_BANK.bottomRowWords,
    ...WORD_BANK.qwertzZYWords,
    ...WORD_BANK.homeRowBasic,
  ];

  const uniqueWords = Array.from(new Set(allWords));

  // Add layout-friendly loanwords if special chars are among targets
  const specialWordPool: Record<string, string[]> = {
    ö: ['Zürich', 'schön', 'köln', 'hören', 'öko'],
    ä: ['näive', 'doppelgänger', 'bär', 'spät', 'wählen'],
    ü: ['Zürich', 'München', 'über', 'flügel', 'grün'],
    é: ['café', 'résumé', 'déjà', 'cliché', 'fiancé'],
    à: ['déjà', 'voilà', 'à', 'façade'],
    è: ['Genève', 'crème', 'très', 'scène'],
    ç: ['façade', 'garçon', 'aperçu', 'français'],
    ß: ['Straße', 'groß', 'weiß', 'fuß', 'heiß'],
    ';': ['step;', 'next;', 'calm;', 'done;', 'type;'],
    "'": ["don't", "can't", "it's", "we're", "you'll"],
  };

  const parts: string[] = [];

  // Part 1: Brief warm-up bigrams for the weakest keys (clean and short)
  const warmup = targets
    .map((k) => (k === 'f' || k === 'j' ? `${k}a${k} ${k}s${k}` : `f${k}f j${k}j`))
    .join(' ');
  parts.push(warmup);

  // Part 2: Matching real words for each target key
  const matchedWords: string[] = [];
  for (const key of targets) {
    if (specialWordPool[key]) {
      matchedWords.push(...specialWordPool[key].slice(0, 3));
    }
    const found = uniqueWords.filter((w) => w.toLowerCase().includes(key));
    matchedWords.push(...found.slice(0, 4));
  }

  const deduped = Array.from(new Set(matchedWords));
  while (deduped.length < 18) {
    deduped.push(WORD_BANK.commonEnglish[deduped.length % WORD_BANK.commonEnglish.length]);
  }

  parts.push(deduped.slice(0, 22).join(' '));
  return parts.join(' ');
}

/**
 * Home row exercises tailored for CH/DE (asdf jklö) vs US (asdf jkl;).
 */
export function getHomeRowAnchorText(layout: KeyboardLayoutId, level: 'intro' | 'words'): string {
  const rightPinky = layout === 'US' ? ';' : 'ö';
  if (level === 'intro') {
    return `ff jj ff jj fjdk slaj asdf jkl${rightPinky} fdsa ${rightPinky}lkj asdf jkl${rightPinky} fj dk sl a${rightPinky} sad lad dad ask all fall glad half dash flash`;
  }
  return `a lad had a glass flask; a glad dad asks all lads for a dash of salad; fall grass shall flash as a half gala lasts all day`
    .replace(/;/g, rightPinky === 'ö' ? ',' : ';');
}

export function getTopRowText(layout: KeyboardLayoutId): string {
  if (layout === 'US') {
    return "quiet type write power route water upper tower quote your true trip peer wire pure quiet port tree our outer world relies on steady upper row reaches";
  }
  return "quiet type write power route water upper tower zero zone true trip peer wire pure quiet port tree our outer world relies on steady upper row reaches";
}

export function getBottomRowText(layout: KeyboardLayoutId): string {
  if (layout === 'US') {
    return "calm cabin music basic magic vivid comic next text vibe move cave wave name beam zoom zone cozy lazy maze climb brown crown blank canvas";
  }
  return "calm cabin music basic magic vivid comic next text vibe move cave wave name beam yard year yoga myth sync climb brown crown blank canvas";
}

export function getLayoutSpecialText(layout: KeyboardLayoutId, part: 1 | 2): string {
  if (layout === 'CH') {
    return part === 1
      ? `${WORD_BANK.chSpecialSentences[3]} ${WORD_BANK.chSpecialSentences[0]}`
      : `${WORD_BANK.chSpecialSentences[1]} ${WORD_BANK.chSpecialSentences[2]}`;
  }
  if (layout === 'DE') {
    return part === 1
      ? `${WORD_BANK.deSpecialSentences[1]} ${WORD_BANK.deSpecialSentences[0]}`
      : `${WORD_BANK.deSpecialSentences[2]} ${WORD_BANK.deSpecialSentences[3]}`;
  }
  return part === 1
    ? `${WORD_BANK.usSpecialSentences[0]} ${WORD_BANK.usSpecialSentences[2]}`
    : `${WORD_BANK.usSpecialSentences[1]} ${WORD_BANK.usSpecialSentences[3]}`;
}
