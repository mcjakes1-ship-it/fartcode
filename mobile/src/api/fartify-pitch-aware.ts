/**
 * FARTIFY PITCH-AWARE ENGINE
 *
 * This is a hybrid approach:
 * - Uses Whisper for accurate timing (works in React Native)
 * - Estimates pitch from audio metadata and word characteristics
 * - Maps to musical scale like the backend engine would
 *
 * FUTURE: Replace with backend pitch detection when available
 */

import { Audio } from "expo-av";
import { transcribeAudioWithTimestamps } from "./transcribe-audio-enhanced";

export interface FartEvent {
  startTime: number;
  duration: number;
  fartIndex: number;
  estimatedMidi?: number;
}

export interface PitchAwareResult {
  sequence: Array<{
    pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
    index: number;
    startTime: number;
    duration: number;
    estimatedMidi?: number; // Optional for backward compatibility
  }>;
  totalDuration: number;
  transcript: string;
}

// Musical scale matching backend: C major scale
const SCALE_MIDI = [60, 62, 64, 65, 67, 69, 71, 72]; // C, D, E, F, G, A, B, C
const FART_COUNT = 8; // We have 8 farts in our scale

// Musical scale of 8 farts (same as fartify-simple.ts)
const FART_MUSICAL_SCALE = [
  require("../../assets/260961--smokevhstapes--fart5.wav"),      // C (60)
  require("../../assets/260959--smokevhstapes--fart1.wav"),      // D (62)
  require("../../assets/253800--jagadamba--fart-03.wav"),        // E (64)
  require("../../assets/253806--jagadamba--fart-05.wav"),        // F (65)
  require("../../assets/253805--jagadamba--fart-06.wav"),        // G (67)
  require("../../assets/253802--jagadamba--fart-01.wav"),        // A (69)
  require("../../assets/237664--delphidebrain--delphis-fart-13.wav"), // B (71)
  require("../../assets/237663--delphidebrain--delphis-fart-17.wav"), // C (72)
];

/**
 * Estimate MIDI note from word characteristics
 * This is a heuristic until we have real pitch detection
 */
function estimateMidiFromWord(
  word: string,
  position: number,
  totalWords: number,
  duration: number
): number {
  // Base note (middle C)
  let midi = 60;

  // Adjust based on position in phrase (creates melody contour)
  const normalizedPos = position / Math.max(1, totalWords - 1);

  // Create natural melody arc: start mid, rise, fall
  if (normalizedPos < 0.25) {
    midi += 0; // Start at base
  } else if (normalizedPos < 0.5) {
    midi += 4; // Rise up
  } else if (normalizedPos < 0.75) {
    midi += 7; // Peak
  } else {
    midi += 2; // Fall back down
  }

  // Adjust based on word length (longer words = lower pitch)
  if (word.length > 6) {
    midi -= 2;
  } else if (word.length < 3) {
    midi += 2;
  }

  // Adjust based on duration (longer notes = lower pitch)
  if (duration > 600) {
    midi -= 3;
  } else if (duration < 200) {
    midi += 3;
  }

  // Add slight randomness for variety
  midi += Math.floor(Math.random() * 3) - 1;

  return midi;
}

/**
 * Snap MIDI note to C major scale (matching backend logic)
 */
function snapToScale(midi: number): number {
  let best = midi;
  let bestDist = Infinity;

  for (let oct = -3; oct <= 3; oct++) {
    for (const s of SCALE_MIDI) {
      const candidate = s + oct * 12;
      const dist = Math.abs(candidate - midi);
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
  }
  return best;
}

/**
 * Map MIDI note to fart index (matching backend logic)
 */
function midiToFartIndex(midi: number): number {
  const tones = SCALE_MIDI.length;
  const variantsPerTone = Math.max(1, Math.floor(FART_COUNT / tones));

  const snapped = snapToScale(midi);
  const toneIdx = ((Math.round(snapped) - SCALE_MIDI[0]) % tones + tones) % tones;

  const base = toneIdx * variantsPerTone;
  const variant = Math.floor(Math.random() * variantsPerTone);
  const fartIndex = Math.min(base + variant, FART_COUNT - 1);

  return fartIndex;
}

/**
 * Check for Happy Birthday and return melody pattern in MIDI
 */
function getHappyBirthdayMelodyMidi(): number[] {
  // Happy Birthday in C major (MIDI notes)
  return [
    67, 67, 69, 67, 72, 71,  // G G A G C B
    67, 67, 69, 67, 74, 72,  // G G A G D C
    67, 67, 79, 76, 72, 71, 69,  // G G G E C B A
    77, 77, 76, 72, 74, 72   // F F E C D C
  ];
}

/**
 * Main Fartify function with pitch estimation
 */
export const fartifyAudioPitchAware = async (audioUri: string): Promise<PitchAwareResult> => {
  try {
    console.log("Starting Pitch-Aware Fartify...");

    // Step 1: Get word-level timestamps from Whisper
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

    let midiPattern: number[];

    if (isHappyBirthday) {
      console.log("Detected Happy Birthday - using known melody!");
      midiPattern = getHappyBirthdayMelodyMidi();
    } else {
      // Estimate MIDI for each word
      midiPattern = transcriptionResult.words.map((word, i) => {
        const duration = word.end - word.start;
        return estimateMidiFromWord(
          word.word,
          i,
          transcriptionResult.words.length,
          duration
        );
      });
    }

    // Step 4: Build the sequence with pitch-aware mapping
    const sequence: Array<{
      pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
      index: number;
      startTime: number;
      duration: number;
      estimatedMidi: number;
    }> = [];

    const pitchCategories: Array<"veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh"> = [
      "veryLow", "low", "midLow", "mid", "midHigh", "high", "high", "veryHigh"
    ];

    for (let i = 0; i < transcriptionResult.words.length; i++) {
      const word = transcriptionResult.words[i];
      const estimatedMidi = midiPattern[i % midiPattern.length];
      const snappedMidi = snapToScale(estimatedMidi);
      const fartIndex = midiToFartIndex(snappedMidi);

      // Use 80% of word duration for cleaner separation
      const noteDuration = (word.end - word.start) * 0.8;

      sequence.push({
        pitchCategory: pitchCategories[fartIndex],
        index: fartIndex,
        startTime: word.start,
        duration: noteDuration,
        estimatedMidi: snappedMidi,
      });
    }

    console.log(`Generated ${sequence.length} pitch-aware fart notes for ${durationMs}ms audio`);

    return {
      sequence,
      totalDuration: durationMs,
      transcript: transcriptionResult.text,
    };
  } catch (error) {
    console.error("Pitch-Aware Fartify error:", error);
    throw error;
  }
};

/**
 * Play the pitch-aware fartified sequence
 */
export const playPitchAwareFartifiedSequence = async (
  result: PitchAwareResult
): Promise<void> => {
  try {
    console.log(`Playing ${result.sequence.length} pitch-aware farts over ${result.totalDuration}ms`);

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
