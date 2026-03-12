/*
ElevenLabs Sound Effects API Integration
Generates sound effects from text descriptions
API Documentation: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
*/

import * as FileSystem from "expo-file-system";

interface SoundGenerationOptions {
  text: string;
  duration_seconds?: number; // 0.5-22 seconds, or undefined for auto
  prompt_influence?: number; // 0-1, defaults to 0.3
}

export async function generateSound(
  options: SoundGenerationOptions,
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_VIBECODE_ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error(
      "ElevenLabs API key not found. Please contact Vibecode support or add your own key using the ENV tab.",
    );
  }

  try {
    // Build the request body as JSON
    const requestBody = {
      text: options.text,
      duration_seconds: options.duration_seconds || null,
      prompt_influence: options.prompt_influence ?? 0.3,
      model_id: "eleven_text_to_sound_v2",
      loop: false,
    };

    console.log("Generating sound with:", requestBody);

    const response = await fetch(
      "https://api.elevenlabs.io/v1/sound-generation",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Sound generation failed: ${errorText}`);
    }

    // Get the audio data as base64
    const arrayBuffer = await response.arrayBuffer();
    const base64 = btoa(
      String.fromCharCode(...new Uint8Array(arrayBuffer)),
    );

    // Save to file system
    const fileName = `fart_${Date.now()}.mp3`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return fileUri;
  } catch (error) {
    console.error("Error generating sound:", error);
    throw error;
  }
}
