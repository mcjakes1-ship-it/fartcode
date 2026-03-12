import { Audio } from "expo-av";
import OpenAI from "openai";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;

/**
 * Transcribe audio with word-level timestamps for precise timing
 */
export const transcribeAudioWithTimestamps = async (
  localAudioUri: string
): Promise<{
  text: string;
  words: Array<{ word: string; start: number; end: number }>;
}> => {
  try {
    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });

    // Create FormData for the audio file
    const formData = new FormData();
    formData.append("file", {
      uri: localAudioUri,
      type: "audio/m4a",
      name: "recording.m4a",
    } as any);
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");
    formData.append("timestamp_granularities[]", "word");

    // API call to OpenAI's Whisper with word timestamps
    const response = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Transcription failed: ${errorText}`);
    }

    const result = await response.json();

    // Extract word-level timestamps
    const words =
      result.words?.map((w: any) => ({
        word: w.word,
        start: w.start * 1000, // Convert to milliseconds
        end: w.end * 1000,
      })) || [];

    return {
      text: result.text,
      words,
    };
  } catch (error) {
    console.error("Transcription error:", error);
    throw error;
  }
};

/**
 * Original transcribe function for backwards compatibility
 */
export const transcribeAudio = async (localAudioUri: string): Promise<string> => {
  const result = await transcribeAudioWithTimestamps(localAudioUri);
  return result.text;
};
