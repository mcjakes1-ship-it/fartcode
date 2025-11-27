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
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import useFartStore from "../state/fartStore";
import { generateSound } from "../api/sound-generation";
import { playSound } from "../utils/audioUtils";
import {
  selectFartSound,
  getFartSoundUri,
  hasLibrarySounds,
} from "../utils/fartSoundLibrary";
import { selectFartByDescription } from "../api/fart-database";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import {
  createFartComposition,
  playFartComposition,
  renderCompositionToFile,
} from "../api/fart-composition";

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
  const [isFocused, setIsFocused] = useState(false);
  const [buttonScale] = useState(new Animated.Value(1));

  const isGenerating = useFartStore((s) => s.isGenerating);
  const setIsGenerating = useFartStore((s) => s.setIsGenerating);
  const addFart = useFartStore((s) => s.addFart);
  const storageWarning = useFartStore((s) => s.storageWarning);
  const clearStorageWarning = useFartStore((s) => s.clearStorageWarning);

  const MAX_DESCRIPTION_LENGTH = 500;
  const characterCount = description.length;
  const isNearLimit = characterCount > MAX_DESCRIPTION_LENGTH * 0.8;
  const isOverLimit = characterCount > MAX_DESCRIPTION_LENGTH;

  // Randomize placeholder on mount
  const placeholderText = useMemo(() => {
    return EXAMPLE_DESCRIPTIONS[Math.floor(Math.random() * EXAMPLE_DESCRIPTIONS.length)];
  }, []);

  const handleButtonPressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 200,
      friction: 10,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 200,
      friction: 10,
    }).start();
  };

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
      let isComposition = false;

      // PRIORITY 1: Try AI-powered fart composition for complex descriptions
      // Check if description suggests multiple farts (contains words like "with", "then", "ending", etc.)
      const compositionKeywords = ["with", "then", "ending", "followed by", "and", "plus"];
      const shouldTryComposition = compositionKeywords.some(keyword =>
        description.toLowerCase().includes(keyword)
      ) || description.split(" ").length > 5; // Or if description is detailed (>5 words)

      if (shouldTryComposition) {
        console.log("[Generate] Attempting AI composition for complex description");
        const composition = await createFartComposition(description);

        if (composition && composition.events.length > 1) {
          // Multi-fart composition created!
          console.log(`[Generate] Using composition with ${composition.events.length} farts`);
          audioUri = await renderCompositionToFile(composition);
          isComposition = true;

          // Play the composition
          await playFartComposition(composition);
        } else {
          // Composition failed or returned single fart, fall through to simple matching
          console.log("[Generate] Composition not suitable, falling back to simple matching");
          audioUri = await selectSimpleFart(description);
        }
      } else {
        // Simple description, use direct matching
        audioUri = await selectSimpleFart(description);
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

      // Play the generated sound (only if not composition, as composition already played)
      if (!isComposition) {
        await playSound(audioUri);
      }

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

  // Helper function to select a simple (single) fart from database/library/AI
  const selectSimpleFart = async (desc: string): Promise<string> => {
    // Try pitch-based fart database with keywords (best for bass/frequency matching)
    const databaseMatch = selectFartByDescription(desc);
    if (databaseMatch) {
      // Use database sound - copy to permanent storage
      return await copyAssetToPermanentStorage(databaseMatch);
    }

    // Try library sound (more descriptive matching)
    if (hasLibrarySounds()) {
      const selectedSound = selectFartSound(desc);
      if (selectedSound) {
        // Use library sound - copy to permanent storage
        const soundAsset = getFartSoundUri(selectedSound);
        return await copyAssetToPermanentStorage(soundAsset);
      }
    }

    // Fall back to AI generation
    return await generateWithAI(desc);
  };

  // Helper function to copy asset (require() object) to permanent storage
  const copyAssetToPermanentStorage = async (assetModule: any): Promise<string> => {
    // Load the asset to get its temporary URI
    const { sound } = await Audio.Sound.createAsync(assetModule);
    const status = await sound.getStatusAsync();

    if (!status.isLoaded || !status.uri) {
      await sound.unloadAsync();
      throw new Error("Could not load asset sound");
    }

    const tempUri = status.uri;
    await sound.unloadAsync();

    // Copy to permanent storage
    const fileName = `fart_${Date.now()}.wav`;
    const permanentUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.copyAsync({
      from: tempUri,
      to: permanentUri,
    });

    return permanentUri;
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
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={["#FFF9E6", "#FFFAE8", "#FFF3D4", "#FFEFCC"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Soft Ambient Glow */}
          <View
            style={{
              position: "absolute",
              top: insets.top + 80,
              left: "50%",
              width: 400,
              height: 400,
              marginLeft: -200,
              borderRadius: 200,
              backgroundColor: "rgba(255, 243, 122, 0.2)",
              opacity: 0.6,
            }}
          />

          <View
            style={{
              flex: 1,
              paddingHorizontal: 24,
              paddingTop: insets.top + 30,
              paddingBottom: insets.bottom + 30,
            }}
          >
            {/* Header with Logo - More Spacing */}
            <View style={{ alignItems: "center", marginBottom: 40 }}>
              <View style={{ width: 360, height: 260, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
                <Image
                  source={require("../../assets/image-1763523805.png")}
                  style={{ width: 420, height: 380, marginLeft: -5 }}
                  resizeMode="contain"
                />
              </View>

              {/* Modern Glassmorphism Tagline */}
              <View
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.65)",
                  paddingVertical: 14,
                  paddingHorizontal: 28,
                  borderRadius: 24,
                  borderWidth: 1.5,
                  borderColor: "rgba(255, 255, 255, 0.8)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.06,
                  shadowRadius: 16,
                  elevation: 6,
                  marginTop: 16,
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    textAlign: "center",
                    fontWeight: "800",
                    color: "#6B8E4E",
                    letterSpacing: 0.4,
                    lineHeight: 23,
                  }}
                >
                  Fully customizable farts powered by{"\n"}Fartificial intelligence
                </Text>
              </View>
            </View>

            {/* Input Section - Enhanced Glassmorphism */}
            <View style={{ marginBottom: 28 }}>
              {/* Label Pill with Character Count */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <View
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.7)",
                    paddingVertical: 10,
                    paddingHorizontal: 20,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.85)",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 8,
                    elevation: 3,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: "rgba(107, 142, 78, 0.12)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="cloud-outline" size={18} color="#6B8E4E" />
                    </View>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "800",
                        color: "#6B8E4E",
                        letterSpacing: 0.3,
                      }}
                    >
                      Describe your fart
                    </Text>
                  </View>
                </View>

                {/* Character Counter Pill */}
                <View
                  style={{
                    backgroundColor: isOverLimit
                      ? "rgba(239, 68, 68, 0.12)"
                      : isNearLimit
                      ? "rgba(234, 88, 12, 0.12)"
                      : "rgba(107, 142, 78, 0.12)",
                    paddingVertical: 6,
                    paddingHorizontal: 14,
                    borderRadius: 16,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "800",
                      color: isOverLimit
                        ? "#DC2626"
                        : isNearLimit
                        ? "#EA580C"
                        : "#6B8E4E",
                    }}
                  >
                    {characterCount}/{MAX_DESCRIPTION_LENGTH}
                  </Text>
                </View>
              </View>

              {/* Ultra-Modern Glass Input Card */}
              <View
                style={{
                  backgroundColor: isFocused
                    ? "rgba(255, 255, 255, 0.92)"
                    : "rgba(255, 255, 255, 0.75)",
                  borderWidth: 2,
                  borderColor: isFocused
                    ? "rgba(245, 158, 11, 0.4)"
                    : isOverLimit
                    ? "rgba(239, 68, 68, 0.3)"
                    : "rgba(255, 255, 255, 0.85)",
                  borderRadius: 28,
                  paddingHorizontal: 24,
                  paddingVertical: 20,
                  minHeight: 160,
                  shadowColor: isFocused ? "#F59E0B" : "#000",
                  shadowOffset: { width: 0, height: isFocused ? 12 : 8 },
                  shadowOpacity: isFocused ? 0.15 : 0.06,
                  shadowRadius: isFocused ? 20 : 14,
                  elevation: isFocused ? 8 : 4,
                }}
              >
                <TextInput
                  value={description}
                  onChangeText={(text) => {
                    setDescription(text);
                    setError("");
                  }}
                  placeholder={placeholderText}
                  placeholderTextColor="rgba(107, 142, 78, 0.35)"
                  multiline
                  numberOfLines={5}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={{
                    fontSize: 16,
                    color: "#6B8E4E",
                    fontWeight: "600",
                    lineHeight: 26,
                    textAlignVertical: "top",
                  }}
                  editable={!isGenerating}
                  maxLength={MAX_DESCRIPTION_LENGTH + 50}
                />
              </View>
            </View>

            {/* Storage Warning - Modernized */}
            {storageWarning ? (
              <View
                style={{
                  marginBottom: 20,
                  backgroundColor: "rgba(255, 247, 237, 0.9)",
                  borderWidth: 1.5,
                  borderColor: "rgba(251, 191, 36, 0.35)",
                  borderRadius: 24,
                  padding: 20,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  shadowColor: "#F59E0B",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.1,
                  shadowRadius: 14,
                  elevation: 4,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: "rgba(245, 158, 11, 0.15)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="warning" size={20} color="#F59E0B" />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{ fontSize: 14, color: "#92400E", fontWeight: "700", lineHeight: 20 }}>
                    {storageWarning}
                  </Text>
                  <Pressable onPress={clearStorageWarning} style={{ marginTop: 10 }}>
                    <Text style={{ fontSize: 13, color: "#F59E0B", fontWeight: "800" }}>
                      Dismiss
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* Error Message - Modernized */}
            {error ? (
              <View
                style={{
                  marginBottom: 24,
                  backgroundColor: "rgba(254, 242, 242, 0.9)",
                  borderWidth: 1.5,
                  borderColor: "rgba(252, 165, 165, 0.4)",
                  borderRadius: 24,
                  padding: 20,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  shadowColor: "#EF4444",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.12,
                  shadowRadius: 14,
                  elevation: 4,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: "rgba(239, 68, 68, 0.15)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="alert-circle" size={20} color="#EF4444" />
                </View>
                <Text style={{ fontSize: 14, color: "#991B1B", marginLeft: 14, flex: 1, fontWeight: "600", lineHeight: 20 }}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Generate Button - Ultra-Modern Pill */}
            <Animated.View style={{ transform: [{ scale: buttonScale }], marginBottom: 28 }}>
              <Pressable
                onPress={handleGenerate}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                disabled={isGenerating || !description.trim()}
                style={{
                  backgroundColor: isGenerating || !description.trim()
                    ? "rgba(209, 213, 219, 0.7)"
                    : "#C4A574",
                  paddingVertical: 20,
                  borderRadius: 28,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: isGenerating || !description.trim()
                    ? "rgba(229, 231, 235, 0.8)"
                    : "rgba(255, 255, 255, 0.35)",
                  shadowColor: isGenerating || !description.trim() ? "#000" : "#C4A574",
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: isGenerating || !description.trim() ? 0.06 : 0.25,
                  shadowRadius: 16,
                  elevation: 8,
                  overflow: "hidden",
                }}
              >
                {/* Glossy Top Highlight */}
                {!isGenerating && description.trim() && (
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "45%",
                      backgroundColor: "rgba(255, 255, 255, 0.25)",
                      borderRadius: 28,
                    }}
                  />
                )}

                {isGenerating ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <ActivityIndicator color="#FFF" size="small" />
                    <Text style={{ color: "#FFF", fontSize: 17, fontWeight: "800", letterSpacing: 0.4 }}>
                      Generating...
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: description.trim() ? "rgba(255, 255, 255, 0.2)" : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="sparkles" size={22} color={description.trim() ? "#FFF" : "#9CA3AF"} />
                    </View>
                    <Text
                      style={{
                        color: description.trim() ? "#FFF" : "#9CA3AF",
                        fontSize: 17,
                        fontWeight: "800",
                        letterSpacing: 0.4,
                      }}
                    >
                      Generate Fart
                    </Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>

            {/* Info Card - Enhanced Glassmorphism */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.6)",
                borderRadius: 26,
                padding: 24,
                borderWidth: 1.5,
                borderColor: "rgba(255, 255, 255, 0.8)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.05,
                shadowRadius: 14,
                elevation: 4,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 12 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: "rgba(139, 172, 107, 0.15)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="sparkles" size={14} color="#8BAC6B" />
                </View>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "rgba(107, 142, 78, 0.2)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="sparkles" size={16} color="#6B8E4E" />
                </View>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: "rgba(139, 172, 107, 0.15)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="sparkles" size={14} color="#8BAC6B" />
                </View>
              </View>
              <Text
                style={{
                  fontSize: 14,
                  textAlign: "center",
                  fontWeight: "700",
                  color: "#6B8E4E",
                  lineHeight: 22,
                  letterSpacing: 0.3,
                }}
              >
                Be creative! Describe the tone, length, pitch,{"\n"}and character of your fart.
              </Text>
            </View>

            {/* Tiny Fart Cloud Mascot Watermark */}
            <View
              style={{
                position: "absolute",
                bottom: 20,
                right: 20,
                opacity: 0.12,
              }}
            >
              <Image
                source={require("../../assets/image-1763692052.png")}
                style={{ width: 90, height: 90 }}
                resizeMode="contain"
              />
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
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
