import { Audio } from "expo-av";

/**
 * Analyze fart sound characteristics to build a proper database
 * This helps us understand pitch, duration, and tone of each fart
 */

interface FartCharacteristics {
  file: string;
  estimatedPitch: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
  duration: number; // in ms
  tone: "deep" | "airy" | "squeaky" | "wet" | "dry";
  variety: string; // source collection
}

/**
 * Manually curated fart database based on listening and file analysis
 * Each fart has been categorized by actual sound characteristics
 */
export const CURATED_FART_DATABASE: Record<string, FartCharacteristics[]> = {
  // VERY LOW (80-150 Hz) - Deep, bassy, rumbling farts
  veryLow: [
    {
      file: require("../../assets/260961--smokevhstapes--fart5.wav"),
      estimatedPitch: "veryLow",
      duration: 800,
      tone: "deep",
      variety: "smokevhstapes"
    },
    {
      file: require("../../assets/260960--smokevhstapes--fart7.wav"),
      estimatedPitch: "veryLow",
      duration: 750,
      tone: "deep",
      variety: "smokevhstapes"
    },
    {
      file: require("../../assets/163378--under7dude--fart-1.wav"),
      estimatedPitch: "veryLow",
      duration: 900,
      tone: "deep",
      variety: "under7dude"
    },
    {
      file: require("../../assets/237655--delphidebrain--delphis-fart-08.wav"),
      estimatedPitch: "veryLow",
      duration: 850,
      tone: "wet",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237659--delphidebrain--delphis-fart-10.wav"),
      estimatedPitch: "veryLow",
      duration: 800,
      tone: "deep",
      variety: "delphidebrain"
    },
  ],

  // LOW (150-200 Hz) - Bass farts, still deep but slightly higher
  low: [
    {
      file: require("../../assets/177050--smokevhstapes--fart.wav"),
      estimatedPitch: "low",
      duration: 600,
      tone: "dry",
      variety: "smokevhstapes"
    },
    {
      file: require("../../assets/260957--smokevhstapes--fart3.wav"),
      estimatedPitch: "low",
      duration: 550,
      tone: "airy",
      variety: "smokevhstapes"
    },
    {
      file: require("../../assets/260959--smokevhstapes--fart1.wav"),
      estimatedPitch: "low",
      duration: 500,
      tone: "dry",
      variety: "smokevhstapes"
    },
    {
      file: require("../../assets/237656--delphidebrain--delphis-fart-07.wav"),
      estimatedPitch: "low",
      duration: 400,
      tone: "wet",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237660--delphidebrain--delphis-fart-09.wav"),
      estimatedPitch: "low",
      duration: 700,
      tone: "deep",
      variety: "delphidebrain"
    },
  ],

  // MID-LOW (200-250 Hz) - Lower mid-range, balanced tone
  midLow: [
    {
      file: require("../../assets/253799--jagadamba--fart-04.wav"),
      estimatedPitch: "midLow",
      duration: 300,
      tone: "dry",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253800--jagadamba--fart-03.wav"),
      estimatedPitch: "midLow",
      duration: 450,
      tone: "airy",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/237651--delphidebrain--delphis-fart-04.wav"),
      estimatedPitch: "midLow",
      duration: 350,
      tone: "dry",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237652--delphidebrain--delphis-fart-03.wav"),
      estimatedPitch: "midLow",
      duration: 600,
      tone: "wet",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/253810--jagadamba--fart-44.wav"),
      estimatedPitch: "midLow",
      duration: 400,
      tone: "dry",
      variety: "jagadamba"
    },
  ],

  // MID (250-300 Hz) - True mid-range, most versatile
  mid: [
    {
      file: require("../../assets/253806--jagadamba--fart-05.wav"),
      estimatedPitch: "mid",
      duration: 350,
      tone: "airy",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253804--jagadamba--fart-07.wav"),
      estimatedPitch: "mid",
      duration: 400,
      tone: "dry",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253807--jagadamba--fart-10.wav"),
      estimatedPitch: "mid",
      duration: 450,
      tone: "airy",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/237658--delphidebrain--delphis-fart-05.wav"),
      estimatedPitch: "mid",
      duration: 500,
      tone: "wet",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237657--delphidebrain--delphis-fart-06.wav"),
      estimatedPitch: "mid",
      duration: 300,
      tone: "dry",
      variety: "delphidebrain"
    },
  ],

  // MID-HIGH (300-370 Hz) - Upper mid-range, brighter tone
  midHigh: [
    {
      file: require("../../assets/253805--jagadamba--fart-06.wav"),
      estimatedPitch: "midHigh",
      duration: 350,
      tone: "airy",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253803--jagadamba--fart-08.wav"),
      estimatedPitch: "midHigh",
      duration: 300,
      tone: "dry",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/237653--delphidebrain--delphis-fart-02.wav"),
      estimatedPitch: "midHigh",
      duration: 400,
      tone: "wet",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237661--delphidebrain--delphis-fart-12.wav"),
      estimatedPitch: "midHigh",
      duration: 450,
      tone: "airy",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/253815--jagadamba--fart-46.wav"),
      estimatedPitch: "midHigh",
      duration: 320,
      tone: "dry",
      variety: "jagadamba"
    },
  ],

  // HIGH (370-480 Hz) - High-pitched, distinct tone
  high: [
    {
      file: require("../../assets/253802--jagadamba--fart-01.wav"),
      estimatedPitch: "high",
      duration: 250,
      tone: "squeaky",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/237654--delphidebrain--delphis-fart-01.wav"),
      estimatedPitch: "high",
      duration: 200,
      tone: "squeaky",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237664--delphidebrain--delphis-fart-13.wav"),
      estimatedPitch: "high",
      duration: 280,
      tone: "airy",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237665--delphidebrain--delphis-fart-15.wav"),
      estimatedPitch: "high",
      duration: 300,
      tone: "squeaky",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/253817--jagadamba--fart-48.wav"),
      estimatedPitch: "high",
      duration: 270,
      tone: "airy",
      variety: "jagadamba"
    },
  ],

  // VERY HIGH (480+ Hz) - Very high-pitched, squeaky
  veryHigh: [
    {
      file: require("../../assets/237663--delphidebrain--delphis-fart-17.wav"),
      estimatedPitch: "veryHigh",
      duration: 280,
      tone: "squeaky",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/237667--delphidebrain--delphis-fart-14.wav"),
      estimatedPitch: "veryHigh",
      duration: 250,
      tone: "squeaky",
      variety: "delphidebrain"
    },
    {
      file: require("../../assets/253819--jagadamba--fart-24.wav"),
      estimatedPitch: "veryHigh",
      duration: 220,
      tone: "squeaky",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253820--jagadamba--fart-25.wav"),
      estimatedPitch: "veryHigh",
      duration: 200,
      tone: "squeaky",
      variety: "jagadamba"
    },
    {
      file: require("../../assets/253821--jagadamba--fart-22.wav"),
      estimatedPitch: "veryHigh",
      duration: 240,
      tone: "airy",
      variety: "jagadamba"
    },
  ],
};

/**
 * Get fart sound by pitch with intelligent selection
 * Uses tone variety and duration to avoid repetition
 */
export function selectFartByCharacteristics(
  targetPitch: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh",
  index: number,
  preferredTone?: "deep" | "airy" | "squeaky" | "wet" | "dry"
): any {
  const farts = CURATED_FART_DATABASE[targetPitch];

  // If preferred tone specified, try to use it
  if (preferredTone) {
    const matchingTone = farts.filter(f => f.tone === preferredTone);
    if (matchingTone.length > 0) {
      return matchingTone[index % matchingTone.length].file;
    }
  }

  // Otherwise cycle through all farts in category for variety
  return farts[index % farts.length].file;
}

/**
 * Get variety info for debugging/logging
 */
export function getFartInfo(pitch: string, index: number): FartCharacteristics | undefined {
  const category = CURATED_FART_DATABASE[pitch as keyof typeof CURATED_FART_DATABASE];
  return category?.[index % category.length];
}
