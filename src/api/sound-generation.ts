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
    const formData = new FormData();
    formData.append("text", options.text);

    if (options.duration_seconds) {
      formData.append("duration_seconds", options.duration_seconds.toString());
    }

    if (options.prompt_influence !== undefined) {
      formData.append("prompt_influence", options.prompt_influence.toString());
    }

    const response = await fetch(
      "https://api.elevenlabs.io/v1/sound-generation",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
        },
        body: formData,
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Sound generation failed: ${errorText}`);
    }

    // Get the audio blob
    const blob = await response.blob();

    // Convert blob to base64
    const reader = new FileReader();
    const base64Promise = new Promise<string>((resolve, reject) => {
      reader.onloadend = () => {
        const base64data = reader.result as string;
        resolve(base64data);
      };
      reader.onerror = reject;
    });
    reader.readAsDataURL(blob);
    const base64data = await base64Promise;

    // Save to file system
    const fileName = `fart_${Date.now()}.mp3`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    // Extract base64 content (remove data:audio/mpeg;base64, prefix)
    const base64Content = base64data.split(",")[1];

    await FileSystem.writeAsStringAsync(fileUri, base64Content, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return fileUri;
  } catch (error) {
    console.error("Error generating sound:", error);
    throw error;
  }
}
