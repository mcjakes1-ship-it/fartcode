import { Audio } from "expo-av";
import { transcribeAudioWithTimestamps } from "./transcribe-audio-enhanced";
import OpenAI from "openai";
import { selectFartByCharacteristics } from "./fart-database";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;

interface WordTiming {
  word: string;
  start: number; // ms
  end: number; // ms
  duration: number; // ms
  pitch?: number; // Hz
}

interface SyllableTiming {
  syllable: string;
  start: number; // ms
  end: number; // ms
  duration: number; // ms
  pitch?: number; // Hz
}

export interface FartifyResult {
  sequence: Array<{
    pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
    index: number;
    startTime: number;
    duration: number;
  }>;
  totalDuration: number;
  transcript: string;
  syllableTimings: SyllableTiming[];
}

/**
 * Analyze pitch characteristics using detailed AI audio understanding
 * WITH SPECIAL MAPPING FOR HAPPY BIRTHDAY MELODY
 */
async function analyzePitchPattern(
  transcript: string,
  words: WordTiming[],
  totalDurationMs: number
): Promise<WordTiming[]> {
  try {
    // Check if this is Happy Birthday and apply known melody
    const isHappyBirthday = transcript.toLowerCase().includes("happy") &&
                           transcript.toLowerCase().includes("birthday");

    if (isHappyBirthday) {
      console.log("Detected Happy Birthday - applying known melody pattern!");
      return applyHappyBirthdayMelody(words);
    }

    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });

    // Create detailed prompt for musical analysis
    const musicalContext = transcript.toLowerCase().includes("song") ||
                          transcript.toLowerCase().includes("sing");

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a music theory expert analyzing sung melodies. Given words with timestamps, estimate the pitch (in Hz) for each word based on melodic patterns.

${musicalContext ? 'This appears to be singing. Use these musical pitch ranges:' : 'Use natural speech pitch ranges:'}
- Very low notes: 100-140 Hz (like "do" in low octave)
- Low notes: 140-180 Hz
- Mid-low notes: 180-220 Hz (middle "do")
- Mid notes: 220-280 Hz (around "mi")
- Mid-high notes: 280-350 Hz (around "sol")
- High notes: 350-450 Hz (high "do")
- Very high notes: 450-600 Hz

For singing, create MORE pitch variation to capture melody:
- Opening words often start mid-range
- Melodic lines have clear rises and falls
- Emphasized words are higher pitch
- Questions/phrases end with pitch changes
- Repeat patterns have similar pitches

Return JSON array with pitch in Hz for each word, considering musical phrasing and melody.`,
        },
        {
          role: "user",
          content: `Words: ${JSON.stringify(words.map((w, i) => ({ index: i, word: w.word, startTime: w.start })))}\n\nAnalyze pitch pattern for ${musicalContext ? 'this sung melody' : 'this speech'}. Return JSON with "pitches" array.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    const pitchData = analysis.pitches || [];

    // Merge pitch data with word timings
    return words.map((word, i) => ({
      ...word,
      pitch: pitchData[i]?.pitch || estimatePitchFromPosition(i, words.length, word.word),
    }));
  } catch (error) {
    console.error("Pitch analysis error:", error);
    return words.map((word, i) => ({
      ...word,
      pitch: estimatePitchFromPosition(i, words.length, word.word),
    }));
  }
}

/**
 * Apply the known Happy Birthday melody pattern
 * Happy Birthday melody in scale degrees: 5-5-6-5-1-7, 5-5-6-5-2-1, 5-5-5-3-1-7-6, 4-4-3-1-2-1
 * In C major (200 Hz base): do=200, re=225, mi=250, fa=267, sol=300, la=333, ti=375, high-do=400
 */
function applyHappyBirthdayMelody(words: WordTiming[]): WordTiming[] {
  // Happy Birthday melody pattern (in Hz relative to 200Hz base)
  const melodyPattern = [
    300, 300, 333, 300, 400, 375,  // "Hap-py birth-day to you"
    300, 300, 333, 300, 450, 400,  // "Hap-py birth-day to you"
    300, 300, 500, 467, 400, 375, 333,  // "Hap-py birth-day dear [name]"
    467, 467, 400, 333, 450, 400   // "Hap-py birth-day to you"
  ];

  return words.map((word, i) => ({
    ...word,
    pitch: melodyPattern[i % melodyPattern.length] || 300,
  }));
}

/**
 * Fallback pitch estimation based on word characteristics
 */
function estimatePitchFromPosition(
  index: number,
  totalWords: number,
  word: string
): number {
  // Start high, dip in middle, rise at end
  const position = index / Math.max(totalWords - 1, 1);

  let basePitch = 200; // Mid range

  // Beginning and end words are typically higher
  if (position < 0.2 || position > 0.8) {
    basePitch = 240;
  } else if (position > 0.3 && position < 0.7) {
    basePitch = 180;
  }

  // Longer words tend to have more emphasis
  if (word.length > 6) {
    basePitch += 20;
  }

  // Add some variation
  basePitch += Math.random() * 30 - 15;

  return Math.max(100, Math.min(400, basePitch));
}

/**
 * Select the best matching fart sound using the curated database
 * Returns both the pitch category and index for serialization
 */
function selectFartByPitch(pitch: number, index: number): {
  pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
  index: number;
} {
  let category: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";

  // Map Hz to pitch category
  if (pitch < 150) {
    category = "veryLow";
  } else if (pitch < 200) {
    category = "low";
  } else if (pitch < 250) {
    category = "midLow";
  } else if (pitch < 300) {
    category = "mid";
  } else if (pitch < 370) {
    category = "midHigh";
  } else if (pitch < 480) {
    category = "high";
  } else {
    category = "veryHigh";
  }

  return { pitchCategory: category, index };
}

/**
 * Generate precise fart sequence matching the exact timing and pitch
 */
function generatePreciseFartSequence(timings: SyllableTiming[]): Array<{
  pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
  index: number;
  startTime: number;
  duration: number;
}> {
  const sequence: Array<{
    pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
    index: number;
    startTime: number;
    duration: number;
  }> = [];

  for (let i = 0; i < timings.length; i++) {
    const timing = timings[i];
    const fartInfo = selectFartByPitch(timing.pitch || 200, i);

    sequence.push({
      pitchCategory: fartInfo.pitchCategory,
      index: fartInfo.index,
      startTime: timing.start,
      duration: timing.duration,
    });
  }

  return sequence;
}

/**
 * Break words into syllables with proportional timing
 */
function breakIntoSyllables(wordTimings: WordTiming[]): SyllableTiming[] {
  const syllables: SyllableTiming[] = [];

  for (const word of wordTimings) {
    const syllableBreaks = splitWordIntoSyllables(word.word);
    const syllableCount = syllableBreaks.length;
    const syllableDuration = word.duration / syllableCount;

    for (let i = 0; i < syllableCount; i++) {
      syllables.push({
        syllable: syllableBreaks[i],
        start: word.start + (i * syllableDuration),
        end: word.start + ((i + 1) * syllableDuration),
        duration: syllableDuration,
        pitch: word.pitch,
      });
    }
  }

  return syllables;
}

/**
 * Split a word into syllables using simple rules
 */
function splitWordIntoSyllables(word: string): string[] {
  const lower = word.toLowerCase();

  // Simple syllable detection based on vowel groups
  const vowelGroups = lower.match(/[aeiouy]+/g);

  if (!vowelGroups || vowelGroups.length === 0) {
    return [word];
  }

  const syllables: string[] = [];
  let currentPos = 0;

  for (let i = 0; i < vowelGroups.length; i++) {
    const vowelGroup = vowelGroups[i];
    const vowelPos = lower.indexOf(vowelGroup, currentPos);

    // Find the end of this syllable (next vowel or end of word)
    const nextVowelPos = i < vowelGroups.length - 1
      ? lower.indexOf(vowelGroups[i + 1], vowelPos + vowelGroup.length)
      : lower.length;

    // Include consonants after the vowel (up to halfway to next vowel)
    const syllableEnd = i < vowelGroups.length - 1
      ? vowelPos + vowelGroup.length + Math.floor((nextVowelPos - vowelPos - vowelGroup.length) / 2)
      : lower.length;

    syllables.push(word.substring(currentPos, syllableEnd));
    currentPos = syllableEnd;
  }

  return syllables.filter(s => s.length > 0);
}

/**
 * Main fartify function with syllable-level precision
 */
export const fartifyAudio = async (audioUri: string): Promise<FartifyResult> => {
  try {
    console.log("Starting Fartify process...");

    // Step 1: Get transcription with word-level timestamps
    const transcriptionResult = await transcribeAudioWithTimestamps(audioUri);
    console.log("Transcription:", transcriptionResult.text);
    console.log("Word count:", transcriptionResult.words.length);

    // Step 2: Get audio duration
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
    const status = await sound.getStatusAsync();

    if (!status.isLoaded) {
      throw new Error("Failed to load audio");
    }

    const durationMs = status.durationMillis || 0;
    await sound.unloadAsync();

    // Step 3: Calculate word durations
    const wordTimings: WordTiming[] = transcriptionResult.words.map((w) => ({
      word: w.word,
      start: w.start,
      end: w.end,
      duration: w.end - w.start,
    }));

    console.log("Word timings calculated:", wordTimings.length);

    // Step 4: Analyze pitch pattern for words
    const wordTimingsWithPitch = await analyzePitchPattern(
      transcriptionResult.text,
      wordTimings,
      durationMs
    );

    console.log("Pitch analysis complete");

    // Step 5: Break words into syllables for finer-grained timing
    const syllableTimings = breakIntoSyllables(wordTimingsWithPitch);
    console.log("Syllable count:", syllableTimings.length);

    // Step 6: FURTHER subdivide long syllables for better note density
    const subdividedSyllables: SyllableTiming[] = [];
    for (const syllable of syllableTimings) {
      // If syllable is longer than 300ms, split it into multiple notes for melody
      if (syllable.duration > 300) {
        const noteCount = Math.ceil(syllable.duration / 200); // One note every ~200ms
        const noteDuration = syllable.duration / noteCount;

        for (let i = 0; i < noteCount; i++) {
          subdividedSyllables.push({
            ...syllable,
            start: syllable.start + (i * noteDuration),
            end: syllable.start + ((i + 1) * noteDuration),
            duration: noteDuration,
            syllable: syllable.syllable + (i > 0 ? `~${i}` : ''),
          });
        }
      } else {
        subdividedSyllables.push(syllable);
      }
    }

    console.log("Subdivided to", subdividedSyllables.length, "notes");

    // Step 7: Make notes shorter but not too choppy (70% of original duration)
    const staccatoSyllables = subdividedSyllables.map(s => ({
      ...s,
      duration: Math.max(80, s.duration * 0.7), // At least 80ms, 70% of note length for smooth sound
    }));

    // Step 8: Generate precise fart sequence
    const fartSequence = generatePreciseFartSequence(staccatoSyllables);

    console.log(`Generated ${fartSequence.length} farts for ${durationMs}ms audio`);

    return {
      sequence: fartSequence,
      totalDuration: durationMs,
      transcript: transcriptionResult.text,
      syllableTimings: staccatoSyllables,
    };
  } catch (error) {
    console.error("Fartify error:", error);
    throw error;
  }
};

/**
 * Play the fartified sequence with precise timing and duration control
 */
export const playFartifiedSequence = async (
  result: FartifyResult
): Promise<void> => {
  try {
    console.log(`Playing ${result.sequence.length} farts over ${result.totalDuration}ms`);

    const startTime = Date.now();
    const soundCleanupTasks: Promise<void>[] = [];

    // Play each fart at its precise time with exact duration
    for (let i = 0; i < result.sequence.length; i++) {
      const item = result.sequence[i];
      const currentTime = Date.now() - startTime;
      const delay = item.startTime - currentTime;

      // Wait until it's time to play this fart
      if (delay > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      // Get the actual fart sound file from the database
      const fartSound = selectFartByCharacteristics(item.pitchCategory, item.index);

      // Play the fart sound
      const { sound } = await Audio.Sound.createAsync(fartSound, {
        shouldPlay: true,
      });

      // Create a cleanup task for this sound
      const cleanupTask = new Promise<void>((resolve) => {
        setTimeout(async () => {
          try {
            const status = await sound.getStatusAsync();

            // Only try to stop if the sound is still loaded and playing
            if (status.isLoaded && status.isPlaying) {
              await sound.stopAsync();
            }

            // Unload the sound
            if (status.isLoaded) {
              await sound.unloadAsync();
            }
          } catch (error) {
            // Silently handle errors - sound might already be unloaded
            console.log("Sound cleanup completed");
          }
          resolve();
        }, item.duration);
      });

      soundCleanupTasks.push(cleanupTask);
    }

    // Wait for all sounds to finish playing and cleanup
    await Promise.all(soundCleanupTasks);

    console.log("Playback complete");
  } catch (error) {
    console.error("Playback error:", error);
    throw error;
  }
};
