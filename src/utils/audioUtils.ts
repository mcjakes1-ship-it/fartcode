import { Audio } from "expo-av";
import type { AudioEffects } from "../state/fartStore";

let currentSound: Audio.Sound | null = null;
let delayTimeout: NodeJS.Timeout | null = null;

export async function playSound(uri: string, effects?: AudioEffects) {
  try {
    // Stop any currently playing sound
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      currentSound = null;
    }

    // Clear any pending delay
    if (delayTimeout) {
      clearTimeout(delayTimeout);
      delayTimeout = null;
    }

    // Configure audio mode
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    // Load the sound WITHOUT playing it first
    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: false },
      onPlaybackStatusUpdate,
    );

    currentSound = sound;

    // Apply effects if provided BEFORE playing
    if (effects) {
      await applyEffects(sound, effects, uri);
    } else {
      // Now play the sound with effects applied
      await sound.playAsync();
    }
  } catch (error) {
    console.error("Error playing sound:", error);
    throw error;
  }
}

function onPlaybackStatusUpdate(status: any) {
  if (status.didJustFinish) {
    // Clean up after playback finishes
    if (currentSound) {
      currentSound.unloadAsync();
      currentSound = null;
    }
  }
}

async function applyEffects(sound: Audio.Sound, effects: AudioEffects, uri: string) {
  try {
    // Apply pitch effect (using rate as a proxy for pitch)
    // Expanded range: -24 to 24 semitones (2 octaves in each direction)
    // Rate 1.0 = normal, 2.0 = double speed (one octave up), 0.5 = half speed (one octave down)
    const rate = Math.pow(2, effects.pitch / 12);

    await sound.setRateAsync(rate, true); // second param: shouldCorrectPitch

    // Apply volume for reverb simulation
    // Higher reverb = slightly lower initial volume with echo effect
    const volume = Math.max(0.3, 1 - effects.reverb * 0.3);
    await sound.setVolumeAsync(volume);

    // Play the main sound
    await sound.playAsync();

    // Simulate reverb with echo playback
    if (effects.reverb > 0.1) {
      const echoCount = Math.floor(effects.reverb * 4) + 1; // 1-4 echoes
      const echoDelay = 150; // milliseconds between echoes

      for (let i = 1; i <= echoCount; i++) {
        setTimeout(async () => {
          try {
            const echoVolume = volume * Math.pow(0.6, i); // Decay each echo
            const { sound: echoSound } = await Audio.Sound.createAsync(
              { uri },
              {
                shouldPlay: true,
                volume: echoVolume,
                rate: rate,
              },
            );

            // Clean up echo sound after playing
            setTimeout(() => {
              echoSound.unloadAsync();
            }, 3000);
          } catch (error) {
            console.error("Error playing echo:", error);
          }
        }, echoDelay * i);
      }
    }

    // Simulate delay with delayed repetition
    if (effects.delay > 0.1) {
      const delayTime = 200 + (effects.delay * 500); // 200-700ms delay
      const delayVolume = volume * (0.5 + effects.delay * 0.4); // 50-90% volume

      delayTimeout = setTimeout(async () => {
        try {
          const { sound: delaySound } = await Audio.Sound.createAsync(
            { uri },
            {
              shouldPlay: true,
              volume: delayVolume,
              rate: rate,
            },
          );

          // Clean up delay sound after playing
          setTimeout(() => {
            delaySound.unloadAsync();
          }, 3000);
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
  if (currentSound) {
    await currentSound.stopAsync();
    await currentSound.unloadAsync();
    currentSound = null;
  }

  if (delayTimeout) {
    clearTimeout(delayTimeout);
    delayTimeout = null;
  }
}

export function isPlaying(): boolean {
  return currentSound !== null;
}
