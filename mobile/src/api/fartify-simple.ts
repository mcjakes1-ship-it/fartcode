import { Audio } from "expo-av";
import { transcribeAudioWithTimestamps } from "./transcribe-audio-enhanced";

/**
 * SIMPLIFIED FARTIFY ALGORITHM
 *
 * This version works like a musical instrument:
 * 1. Get word timestamps from transcription
 * 2. Map each word to a fart from our musical scale
 * 3. Play farts in sequence matching the timing
 *
 * No complex pitch analysis, just simple note-to-fart mapping like piano keys
 */

// Musical scale of 8 farts representing do-re-mi-fa-sol-la-ti-do
// Selected from our database for their clear, distinct pitches
const FART_MUSICAL_SCALE = [
  require("../../assets/260961--smokevhstapes--fart5.wav"),      // Do (very low)
  require("../../assets/260959--smokevhstapes--fart1.wav"),      // Re (low)
  require("../../assets/253800--jagadamba--fart-03.wav"),        // Mi (mid-low)
  require("../../assets/253806--jagadamba--fart-05.wav"),        // Fa (mid)
  require("../../assets/253805--jagadamba--fart-06.wav"),        // Sol (mid-high)
  require("../../assets/253802--jagadamba--fart-01.wav"),        // La (high)
  require("../../assets/237664--delphidebrain--delphis-fart-13.wav"), // Ti (high)
  require("../../assets/237663--delphidebrain--delphis-fart-17.wav"), // Do (very high)
];

// Map note names to scale indices for known melodies
const NOTE_TO_SCALE_INDEX: Record<string, number> = {
  "do": 0,
  "re": 1,
  "mi": 2,
  "fa": 3,
  "sol": 4,
  "la": 5,
  "ti": 6,
  "do-high": 7,
};

export interface SimpleFartifyResult {
  sequence: Array<{
    pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
    index: number;
    startTime: number;
    duration: number;
  }>;
  totalDuration: number;
  transcript: string;
}

/**
 * Get fart sound from our musical scale by index
 */
export function getFartFromScale(index: number): any {
  return FART_MUSICAL_SCALE[index % FART_MUSICAL_SCALE.length];
}

/**
 * Check if this is Happy Birthday and return the melody pattern
 */
function getHappyBirthdayMelody(): number[] {
  // Happy Birthday melody in scale degrees (0-7)
  // "Hap-py birth-day to you" (repeat 2x), "Hap-py birth-day dear [name]", "Hap-py birth-day to you"
  return [
    4, 4, 5, 4, 7, 6,      // Sol sol la sol do-high ti
    4, 4, 5, 4, 1, 7,      // Sol sol la sol re do-high (actually should be one octave up)
    4, 4, 4, 2, 7, 6, 5,   // Sol sol sol mi do-high ti la
    3, 3, 2, 7, 1, 7       // Fa fa mi do-high re do-high
  ];
}

/**
 * Simple Fartify - Map words to fart scale
 */
export const fartifyAudioSimple = async (audioUri: string): Promise<SimpleFartifyResult> => {
  try {
    console.log("Starting Simple Fartify...");

    // Step 1: Get word-level timestamps
    const transcriptionResult = await transcribeAudioWithTimestamps(audioUri);
    console.log("Transcription:", transcriptionResult.text);
    console.log("Word count:", transcriptionResult.words.length);

    // Step 2: Get audio duration
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
    const status = await sound.getStatusAsync();
    if (!status.isLoaded) throw new Error("Failed to load audio");
    const durationMs = status.durationMillis || 0;
    await sound.unloadAsync();

    // Step 3: Check if this is Happy Birthday
    const isHappyBirthday = transcriptionResult.text.toLowerCase().includes("happy") &&
                           transcriptionResult.text.toLowerCase().includes("birthday");

    let melodyPattern: number[];

    if (isHappyBirthday) {
      console.log("Detected Happy Birthday - using known melody!");
      melodyPattern = getHappyBirthdayMelody();
    } else {
      // For other songs, create a simple melodic pattern
      // Alternate between notes to create a basic melody feel
      const numWords = transcriptionResult.words.length;
      melodyPattern = [];

      // Create a wave pattern: start mid, go up, come down, repeat
      for (let i = 0; i < numWords; i++) {
        const position = (i % 8) / 8; // 0 to 1 within each phrase

        if (position < 0.25) {
          melodyPattern.push(3); // Fa
        } else if (position < 0.5) {
          melodyPattern.push(5); // La
        } else if (position < 0.75) {
          melodyPattern.push(4); // Sol
        } else {
          melodyPattern.push(2); // Mi
        }
      }
    }

    // Step 4: Build the sequence by mapping words to fart notes
    const sequence: Array<{
      pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
      index: number;
      startTime: number;
      duration: number;
    }> = [];

    const pitchCategories: Array<"veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh"> = [
      "veryLow", "low", "midLow", "mid", "midHigh", "high", "high", "veryHigh"
    ];

    for (let i = 0; i < transcriptionResult.words.length; i++) {
      const word = transcriptionResult.words[i];
      const scaleIndex = melodyPattern[i % melodyPattern.length];

      // Use 80% of word duration for cleaner separation between notes
      const noteDuration = (word.end - word.start) * 0.8;

      sequence.push({
        pitchCategory: pitchCategories[scaleIndex],
        index: scaleIndex,
        startTime: word.start,
        duration: noteDuration,
      });
    }

    console.log(`Generated ${sequence.length} fart notes for ${durationMs}ms audio`);

    return {
      sequence,
      totalDuration: durationMs,
      transcript: transcriptionResult.text,
    };
  } catch (error) {
    console.error("Simple Fartify error:", error);
    throw error;
  }
};

/**
 * Play the simple fartified sequence
 */
export const playSimpleFartifiedSequence = async (
  result: SimpleFartifyResult
): Promise<void> => {
  try {
    console.log(`Playing ${result.sequence.length} farts over ${result.totalDuration}ms`);

    if (!result.sequence || result.sequence.length === 0) {
      throw new Error("No fart sequence to play");
    }

    const startTime = Date.now();
    const soundCleanupTasks: Promise<void>[] = [];

    for (let i = 0; i < result.sequence.length; i++) {
      const item = result.sequence[i];
      const currentTime = Date.now() - startTime;
      const delay = item.startTime - currentTime;

      if (delay > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      // Get the fart from our musical scale
      let fartIndex = item.index;

      // Validate index
      if (fartIndex === null || fartIndex === undefined || fartIndex < 0 || fartIndex >= FART_MUSICAL_SCALE.length) {
        console.warn(`Invalid fart index: ${fartIndex}, using 0`);
        fartIndex = 0;
      }

      const fartSound = FART_MUSICAL_SCALE[fartIndex % FART_MUSICAL_SCALE.length];

      if (!fartSound) {
        console.error(`Failed to get fart sound at index ${fartIndex}`);
        continue;
      }

      const { sound } = await Audio.Sound.createAsync(fartSound, {
        shouldPlay: true,
      });

      const cleanupTask = new Promise<void>((resolve) => {
        setTimeout(async () => {
          try {
            const status = await sound.getStatusAsync();
            if (status.isLoaded && status.isPlaying) {
              await sound.stopAsync();
            }
            if (status.isLoaded) {
              await sound.unloadAsync();
            }
          } catch (error) {
            console.log("Sound cleanup completed");
          }
          resolve();
        }, item.duration);
      });

      soundCleanupTasks.push(cleanupTask);
    }

    await Promise.all(soundCleanupTasks);
    console.log("Playback complete");
  } catch (error) {
    console.error("Playback error:", error);
    throw error;
  }
};
