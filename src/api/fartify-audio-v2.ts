import { Audio } from "expo-av";
import { transcribeAudio } from "./transcribe-audio";
import OpenAI from "openai";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;

// Comprehensive fart sound library organized by pitch and duration
const FART_LIBRARY = {
  // High pitch farts (squeaky, airy)
  highPitch: {
    short: [
      require("../../assets/253802--jagadamba--fart-01.wav"),
      require("../../assets/253803--jagadamba--fart-08.wav"),
      require("../../assets/777054--frenkfurth--wav-fart-051.wav"),
      require("../../assets/777055--frenkfurth--wav-fart-052.wav"),
      require("../../assets/777056--frenkfurth--wav-fart-053.wav"),
    ],
    medium: [
      require("../../assets/253805--jagadamba--fart-06.wav"),
      require("../../assets/777057--frenkfurth--wav-fart-054.wav"),
      require("../../assets/777058--frenkfurth--wav-fart-055.wav"),
      require("../../assets/777430--frenkfurth--wav-fart-vegan-069.wav"),
    ],
    long: [
      require("../../assets/253808--jagadamba--fart-09.wav"),
      require("../../assets/777059--frenkfurth--wav-fart-056.wav"),
      require("../../assets/777060--frenkfurth--wav-fart-057.wav"),
    ],
  },
  // Mid pitch farts (balanced, typical)
  midPitch: {
    short: [
      require("../../assets/253799--jagadamba--fart-04.wav"),
      require("../../assets/253800--jagadamba--fart-03.wav"),
      require("../../assets/777061--frenkfurth--wav-fart-058.wav"),
      require("../../assets/777062--frenkfurth--wav-fart-059.wav"),
      require("../../assets/777063--frenkfurth--wav-fart-060.wav"),
    ],
    medium: [
      require("../../assets/253806--jagadamba--fart-05.wav"),
      require("../../assets/253804--jagadamba--fart-07.wav"),
      require("../../assets/777064--frenkfurth--fart-061.wav"),
      require("../../assets/777065--frenkfurth--fart-062.wav"),
      require("../../assets/777066--frenkfurth--fart-063.wav"),
    ],
    long: [
      require("../../assets/253807--jagadamba--fart-10.wav"),
      require("../../assets/777067--frenkfurth--fart-064.wav"),
      require("../../assets/777068--frenkfurth--fart-065.wav"),
      require("../../assets/777431--frenkfurth--wav-fart-vegan-070.wav"),
    ],
  },
  // Low pitch farts (deep, bassy)
  lowPitch: {
    short: [
      require("../../assets/260959--smokevhstapes--fart1.wav"),
      require("../../assets/260958--smokevhstapes--fart2.wav"),
      require("../../assets/777069--frenkfurth--fart-066.wav"),
      require("../../assets/777070--frenkfurth--fart-067.wav"),
    ],
    medium: [
      require("../../assets/177050--smokevhstapes--fart.wav"),
      require("../../assets/260957--smokevhstapes--fart3.wav"),
      require("../../assets/260956--smokevhstapes--fart4.wav"),
      require("../../assets/777071--frenkfurth--fart-068.wav"),
    ],
    long: [
      require("../../assets/260961--smokevhstapes--fart5.wav"),
      require("../../assets/260960--smokevhstapes--fart7.wav"),
      require("../../assets/163378--under7dude--fart-1.wav"),
      require("../../assets/777432--frenkfurth--wav-fart-vegan-071.wav"),
    ],
  },
};

interface VoiceAnalysis {
  averagePitch: "high" | "mid" | "low";
  syllables: Array<{
    text: string;
    relativeTimingMs: number;
    emphasis: "strong" | "normal" | "weak";
  }>;
  totalDurationMs: number;
  energy: "high" | "medium" | "low";
}

interface FartifyResult {
  uri: string | number | Array<{ sound: any; delayMs: number }>;
  duration: number;
  transcript?: string;
  analysis?: VoiceAnalysis;
}

/**
 * Analyze audio using AI to determine pitch, rhythm, and energy
 */
async function analyzeVoiceCharacteristics(
  audioUri: string,
  transcript: string,
  durationMs: number
): Promise<VoiceAnalysis> {
  try {
    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });

    // Use AI to analyze the voice characteristics from the transcript
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an audio analysis expert. Based on the transcript and duration, infer voice characteristics and syllable timing.

Return a JSON object with:
- averagePitch: "high", "mid", or "low" (infer from gender-typical patterns if unclear)
- energy: "high", "medium", or "low" (based on punctuation and word choice)
- syllables: array of syllable objects with:
  - text: the syllable
  - relativeTimingMs: when it occurs (distributed evenly across duration)
  - emphasis: "strong", "normal", or "weak" (first syllable is usually strong, last can be strong)

Example: For "Hello world" (1500ms), return:
{
  "averagePitch": "mid",
  "energy": "medium",
  "syllables": [
    {"text": "Hel", "relativeTimingMs": 0, "emphasis": "strong"},
    {"text": "lo", "relativeTimingMs": 375, "emphasis": "weak"},
    {"text": "world", "relativeTimingMs": 750, "emphasis": "strong"}
  ]
}`,
        },
        {
          role: "user",
          content: `Transcript: "${transcript}"\nDuration: ${durationMs}ms\n\nAnalyze and return JSON only.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const analysis = JSON.parse(response.choices[0].message.content || "{}");

    return {
      averagePitch: analysis.averagePitch || "mid",
      syllables: analysis.syllables || [],
      totalDurationMs: durationMs,
      energy: analysis.energy || "medium",
    };
  } catch (error) {
    console.error("AI analysis error:", error);
    // Fallback to simple analysis
    return simpleVoiceAnalysis(transcript, durationMs);
  }
}

/**
 * Fallback simple voice analysis
 */
function simpleVoiceAnalysis(transcript: string, durationMs: number): VoiceAnalysis {
  const words = transcript.toLowerCase().split(/\s+/);
  const syllables: Array<{ text: string; relativeTimingMs: number; emphasis: "strong" | "normal" | "weak" }> = [];

  let currentTime = 0;
  words.forEach((word, wordIndex) => {
    const syllableCount = estimateSyllablesInWord(word);
    const wordDuration = (durationMs / words.length);
    const syllableDuration = wordDuration / syllableCount;

    for (let i = 0; i < syllableCount; i++) {
      syllables.push({
        text: word,
        relativeTimingMs: currentTime,
        emphasis: i === 0 && wordIndex === 0 ? "strong" :
                  i === syllableCount - 1 && wordIndex === words.length - 1 ? "strong" : "normal",
      });
      currentTime += syllableDuration;
    }
  });

  return {
    averagePitch: "mid",
    syllables,
    totalDurationMs: durationMs,
    energy: "medium",
  };
}

/**
 * Estimate syllables in a word
 */
function estimateSyllablesInWord(word: string): number {
  const vowelGroups = word.match(/[aeiouy]+/g);
  return Math.max(1, vowelGroups ? vowelGroups.length : 1);
}

/**
 * Select appropriate fart sound based on voice characteristics
 */
function selectFartSound(
  pitch: "high" | "mid" | "low",
  duration: "short" | "medium" | "long",
  emphasis: "strong" | "normal" | "weak"
): any {
  const pitchCategory = FART_LIBRARY[pitch + "Pitch" as keyof typeof FART_LIBRARY];
  const durationCategory = pitchCategory[duration];

  // For strong emphasis, prefer the first sounds (usually more impactful)
  // For weak emphasis, prefer later sounds (usually softer)
  if (emphasis === "strong") {
    return durationCategory[0];
  } else if (emphasis === "weak") {
    return durationCategory[durationCategory.length - 1];
  } else {
    const randomIndex = Math.floor(Math.random() * durationCategory.length);
    return durationCategory[randomIndex];
  }
}

/**
 * Generate fart sequence based on voice analysis
 */
function generateFartSequence(analysis: VoiceAnalysis): Array<{ sound: any; delayMs: number }> {
  const sequence: Array<{ sound: any; delayMs: number }> = [];

  analysis.syllables.forEach((syllable) => {
    // Determine duration based on timing between syllables
    const nextSyllableTime = analysis.syllables[analysis.syllables.indexOf(syllable) + 1]?.relativeTimingMs || analysis.totalDurationMs;
    const syllableDuration = nextSyllableTime - syllable.relativeTimingMs;

    let durationType: "short" | "medium" | "long";
    if (syllableDuration < 200) {
      durationType = "short";
    } else if (syllableDuration < 500) {
      durationType = "medium";
    } else {
      durationType = "long";
    }

    const fartSound = selectFartSound(analysis.averagePitch, durationType, syllable.emphasis);

    sequence.push({
      sound: fartSound,
      delayMs: syllable.relativeTimingMs,
    });
  });

  return sequence;
}

/**
 * Main fartify function with advanced matching
 */
export const fartifyAudio = async (audioUri: string): Promise<FartifyResult> => {
  try {
    // Step 1: Transcribe the audio
    const transcript = await transcribeAudio(audioUri);
    console.log("Transcription:", transcript);

    // Step 2: Get audio duration
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
    const status = await sound.getStatusAsync();

    if (!status.isLoaded) {
      throw new Error("Failed to load audio");
    }

    const durationMs = status.durationMillis || 0;
    await sound.unloadAsync();

    // Step 3: Analyze voice characteristics with AI
    const analysis = await analyzeVoiceCharacteristics(audioUri, transcript, durationMs);
    console.log("Voice analysis:", analysis);

    // Step 4: Generate matching fart sequence
    const fartSequence = generateFartSequence(analysis);
    console.log("Fart sequence generated with", fartSequence.length, "sounds");

    // Step 5: Return the full sequence for playback
    return {
      uri: fartSequence, // Pass the whole sequence
      duration: durationMs,
      transcript,
      analysis,
    };
  } catch (error) {
    console.error("Fartify error:", error);
    throw error;
  }
};

/**
 * Play a fartified audio result (handles sequences)
 */
export const playFartifiedAudio = async (
  resultUri: string | number | Array<{ sound: any; delayMs: number }>
): Promise<Audio.Sound[]> => {
  try {
    // If it's a sequence, play all sounds with timing
    if (Array.isArray(resultUri)) {
      const sounds: Audio.Sound[] = [];

      for (const item of resultUri) {
        // Wait for the delay
        await new Promise(resolve => setTimeout(resolve, item.delayMs - (sounds.length > 0 ? resultUri[sounds.length - 1].delayMs : 0)));

        // Play the sound
        const { sound } = await Audio.Sound.createAsync(item.sound, { shouldPlay: true });
        sounds.push(sound);

        // Clean up after it finishes
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync();
          }
        });
      }

      return sounds;
    } else {
      // Single sound playback
      const { sound } = await Audio.Sound.createAsync(
        typeof resultUri === "string" ? { uri: resultUri } : resultUri,
        { shouldPlay: true }
      );

      return [sound];
    }
  } catch (error) {
    console.error("Playback error:", error);
    throw error;
  }
};
