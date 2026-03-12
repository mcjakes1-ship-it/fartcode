# Fart Sound Library Setup Guide

This guide explains how to populate your app with real fart sounds from freesound.org for maximum realism and variety.

## Overview

The app now has a hybrid sound system:
1. **Library Sounds** (Preferred): Real fart recordings that are selected based on user descriptions
2. **AI Generation** (Fallback): ElevenLabs generates sounds when no library match is found or library is empty

## How to Add Sounds from Freesound.org

### Step 1: Download Sounds from Freesound.org

1. Go to https://freesound.org
2. Search for: **"fart"**, **"flatulence"**, **"gas"**
3. Download a variety of sounds with these characteristics:

#### Recommended Sound Types (aim for 20-30 total sounds):

**Short/Quick Farts** (0.5-1 second)
- Quick poots
- Brief toots
- Fast releases

**Long Farts** (2-5 seconds)
- Extended releases
- Sustained farts
- Drawn-out rumbles

**Wet/Bubbly Farts**
- Moist sounds
- Gurgling
- Sloppy farts
- Juicy releases

**Dry Farts**
- Crisp, clean sounds
- Sharp releases
- No moisture

**Squeaky/High-Pitched**
- Chirping sounds
- Whistle-like farts
- Shrill releases
- Tight sphincter sounds

**Deep/Low Farts**
- Bass-heavy sounds
- Thunder-like rumbles
- Heavy releases

**Bubbly Farts**
- Bubble sounds
- Percolating
- Fizzy quality

**Airy/Breathy**
- Soft, gentle releases
- Whooshing sounds
- Light farts

**Rumbling**
- Vibrating sounds
- Rolling thunder
- Trembling releases

**Stuttering/Machine-gun**
- Rapid-fire releases
- Staccato sounds
- Choppy farts

### Step 2: Upload to Vibecode

1. Open the Vibecode app
2. Go to the **SOUNDS** tab
3. Upload each MP3 file you downloaded
4. Use descriptive names like:
   - `short_squeaky_fart.mp3`
   - `long_wet_fart.mp3`
   - `bubbly_fart_1.mp3`
   - `deep_rumbling_fart.mp3`

### Step 3: Update the Library Code

Once sounds are uploaded to `assets/sounds/`, edit the file:
`/home/user/workspace/src/utils/fartSoundLibrary.ts`

Uncomment the example entries and add your sounds following this pattern:

```typescript
export const FART_LIBRARY: FartSound[] = [
  {
    id: "short_squeaky_1",
    file: require("../../assets/sounds/short_squeaky_fart.mp3"),
    category: "squeaky",
    keywords: ["short", "squeaky", "high", "quick", "fast", "chirp", "whistle"],
    duration: "short",
    pitch: "high",
    wetness: "dry"
  },
  {
    id: "long_wet_1",
    file: require("../../assets/sounds/long_wet_fart.mp3"),
    category: "wet",
    keywords: ["long", "wet", "bubbly", "juicy", "moist", "sloppy", "extended"],
    duration: "long",
    pitch: "medium",
    wetness: "wet"
  },
  // Add more sounds here...
];
```

### Step 4: Test

After adding sounds, test various descriptions:
- "A short squeaky fart" → Should use your squeaky sound
- "Long wet bubbly fart" → Should use your wet sound
- "Deep rumbling bass fart" → Should use your deep sound

## How the Selection Works

The system:
1. Analyzes the user's description
2. Scores each library sound based on keyword matches
3. Selects the best matching sound
4. Falls back to AI generation if no good match or library is empty

## Keywords Strategy

Add as many relevant keywords as possible to each sound for better matching:

**Duration Keywords**: short, quick, brief, long, extended, sustained, continuous

**Pitch Keywords**: high, squeaky, chirp, whistle, low, deep, bass, thunder

**Wetness Keywords**: wet, juicy, moist, sloppy, bubbly, gurgling, dry, crisp, clean

**Character Keywords**: airy, breathy, rumbling, stuttering, machine-gun, rapid, gentle, soft, loud, explosive

**Quality Keywords**: sharp, smooth, rough, raspy, squealing, roaring, hissing

## Tips for Best Results

1. **Variety is key**: Get at least 3-5 sounds in each major category
2. **Good quality**: Choose clear recordings with minimal background noise
3. **Proper naming**: Use descriptive filenames to stay organized
4. **Test thoroughly**: Try different descriptions to ensure good matches
5. **Update keywords**: If a sound isn't getting selected, add more relevant keywords

## Current Status

Currently the library is **EMPTY**. The app uses AI generation for all sounds until you populate the library with real fart recordings.

Once you add sounds, they will be automatically used and provide much more reliable and hilarious results!
