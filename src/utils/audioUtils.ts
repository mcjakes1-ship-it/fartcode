import { Audio } from "expo-av";
import type { AudioEffects } from "../state/fartStore";

let currentSound: Audio.Sound | null = null;
let echoSounds: Audio.Sound[] = [];

export async function playSound(uri: string, effects?: AudioEffects) {
  try {
    // Stop any currently playing sounds
    await stopSound();

    // Configure audio mode to allow multiple sounds
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    });

    // Apply effects if provided
    if (effects) {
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
    const volume = Math.max(0.4, 1 - effects.reverb * 0.2);

    // Play the main sound
    const { sound: mainSound } = await Audio.Sound.createAsync(
      { uri },
      {
        shouldPlay: true,
        volume: volume,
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

    // Simulate reverb with echo playback
    if (effects.reverb > 0.1) {
      const echoCount = Math.floor(effects.reverb * 5) + 1; // 1-5 echoes
      const echoDelay = 120; // milliseconds between echoes

      for (let i = 1; i <= echoCount; i++) {
        setTimeout(async () => {
          try {
            const echoVolume = volume * Math.pow(0.65, i); // Decay each echo
            const { sound: echoSound } = await Audio.Sound.createAsync(
              { uri },
              {
                shouldPlay: true,
                volume: echoVolume,
                rate: rate,
              },
            );

            echoSounds.push(echoSound);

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
            console.error("Error playing echo:", error);
          }
        }, echoDelay * i);
      }
    }

    // Simulate delay with delayed repetition
    if (effects.delay > 0.1) {
      const delayTime = 250 + (effects.delay * 600); // 250-850ms delay
      const delayVolume = volume * (0.6 + effects.delay * 0.3); // 60-90% volume

      setTimeout(async () => {
        try {
          const { sound: delaySound } = await Audio.Sound.createAsync(
            { uri },
            {
              shouldPlay: true,
              volume: delayVolume,
              rate: rate,
            },
          );

          echoSounds.push(delaySound);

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
          console.error("Error playing delay:", error);
        }
      }, delayTime);
    }
  } catch (error) {
    console.error("Error applying effects:", error);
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
