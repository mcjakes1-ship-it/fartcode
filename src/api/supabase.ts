/**
 * Supabase Edge Function API Client
 *
 * This module provides a typed client for calling Supabase Edge Functions.
 * Make sure to add your Supabase credentials to .env:
 * - EXPO_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
 * - EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
 */

import * as FileSystem from "expo-file-system";
import { Audio } from "expo-av";
import { createClient } from "@supabase/supabase-js";
import { Buffer } from "buffer";

// Initialize Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ===== TYPE DEFINITIONS =====

/**
 * Old hello-world function types (deprecated, kept for backward compatibility)
 */
interface HelloWorldRequest {
  description: string;
  intensity: string;
  durationMs?: number;
}

interface FartEvent {
  timeMs: number;
  sample: string;
  volume: number;
  pitchShift: number;
}

interface HelloWorldResponse {
  message?: string;
  eventCount?: number;
  pattern?: FartEvent[];
  success?: boolean;
  data?: any;
  error?: string;
  [key: string]: any; // Allow any additional properties
}

/**
 * New fartify-melodic function types
 */
export interface FartifyMelodicEvent {
  start: number;        // Start time in seconds
  end: number;          // End time in seconds
  fartUrl: string;      // Public URL to fart sample
  playbackRate: number; // Pitch adjustment (1.0 = normal)
  gain?: number;        // Volume (0-1)
}

export interface FartifyMelodicResponse {
  events: FartifyMelodicEvent[];
  success?: boolean;
  error?: string;
}

export interface FartifyOptions {
  mode?: "balanced" | "low_only" | "high_only" | "random_in_range" | "chaos";
  quantizeMs?: number; // 0 = no quantization, or snap to grid (e.g., 250ms)
}

// ===== HELPER FUNCTIONS =====

/**
 * Uploads a recording to Supabase Storage (FINAL REACT-NATIVE SAFE VERSION)
 *
 * @param fileUri - Local file URI from Expo FileSystem (e.g., file:///data/.../recording.wav)
 * @returns Storage path (e.g., "user_inputs/recording-123456.wav")
 */
export async function uploadRecordingToSupabase(fileUri: string): Promise<string> {
  const fileName = `recording-${Date.now()}.wav`;

  try {
    // Read file as base64 (React Native cannot use Blob/ArrayBuffer)
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Upload using base64 — this ALWAYS works on React Native
    const { data, error } = await supabase.storage
      .from("user_inputs")
      .upload(fileName, Buffer.from(base64, "base64"), {
        contentType: "audio/wav",
        upsert: false,
      });

    if (error) {
      console.error("Upload error:", error);
      throw error;
    }

    // Get a signed URL that expires in 10 minutes (for edge function to download)
    const { data: signedUrlData, error: signedError } = await supabase.storage
      .from("user_inputs")
      .createSignedUrl(data.path, 600); // 600 seconds = 10 minutes

    if (signedError) {
      console.error("Error creating signed URL:", signedError);
      // Fall back to path
      const fullPath = `user_inputs/${data.path}`;
      console.log(`Uploaded recording to: ${fullPath} (no signed URL)`);
      return fullPath;
    }

    const signedUrl = signedUrlData.signedUrl;
    console.log(`Created signed URL: ${signedUrl}`);

    // Return just the path - edge function should handle authentication
    const fullPath = `user_inputs/${data.path}`;
    console.log(`Returning path: ${fullPath}`);
    return fullPath;
  } catch (error) {
    console.error("Error uploading recording to Supabase:", error);
    throw error;
  }
}

/**
 * Calls the fartify-melodic Edge Function
 *
 * @param inputPath - Storage path returned from uploadRecordingToSupabase
 * @param options - Fartify configuration options
 * @returns Fart events with timing and pitch information
 */
export async function getFartEvents(
  inputPath: string,
  options: FartifyOptions = {}
): Promise<FartifyMelodicEvent[]> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase credentials. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file."
    );
  }

  const mode = options.mode ?? "balanced";
  const quantizeMs = options.quantizeMs ?? 250;

  const url = "https://zhiyvyhminxudkkingge.supabase.co/functions/v1/fartify-melodic";

  console.log("Calling fartify-melodic with payload:", {
    inputPath,
    mode,
    quantizeMs,
  });

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({
        inputPath,
        mode,
        quantizeMs,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Fartify-melodic error response:", errorText);
      console.error("Request was sent with inputPath:", inputPath);
      console.error("Full request payload was:", { inputPath, mode, quantizeMs });
      throw new Error(`Fartify-melodic error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    console.log("Raw fartify-melodic response:", JSON.stringify(data, null, 2));

    // Check if response has the new format (events) or old format (pattern)
    if (data.events && data.events.length > 0) {
      console.log(`Received ${data.events.length} fart events (new format)`);
      return data.events;
    }

    // Handle old format (pattern) - convert to new format
    if (data.pattern && data.pattern.length > 0) {
      console.log(`Received ${data.pattern.length} fart events (old format - converting...)`);

      const convertedEvents: FartifyMelodicEvent[] = data.pattern.map((oldEvent: any) => {
        // Convert pitch shift semitones to playback rate
        // Each semitone = 2^(1/12) ratio
        const playbackRate = Math.pow(2, oldEvent.pitchShift / 12);

        // Convert timeMs to start/end in seconds
        const startSec = oldEvent.timeMs / 1000;
        const durationSec = 0.5; // Default duration for old events

        // Build fart URL (assuming they're in assets or a CDN)
        const fartUrl = `https://zhiyvyhminxudkkingge.supabase.co/storage/v1/object/public/fart-samples/${oldEvent.sample}`;

        return {
          start: startSec,
          end: startSec + durationSec,
          fartUrl: fartUrl,
          playbackRate: playbackRate,
          gain: oldEvent.volume,
        };
      });

      console.log(`Converted ${convertedEvents.length} events to new format`);
      return convertedEvents;
    }

    console.warn("No fart events returned from fartify-melodic");
    console.warn("Response data:", data);
    return [];
  } catch (error) {
    console.error("Error calling fartify-melodic:", error);
    throw error;
  }
}

/**
 * Plays fart events using Expo AV (React Native compatible)
 *
 * @param events - Array of fart events from getFartEvents
 */
export async function playFartEvents(events: FartifyMelodicEvent[]): Promise<void> {
  if (!events || events.length === 0) {
    console.warn("No fart events to play");
    return;
  }

  // Configure audio mode for playback
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
  });

  const startTime = Date.now();

  try {
    // Play all events with timing
    const playPromises = events.map(async (event) => {
      try {
        // Calculate when to start this event
        const delayMs = event.start * 1000;
        const durationMs = Math.max(10, (event.end - event.start) * 1000);

        // Wait until it's time to play
        const elapsed = Date.now() - startTime;
        const waitTime = Math.max(0, delayMs - elapsed);

        if (waitTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }

        // Load and play the sound
        const { sound } = await Audio.Sound.createAsync(
          { uri: event.fartUrl },
          {
            shouldPlay: true,
            rate: event.playbackRate || 1.0,
            volume: event.gain ?? 1.0,
          }
        );

        // Stop after duration
        setTimeout(async () => {
          try {
            await sound.stopAsync();
            await sound.unloadAsync();
          } catch (err) {
            console.error("Error stopping sound:", err);
          }
        }, durationMs);
      } catch (err) {
        console.error("Error playing fart event:", err);
      }
    });

    // Wait for all sounds to finish
    await Promise.all(playPromises);

    // Wait for the longest event to finish
    const longestEvent = events.reduce(
      (max, ev) => Math.max(max, ev.end),
      0
    );
    const totalDuration = longestEvent * 1000;
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, totalDuration - elapsed);

    if (remainingTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, remainingTime));
    }
  } catch (error) {
    console.error("Error in playFartEvents:", error);
    throw error;
  }
}

/**
 * One-call wrapper: Upload → Fartify → Play
 *
 * @param fileUri - Local file URI from recording
 * @param options - Fartify configuration options
 */
export async function fartifyRecording(
  fileUri: string,
  options: FartifyOptions = {}
): Promise<FartifyMelodicEvent[]> {
  console.log("Starting fartifyRecording workflow...");

  // 1. Upload to Supabase Storage
  console.log("Uploading recording to Supabase...");
  const inputPath = await uploadRecordingToSupabase(fileUri);

  // 2. Get fart events from edge function
  console.log("Getting fart events from fartify-melodic...");
  const events = await getFartEvents(inputPath, options);

  // 3. Play the events
  console.log("Playing fart events...");
  await playFartEvents(events);

  return events;
}

// ===== LEGACY FUNCTION (Backward Compatibility) =====

/**
 * @deprecated Use fartifyRecording instead
 * Calls the old hello-world Supabase Edge Function
 */
export async function callHelloWorld(
  description: string,
  intensity: string,
  durationMs: number = 5000
): Promise<HelloWorldResponse> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase credentials. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file."
    );
  }

  const url = `${supabaseUrl}/functions/v1/hello-world`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({
        description,
        intensity,
        durationMs,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Supabase function error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error calling Supabase Edge Function:", error);
    throw error;
  }
}

// Export the types for use in other files
export type { HelloWorldResponse, FartEvent };

/**
 * Generic Supabase Edge Function caller
 * Use this to call any Supabase function by name
 *
 * @param functionName - Name of the edge function
 * @param payload - Request payload object
 * @returns Promise with the function response
 */
export async function callSupabaseFunction<T = any>(
  functionName: string,
  payload: Record<string, any>
): Promise<T> {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase credentials. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file."
    );
  }

  const url = `${supabaseUrl}/functions/v1/${functionName}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Supabase function error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error calling Supabase function ${functionName}:`, error);
    throw error;
  }
}
