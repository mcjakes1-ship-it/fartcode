import { Audio } from "expo-av";
import type { AudioEffects } from "../state/fartStore";

let currentSound: Audio.Sound | null = null;

export async function playSound(uri: string, effects?: AudioEffects) {
  try {
    // Stop any currently playing sound
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      currentSound = null;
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
      await applyEffects(sound, effects);
    }

    // Now play the sound with effects applied
    await sound.playAsync();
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

async function applyEffects(sound: Audio.Sound, effects: AudioEffects) {
  try {
    // Apply pitch effect (using rate as a proxy for pitch)
    // Pitch is in semitones (-12 to 12), convert to rate
    // Rate 1.0 = normal, 2.0 = double speed (one octave up), 0.5 = half speed (one octave down)
    const rate = Math.pow(2, effects.pitch / 12);

    await sound.setRateAsync(rate, true); // second param: shouldCorrectPitch

    // Note: Reverb and delay effects require more complex audio processing
    // that expo-av doesn't support natively. These would need native modules
    // or web audio API integration. For now, we'll store the effect values
    // but only pitch will be applied.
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
}

export function isPlaying(): boolean {
  return currentSound !== null;
}
