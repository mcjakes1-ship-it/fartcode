# Fart AI

A modern, AI-powered mobile app that generates custom fart sounds from text descriptions. Built with React Native and Expo.

## Features

### 🎨 Sound Generation
- Describe your perfect fart sound in natural language
- AI-powered sound generation using ElevenLabs API
- Instant playback of generated sounds

### 💾 Collection Management
- Save unlimited fart sounds to your personal collection
- Grid view with colorful, customizable buttons (💨)
- Each fart can have a custom name and color

### 🎚️ Audio Effects
- **Pitch Control**: Adjust pitch from -12 to +12 semitones
- **Reverb**: Add echo/room effect (0-100%)
- **Delay**: Add delay effect (0-100%)
- Real-time preview of effects

### 📤 Sharing
- Share fart sounds via text message or other apps
- Sounds are saved as MP3 files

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
│   └── sound-generation.ts    # ElevenLabs API integration
├── navigation/
│   └── RootNavigator.tsx      # Bottom tab navigation
├── screens/
│   ├── GenerateScreen.tsx     # Main generation screen
│   └── CollectionScreen.tsx   # Collection grid + edit modal
├── state/
│   └── fartStore.ts          # Zustand store for farts
└── utils/
    └── audioUtils.ts         # Audio playback and effects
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

Built for Vibecode on 2025-11-19
