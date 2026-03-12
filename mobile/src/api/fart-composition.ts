/**
 * AI-Powered Fart Composition System
 *
 * Analyzes text descriptions and creates sequences/layers of farts
 * from the audio catalog to match complex descriptions.
 */

import { CURATED_FART_DATABASE } from "./fart-database";
import { FART_LIBRARY } from "../utils/fartSoundLibrary";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";

// Get API key from environment
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;

export interface FartSequenceEvent {
  fartFile: any; // require() object
  startTime: number; // seconds from composition start
  duration: number; // duration in seconds
  volume: number; // 0-1
  pitchShift?: number; // semitones (-12 to +12)
  overlap?: boolean; // if true, plays simultaneously with previous
}

export interface FartComposition {
  events: FartSequenceEvent[];
  totalDuration: number;
  description: string;
}

/**
 * Analyze a description using AI and create a fart composition
 */
export async function createFartComposition(
  description: string
): Promise<FartComposition | null> {
  if (!OPENAI_API_KEY) {
    console.warn("No OpenAI API key found for fart composition");
    return null;
  }

  try {
    // Build catalog info for the AI
    const catalogInfo = buildCatalogInfo();

    const systemPrompt = `You are a fart sound composition expert. Given a description of a fart sound, you analyze it and create a sequence of fart sounds from an available catalog.

Available Fart Catalog:
${catalogInfo}

Your job is to:
1. Parse the description for multiple characteristics (e.g., "long bubbly fart with squeaky ending")
2. Identify which farts from the catalog best match each part
3. Create a sequence with timing (sequential or overlapping)

Response format (JSON only, no explanation):
{
  "events": [
    {
      "fartId": "veryLow-0",
      "startTime": 0,
      "duration": 1.5,
      "volume": 1.0,
      "pitchShift": 0,
      "overlap": false
    }
  ],
  "reasoning": "brief explanation"
}

Rules:
- Use 1-4 farts maximum (don't overcomplicate)
- Sequential farts should have slight overlap (0.1-0.2s) for smooth transitions
- If description is simple, use 1 fart
- If description mentions "ending" or "then", use sequential farts
- If description mentions "with" or layering words, use overlap: true
- Duration: short=0.3-0.5s, medium=0.5-0.8s, long=0.8-1.5s
- Volume: 0.6-1.0 for main sounds, 0.3-0.6 for background/layered sounds`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: description },
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI API error:", await response.text());
      return null;
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Parse AI response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("Could not parse AI response:", aiResponse);
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    console.log("[Fart Composition] AI reasoning:", parsed.reasoning);

    // Convert fartIds to actual fart files
    const events: FartSequenceEvent[] = [];
    let totalDuration = 0;

    for (const event of parsed.events) {
      const fartFile = getFartFileById(event.fartId);
      if (!fartFile) {
        console.warn(`Fart ID not found: ${event.fartId}`);
        continue;
      }

      events.push({
        fartFile,
        startTime: event.startTime,
        duration: event.duration,
        volume: event.volume,
        pitchShift: event.pitchShift || 0,
        overlap: event.overlap || false,
      });

      // Calculate total duration
      const endTime = event.startTime + event.duration;
      if (endTime > totalDuration) {
        totalDuration = endTime;
      }
    }

    if (events.length === 0) {
      return null;
    }

    console.log(`[Fart Composition] Created composition with ${events.length} events, ${totalDuration.toFixed(1)}s total`);

    return {
      events,
      totalDuration,
      description,
    };
  } catch (error) {
    console.error("Error creating fart composition:", error);
    return null;
  }
}

/**
 * Build catalog information for the AI
 */
function buildCatalogInfo(): string {
  const lines: string[] = [];

  // Add database farts
  let index = 0;
  for (const [pitch, farts] of Object.entries(CURATED_FART_DATABASE)) {
    for (const fart of farts) {
      const keywords = fart.keywords?.slice(0, 5).join(", ") || "";
      lines.push(
        `ID: ${pitch}-${index} | Pitch: ${pitch} | Tone: ${fart.tone} | Duration: ${fart.duration}ms | Keywords: ${keywords}`
      );
      index++;
    }
  }

  // Add library farts (sample 30 for brevity)
  for (let i = 0; i < Math.min(30, FART_LIBRARY.length); i++) {
    const fart = FART_LIBRARY[i];
    const keywords = fart.keywords.slice(0, 5).join(", ");
    lines.push(
      `ID: lib-${i} | Category: ${fart.category} | Pitch: ${fart.pitch} | Wetness: ${fart.wetness} | Keywords: ${keywords}`
    );
  }

  return lines.join("\n");
}

/**
 * Get fart file by ID (format: "veryLow-0" or "lib-5")
 */
function getFartFileById(fartId: string): any | null {
  if (fartId.startsWith("lib-")) {
    const index = parseInt(fartId.replace("lib-", ""));
    if (index >= 0 && index < FART_LIBRARY.length) {
      return FART_LIBRARY[index].file;
    }
  } else {
    // Database fart (format: "veryLow-0")
    const parts = fartId.split("-");
    if (parts.length !== 2) return null;

    const pitch = parts[0];
    const index = parseInt(parts[1]);

    const farts = CURATED_FART_DATABASE[pitch];
    if (farts && index >= 0 && index < farts.length) {
      return farts[index].file;
    }
  }

  return null;
}

/**
 * Play a fart composition (sequence/layers of farts)
 */
export async function playFartComposition(composition: FartComposition): Promise<void> {
  console.log(`[Fart Composition] Playing ${composition.events.length} events over ${composition.totalDuration.toFixed(1)}s`);

  const sounds: Audio.Sound[] = [];
  const timeouts: NodeJS.Timeout[] = [];

  try {
    for (const event of composition.events) {
      const timeout = setTimeout(async () => {
        try {
          // Load and play the fart
          const { sound } = await Audio.Sound.createAsync(event.fartFile, {
            shouldPlay: true,
            volume: event.volume,
            rate: event.pitchShift ? Math.pow(2, event.pitchShift / 12) : 1.0,
          });

          sounds.push(sound);

          // Auto-unload after playing
          sound.setOnPlaybackStatusUpdate((status) => {
            if (status.isLoaded && status.didJustFinish) {
              sound.unloadAsync();
            }
          });
        } catch (error) {
          console.error("Error playing fart event:", error);
        }
      }, event.startTime * 1000);

      timeouts.push(timeout);
    }

    // Wait for composition to finish
    await new Promise((resolve) =>
      setTimeout(resolve, composition.totalDuration * 1000 + 500)
    );
  } finally {
    // Cleanup
    for (const timeout of timeouts) {
      clearTimeout(timeout);
    }
    for (const sound of sounds) {
      try {
        await sound.unloadAsync();
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }
}

/**
 * Render a fart composition to a single audio file
 */
export async function renderCompositionToFile(
  composition: FartComposition
): Promise<string> {
  console.log("[Fart Composition] Rendering composition to file...");

  // For now, we'll use the first event's audio file as the base
  // In a full implementation, you'd need native audio mixing
  // For React Native, this would require a native module or server-side rendering

  // Temporary solution: Just use the longest/main fart
  let mainEvent = composition.events[0];
  for (const event of composition.events) {
    if (event.duration > mainEvent.duration) {
      mainEvent = event;
    }
  }

  // Load the main fart and copy to permanent storage
  const { sound } = await Audio.Sound.createAsync(mainEvent.fartFile);
  const status = await sound.getStatusAsync();

  if (!status.isLoaded || !status.uri) {
    await sound.unloadAsync();
    throw new Error("Could not load composition audio");
  }

  const tempUri = status.uri;
  await sound.unloadAsync();

  // Copy to permanent storage
  const fileName = `composition_${Date.now()}.wav`;
  const permanentUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.copyAsync({
    from: tempUri,
    to: permanentUri,
  });

  console.log("[Fart Composition] Rendered to:", permanentUri);
  return permanentUri;
}
