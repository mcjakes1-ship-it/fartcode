import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useFartStore from "../state/fartStore";
import { generateSound } from "../api/sound-generation";
import { playSound } from "../utils/audioUtils";
import {
  selectFartSound,
  getFartSoundUri,
  hasLibrarySounds,
} from "../utils/fartSoundLibrary";
import { Audio } from "expo-av";

// Example descriptions for placeholder rotation
const EXAMPLE_DESCRIPTIONS = [
  "A long bubbly fart with a squeaky ending",
  "Short explosive fart with deep bass rumble",
  "Wet sloppy fart that echoes in a bathroom",
  "Quick staccato machine-gun fart",
  "Prolonged whooshing airy fart",
  "Thunderous volcanic eruption fart",
  "Gentle whisper-soft ninja fart",
  "Juicy reverberating fart with delay",
  "High-pitched soprano squeaker",
  "Low baritone fog horn blast",
  "Rapid-fire stuttering popcorn fart",
  "Epic marathon fart that never ends",
  "Crisp dry crackling fart",
  "Moist squelchy bubbly gurgle",
  "Trumpet-like musical toot",
  "Ethereal ghostly wispy puff",
  "Mighty powerful room-clearer",
  "Subtle delicate barely-audible whisper",
  "Syncopated rhythmic drumming pattern",
  "Cosmic otherworldly dimensional rift"
];

export default function GenerateScreen() {
  const insets = useSafeAreaInsets();
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const isGenerating = useFartStore((s) => s.isGenerating);
  const setIsGenerating = useFartStore((s) => s.setIsGenerating);
  const addFart = useFartStore((s) => s.addFart);
  const storageWarning = useFartStore((s) => s.storageWarning);
  const clearStorageWarning = useFartStore((s) => s.clearStorageWarning);

  const MAX_DESCRIPTION_LENGTH = 500;
  const characterCount = description.length;
  const isNearLimit = characterCount > MAX_DESCRIPTION_LENGTH * 0.8;
  const isOverLimit = characterCount > MAX_DESCRIPTION_LENGTH;

  // Randomize placeholder on mount (useMemo ensures it stays consistent during the session)
  const placeholderText = useMemo(() => {
    return EXAMPLE_DESCRIPTIONS[Math.floor(Math.random() * EXAMPLE_DESCRIPTIONS.length)];
  }, []);

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError("Please describe your fart sound");
      return;
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      setError(`Description is too long (${description.length} characters). Please keep it under ${MAX_DESCRIPTION_LENGTH} characters.`);
      return;
    }

    Keyboard.dismiss();
    setError("");
    setIsGenerating(true);

    try {
      let audioUri: string;

      // Try to use library sound first if available
      if (hasLibrarySounds()) {
        const selectedSound = selectFartSound(description);
        if (selectedSound) {
          // Use library sound
          const soundAsset = getFartSoundUri(selectedSound);

          // Load the asset and get its URI
          const { sound } = await Audio.Sound.createAsync(soundAsset);
          const status = await sound.getStatusAsync();

          if (status.isLoaded && status.uri) {
            audioUri = status.uri;
            await sound.unloadAsync();
          } else {
            throw new Error("Could not load library sound");
          }
        } else {
          // Fall back to AI generation
          audioUri = await generateWithAI(description);
        }
      } else {
        // No library sounds, use AI generation
        audioUri = await generateWithAI(description);
      }

      // Create fart object
      const newFart = {
        id: Date.now().toString(),
        name: description.slice(0, 20),
        description: description,
        audioUri,
        color: getRandomColor(),
        createdAt: Date.now(),
        effects: {
          reverb: 0,
          pitch: 0,
          delay: 0,
        },
      };

      // Save to store
      addFart(newFart);

      // Play the generated sound
      await playSound(audioUri);

      // Clear input
      setDescription("");
    } catch (err: any) {
      if (err.message?.includes("API key not found")) {
        setError(
          "Please add your ElevenLabs API key in the ENV tab to generate sounds.",
        );
      } else {
        setError("Failed to generate sound. Please try again.");
      }
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper function for AI generation
  const generateWithAI = async (desc: string): Promise<string> => {
    const enhancedPrompt = `Realistic flatulence sound, ${desc.toLowerCase()}, human bodily function, gas passing, comedic fart noise`;
    return await generateSound({
      text: enhancedPrompt,
      prompt_influence: 0.7,
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView
        className="flex-1 bg-[#FFF9E6]"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          className="flex-1 px-6 justify-center"
          style={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom }}
        >
          {/* Header */}
          <View className="items-center mb-8">
            <View style={{ width: 370, height: 330, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
              <Image
                source={require("../../assets/image-1763523805.png")}
                style={{ width: 430, height: 390, marginLeft: -5 }}
                resizeMode="contain"
              />
            </View>
            <View
              className="rounded-xl px-4 py-3 mt-2"
              style={{ borderWidth: 2, borderColor: "#6B8E4E" }}
            >
              <Text
                className="text-lg text-center font-bold"
                style={{ color: "#A3C784", fontFamily: "Baloo2_700Bold" }}
              >
                Fully customizable farts powered by Fartificial intelligence
              </Text>
            </View>
          </View>

          {/* Input Section */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <View
                className="rounded-xl px-3 py-2"
                style={{ borderWidth: 2, borderColor: "#6B8E4E" }}
              >
                <Text
                  className="text-base font-bold"
                  style={{ color: "#A3C784", fontFamily: "Baloo2_700Bold" }}
                >
                  Describe your fart
                </Text>
              </View>
              <Text
                className={`text-sm font-medium ${
                  isOverLimit
                    ? "text-red-600"
                    : isNearLimit
                    ? "text-orange-600"
                    : "text-gray-500"
                }`}
              >
                {characterCount}/{MAX_DESCRIPTION_LENGTH}
              </Text>
            </View>
            <TextInput
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                setError("");
              }}
              placeholder={placeholderText}
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              className={`bg-white border-2 rounded-2xl p-4 text-base text-gray-900 min-h-32 ${
                isOverLimit ? "border-red-400" : "border-gray-300"
              }`}
              textAlignVertical="top"
              editable={!isGenerating}
              maxLength={MAX_DESCRIPTION_LENGTH + 50}
            />
          </View>

          {/* Storage Warning */}
          {storageWarning ? (
            <View className="mb-4 bg-orange-50 border border-orange-200 rounded-xl p-4 flex-row items-start">
              <Ionicons name="warning" size={20} color="#F97316" />
              <View className="flex-1 ml-2">
                <Text className="text-sm text-orange-700">{storageWarning}</Text>
                <Pressable onPress={clearStorageWarning} className="mt-2">
                  <Text className="text-xs text-orange-600 font-semibold">Dismiss</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* Error Message */}
          {error ? (
            <View className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex-row items-start">
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text className="text-sm text-red-600 ml-2 flex-1">{error}</Text>
            </View>
          ) : null}

          {/* Generate Button */}
          <Pressable
            onPress={handleGenerate}
            disabled={isGenerating || !description.trim()}
            className={`rounded-2xl py-4 items-center justify-center ${
              isGenerating || !description.trim()
                ? "bg-gray-300"
                : "bg-[#C4A574]"
            }`}
          >
            {isGenerating ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="#FFF" />
                <Text className="text-white text-lg font-bold ml-2">
                  Generating...
                </Text>
              </View>
            ) : (
              <View className="flex-row items-center">
                <Ionicons name="sparkles" size={22} color="#FFF" />
                <Text className="text-white text-lg font-bold ml-2">
                  Generate Fart
                </Text>
              </View>
            )}
          </Pressable>

          {/* Info */}
          <View
            className="mt-6 rounded-xl p-4"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.5)", borderWidth: 2, borderColor: "#6B8E4E" }}
          >
            <Text
              className="text-sm text-center font-semibold"
              style={{ color: "#A3C784", fontFamily: "Baloo2_700Bold" }}
            >
              Be creative! Describe the tone, length, pitch, and character of
              your fart.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getRandomColor(): string {
  const colors = [
    "#EF4444",
    "#F59E0B",
    "#10B981",
    "#3B82F6",
    "#8B5CF6",
    "#EC4899",
    "#06B6D4",
    "#F97316",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
