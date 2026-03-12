import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import type { AudioEffects } from "../state/fartStore";

let currentSound: Audio.Sound | null = null;
let echoSounds: Audio.Sound[] = [];
let echoTimeouts: NodeJS.Timeout[] = [];
let lastPlayTime = 0;
const DEBOUNCE_MS = 100; // Prevent rapid-fire plays
const MAX_CONCURRENT_SOUNDS = 8; // Limit total simultaneous sounds

export async function playSound(uri: string, effects?: AudioEffects) {
  try {
    // Debounce: Prevent rapid consecutive plays
    const now = Date.now();
    if (now - lastPlayTime < DEBOUNCE_MS) {
      console.log("Play request debounced");
      return;
    }
    lastPlayTime = now;

    // Validate that the audio file exists before trying to play it
    if (uri.startsWith("file://")) {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error("Audio file not found. It may have been deleted.");
      }
    }

    // Stop any currently playing sounds to prevent memory buildup
    await stopSound();

    // Configure audio mode - simpler config for iOS compatibility
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    // Apply effects if provided
    if (effects && (effects.pitch !== 0 || effects.reverb > 0 || effects.delay > 0)) {
      await applyEffects(uri, effects);
    } else {
      // Just play the sound normally
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
      );
      currentSound = sound;

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
          if (currentSound === sound) {
            currentSound = null;
          }
        }
      });
    }
  } catch (error: any) {
    // More user-friendly error messages
    const errorMessage = error?.message || String(error);
    if (errorMessage.includes("11800") || errorMessage.includes("17913")) {
      console.error("Audio file is corrupted or invalid");
      throw new Error("This audio file cannot be played. It may be corrupted.");
    } else if (errorMessage.includes("not found")) {
      console.error("Audio file not found");
      throw new Error("Audio file not found. It may have been deleted.");
    } else {
      console.error("Error playing sound:", error);
      throw error;
    }
  }
}

async function applyEffects(uri: string, effects: AudioEffects) {
  try {
    // Calculate pitch effect
    // Expanded range: -24 to 24 semitones (2 octaves in each direction)
    const rate = Math.pow(2, effects.pitch / 12);

    // Calculate volume - reverb creates ambient reflections, not direct volume reduction
    const baseVolume = 1.0;

    // Play the main sound
    const { sound: mainSound } = await Audio.Sound.createAsync(
      { uri },
      {
        shouldPlay: false,
        volume: baseVolume,
        rate: rate,
      },
    );

    currentSound = mainSound;

    mainSound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        mainSound.unloadAsync();
        if (currentSound === mainSound) {
          currentSound = null;
        }
      }
    });

    // Play the main sound
    await mainSound.playAsync();

    // Calculate total echo sounds to prevent exceeding max
    const reverbCount = effects.reverb > 0.1 ? Math.min(6, Math.floor(3 + effects.reverb * 5)) : 0;
    const delayCount = effects.delay > 0.1 ? Math.min(2, Math.ceil(effects.delay * 2)) : 0;
    const totalEchoSounds = reverbCount + delayCount;

    // Safety check: limit total concurrent sounds
    if (totalEchoSounds > MAX_CONCURRENT_SOUNDS - 1) {
      console.warn("Too many echo sounds requested, limiting to prevent memory issues");
    }

    // REVERB: Creates room ambience with quick, subtle reflections
    // Reduced count to prevent memory issues
    if (effects.reverb > 0.1 && echoSounds.length < MAX_CONCURRENT_SOUNDS - 1) {
      const reflectionCount = Math.min(reverbCount, MAX_CONCURRENT_SOUNDS - 1 - echoSounds.length);
      const baseDelay = 30; // Very quick reflections for room ambience

      for (let i = 1; i <= reflectionCount; i++) {
        // Varying delays create natural room sound (not evenly spaced)
        const reverbDelay = baseDelay * i * (0.8 + Math.random() * 0.4);

        const timeout = setTimeout(async () => {
          try {
            // Check if we've exceeded max sounds
            if (echoSounds.length >= MAX_CONCURRENT_SOUNDS - 1) {
              return;
            }

            // Reflections decay quickly and are quieter
            const reverbVolume = baseVolume * effects.reverb * Math.pow(0.75, i) * 0.4;

            const { sound: reverbSound } = await Audio.Sound.createAsync(
              { uri },
              {
                shouldPlay: false,
                volume: Math.max(0.05, reverbVolume),
                rate: rate,
              },
            );

            echoSounds.push(reverbSound);
            await reverbSound.playAsync();

            reverbSound.setOnPlaybackStatusUpdate((status) => {
              if (status.isLoaded && status.didJustFinish) {
                reverbSound.unloadAsync();
                const index = echoSounds.indexOf(reverbSound);
                if (index > -1) {
                  echoSounds.splice(index, 1);
                }
              }
            });
          } catch (error) {
            console.log("Reverb reflection skipped");
          }
        }, reverbDelay);

        echoTimeouts.push(timeout);
      }
    }

    // DELAY: Creates distinct, spaced-out repeats (echo effect)
    // Reduced to maximum 2 repeats
    if (effects.delay > 0.1 && echoSounds.length < MAX_CONCURRENT_SOUNDS - 1) {
      const repeatCount = Math.min(delayCount, MAX_CONCURRENT_SOUNDS - 1 - echoSounds.length - reverbCount);
      const delayTime = 250 + (effects.delay * 400); // 250-650ms between repeats

      for (let i = 1; i <= repeatCount; i++) {
        const timeout = setTimeout(async () => {
          try {
            // Check if we've exceeded max sounds
            if (echoSounds.length >= MAX_CONCURRENT_SOUNDS - 1) {
              return;
            }

            // Each repeat is quieter than the last
            const delayVolume = baseVolume * Math.pow(0.7, i);

            const { sound: delaySound } = await Audio.Sound.createAsync(
              { uri },
              {
                shouldPlay: false,
                volume: delayVolume,
                rate: rate,
              },
            );

            echoSounds.push(delaySound);
            await delaySound.playAsync();

            delaySound.setOnPlaybackStatusUpdate((status) => {
              if (status.isLoaded && status.didJustFinish) {
                delaySound.unloadAsync();
                const index = echoSounds.indexOf(delaySound);
                if (index > -1) {
                  echoSounds.splice(index, 1);
                }
              }
            });
          } catch (error) {
            console.log("Delay repeat skipped");
          }
        }, delayTime * i);

        echoTimeouts.push(timeout);
      }
    }
  } catch (error) {
    console.error("Error applying effects:", error);
    // Even if effects fail, try to play the sound without effects
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
      );
      currentSound = sound;
    } catch (fallbackError) {
      console.error("Fallback playback also failed:", fallbackError);
    }
  }
}

export async function stopSound() {
  // Clear all pending timeouts to prevent memory leaks
  for (const timeout of echoTimeouts) {
    clearTimeout(timeout);
  }
  echoTimeouts = [];

  // Stop main sound
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch (error) {
      // Ignore errors when stopping
    }
    currentSound = null;
  }

  // Stop all echo sounds
  for (const echo of echoSounds) {
    try {
      await echo.stopAsync();
      await echo.unloadAsync();
    } catch (error) {
      // Ignore errors when stopping
    }
  }
  echoSounds = [];
}

export function isPlaying(): boolean {
  return currentSound !== null;
}
