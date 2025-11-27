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
      toValue: 0.95,
      useNativeDriver: true,
      tension: 150,
      friction: 8,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 150,
      friction: 8,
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

      // PRIORITY 1: Try pitch-based fart database with keywords (best for bass/frequency matching)
      const databaseMatch = selectFartByDescription(description);
      if (databaseMatch) {
        // Use database sound
        const { sound } = await Audio.Sound.createAsync(databaseMatch);
        const status = await sound.getStatusAsync();

        if (status.isLoaded && status.uri) {
          audioUri = status.uri;
          await sound.unloadAsync();
        } else {
          throw new Error("Could not load database sound");
        }
      }
      // PRIORITY 2: Try library sound (more descriptive matching)
      else if (hasLibrarySounds()) {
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
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Radial Spotlight Behind Logo */}
          <View
            style={{
              position: "absolute",
              top: insets.top + 60,
              left: "50%",
              width: 350,
              height: 350,
              marginLeft: -175,
              borderRadius: 175,
              backgroundColor: "rgba(255, 243, 122, 0.25)",
              opacity: 0.7,
            }}
          />

          <View
            style={{
              flex: 1,
              paddingHorizontal: 20,
              justifyContent: "center",
              paddingTop: insets.top + 20,
              paddingBottom: insets.bottom + 20,
            }}
          >
            {/* Header with Logo */}
            <View style={{ alignItems: "center", marginBottom: 32 }}>
              <View style={{ width: 370, height: 280, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
                <Image
                  source={require("../../assets/image-1763523805.png")}
                  style={{ width: 430, height: 390, marginLeft: -5 }}
                  resizeMode="contain"
                />
              </View>

              {/* Glassy Tagline Card */}
              <View
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.75)",
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.9)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 4,
                  marginTop: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    textAlign: "center",
                    fontWeight: "800",
                    color: "#6B8E4E",
                    letterSpacing: 0.3,
                    lineHeight: 22,
                  }}
                >
                  Fully customizable farts powered by{"\n"}Fartificial intelligence
                </Text>
              </View>
            </View>

            {/* Input Section - Glassy Card */}
            <View style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <View
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.75)",
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.9)",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 6,
                    elevation: 2,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Ionicons name="cloud-outline" size={18} color="#6B8E4E" />
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "800",
                        color: "#6B8E4E",
                        letterSpacing: 0.2,
                      }}
                    >
                      Describe your fart
                    </Text>
                  </View>
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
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

              {/* Glassy Text Input with Glow Effect */}
              <View
                style={{
                  backgroundColor: isFocused
                    ? "rgba(255, 255, 255, 0.95)"
                    : "rgba(255, 255, 255, 0.8)",
                  borderWidth: 2,
                  borderColor: isFocused
                    ? "rgba(245, 158, 11, 0.5)"
                    : isOverLimit
                    ? "rgba(239, 68, 68, 0.4)"
                    : "rgba(255, 255, 255, 0.9)",
                  borderRadius: 20,
                  paddingHorizontal: 18,
                  paddingVertical: 16,
                  minHeight: 140,
                  shadowColor: isFocused ? "#F59E0B" : "#000",
                  shadowOffset: { width: 0, height: isFocused ? 6 : 4 },
                  shadowOpacity: isFocused ? 0.2 : 0.08,
                  shadowRadius: isFocused ? 12 : 8,
                  elevation: isFocused ? 6 : 3,
                }}
              >
                <TextInput
                  value={description}
                  onChangeText={(text) => {
                    setDescription(text);
                    setError("");
                  }}
                  placeholder={placeholderText}
                  placeholderTextColor="rgba(120, 53, 15, 0.4)"
                  multiline
                  numberOfLines={5}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={{
                    fontSize: 16,
                    color: "#6B8E4E",
                    fontWeight: "600",
                    lineHeight: 24,
                    textAlignVertical: "top",
                  }}
                  editable={!isGenerating}
                  maxLength={MAX_DESCRIPTION_LENGTH + 50}
                />
              </View>
            </View>

            {/* Storage Warning - Glassy */}
            {storageWarning ? (
              <View
                style={{
                  marginBottom: 16,
                  backgroundColor: "rgba(255, 247, 237, 0.95)",
                  borderWidth: 1,
                  borderColor: "rgba(251, 191, 36, 0.4)",
                  borderRadius: 18,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  shadowColor: "#F59E0B",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.12,
                  shadowRadius: 10,
                  elevation: 3,
                }}
              >
                <Ionicons name="warning" size={22} color="#F59E0B" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontSize: 14, color: "#6B8E4E", fontWeight: "700" }}>
                    {storageWarning}
                  </Text>
                  <Pressable onPress={clearStorageWarning} style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 13, color: "#6B8E4E", fontWeight: "700" }}>
                      Dismiss
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* Error Message - Glassy */}
            {error ? (
              <View
                style={{
                  marginBottom: 20,
                  backgroundColor: "rgba(254, 242, 242, 0.95)",
                  borderWidth: 1,
                  borderColor: "rgba(252, 165, 165, 0.5)",
                  borderRadius: 18,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  shadowColor: "#EF4444",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <Ionicons name="alert-circle" size={22} color="#EF4444" />
                <Text style={{ fontSize: 14, color: "#DC2626", marginLeft: 12, flex: 1, fontWeight: "500" }}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Generate Button - Glossy Gel Style with Microinteraction */}
            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <Pressable
                onPress={handleGenerate}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                disabled={isGenerating || !description.trim()}
                style={{
                  backgroundColor: isGenerating || !description.trim()
                    ? "rgba(209, 213, 219, 0.8)"
                    : "#C4A574",
                  paddingVertical: 18,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: isGenerating || !description.trim()
                    ? "rgba(229, 231, 235, 0.9)"
                    : "rgba(255, 255, 255, 0.3)",
                  shadowColor: isGenerating || !description.trim() ? "#000" : "#C4A574",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: isGenerating || !description.trim() ? 0.08 : 0.3,
                  shadowRadius: 12,
                  elevation: 6,
                  overflow: "hidden",
                }}
              >
                {/* Inner Highlight */}
                {!isGenerating && description.trim() && (
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "50%",
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      borderRadius: 20,
                    }}
                  />
                )}

                {isGenerating ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <ActivityIndicator color="#FFF" size="small" />
                    <Text style={{ color: "#FFF", fontSize: 17, fontWeight: "700", letterSpacing: 0.3 }}>
                      Generating...
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <Ionicons name="sparkles" size={24} color={description.trim() ? "#FFF" : "#9CA3AF"} />
                    <Text
                      style={{
                        color: description.trim() ? "#FFF" : "#9CA3AF",
                        fontSize: 17,
                        fontWeight: "700",
                        letterSpacing: 0.3,
                      }}
                    >
                      Generate Fart
                    </Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>

            {/* Info Card - Glassy */}
            <View
              style={{
                marginTop: 24,
                backgroundColor: "rgba(255, 255, 255, 0.65)",
                borderRadius: 20,
                padding: 18,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 10,
                elevation: 2,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 8 }}>
                <Ionicons name="sparkles" size={16} color="#6B8E4E" />
                <Ionicons name="sparkles" size={20} color="#8BAC6B" />
                <Ionicons name="sparkles" size={16} color="#6B8E4E" />
              </View>
              <Text
                style={{
                  fontSize: 14,
                  textAlign: "center",
                  fontWeight: "700",
                  color: "#6B8E4E",
                  lineHeight: 21,
                  letterSpacing: 0.2,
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
                opacity: 0.15,
              }}
            >
              <Image
                source={require("../../assets/image-1763692052.png")}
                style={{ width: 80, height: 80 }}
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
