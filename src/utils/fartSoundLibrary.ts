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
 * Analyzes user description and finds the best matching fart sound from library
 */
export function selectFartSound(description: string): FartSound | null {
  if (FART_LIBRARY.length === 0) {
    return null; // No sounds uploaded yet
  }

  const descLower = description.toLowerCase();
  const words = descLower.split(/\s+/);

  // Score each sound based on keyword matches
  const scoredSounds = FART_LIBRARY.map(sound => {
    let score = 0;

    // Check for exact keyword matches
    for (const keyword of sound.keywords) {
      if (descLower.includes(keyword)) {
        score += 10;
      }
    }

    // Check for individual word matches
    for (const word of words) {
      if (sound.keywords.some(k => k.includes(word) || word.includes(k))) {
        score += 3;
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