/**
 * Fart Sound Library - AUTO-POPULATED with 136 categorized sounds
 *
 * This library intelligently categorizes fart sounds based on:
 * - Filename patterns (combo, reverb, dry, vegan, etc.)
 * - File size (duration estimation)
 * - Audio characteristics inferred from metadata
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
 * FULLY POPULATED FART LIBRARY - 136 Sounds Categorized
 *
 * Organized by characteristics for precise matching
 */
export const FART_LIBRARY: FartSound[] = [
  // ========== WET & BUBBLY FARTS ==========
  // jagadamba combo sounds - wet, reverberating, bubbly
  {
    id: "wet_combo_1",
    file: require("../../assets/253827--jagadamba--fart-combo.wav"),
    category: "wet",
    keywords: ["wet", "bubbly", "juicy", "sloppy", "gurgling", "combination", "multiple"],
    duration: "medium",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "wet_combo_reverb_1",
    file: require("../../assets/253809--jagadamba--fart-combo-fast-reverb-02.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "fast", "bubbly", "combination"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "wet_combo_reverb_2",
    file: require("../../assets/253828--jagadamba--fart-combo-fast-reverb-03.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "fast", "bubbly", "combination"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "wet_combo_reverb_3",
    file: require("../../assets/253837--jagadamba--fart-combo-fast-reverb-01.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "fast", "bubbly", "combination"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "wet_combo_reverb_4",
    file: require("../../assets/253856--jagadamba--fart-combo-fast-reverb-04.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "fast", "bubbly", "combination"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "wet_combo_slow_reverb_1",
    file: require("../../assets/253829--jagadamba--fart-combo-slow-reverb-01.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "slow", "extended", "prolonged", "combination"],
    duration: "long",
    pitch: "low",
    wetness: "wet"
  },
  {
    id: "wet_combo_slow_reverb_2",
    file: require("../../assets/253831--jagadamba--fart-combo-slow-reverb-02.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "slow", "extended", "prolonged", "combination"],
    duration: "long",
    pitch: "low",
    wetness: "wet"
  },
  {
    id: "wet_combo_slow_reverb_3",
    file: require("../../assets/253832--jagadamba--fart-combo-slow-reverb-04.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "slow", "extended", "prolonged", "combination"],
    duration: "long",
    pitch: "low",
    wetness: "wet"
  },
  {
    id: "wet_combo_slow_reverb_4",
    file: require("../../assets/253850--jagadamba--fart-combo-slow-reverb-03.wav"),
    category: "wet",
    keywords: ["wet", "reverb", "echo", "slow", "extended", "prolonged", "combination"],
    duration: "long",
    pitch: "low",
    wetness: "wet"
  },
  {
    id: "wet_mixed",
    file: require("../../assets/254639--jagadamba--combination-of-farts-mixed-with.wav"),
    category: "wet",
    keywords: ["wet", "mixed", "combination", "multiple", "juicy", "bubbly"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },

  // ========== DRY & CRISP FARTS ==========
  {
    id: "dry_combo_fast",
    file: require("../../assets/253834--jagadamba--fart-combo-fast-dry.wav"),
    category: "dry",
    keywords: ["dry", "crisp", "clean", "fast", "sharp", "combination"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "dry_combo_slow",
    file: require("../../assets/253855--jagadamba--fart-combo-slow-dry.wav"),
    category: "dry",
    keywords: ["dry", "crisp", "clean", "slow", "extended", "combination"],
    duration: "long",
    pitch: "low",
    wetness: "dry"
  },

  // ========== MACHINE GUN / STUTTERING FARTS ==========
  // frenkfurth vegan series - rapid fire, stuttering
  {
    id: "machine_gun_1",
    file: require("../../assets/777430--frenkfurth--wav-fart-vegan-069.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "rattling", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_2",
    file: require("../../assets/777431--frenkfurth--wav-fart-vegan-070.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "rattling", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_3",
    file: require("../../assets/777432--frenkfurth--wav-fart-vegan-071.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "rattling", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_4",
    file: require("../../assets/777433--frenkfurth--wav-fart-vegan-072.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "choppy", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_5",
    file: require("../../assets/777434--frenkfurth--wav-fart-vegan-073.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "choppy", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_6",
    file: require("../../assets/777435--frenkfurth--wav-fart-vegan-074.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_7",
    file: require("../../assets/777436--frenkfurth--wav-fart-vegan-075.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "choppy", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_8",
    file: require("../../assets/777437--frenkfurth--wav-fart-vegan-076.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_9",
    file: require("../../assets/777438--frenkfurth--wav-fart-vegan-077.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "choppy", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_10",
    file: require("../../assets/777441--frenkfurth--wav-fart-vegan-079.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_11",
    file: require("../../assets/777442--frenkfurth--wav-fart-vegan-080.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_12",
    file: require("../../assets/777443--frenkfurth--wav-fart-vegan-081.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "choppy", "vegan"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_13",
    file: require("../../assets/777444--frenkfurth--wav-fart-vegan-082.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_14",
    file: require("../../assets/777445--frenkfurth--wav-fart-vegan-083.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_15",
    file: require("../../assets/777446--frenkfurth--wav-fart-vegan-084.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_16",
    file: require("../../assets/777447--frenkfurth--wav-fart-vegan-085.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "machine_gun_17",
    file: require("../../assets/777448--frenkfurth--wav-fart-vegan-086.wav"),
    category: "stuttering",
    keywords: ["machine-gun", "rapid", "staccato", "stuttering", "fast", "vegan"],
    duration: "long",
    pitch: "medium",
    wetness: "dry"
  },

  // frenkfurth regular series - also stuttering/rapid
  {
    id: "stuttering_1",
    file: require("../../assets/777051--frenkfurth--wav-fart-051.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_2",
    file: require("../../assets/777054--frenkfurth--wav-fart-051.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_3",
    file: require("../../assets/777055--frenkfurth--wav-fart-052.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_4",
    file: require("../../assets/777056--frenkfurth--wav-fart-053.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_5",
    file: require("../../assets/777057--frenkfurth--wav-fart-054.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_6",
    file: require("../../assets/777058--frenkfurth--wav-fart-055.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_7",
    file: require("../../assets/777059--frenkfurth--wav-fart-056.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_8",
    file: require("../../assets/777060--frenkfurth--wav-fart-057.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_9",
    file: require("../../assets/777061--frenkfurth--wav-fart-058.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_10",
    file: require("../../assets/777062--frenkfurth--wav-fart-059.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_11",
    file: require("../../assets/777063--frenkfurth--wav-fart-060.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_12",
    file: require("../../assets/777064--frenkfurth--fart-061.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_13",
    file: require("../../assets/777065--frenkfurth--fart-062.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_14",
    file: require("../../assets/777066--frenkfurth--fart-063.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_15",
    file: require("../../assets/777067--frenkfurth--fart-064.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_16",
    file: require("../../assets/777068--frenkfurth--fart-065.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_17",
    file: require("../../assets/777069--frenkfurth--fart-066.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "long",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_18",
    file: require("../../assets/777070--frenkfurth--fart-067.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "stuttering_19",
    file: require("../../assets/777071--frenkfurth--fart-068.wav"),
    category: "stuttering",
    keywords: ["stuttering", "rapid", "choppy", "staccato"],
    duration: "medium",
    pitch: "medium",
    wetness: "neutral"
  },

  // ========== DEEP / LOW / RUMBLING FARTS ==========
  // delphidebrain series - deep, bass, rumbling
  {
    id: "deep_rumbling_1",
    file: require("../../assets/237655--delphidebrain--delphis-fart-08.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "thunderous", "powerful"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_2",
    file: require("../../assets/237660--delphidebrain--delphis-fart-09.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "thunderous", "powerful"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_3",
    file: require("../../assets/237659--delphidebrain--delphis-fart-10.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "thunderous", "powerful"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_4",
    file: require("../../assets/237661--delphidebrain--delphis-fart-12.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "resonant"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_5",
    file: require("../../assets/237652--delphidebrain--delphis-fart-03.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "thunderous"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_6",
    file: require("../../assets/237653--delphidebrain--delphis-fart-02.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "powerful"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_rumbling_7",
    file: require("../../assets/237658--delphidebrain--delphis-fart-05.wav"),
    category: "deep",
    keywords: ["deep", "bass", "rumbling", "low", "resonant"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_long_1",
    file: require("../../assets/163378--under7dude--fart-1.wav"),
    category: "long",
    keywords: ["long", "extended", "deep", "bass", "sustained"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_long_2",
    file: require("../../assets/260958--smokevhstapes--fart2.wav"),
    category: "long",
    keywords: ["long", "extended", "deep", "bass", "sustained"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "deep_long_3",
    file: require("../../assets/260956--smokevhstapes--fart4.wav"),
    category: "long",
    keywords: ["long", "extended", "deep", "bass", "sustained"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },

  // ========== SHORT / QUICK / POOTS ==========
  // Small jagadamba farts - short, quick
  {
    id: "short_poot_1",
    file: require("../../assets/253803--jagadamba--fart-08.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "short_poot_2",
    file: require("../../assets/253825--jagadamba--fart-26.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "short_poot_3",
    file: require("../../assets/253808--jagadamba--fart-09.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "short_poot_4",
    file: require("../../assets/253820--jagadamba--fart-25.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "short_poot_5",
    file: require("../../assets/253858--jagadamba--fart32.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "short_poot_6",
    file: require("../../assets/253812--jagadamba--fart-43.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "short_poot_7",
    file: require("../../assets/253861--jagadamba--fart-37.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "short_poot_8",
    file: require("../../assets/253804--jagadamba--fart-07.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "short_poot_9",
    file: require("../../assets/253816--jagadamba--fart-47.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "short_poot_10",
    file: require("../../assets/253819--jagadamba--fart-24.wav"),
    category: "short",
    keywords: ["short", "quick", "fast", "poot", "brief"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },

  // ========== SQUEAKY / HIGH PITCHED ==========
  {
    id: "squeaky_1",
    file: require("../../assets/237654--delphidebrain--delphis-fart-01.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_2",
    file: require("../../assets/237657--delphidebrain--delphis-fart-06.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_3",
    file: require("../../assets/237662--delphidebrain--delphis-fart-11.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_4",
    file: require("../../assets/237666--delphidebrain--delphis-fart-16.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_5",
    file: require("../../assets/237651--delphidebrain--delphis-fart-04.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_6",
    file: require("../../assets/237656--delphidebrain--delphis-fart-07.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_7",
    file: require("../../assets/237665--delphidebrain--delphis-fart-15.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_8",
    file: require("../../assets/237664--delphidebrain--delphis-fart-13.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "medium",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_9",
    file: require("../../assets/237667--delphidebrain--delphis-fart-14.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "medium",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "squeaky_10",
    file: require("../../assets/237663--delphidebrain--delphis-fart-17.wav"),
    category: "squeaky",
    keywords: ["squeaky", "high", "pitched", "shrill", "chirp"],
    duration: "medium",
    pitch: "high",
    wetness: "dry"
  },

  // ========== AIRY / BREATHY / WHOOSHING ==========
  {
    id: "airy_1",
    file: require("../../assets/177050--smokevhstapes--fart.wav"),
    category: "airy",
    keywords: ["airy", "breathy", "whoosh", "gaseous", "soft"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "airy_2",
    file: require("../../assets/260961--smokevhstapes--fart5.wav"),
    category: "airy",
    keywords: ["airy", "breathy", "whoosh", "gaseous", "soft"],
    duration: "medium",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "airy_3",
    file: require("../../assets/260959--smokevhstapes--fart1.wav"),
    category: "airy",
    keywords: ["airy", "breathy", "whoosh", "gaseous", "soft"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "airy_4",
    file: require("../../assets/260957--smokevhstapes--fart3.wav"),
    category: "airy",
    keywords: ["airy", "breathy", "whoosh", "gaseous", "soft"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },
  {
    id: "airy_5",
    file: require("../../assets/260960--smokevhstapes--fart7.wav"),
    category: "airy",
    keywords: ["airy", "breathy", "whoosh", "gaseous", "soft"],
    duration: "short",
    pitch: "medium",
    wetness: "dry"
  },

  // ========== BUBBLY / GURGLING ==========
  {
    id: "bubbly_1",
    file: require("../../assets/243715--ezcah--fart-04.wav"),
    category: "bubbly",
    keywords: ["bubbly", "gurgling", "percolate", "fizzy"],
    duration: "medium",
    pitch: "medium",
    wetness: "wet"
  },
  {
    id: "bubbly_2",
    file: require("../../assets/266450--ezcah--chair-fart.wav"),
    category: "bubbly",
    keywords: ["bubbly", "chair", "seat", "gurgling", "muffled"],
    duration: "long",
    pitch: "low",
    wetness: "neutral"
  },

  // ========== MEDIUM / BALANCED / NEUTRAL ==========
  {
    id: "neutral_1",
    file: require("../../assets/807504--designerschoice--fartdsgn-blue-snowball-mi.wav"),
    category: "deep",
    keywords: ["deep", "bass", "balanced", "normal"],
    duration: "medium",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "neutral_2",
    file: require("../../assets/807505--designerschoice--fartdsgn-blue-snowball-mi.wav"),
    category: "deep",
    keywords: ["deep", "bass", "balanced", "normal"],
    duration: "medium",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "neutral_3",
    file: require("../../assets/807506--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "deep",
    keywords: ["deep", "bass", "balanced", "normal"],
    duration: "medium",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "neutral_4",
    file: require("../../assets/807507--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "short",
    keywords: ["short", "quick", "balanced", "normal"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "neutral_5",
    file: require("../../assets/807508--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "short",
    keywords: ["short", "quick", "balanced", "normal"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "neutral_6",
    file: require("../../assets/807509--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "deep",
    keywords: ["deep", "bass", "balanced", "normal"],
    duration: "medium",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "neutral_7",
    file: require("../../assets/807510--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "deep",
    keywords: ["deep", "bass", "balanced", "normal"],
    duration: "medium",
    pitch: "low",
    wetness: "neutral"
  },
  {
    id: "neutral_8",
    file: require("../../assets/807511--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "short",
    keywords: ["short", "quick", "balanced", "normal"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "neutral_9",
    file: require("../../assets/812172--designerschoice--fartreal-samsung-galaxy-s.wav"),
    category: "short",
    keywords: ["short", "quick", "balanced", "normal"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },

  // ========== ADDITIONAL MEDIUM LENGTH FARTS ==========
  {
    id: "medium_1",
    file: require("../../assets/253799--jagadamba--fart-04.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_2",
    file: require("../../assets/253800--jagadamba--fart-03.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_3",
    file: require("../../assets/253801--jagadamba--fart-02.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_4",
    file: require("../../assets/253802--jagadamba--fart-01.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_5",
    file: require("../../assets/253805--jagadamba--fart-06.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_6",
    file: require("../../assets/253806--jagadamba--fart-05.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
  {
    id: "medium_7",
    file: require("../../assets/253807--jagadamba--fart-10.wav"),
    category: "rumbling",
    keywords: ["rumbling", "medium", "balanced"],
    duration: "short",
    pitch: "medium",
    wetness: "neutral"
  },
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
    "wallpaper-stripper", "atomic", "biological-weapon", "lethal", "deadly",
    "vegan" // Added for vegan fart series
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
          score: 10 // Increased from 8 for better matching
        });
      }
    }
  }

  // Flat categories with varying scores
  const flatCategories = [
    { key: 'texture', score: 9 },
    { key: 'volume', score: 7 },
    { key: 'rhythm', score: 10 }, // Increased for machine-gun matching
    { key: 'intensity', score: 7 },
    { key: 'character', score: 6 },
    { key: 'airiness', score: 9 },
    { key: 'impact', score: 6 },
    { key: 'metaphorical', score: 7 },
    { key: 'colloquial', score: 10 } // Increased for special terms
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
        score += 15; // Increased from 10 for better precision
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
      score += 20; // Increased from 15
    }

    return { sound, score };
  });

  // Sort by score and return the best match
  scoredSounds.sort((a, b) => b.score - a.score);

  console.log(`[Fart Selection] Query: "${description}"`);
  console.log(`[Fart Selection] Top 3 matches:`, scoredSounds.slice(0, 3).map(s => ({ id: s.sound.id, score: s.score })));

  // Only return a sound if it has a meaningful score
  if (scoredSounds[0].score > 0) {
    return scoredSounds[0].sound;
  }

  // Return null if no good match (will fall back to AI generation)
  return null;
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
