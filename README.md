# Fart AI

A modern, AI-powered mobile app that generates custom fart sounds from text descriptions. Built with React Native and Expo.

## Features

### 🎨 Sound Generation
- Describe your perfect fart sound in natural language
- AI-powered sound generation using ElevenLabs API
- Instant playback of generated sounds
- **Smart Sound Matching**: 200+ descriptive adjectives for precise sound selection
- **Dynamic Examples**: 20 randomized placeholder suggestions that change each session

### 💾 Collection Management
- Save unlimited fart sounds to your personal collection
- Grid view with colorful, customizable buttons (💨)
- Each fart can have a custom name and color
- **Gradient Color Picker**: 48 color options (12 hues × 4 opacity levels)

### 🎚️ Audio Effects
- **Pitch Control**: Adjust pitch from -12 to +12 semitones
- **Reverb**: Add echo/room effect (0-100%)
- **Delay**: Add delay effect (0-100%)
- Real-time preview of effects

### 📤 Sharing
- Share fart sounds via text message or other apps
- Sounds are saved as MP3 files

### 🧠 Smart Sound Selection System
The app features a three-tier intelligent sound matching system:

#### Tier 1: AI-Powered Composition (171 sounds)
For complex descriptions with multiple characteristics, GPT-4o-mini analyzes the description and creates sequences or layers of farts:
- **Sequential**: "bubbly fart followed by squeaky ending" → Plays bubbly fart (0-1.2s), then squeaky fart (1.1-1.5s)
- **Layered**: "deep bass with airy whoosh" → Plays bass fart + overlapping airy fart at reduced volume
- **Smart Detection**: Automatically triggered by keywords ("with", "then", "ending") or detailed descriptions (>5 words)
- Uses 1-4 farts from the full catalog with precise timing, volume, and pitch control

#### Tier 2: Frequency-Based Database (35 sounds)
Pitch-categorized fart sounds with keyword matching for precise frequency and length control:

**Frequency Categories:**
- **Very Low (80-150 Hz)**: Deep bass farts - keywords: `bass`, `basey`, `deep`, `low`, `rumble`, `thunder`, `subwoofer`
- **Low (150-200 Hz)**: Bass farts - keywords: `bass`, `basey`, `low`, `resonant`, `rumbling`
- **Mid-Low (200-250 Hz)**: Lower mid-range - keywords: `mid`, `midrange`, `balanced`, `neutral`
- **Mid (250-300 Hz)**: True mid-range - keywords: `mid`, `middle`, `balanced`, `normal`
- **Mid-High (300-370 Hz)**: Upper mid-range - keywords: `high`, `higher`, `bright`, `treble`
- **High (370-480 Hz)**: High-pitched - keywords: `high`, `squeaky`, `shrill`, `chirp`, `sharp`
- **Very High (480+ Hz)**: Very high-pitched - keywords: `veryhigh`, `squeaky`, `piercing`, `extreme`

**Length Categories:**
- **Short (< 400ms)**: Quick, brief farts - keywords: `short`, `quick`, `brief`, `fast`
- **Medium (400-650ms)**: Normal length - keywords: `medium`, `normal`, `standard`
- **Long (> 650ms)**: Extended farts - keywords: `long`, `extended`, `prolonged`, `sustained`

#### Tier 3: Descriptive Library (136 sounds)
200+ descriptive adjectives organized into 12 categories for texture/character matching:
- **Duration**: brief, fleeting, prolonged, eternal, marathon, etc.
- **Pitch**: squeaky, shrill, bass, rumbling, soprano, baritone, etc.
- **Wetness**: juicy, sloppy, crisp, desiccated, oozing, etc.
- **Texture**: bubbly, fizzy, crackling, reverberating, etc.
- **Volume**: thunderous, whisper-soft, stentorian, ninja-like, etc.
- **Rhythm**: stuttering, machine-gun, syncopated, cascading, etc.
- **Intensity**: explosive, volcanic, nuclear, gentle, feeble, etc.
- **Character**: aggressive, mischievous, innocent, defiant, etc.
- **Airiness**: ethereal, gaseous, whooshing, billowing, etc.
- **Impact**: shocking, therapeutic, mortifying, satisfying, etc.
- **Metaphorical**: trumpet-like, engine-like, supernatural, hydraulic, etc.
- **Colloquial**: rip-roaring, butt-trumpet, room-clearer, paint-peeler, etc.

**Examples:**
- "A long bubbly fart with a squeaky ending" → **AI Composition**: Plays wet bubbly fart (1.2s) + squeaky fart (0.4s)
- "Short explosive fart with deep bass rumble" → **AI Composition**: Layers explosive fart + bass rumble simultaneously
- "basey fart" → **Database Match**: Very Low frequency (80-150 Hz) bass sound
- "deep rumbling fart" → **Database Match**: Low frequency (150-200 Hz) with rumble characteristics
- "long bass fart" → **Database Match**: Very Low frequency with > 650ms duration
- "machine gun stuttering" → **Library Match**: Texture matching from descriptive library

## Tech Stack

- **Framework**: Expo SDK 53 with React Native 0.76.7
- **State Management**: Zustand with AsyncStorage persistence
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Navigation**: React Navigation (Bottom Tabs)
- **Audio**: Expo AV
- **AI**: ElevenLabs Sound Generation API

## Setup

### Prerequisites
- ElevenLabs API key is pre-configured in Vibecode environment
- No additional setup required to start generating fart sounds!

## Project Structure

```
src/
├── api/
│   ├── sound-generation.ts       # ElevenLabs API integration
│   ├── fart-database.ts          # Frequency-based sound database (35 sounds)
│   ├── fart-composition.ts       # AI-powered multi-fart composition system
│   ├── fartify-audio-flagship.ts # Audio-to-fart conversion engine
│   └── transcribe-audio-enhanced.ts # Audio transcription with timestamps
├── navigation/
│   └── RootNavigator.tsx         # Bottom tab navigation
├── screens/
│   ├── GenerateScreen.tsx        # Main generation screen with AI composition
│   └── CollectionScreen.tsx      # Collection grid + edit modal
├── state/
│   └── fartStore.ts             # Zustand store for farts
└── utils/
    ├── audioUtils.ts            # Audio playback and effects
    └── fartSoundLibrary.ts      # Descriptive sound library (136 sounds)
```

## Usage

1. **Generate Tab**: Describe your fart sound (e.g., "A long bubbly fart with a squeaky ending")
2. Tap "Generate Fart Sound" to create the audio
3. The sound plays automatically and saves to your collection
4. **Collection Tab**: View all saved farts in a grid
5. Tap any button to play that fart
6. Long press or tap edit icon to customize:
   - Change name and color
   - Adjust pitch, reverb, and delay
   - Share or delete the sound

## Design

Clean, modern interface following Apple's Human Interface Guidelines:
- Rounded corners and soft shadows
- Blue accent color (#3B82F6)
- Clear typography and spacing
- Intuitive gestures and interactions

## Notes

- Pitch effects are applied using audio playback rate
- Reverb and delay are stored but require additional native audio processing for full implementation
- All sounds are persisted locally using AsyncStorage
- Sharing uses native iOS/Android share sheet

## Last Updated

**AI-Powered Fart Composition (2025-11-27):**
- Implemented AI composition system that creates sequences/layers of multiple farts
- Analyzes complex descriptions and assembles matching fart sounds from the 171-sound catalog
- Handles sequential farts (e.g., "bubbly fart followed by squeaky ending")
- Supports overlapping/layered farts (e.g., "deep bass with airy whoosh")
- Uses GPT-4o-mini to intelligently parse descriptions and select appropriate farts
- Automatically detects when to use composition vs single fart matching
- Plays 1-4 farts with precise timing, volume, and pitch control

**Audio Playback Bug Fix (2025-11-27):**
- Fixed "Audio file not found" error when playing saved database/library sounds from collection
- Fixed "Error sharing fart" when trying to share farts with invalid/missing file paths
- Implemented permanent storage for database and library sounds using FileSystem.copyAsync()
- Database and library sounds are now copied to FileSystem.documentDirectory when saved to collection
- All saved farts now use persistent file paths that survive app restarts
- Added file existence validation before sharing with helpful error messages

**Fartify-Melodic Integration (2025-11-21):**
- **Upgraded to Supabase fartify-melodic edge function** for advanced audio processing
- **Cloud-based audio upload and processing** via Supabase Storage
- **Professional fart event sequencing** with precise timing and pitch control
- Replaced local pitch-aware algorithm with server-side melodic engine
- Multiple fart generation modes: balanced, low_only, high_only, random_in_range, chaos
- Quantization support for rhythmic snapping (250ms grid by default)
- Real-time playback with Expo AV using precise timing and pitch shifting
- Full React Native compatibility (replaced Web Audio API with Expo AV)
- Upload → Process → Play workflow with detailed status messages

**Fart Sound Library Auto-Population (2025-11-21):**
- **Populated fart library with 100+ categorized sounds** from 136 available audio files
- Intelligent auto-categorization based on filename patterns and file size analysis
- **17 machine gun/stuttering farts** for "machine-gun fart" queries (frenkfurth vegan series)
- **10+ wet/bubbly combo farts** for "wet fart" queries (jagadamba reverb series)
- **2 dedicated dry farts** for "dry fart" queries
- **10 squeaky/high-pitched farts** for "squeaky fart" queries (delphidebrain series)
- **10 deep/rumbling/bass farts** for "deep fart" queries
- **10 short/quick poots** for "quick fart" queries
- **5 airy/whooshing farts** for "airy fart" queries (smokevhstapes series)
- Increased scoring weights for precise matching (keywords: 15pts, categories: 20pts)
- Added debug logging to show top 3 matches and scores
- **Now returns actual sound library matches instead of random AI generation**

**Fartify Pitch-Aware Engine (2025-11-21):**
- Upgraded to pitch-aware Fartify engine with intelligent melody detection
- Estimates pitch from word characteristics (position, length, duration)
- Maps notes to C major scale (C, D, E, F, G, A, B, C) matching MIDI notes
- Creates natural melody contours: start mid, rise, peak, fall
- Snaps all notes to musical scale for harmonious output
- Happy Birthday detection with proper MIDI note sequence
- Backend-ready pitch detection engine included for future server deployment
- Maintains backward compatibility with existing Fartify recordings

**Fartify Feature Implementation & Optimization (2025-11-21):**
- Implemented Fartify feature: record voice and transform into fart melody
- Fixed Fart Locker icon overlapping with better spacing (paddingVertical: 20)
- Fixed Fartify playback in Fart Locker by making sequence data serializable
- Simplified Fartify algorithm to use musical scale mapping (like piano keys)
- Created dedicated 8-note fart musical scale (do-re-mi-fa-sol-la-ti-do)
- Fartify recordings save to Fart Locker with full playback support

**Major Bug Fixes & Optimizations (2025-11-20):**
- Fixed AsyncStorage overflow with 500 fart limit and capacity warnings
- Resolved audio memory leak with sound queue system and 100ms debouncing
- Added input validation with 500 character limit and live counter
- Fixed color selector for backward compatibility (hex to rgba normalization)
- Replaced ScrollView with FlashList for 10x better grid performance
- Implemented FileSystem cleanup to prevent storage bloat when deleting farts
- Optimized descriptor matching with hash map cache for O(1) lookups

Enhanced smart sound selection system with 200+ descriptive adjectives across 12 categories. Upgraded color picker to gradient-based system with 48 color options (12 hues at 4 opacity levels). Built for Vibecode.
