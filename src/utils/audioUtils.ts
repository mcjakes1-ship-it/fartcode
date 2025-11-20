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

    // Calculate volume based on reverb
    const baseVolume = Math.max(0.5, 1 - effects.reverb * 0.15);

    // Play the main sound
    const { sound: mainSound } = await Audio.Sound.createAsync(
      { uri },
      {
        shouldPlay: false, // Don't play immediately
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

    // Apply reverb effect with echo sounds - but only if reverb is significant
    if (effects.reverb > 0.2) {
      const echoCount = Math.floor(effects.reverb * 3) + 1; // 1-3 echoes
      const echoDelay = 150; // milliseconds between echoes

      for (let i = 1; i <= echoCount; i++) {
        setTimeout(async () => {
          try {
            const echoVolume = baseVolume * Math.pow(0.7, i); // Gentler decay
            const { sound: echoSound } = await Audio.Sound.createAsync(
              { uri },
              {
                shouldPlay: false,
                volume: echoVolume,
                rate: rate,
              },
            );

            echoSounds.push(echoSound);

            // Play after loading
            await echoSound.playAsync();

            // Clean up echo sound after playing
            echoSound.setOnPlaybackStatusUpdate((status) => {
              if (status.isLoaded && status.didJustFinish) {
                echoSound.unloadAsync();
                const index = echoSounds.indexOf(echoSound);
                if (index > -1) {
                  echoSounds.splice(index, 1);
                }
              }
            });
          } catch (error) {
            // Silently handle echo errors to not disrupt main playback
            console.log("Echo skipped");
          }
        }, echoDelay * i);
      }
    }

    // Apply delay effect - but only if delay is significant
    if (effects.delay > 0.2) {
      const delayTime = 300 + (effects.delay * 500); // 300-800ms delay
      const delayVolume = baseVolume * (0.7 + effects.delay * 0.2); // 70-90% volume

      setTimeout(async () => {
        try {
          const { sound: delaySound } = await Audio.Sound.createAsync(
            { uri },
            {
              shouldPlay: false,
              volume: delayVolume,
              rate: rate,
            },
          );

          echoSounds.push(delaySound);

          // Play after loading
          await delaySound.playAsync();

          // Clean up delay sound after playing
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
          // Silently handle delay errors to not disrupt main playback
          console.log("Delay skipped");
        }
      }, delayTime);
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
