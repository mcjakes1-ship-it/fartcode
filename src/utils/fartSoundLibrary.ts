/**
 * Fart Sound Library
 *
 * This library categorizes and selects appropriate fart sounds based on user descriptions.
 *
 * To use this library:
 * 1. Download fart sounds from freesound.org (search: "fart", "flatulence", "gas")
 * 2. Upload them to assets/sounds/ folder using the SOUNDS tab in Vibecode app
 * 3. Add the file references below in the FART_LIBRARY constant
 *
 * Recommended sound types to collect from freesound.org:
 * - Short/Quick farts (0.5-1 second)
 * - Long farts (2-5 seconds)
 * - Wet/Bubbly farts
 * - Dry farts
 * - Squeaky/High-pitched farts
 * - Deep/Low-pitched farts
 * - Rumbling farts
 * - Airy/Breathy farts
 * - Machine-gun/Stuttering farts
 * - Reverberating farts
 */

export interface FartSound {
  id: string;
  file: any; // require() reference
  category: FartCategory;
  keywords: string[];
  duration: "short" | "medium" | "long";
  pitch: "high" | "medium" | "low";
  wetness: "dry" | "neutral" | "wet";
}

export type FartCategory =
  | "short"
  | "long"
  | "wet"
  | "dry"
  | "squeaky"
  | "deep"
  | "bubbly"
  | "airy"
  | "rumbling"
  | "stuttering";

/**
 * FART SOUND LIBRARY
 *
 * Once you upload sounds to assets/sounds/, uncomment and fill in the entries below.
 * Example format:
 *
 * {
 *   id: "short_squeaky_1",
 *   file: require("../../assets/sounds/short_squeaky_fart.mp3"),
 *   category: "squeaky",
 *   keywords: ["short", "squeaky", "high", "quick", "fast", "chirp"],
 *   duration: "short",
 *   pitch: "high",
 *   wetness: "dry"
 * }
 */
export const FART_LIBRARY: FartSound[] = [
  // UNCOMMENT AND ADD YOUR SOUNDS HERE AFTER UPLOADING TO assets/sounds/

  // Short & Quick Farts
  // {
  //   id: "short_1",
  //   file: require("../../assets/sounds/short_fart_1.mp3"),
  //   category: "short",
  //   keywords: ["short", "quick", "fast", "brief", "poot", "toot"],
  //   duration: "short",
  //   pitch: "medium",
  //   wetness: "neutral"
  // },

  // Long Farts
  // {
  //   id: "long_1",
  //   file: require("../../assets/sounds/long_fart_1.mp3"),
  //   category: "long",
  //   keywords: ["long", "extended", "sustained", "drawn-out", "continuous"],
  //   duration: "long",
  //   pitch: "medium",
  //   wetness: "neutral"
  // },

  // Wet/Bubbly Farts
  // {
  //   id: "wet_bubbly_1",
  //   file: require("../../assets/sounds/wet_fart_1.mp3"),
  //   category: "wet",
  //   keywords: ["wet", "bubbly", "juicy", "moist", "sloppy", "gurgling"],
  //   duration: "medium",
  //   pitch: "medium",
  //   wetness: "wet"
  // },

  // Dry Farts
  // {
  //   id: "dry_1",
  //   file: require("../../assets/sounds/dry_fart_1.mp3"),
  //   category: "dry",
  //   keywords: ["dry", "crisp", "clean", "sharp"],
  //   duration: "short",
  //   pitch: "medium",
  //   wetness: "dry"
  // },

  // Squeaky/High-Pitched Farts
  // {
  //   id: "squeaky_1",
  //   file: require("../../assets/sounds/squeaky_fart_1.mp3"),
  //   category: "squeaky",
  //   keywords: ["squeaky", "high", "pitched", "chirp", "whistle", "shrill"],
  //   duration: "short",
  //   pitch: "high",
  //   wetness: "dry"
  // },

  // Deep/Low Farts
  // {
  //   id: "deep_1",
  //   file: require("../../assets/sounds/deep_fart_1.mp3"),
  //   category: "deep",
  //   keywords: ["deep", "low", "bass", "rumbling", "thunder", "heavy"],
  //   duration: "medium",
  //   pitch: "low",
  //   wetness: "neutral"
  // },

  // Bubbly Farts
  // {
  //   id: "bubbly_1",
  //   file: require("../../assets/sounds/bubbly_fart_1.mp3"),
  //   category: "bubbly",
  //   keywords: ["bubbly", "bubble", "gurgle", "percolate", "fizzy"],
  //   duration: "medium",
  //   pitch: "medium",
  //   wetness: "wet"
  // },

  // Airy/Breathy Farts
  // {
  //   id: "airy_1",
  //   file: require("../../assets/sounds/airy_fart_1.mp3"),
  //   category: "airy",
  //   keywords: ["airy", "breathy", "whisper", "soft", "gentle", "whoosh"],
  //   duration: "short",
  //   pitch: "high",
  //   wetness: "dry"
  // },

  // Rumbling Farts
  // {
  //   id: "rumbling_1",
  //   file: require("../../assets/sounds/rumbling_fart_1.mp3"),
  //   category: "rumbling",
  //   keywords: ["rumbling", "rumble", "vibrating", "trembling", "rolling"],
  //   duration: "medium",
  //   pitch: "low",
  //   wetness: "neutral"
  // },

  // Stuttering/Machine-gun Farts
  // {
  //   id: "stuttering_1",
  //   file: require("../../assets/sounds/stuttering_fart_1.mp3"),
  //   category: "stuttering",
  //   keywords: ["stuttering", "staccato", "machine-gun", "rapid", "choppy", "rattling"],
  //   duration: "medium",
  //   pitch: "medium",
  //   wetness: "dry"
  // },
];

/**
 * Comprehensive Fart Descriptor Dictionary - 200+ adjectives organized by categories
 */
const FART_DESCRIPTORS = {
  // Duration descriptors
  duration: {
    short: [
      "brief", "quick", "fast", "fleeting", "abrupt", "sudden", "instant", "snappy",
      "brisk", "hasty", "swift", "prompt", "expeditious", "momentary", "transient",
      "ephemeral", "cursory", "perfunctory", "truncated", "abbreviated"
    ],
    medium: [
      "moderate", "average", "standard", "typical", "regular", "normal", "balanced",
      "measured", "intermediate", "medium-length", "mid-range", "conventional"
    ],
    long: [
      "extended", "prolonged", "sustained", "drawn-out", "lengthy", "continuous",
      "protracted", "enduring", "persistent", "lingering", "marathon", "epic",
      "never-ending", "eternal", "infinite", "boundless", "unending", "interminable"
    ]
  },

  // Pitch descriptors
  pitch: {
    high: [
      "squeaky", "shrill", "piercing", "high-pitched", "treble", "sharp", "acute",
      "chirping", "whistling", "screeching", "tinny", "reedy", "piping", "soprano",
      "falsetto", "strident", "penetrating", "ear-splitting", "needle-sharp"
    ],
    medium: [
      "balanced", "neutral", "middle", "moderate", "tenor", "alto", "mid-range",
      "harmonious", "melodic", "tuneful", "even-toned", "median"
    ],
    low: [
      "deep", "bass", "rumbling", "low-pitched", "baritone", "booming", "resonant",
      "thunderous", "sonorous", "profound", "guttural", "hollow", "cavernous",
      "subterranean", "bottomless", "abyssal", "seismic", "tectonic"
    ]
  },

  // Wetness descriptors
  wetness: {
    wet: [
      "juicy", "moist", "sloppy", "damp", "soggy", "liquid", "aqueous", "watery",
      "dripping", "saturated", "soaked", "drenched", "splashy", "squelchy",
      "mucous", "phlegmatic", "viscous", "goopy", "slimy", "mucilaginous",
      "gelatinous", "oozing", "seeping", "leaking", "dribbling", "trickling"
    ],
    neutral: [
      "balanced", "moderate", "typical", "standard", "normal", "average",
      "conventional", "unremarkable", "ordinary", "regular"
    ],
    dry: [
      "crisp", "clean", "sharp", "arid", "parched", "desiccated", "dehydrated",
      "powdery", "dusty", "crackling", "papery", "brittle", "stiff", "rigid"
    ]
  },

  // Texture & quality descriptors
  texture: [
    "bubbly", "gurgling", "percolating", "fizzy", "effervescent", "foamy",
    "frothy", "carbonated", "sparkling", "sputtering", "crackling", "popping",
    "rippling", "undulating", "fluttering", "quivering", "trembling", "vibrating",
    "oscillating", "pulsating", "throbbing", "reverberating", "echoing"
  ],

  // Volume descriptors
  volume: [
    "loud", "thunderous", "deafening", "ear-shattering", "booming", "blaring",
    "roaring", "bellowing", "resounding", "clamorous", "stentorian", "vociferous",
    "quiet", "soft", "gentle", "muffled", "hushed", "subdued", "faint", "whisper-soft",
    "barely-audible", "stealthy", "ninja-like", "silent-but-deadly"
  ],

  // Rhythm & pattern descriptors
  rhythm: [
    "stuttering", "staccato", "machine-gun", "rapid-fire", "choppy", "rattling",
    "sputtering", "intermittent", "sporadic", "erratic", "irregular", "syncopated",
    "rhythmic", "pulsing", "beating", "drumming", "tapping", "cascading",
    "sequential", "consecutive", "repetitive", "cyclic", "periodic"
  ],

  // Intensity descriptors
  intensity: [
    "powerful", "forceful", "vigorous", "robust", "mighty", "potent", "fierce",
    "violent", "explosive", "volcanic", "cataclysmic", "apocalyptic", "nuclear",
    "gentle", "mild", "delicate", "subtle", "understated", "tentative", "timid",
    "wimpy", "feeble", "weak", "anemic", "lethargic"
  ],

  // Character & personality descriptors
  character: [
    "aggressive", "assertive", "confident", "bold", "brazen", "audacious",
    "shameless", "unapologetic", "defiant", "rebellious", "mischievous",
    "sneaky", "cunning", "sly", "devious", "treacherous", "sinister",
    "innocent", "naive", "accidental", "unintentional", "inadvertent",
    "playful", "whimsical", "jovial", "cheerful", "lighthearted", "amusing"
  ],

  // Airy & breathiness descriptors
  airiness: [
    "airy", "breathy", "gaseous", "vaporous", "ethereal", "wispy", "feathery",
    "gossamer", "delicate", "wafting", "floating", "drifting", "whooshing",
    "hissing", "sighing", "exhaling", "puffing", "billowing", "cloudy"
  ],

  // Impact & effect descriptors
  impact: [
    "shocking", "startling", "surprising", "alarming", "disturbing", "unsettling",
    "offensive", "obnoxious", "noxious", "toxic", "putrid", "rancid", "foul",
    "satisfying", "relieving", "therapeutic", "cathartic", "liberating",
    "embarrassing", "mortifying", "humiliating", "awkward", "uncomfortable"
  ],

  // Metaphorical descriptors
  metaphorical: [
    "musical", "trumpet-like", "trombone-esque", "horn-like", "saxophonic",
    "mechanical", "engine-like", "motorcycle-esque", "chainsaw-like",
    "animalistic", "bestial", "primal", "barbaric", "savage",
    "supernatural", "otherworldly", "alien", "cosmic", "dimensional",
    "industrial", "factory-like", "machinery-esque", "hydraulic", "pneumatic"
  ],

  // Comedic & colloquial descriptors
  colloquial: [
    "rip-roaring", "cheek-flapping", "booty-blasting", "butt-trumpet",
    "thunder-from-down-under", "trouser-cough", "air-biscuit", "pants-rattler",
    "chair-shaker", "room-clearer", "crop-dusting", "paint-peeler",
    "wallpaper-stripper", "atomic", "biological-weapon", "lethal", "deadly"
  ]
};

// Create a flattened lookup map for O(1) descriptor searches
// Maps descriptor -> array of category info for faster matching
let descriptorLookupCache: Map<string, Array<{ category: string; subcategory?: string; score: number }>> | null = null;

function buildDescriptorCache() {
  if (descriptorLookupCache) return descriptorLookupCache;

  descriptorLookupCache = new Map();

  // Duration, pitch, wetness (nested)
  const nestedCategories = ['duration', 'pitch', 'wetness'] as const;
  for (const category of nestedCategories) {
    const categoryData = FART_DESCRIPTORS[category];
    for (const [subcategory, descriptors] of Object.entries(categoryData)) {
      for (const descriptor of descriptors as string[]) {
        if (!descriptorLookupCache.has(descriptor)) {
          descriptorLookupCache.set(descriptor, []);
        }
        descriptorLookupCache.get(descriptor)!.push({
          category,
          subcategory,
          score: 8
        });
      }
    }
  }

  // Flat categories with varying scores
  const flatCategories = [
    { key: 'texture', score: 7 },
    { key: 'volume', score: 6 },
    { key: 'rhythm', score: 7 },
    { key: 'intensity', score: 6 },
    { key: 'character', score: 5 },
    { key: 'airiness', score: 7 },
    { key: 'impact', score: 5 },
    { key: 'metaphorical', score: 6 },
    { key: 'colloquial', score: 8 }
  ] as const;

  for (const { key, score } of flatCategories) {
    const descriptors = FART_DESCRIPTORS[key] as string[];
    for (const descriptor of descriptors) {
      if (!descriptorLookupCache.has(descriptor)) {
        descriptorLookupCache.set(descriptor, []);
      }
      descriptorLookupCache.get(descriptor)!.push({
        category: key,
        score
      });
    }
  }

  return descriptorLookupCache;
}

/**
 * Analyzes user description and finds the best matching fart sound from library
 * Uses comprehensive descriptor matching with 200+ adjectives (optimized with caching)
 */
export function selectFartSound(description: string): FartSound | null {
  if (FART_LIBRARY.length === 0) {
    return null; // No sounds uploaded yet
  }

  const descLower = description.toLowerCase();
  const words = descLower.split(/\s+/);

  // Build cache on first use
  const cache = buildDescriptorCache();

  // Score each sound based on keyword matches
  const scoredSounds = FART_LIBRARY.map(sound => {
    let score = 0;

    // Check for exact keyword matches in sound's keywords
    for (const keyword of sound.keywords) {
      if (descLower.includes(keyword)) {
        score += 10;
      }
    }

    // Use cached lookup for descriptor matching - much faster!
    for (const word of words) {
      const matches = cache.get(word);
      if (matches) {
        for (const match of matches) {
          // Check if this descriptor applies to this sound
          if (match.subcategory) {
            // Nested category (duration, pitch, wetness)
            const soundValue = sound[match.category as 'duration' | 'pitch' | 'wetness'];
            if (soundValue === match.subcategory) {
              score += match.score;
            }
          } else {
            // Flat category - always applies
            score += match.score;
          }
        }
      }
    }

    // Also check if full phrases match descriptors
    for (const [descriptor, matches] of cache.entries()) {
      if (descriptor.length > 4 && descLower.includes(descriptor)) {
        for (const match of matches) {
          if (match.subcategory) {
            const soundValue = sound[match.category as 'duration' | 'pitch' | 'wetness'];
            if (soundValue === match.subcategory) {
              score += match.score;
            }
          } else {
            score += match.score;
          }
        }
      }
    }

    // Bonus for category name match
    if (descLower.includes(sound.category)) {
      score += 15;
    }

    return { sound, score };
  });

  // Sort by score and return the best match
  scoredSounds.sort((a, b) => b.score - a.score);

  // Only return a sound if it has a meaningful score
  if (scoredSounds[0].score > 0) {
    return scoredSounds[0].sound;
  }

  // Return random sound if no good match
  return FART_LIBRARY[Math.floor(Math.random() * FART_LIBRARY.length)];
}

/**
 * Get all available descriptors for reference or UI display
 */
export function getAllDescriptors(): typeof FART_DESCRIPTORS {
  return FART_DESCRIPTORS;
}

/**
 * Get a random descriptor from a specific category for suggestions
 */
export function getRandomDescriptor(category?: keyof typeof FART_DESCRIPTORS): string {
  if (category && FART_DESCRIPTORS[category]) {
    const categoryDescriptors = FART_DESCRIPTORS[category];
    if (Array.isArray(categoryDescriptors)) {
      return categoryDescriptors[Math.floor(Math.random() * categoryDescriptors.length)];
    } else {
      // For nested objects like duration, pitch, wetness
      const subCategories = Object.values(categoryDescriptors).flat();
      return subCategories[Math.floor(Math.random() * subCategories.length)] as string;
    }
  }

  // Return random from all descriptors
  const allCategories = Object.keys(FART_DESCRIPTORS) as Array<keyof typeof FART_DESCRIPTORS>;
  const randomCategory = allCategories[Math.floor(Math.random() * allCategories.length)];
  return getRandomDescriptor(randomCategory);
}

/**
 * Gets the file URI for a fart sound
 */
export function getFartSoundUri(sound: FartSound): any {
  return sound.file;
}

/**
 * Check if the library has sounds loaded
 */
export function hasLibrarySounds(): boolean {
  return FART_LIBRARY.length > 0;
}