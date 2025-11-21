/**
 * Supabase Edge Function API Client
 *
 * This module provides a typed client for calling Supabase Edge Functions.
 * Make sure to add your Supabase credentials to .env:
 * - SUPABASE_URL=https://<your-project-id>.supabase.co
 * - SUPABASE_ANON_KEY=<your-anon-key>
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
 * Calls the hello-world Supabase Edge Function
 *
 * @param description - Text description input
 * @param intensity - Intensity level input
 * @param durationMs - Optional duration in milliseconds (defaults to 5000)
 * @returns Promise with the function response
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
