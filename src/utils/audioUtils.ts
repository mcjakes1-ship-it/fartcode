import { Audio } from "expo-av";
import type { AudioEffects } from "../state/fartStore";

let currentSound: Audio.Sound | null = null;
let echoSounds: Audio.Sound[] = [];

export async function playSound(uri: string, effects?: AudioEffects) {
  try {
    // Stop any currently playing sounds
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
  } catch (error) {
    console.error("Error playing sound:", error);
    throw error;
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

    // REVERB: Creates room ambience with many quick, subtle reflections
    // Simulates sound bouncing off walls - more reverb = larger room
    if (effects.reverb > 0.1) {
      // More reflections for higher reverb (small room = 3-5, large hall = 8-12)
      const reflectionCount = Math.floor(3 + effects.reverb * 9);
      const baseDelay = 30; // Very quick reflections for room ambience

      for (let i = 1; i <= reflectionCount; i++) {
        // Varying delays create natural room sound (not evenly spaced)
        const reverbDelay = baseDelay * i * (0.8 + Math.random() * 0.4);

        setTimeout(async () => {
          try {
            // Reflections decay quickly and are quieter
            // More reverb = louder reflections (bigger room sustains sound longer)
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
      }
    }

    // DELAY: Creates distinct, spaced-out repeats (echo effect)
    // Maximum 3 repeats with decaying volume
    if (effects.delay > 0.1) {
      const repeatCount = Math.min(3, Math.ceil(effects.delay * 3)); // 1-3 repeats
      const delayTime = 250 + (effects.delay * 400); // 250-650ms between repeats

      for (let i = 1; i <= repeatCount; i++) {
        setTimeout(async () => {
          try {
            // Each repeat is quieter than the last
            // First repeat: 70%, Second: 49%, Third: 34%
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
        }, delayTime * i); // Evenly spaced repeats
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
