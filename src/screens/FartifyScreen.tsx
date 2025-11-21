import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Animated,
  Alert,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Audio } from "expo-av";
import { fartifyAudioPitchAware, playPitchAwareFartifiedSequence } from "../api/fartify-pitch-aware";
import type { PitchAwareResult } from "../api/fartify-pitch-aware";
import useFartStore from "../state/fartStore";
import * as FileSystem from "expo-file-system";
import { callHelloWorld } from "../api/supabase";
import type { HelloWorldResponse, FartEvent } from "../api/supabase";

export default function FartifyScreen() {
  const insets = useSafeAreaInsets();
  const addFart = useFartStore((s) => s.addFart);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [fartifiedResult, setFartifiedResult] = useState<PitchAwareResult | null>(null);
  const [duration, setDuration] = useState(0);
  const [buttonScale] = useState(new Animated.Value(1));
  const recordingAnimation = useRef(new Animated.Value(0)).current;
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [supabaseMessage, setSupabaseMessage] = useState<string>("");
  const [supabaseResponse, setSupabaseResponse] = useState<HelloWorldResponse | null>(null);

  const startRecording = async () => {
    try {
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please enable microphone access to record audio."
        );
        return;
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      // Start recording
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      setIsRecording(true);
      setDuration(0);

      // Start duration counter
      durationInterval.current = setInterval(() => {
        setDuration((prev) => prev + 0.1);
      }, 100);

      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(recordingAnimation, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(recordingAnimation, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } catch (err) {
      console.error("Failed to start recording:", err);
      Alert.alert("Error", "Failed to start recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      recordingAnimation.stopAnimation();
      recordingAnimation.setValue(0);

      if (durationInterval.current) {
        clearInterval(durationInterval.current);
        durationInterval.current = null;
      }

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecordedUri(uri);
      setRecording(null);

      // Reset audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });
    } catch (err) {
      console.error("Failed to stop recording:", err);
      Alert.alert("Error", "Failed to stop recording. Please try again.");
    }
  };

  const processFartify = async () => {
    if (!recordedUri) return;

    setIsProcessing(true);
    setSupabaseMessage("");
    setSupabaseResponse(null);

    try {
      // First, transcribe the audio to get a description
      console.log("Starting Pitch-Aware Fartify...");
      const result = await fartifyAudioPitchAware(recordedUri);

      const description = result.transcript || "fartify voice recording";
      const durationMs = Math.round(result.totalDuration);

      console.log(`Using description: "${description}"`);
      console.log(`Duration: ${durationMs}ms`);

      // Call Supabase Edge Function with the transcription
      console.log("Calling Supabase hello-world function...");
      const response = await callHelloWorld(
        description,
        "high",
        durationMs
      );
      console.log("Supabase response:", response);
      console.log("Full pattern from engine:", response.pattern);

      // Store the full response
      setSupabaseResponse(response);

      // Extract and display message from response
      const message = response?.message || "No message returned";
      setSupabaseMessage(message);
      console.log("Displaying message:", message);
      console.log(`Event count: ${response?.eventCount || 0}`);

      setFartifiedResult(result);

      // Automatically play the result
      setIsPlaying(true);
      await playPitchAwareFartifiedSequence(result);
      setIsPlaying(false);

    } catch (err) {
      console.error("Failed to process fartify:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setSupabaseMessage(`Error: ${errorMessage}`);
      Alert.alert("Error", "Failed to fartify audio. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const playResult = async () => {
    if (!fartifiedResult || isPlaying) return;

    try {
      setIsPlaying(true);
      await playPitchAwareFartifiedSequence(fartifiedResult);
      setIsPlaying(false);
    } catch (err) {
      console.error("Failed to play result:", err);
      Alert.alert("Error", "Failed to play audio. Please try again.");
      setIsPlaying(false);
    }
  };

  const resetAndRecordAgain = async () => {
    setRecordedUri(null);
    setFartifiedResult(null);
    setDuration(0);
    setIsPlaying(false);
    setSupabaseMessage("");
    setSupabaseResponse(null);
  };

  const saveToFartLocker = async () => {
    if (!fartifiedResult || !recordedUri) return;

    try {
      // Copy the original recording to permanent storage
      const fileName = `fartify_${Date.now()}.m4a`;
      const permanentUri = FileSystem.documentDirectory + fileName;
      await FileSystem.copyAsync({
        from: recordedUri,
        to: permanentUri,
      });

      // Create a fart entry with Fartify data
      const fartEntry = {
        id: Date.now().toString(),
        name: `Fartified: ${fartifiedResult.transcript?.substring(0, 30) || "Recording"}`,
        description: `${fartifiedResult.sequence.length} fart notes - ${Math.round(fartifiedResult.totalDuration / 1000)}s`,
        audioUri: permanentUri,
        color: "#C4A574", // Golden brown color for Fartify recordings
        createdAt: Date.now(),
        effects: { reverb: 0, pitch: 0, delay: 0 },
        isFartified: true,
        fartifyData: {
          originalTranscript: fartifiedResult.transcript,
          originalAudioUri: permanentUri,
          sequence: fartifiedResult.sequence,
          totalDuration: fartifiedResult.totalDuration,
        },
      };

      addFart(fartEntry);

      Alert.alert(
        "Saved! 💾",
        "Your fartified recording has been saved to the Fart Locker!",
        [{ text: "Awesome!", style: "default" }]
      );
    } catch (error) {
      console.error("Failed to save fartify:", error);
      Alert.alert("Error", "Failed to save to Fart Locker. Please try again.");
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleButtonPressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.92,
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

  const recordingScale = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const recordingOpacity = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  return (
    <LinearGradient
      colors={["#FFF9E6", "#FFFAE8", "#FFF3D4", "#FFEFCC"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Radial Spotlight */}
        <View
          style={{
            position: "absolute",
            top: insets.top + 100,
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
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 40,
          }}
        >
          {/* Header */}
          <View style={{ alignItems: "center", marginBottom: 40 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 16, paddingHorizontal: 8 }}>
              <Text style={{ fontSize: 32 }}>🎤</Text>
              <Image
                source={require("../../assets/image-1763692642.png")}
                style={{ flex: 1, height: 180, maxWidth: 360 }}
                resizeMode="contain"
              />
              <Text style={{ fontSize: 32 }}>💨</Text>
            </View>

            <Text
              style={{
                fontSize: 15,
                color: "#6B8E4E",
                textAlign: "center",
                lineHeight: 22,
                opacity: 0.9,
                paddingHorizontal: 20,
                fontWeight: "700",
              }}
            >
              Record your voice and transform it into{"\n"}fart sounds with matching rhythm!
            </Text>
          </View>

          {/* Recording Button Area */}
          <View style={{ alignItems: "center", marginBottom: 40 }}>
            <Animated.View
              style={{
                transform: [{ scale: isRecording ? recordingScale : 1 }],
                opacity: isRecording ? recordingOpacity : 1,
              }}
            >
              <Pressable
                onPress={handleRecordPress}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                disabled={isProcessing}
                style={{
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: isRecording ? "#EF4444" : "#6B8E4E",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 4,
                  borderColor: "rgba(255, 255, 255, 0.4)",
                  shadowColor: isRecording ? "#EF4444" : "#6B8E4E",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.3,
                  shadowRadius: 20,
                  elevation: 12,
                  overflow: "hidden",
                }}
              >
                {/* Inner Glow */}
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "50%",
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    borderRadius: 90,
                  }}
                />

                <Ionicons
                  name={isRecording ? "stop" : "mic"}
                  size={80}
                  color="#FFF"
                />
              </Pressable>
            </Animated.View>

            {/* Duration Display */}
            {(isRecording || recordedUri) && (
              <View
                style={{
                  marginTop: 24,
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.9)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.06,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "700",
                    color: isRecording ? "#EF4444" : "#6B8E4E",
                    letterSpacing: 2,
                  }}
                >
                  {duration.toFixed(1)}s
                </Text>
              </View>
            )}

            {/* Recording Status */}
            {isRecording && (
              <View
                style={{
                  marginTop: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: "#EF4444",
                  }}
                />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#EF4444",
                  }}
                >
                  Recording...
                </Text>
              </View>
            )}
          </View>

          {/* Instructions Card */}
          <View
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.7)",
              borderRadius: 20,
              padding: 24,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.9)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 10,
              elevation: 3,
              marginBottom: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginBottom: 16,
              }}
            >
              <Ionicons name="information-circle" size={24} color="#6B8E4E" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: "#6B8E4E",
                }}
              >
                How it works
              </Text>
            </View>

            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Text style={{ fontSize: 20, color: "#6B8E4E" }}>1️⃣</Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#6B8E4E",
                    lineHeight: 20,
                    fontWeight: "700",
                  }}
                >
                  Tap the microphone to start recording
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <Text style={{ fontSize: 20, color: "#6B8E4E" }}>2️⃣</Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#6B8E4E",
                    lineHeight: 20,
                    fontWeight: "700",
                  }}
                >
                  Speak, sing, or make sounds
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <Text style={{ fontSize: 20, color: "#6B8E4E" }}>3️⃣</Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#6B8E4E",
                    lineHeight: 20,
                    fontWeight: "700",
                  }}
                >
                  Tap stop when finished
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <Text style={{ fontSize: 20, color: "#6B8E4E" }}>4️⃣</Text>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: "#6B8E4E",
                    lineHeight: 20,
                    fontWeight: "700",
                  }}
                >
                  Hit Fartify to transform your audio
                </Text>
              </View>
            </View>
          </View>

          {/* Fartify Button */}
          {recordedUri && !isRecording && !fartifiedResult && (
            <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
              <Pressable
                onPress={processFartify}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                disabled={isProcessing}
                style={{
                  backgroundColor: isProcessing
                    ? "rgba(209, 213, 219, 0.8)"
                    : "#C4A574",
                  paddingVertical: 18,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: isProcessing
                    ? "rgba(229, 231, 235, 0.9)"
                    : "rgba(255, 255, 255, 0.3)",
                  shadowColor: isProcessing ? "#000" : "#C4A574",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: isProcessing ? 0.08 : 0.3,
                  shadowRadius: 12,
                  elevation: 6,
                  overflow: "hidden",
                }}
              >
                {!isProcessing && (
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

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Ionicons
                    name="musical-notes"
                    size={24}
                    color={isProcessing ? "#9CA3AF" : "#FFF"}
                  />
                  <Text
                    style={{
                      color: isProcessing ? "#9CA3AF" : "#FFF",
                      fontSize: 17,
                      fontWeight: "700",
                      letterSpacing: 0.3,
                    }}
                  >
                    {isProcessing ? "Processing..." : "Fartify! 💨"}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          )}

          {/* Supabase Response Message */}
          {supabaseMessage && (
            <View
              style={{
                backgroundColor: "rgba(196, 165, 116, 0.2)",
                borderRadius: 16,
                padding: 16,
                marginTop: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: "rgba(196, 165, 116, 0.4)",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <Ionicons name="server" size={20} color="#C4A574" />
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: "#C4A574",
                  }}
                >
                  Fart Sequencing Engine
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 13,
                  color: "#8B7355",
                  lineHeight: 18,
                  fontWeight: "600",
                  marginBottom: 8,
                }}
              >
                {supabaseMessage}
              </Text>
              {supabaseResponse?.eventCount !== undefined && (
                <Text
                  style={{
                    fontSize: 12,
                    color: "#8B7355",
                    fontWeight: "700",
                    opacity: 0.8,
                  }}
                >
                  Events generated: {supabaseResponse.eventCount}
                </Text>
              )}
            </View>
          )}

          {/* Result Playback Controls */}
          {fartifiedResult && (
            <View style={{ gap: 12 }}>
              <View
                style={{
                  backgroundColor: "rgba(107, 142, 78, 0.15)",
                  borderRadius: 20,
                  padding: 20,
                  borderWidth: 2,
                  borderColor: "rgba(107, 142, 78, 0.3)",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <Ionicons name="checkmark-circle" size={28} color="#6B8E4E" />
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "700",
                      color: "#6B8E4E",
                    }}
                  >
                    Fartify Complete! 💨
                  </Text>
                </View>
                {fartifiedResult.transcript && (
                  <>
                    <Text
                      style={{
                        fontSize: 13,
                        color: "#6B8E4E",
                        textAlign: "center",
                        fontWeight: "600",
                        opacity: 0.8,
                        marginBottom: 8,
                      }}
                    >
                      &quot;{fartifiedResult.transcript}&quot;
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: "#6B8E4E",
                        textAlign: "center",
                        fontWeight: "600",
                        opacity: 0.6,
                      }}
                    >
                      {fartifiedResult.sequence.length} farts matched to your voice
                    </Text>
                  </>
                )}
              </View>

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPress={playResult}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  disabled={isPlaying}
                  style={{
                    backgroundColor: isPlaying ? "rgba(107, 142, 78, 0.6)" : "#6B8E4E",
                    paddingVertical: 18,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    shadowColor: "#6B8E4E",
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.3,
                    shadowRadius: 12,
                    elevation: 6,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons name="play" size={24} color="#FFF" />
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 17,
                        fontWeight: "700",
                        letterSpacing: 0.3,
                      }}
                    >
                      {isPlaying ? "Playing..." : "Play Fartified Audio"}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPress={saveToFartLocker}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  style={{
                    backgroundColor: "#C4A574",
                    paddingVertical: 16,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    shadowColor: "#C4A574",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 10,
                    elevation: 5,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Ionicons name="save" size={22} color="#FFF" />
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 16,
                        fontWeight: "700",
                      }}
                    >
                      Save to Fart Locker
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPress={resetAndRecordAgain}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.7)",
                    paddingVertical: 14,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "rgba(107, 142, 78, 0.3)",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Ionicons name="refresh" size={20} color="#6B8E4E" />
                    <Text
                      style={{
                        color: "#6B8E4E",
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      Record Again
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>
            </View>
          )}

          {/* Tips Card */}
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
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
              Pro tip: Try singing a melody or{"\n"}speaking in different rhythms for hilarious results!
            </Text>
          </View>

          {/* Mascot Watermark */}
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
  );
}
