import { Audio } from "expo-av";
import { transcribeAudio } from "./transcribe-audio";
import * as FileSystem from "expo-file-system";

// Map of available fart sounds categorized by characteristics
const FART_SOUNDS = {
  short: [
    require("../../assets/237654--delphidebrain--delphis-fart-01.wav"),
    require("../../assets/237653--delphidebrain--delphis-fart-02.wav"),
    require("../../assets/237652--delphidebrain--delphis-fart-03.wav"),
    require("../../assets/253802--jagadamba--fart-01.wav"),
    require("../../assets/253803--jagadamba--fart-08.wav"),
  ],
  medium: [
    require("../../assets/237651--delphidebrain--delphis-fart-04.wav"),
    require("../../assets/237658--delphidebrain--delphis-fart-05.wav"),
    require("../../assets/237657--delphidebrain--delphis-fart-06.wav"),
    require("../../assets/253806--jagadamba--fart-05.wav"),
    require("../../assets/253805--jagadamba--fart-06.wav"),
  ],
  long: [
    require("../../assets/237656--delphidebrain--delphis-fart-07.wav"),
    require("../../assets/237655--delphidebrain--delphis-fart-08.wav"),
    require("../../assets/237660--delphidebrain--delphis-fart-09.wav"),
    require("../../assets/253804--jagadamba--fart-07.wav"),
    require("../../assets/253808--jagadamba--fart-09.wav"),
  ],
  combo: [
    require("../../assets/253827--jagadamba--fart-combo.wav"),
    require("../../assets/253834--jagadamba--fart-combo-fast-dry.wav"),
    require("../../assets/253855--jagadamba--fart-combo-slow-dry.wav"),
  ],
};

interface FartifyResult {
  uri: string;
  duration: number;
  transcript?: string;
}

/**
 * Analyze audio and generate matching fart sounds
 * @param audioUri - The local URI of the recorded audio
 * @returns The URI of the fartified audio file
 */
export const fartifyAudio = async (audioUri: string): Promise<FartifyResult> => {
  try {
    // Step 1: Get transcription to understand syllables and rhythm
    const transcript = await transcribeAudio(audioUri);
    console.log("Transcription:", transcript);

    // Step 2: Analyze the audio properties
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
    const status = await sound.getStatusAsync();

    if (!status.isLoaded) {
      throw new Error("Failed to load audio");
    }

    const durationMs = status.durationMillis || 0;
    await sound.unloadAsync();

    // Step 3: Generate fart pattern based on transcript
    const words = transcript.trim().split(/\s+/);
    const syllableCount = estimateSyllables(transcript);

    console.log(`Words: ${words.length}, Estimated syllables: ${syllableCount}`);

    // Step 4: Select appropriate fart sounds based on pattern
    const fartSequence = generateFartSequence(syllableCount, durationMs);

    // Step 5: Create the fartified audio
    const fartifiedUri = await createFartifiedAudio(fartSequence, durationMs);

    return {
      uri: fartifiedUri,
      duration: durationMs,
      transcript,
    };
  } catch (error) {
    console.error("Fartify error:", error);
    throw error;
  }
};

/**
 * Estimate syllable count from text
 */
function estimateSyllables(text: string): number {
  // Simple syllable estimation
  const words = text.toLowerCase().split(/\s+/);
  let count = 0;

  for (const word of words) {
    // Count vowel groups as syllables
    const vowelGroups = word.match(/[aeiouy]+/g);
    count += vowelGroups ? vowelGroups.length : 1;
  }

  return Math.max(1, count);
}

/**
 * Generate a sequence of fart sounds based on syllable count and duration
 */
function generateFartSequence(
  syllableCount: number,
  totalDurationMs: number
): Array<{ sound: any; delay: number }> {
  const sequence: Array<{ sound: any; delay: number }> = [];
  const avgDelayPerSyllable = totalDurationMs / syllableCount;

  for (let i = 0; i < syllableCount; i++) {
    let soundType: "short" | "medium" | "long" | "combo";

    // Vary fart sounds based on position and syllable count
    if (syllableCount === 1) {
      soundType = "long";
    } else if (i === syllableCount - 1) {
      soundType = "long"; // End with a long one
    } else if (avgDelayPerSyllable > 800) {
      soundType = "medium";
    } else if (avgDelayPerSyllable > 400) {
      soundType = "short";
    } else {
      soundType = "short";
    }

    const soundArray = FART_SOUNDS[soundType];
    const randomSound = soundArray[Math.floor(Math.random() * soundArray.length)];

    sequence.push({
      sound: randomSound,
      delay: i * avgDelayPerSyllable,
    });
  }

  return sequence;
}

/**
 * Create the fartified audio by playing fart sounds in sequence
 * For now, we'll just return the first sound since proper audio mixing
 * requires native audio processing capabilities
 */
async function createFartifiedAudio(
  sequence: Array<{ sound: any; delay: number }>,
  totalDurationMs: number
): Promise<string> {
  // For the MVP, we'll create a simple playback sequence
  // In a full implementation, you would mix the audio files together

  // Select a combo sound for longer sequences, otherwise use the first sound
  let selectedSound;

  if (sequence.length > 5) {
    const comboSounds = FART_SOUNDS.combo;
    selectedSound = comboSounds[Math.floor(Math.random() * comboSounds.length)];
  } else {
    selectedSound = sequence[0].sound;
  }

  // The sound is already a require() asset, so we can return it as-is
  // React Native will handle the asset resolution
  return selectedSound;
}

/**
 * Play a fartified audio result
 */
export const playFartifiedAudio = async (
  resultUri: string | number
): Promise<Audio.Sound> => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      typeof resultUri === "string" ? { uri: resultUri } : resultUri,
      { shouldPlay: true }
    );

    return sound;
  } catch (error) {
    console.error("Playback error:", error);
    throw error;
  }
};
