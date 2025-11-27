import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Animated,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Audio } from "expo-av";
import {
  uploadRecordingToSupabase,
  getFartEvents,
  playFartEvents,
  type FartifyMelodicEvent
} from "../api/supabase";
import useFartStore from "../state/fartStore";
import * as FileSystem from "expo-file-system";

// Recording options for 16-bit PCM WAV format (required by fartify-melodic)
const recordingOptions: Audio.RecordingOptions = {
  android: {
    extension: ".wav",
    outputFormat: Audio.AndroidOutputFormat.DEFAULT,
    audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
  },
  ios: {
    extension: ".wav",
    audioQuality: Audio.IOSAudioQuality.HIGH,
    sampleRate: 44100,
    numberOfChannels: 1,
    bitRate: 128000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
    outputFormat: Audio.IOSOutputFormat.LINEARPCM,
  },
  web: {
    mimeType: "audio/wav",
    bitsPerSecond: 128000,
  },
};

export default function FartifyScreen() {
  const insets = useSafeAreaInsets();
  const addFart = useFartStore((s) => s.addFart);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [fartifiedEvents, setFartifiedEvents] = useState<FartifyMelodicEvent[] | null>(null);
  const [duration, setDuration] = useState(0);
  const [buttonScale] = useState(new Animated.Value(1));
  const recordingAnimation = useRef(new Animated.Value(0)).current;
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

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

      // Start recording with WAV format
      const { recording: newRecording } = await Audio.Recording.createAsync(
        recordingOptions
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
    setStatusMessage("");

    try {
      console.log("Starting Fartify-Melodic workflow...");

      // 1. Upload recording to Supabase Storage
      setStatusMessage("Uploading recording...");
      console.log("Uploading recording to Supabase Storage...");
      const inputPath = await uploadRecordingToSupabase(recordedUri);
      console.log(`Uploaded to: ${inputPath}`);

      // 2. Call fartify-melodic edge function
      setStatusMessage("Analyzing audio and generating fart melody...");
      console.log("Calling fartify-melodic edge function...");
      const events = await getFartEvents(inputPath, {
        mode: "balanced",
        quantizeMs: 250,
      });
      console.log(`Received ${events.length} fart events`);

      if (events.length === 0) {
        // Get file info for debugging
        const fileInfo = await FileSystem.getInfoAsync(recordedUri);
        const fileSizeKB = fileInfo.exists && 'size' in fileInfo
          ? Math.round(fileInfo.size / 1024)
          : 'unknown';

        console.warn(`Recording details: ${fileSizeKB}KB, ${duration.toFixed(1)}s`);

        Alert.alert(
          "No Farts Generated 😅",
          `The edge function couldn't detect any musical notes in your ${duration.toFixed(1)}s recording (${fileSizeKB}KB).\n\nTips:\n• Speak VERY LOUDLY and clearly\n• Sing a melody like "Happy Birthday"\n• Vary your pitch (go high and low)\n• Hold your phone closer to your mouth`,
          [{ text: "Try Again", style: "default" }]
        );
        setStatusMessage("No fart events detected in recording");
        setIsProcessing(false);
        return;
      }

      setFartifiedEvents(events);
      setStatusMessage(`Generated ${events.length} fart notes!`);

      // 3. Automatically play the result
      setIsPlaying(true);
      setStatusMessage("Playing fartified audio...");
      await playFartEvents(events);
      setIsPlaying(false);
      setStatusMessage("Playback complete!");

    } catch (err) {
      console.error("Failed to process fartify:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setStatusMessage(`Error: ${errorMessage}`);
      Alert.alert("Error", "Failed to fartify audio. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const playResult = async () => {
    if (!fartifiedEvents || isPlaying) return;

    try {
      setIsPlaying(true);
      await playFartEvents(fartifiedEvents);
      setIsPlaying(false);
    } catch (err) {
      console.error("Failed to play result:", err);
      Alert.alert("Error", "Failed to play audio. Please try again.");
      setIsPlaying(false);
    }
  };

  const resetAndRecordAgain = async () => {
    setRecordedUri(null);
    setFartifiedEvents(null);
    setDuration(0);
    setIsPlaying(false);
    setStatusMessage("");
  };

  const saveToFartLocker = async () => {
    if (!fartifiedEvents || !recordedUri) return;

    try {
      // Copy the original recording to permanent storage
      const fileName = `fartify_${Date.now()}.m4a`;
      const permanentUri = FileSystem.documentDirectory + fileName;
      await FileSystem.copyAsync({
        from: recordedUri,
        to: permanentUri,
      });

      // Create a fart entry with Fartify data (without fartifyData for now)
      const fartEntry = {
        id: Date.now().toString(),
        name: `Fartified: ${fartifiedEvents.length} notes`,
        description: `${fartifiedEvents.length} fart notes from recording`,
        audioUri: permanentUri,
        color: "#C4A574", // Golden brown color for Fartify recordings
        createdAt: Date.now(),
        effects: { reverb: 0, pitch: 0, delay: 0 },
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
      toValue: 0.95,
      useNativeDriver: true,
      tension: 180,
      friction: 10,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 180,
      friction: 10,
    }).start();
  };

  const recordingScale = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const recordingOpacity = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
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
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Soft Radial Glow */}
        <View
          style={{
            position: "absolute",
            top: insets.top + 120,
            left: "50%",
            width: 420,
            height: 420,
            marginLeft: -210,
            borderRadius: 210,
            backgroundColor: "rgba(255, 243, 122, 0.18)",
            opacity: 0.7,
          }}
        />

        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            justifyContent: "center",
            paddingTop: insets.top + 30,
            paddingBottom: insets.bottom + 30,
          }}
        >
          {/* Header with Logo */}
          <View style={{ alignItems: "center", marginBottom: 48 }}>
            <Image
              source={require("../../assets/image-1764279939.png")}
              style={{
                width: "95%",
                height: undefined,
                aspectRatio: 16 / 9,
                marginBottom: 20,
              }}
              resizeMode="contain"
            />

            {/* Glassmorphism Tagline */}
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
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  color: "#6B8E4E",
                  textAlign: "center",
                  lineHeight: 23,
                  fontWeight: "800",
                  letterSpacing: 0.4,
                }}
              >
                Record your voice and transform it into{"\n"}fart sounds with matching rhythm!
              </Text>
            </View>
          </View>

          {/* Microphone Button - Enlarged with Glowing Circle */}
          <View style={{ alignItems: "center", marginBottom: 50, marginTop: 20 }}>
            {/* Outer Glow Ring */}
            <View
              style={{
                position: "absolute",
                width: 260,
                height: 260,
                borderRadius: 130,
                backgroundColor: isRecording
                  ? "rgba(239, 68, 68, 0.08)"
                  : "rgba(107, 142, 78, 0.08)",
                shadowColor: isRecording ? "#EF4444" : "#6B8E4E",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.15,
                shadowRadius: 30,
              }}
            />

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
                  width: 200,
                  height: 200,
                  borderRadius: 100,
                  backgroundColor: isRecording ? "#EF4444" : "#6B8E4E",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 5,
                  borderColor: "rgba(255, 255, 255, 0.35)",
                  shadowColor: isRecording ? "#EF4444" : "#6B8E4E",
                  shadowOffset: { width: 0, height: 12 },
                  shadowOpacity: 0.35,
                  shadowRadius: 24,
                  elevation: 12,
                  overflow: "hidden",
                }}
              >
                {/* Glossy Top Highlight */}
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "45%",
                    backgroundColor: "rgba(255, 255, 255, 0.22)",
                    borderRadius: 100,
                  }}
                />

                <Ionicons
                  name={isRecording ? "stop" : "mic"}
                  size={90}
                  color="#FFF"
                />
              </Pressable>
            </Animated.View>

            {/* Duration Display */}
            {(isRecording || recordedUri) && (
              <View
                style={{
                  marginTop: 28,
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  paddingVertical: 14,
                  paddingHorizontal: 28,
                  borderRadius: 20,
                  borderWidth: 1.5,
                  borderColor: "rgba(255, 255, 255, 0.9)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.06,
                  shadowRadius: 10,
                  elevation: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 26,
                    fontWeight: "800",
                    color: isRecording ? "#EF4444" : "#6B8E4E",
                    letterSpacing: 2,
                  }}
                >
                  {duration.toFixed(1)}s
                </Text>
              </View>
            )}

            {/* Recording Indicator */}
            {isRecording && (
              <View
                style={{
                  marginTop: 18,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 20,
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
                    fontWeight: "700",
                    color: "#EF4444",
                  }}
                >
                  Recording...
                </Text>
              </View>
            )}
          </View>

          {/* 3-Step Instructions - Simplified Cards */}
          <View style={{ marginBottom: 32, gap: 12 }}>
            {/* Step 1 */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                paddingVertical: 16,
                paddingHorizontal: 20,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: "rgba(107, 142, 78, 0.15)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 22, fontWeight: "800", color: "#6B8E4E" }}>1</Text>
              </View>
              <Text
                style={{
                  flex: 1,
                  fontSize: 15,
                  color: "#6B8E4E",
                  fontWeight: "700",
                  lineHeight: 21,
                }}
              >
                Tap the microphone to record
              </Text>
            </View>

            {/* Step 2 */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                paddingVertical: 16,
                paddingHorizontal: 20,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: "rgba(107, 142, 78, 0.15)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 22, fontWeight: "800", color: "#6B8E4E" }}>2</Text>
              </View>
              <Text
                style={{
                  flex: 1,
                  fontSize: 15,
                  color: "#6B8E4E",
                  fontWeight: "700",
                  lineHeight: 21,
                }}
              >
                Speak, sing, or make sounds
              </Text>
            </View>

            {/* Step 3 */}
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                paddingVertical: 16,
                paddingHorizontal: 20,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: "rgba(107, 142, 78, 0.15)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 22, fontWeight: "800", color: "#6B8E4E" }}>3</Text>
              </View>
              <Text
                style={{
                  flex: 1,
                  fontSize: 15,
                  color: "#6B8E4E",
                  fontWeight: "700",
                  lineHeight: 21,
                }}
              >
                Hit Fartify to transform your audio
              </Text>
            </View>
          </View>

          {/* Fartify Button */}
          {recordedUri && !isRecording && !fartifiedEvents && (
            <Animated.View style={{ transform: [{ scale: buttonScale }], marginBottom: 28 }}>
              <Pressable
                onPress={processFartify}
                onPressIn={handleButtonPressIn}
                onPressOut={handleButtonPressOut}
                disabled={isProcessing}
                style={{
                  backgroundColor: isProcessing
                    ? "rgba(209, 213, 219, 0.7)"
                    : "#C4A574",
                  paddingVertical: 20,
                  borderRadius: 28,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: isProcessing
                    ? "rgba(229, 231, 235, 0.8)"
                    : "rgba(255, 255, 255, 0.35)",
                  shadowColor: isProcessing ? "#000" : "#C4A574",
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: isProcessing ? 0.06 : 0.3,
                  shadowRadius: 16,
                  elevation: 8,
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
                      height: "45%",
                      backgroundColor: "rgba(255, 255, 255, 0.25)",
                      borderRadius: 28,
                    }}
                  />
                )}

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  {isProcessing ? (
                    <>
                      <ActivityIndicator color="#FFF" size="small" />
                      <Text
                        style={{
                          color: "#FFF",
                          fontSize: 17,
                          fontWeight: "800",
                          letterSpacing: 0.4,
                        }}
                      >
                        Processing...
                      </Text>
                    </>
                  ) : (
                    <>
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: "rgba(255, 255, 255, 0.2)",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Ionicons name="musical-notes" size={20} color="#FFF" />
                      </View>
                      <Text
                        style={{
                          color: "#FFF",
                          fontSize: 17,
                          fontWeight: "800",
                          letterSpacing: 0.4,
                        }}
                      >
                        Fartify! 💨
                      </Text>
                    </>
                  )}
                </View>
              </Pressable>
            </Animated.View>
          )}

          {/* Processing Status */}
          {isProcessing && (
            <View
              style={{
                backgroundColor: "rgba(196, 165, 116, 0.12)",
                borderRadius: 24,
                padding: 24,
                marginBottom: 20,
                borderWidth: 1.5,
                borderColor: "rgba(196, 165, 116, 0.25)",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color="#C4A574" />
              <Text
                style={{
                  fontSize: 15,
                  color: "#8B7355",
                  fontWeight: "700",
                  marginTop: 14,
                  textAlign: "center",
                  lineHeight: 22,
                }}
              >
                Analyzing audio, preparing fart synthesis...
              </Text>
            </View>
          )}

          {/* Result Playback Controls */}
          {fartifiedEvents && (
            <View style={{ gap: 14 }}>
              <View
                style={{
                  backgroundColor: "rgba(107, 142, 78, 0.12)",
                  borderRadius: 24,
                  padding: 24,
                  borderWidth: 1.5,
                  borderColor: "rgba(107, 142, 78, 0.25)",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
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
                    <Ionicons name="checkmark-circle" size={20} color="#6B8E4E" />
                  </View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: "#6B8E4E",
                    }}
                  >
                    Fartify Complete! 💨
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    color: "#6B8E4E",
                    textAlign: "center",
                    fontWeight: "700",
                    opacity: 0.8,
                  }}
                >
                  {fartifiedEvents.length} fart notes generated
                </Text>
              </View>

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <Pressable
                  onPress={playResult}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  disabled={isPlaying}
                  style={{
                    backgroundColor: isPlaying ? "rgba(107, 142, 78, 0.6)" : "#6B8E4E",
                    paddingVertical: 20,
                    borderRadius: 28,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: "rgba(255, 255, 255, 0.35)",
                    shadowColor: "#6B8E4E",
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.3,
                    shadowRadius: 16,
                    elevation: 8,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "45%",
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      borderRadius: 28,
                    }}
                  />
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: "rgba(255, 255, 255, 0.2)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="play" size={20} color="#FFF" />
                    </View>
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 17,
                        fontWeight: "800",
                        letterSpacing: 0.4,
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
                    paddingVertical: 18,
                    borderRadius: 26,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 2,
                    borderColor: "rgba(255, 255, 255, 0.35)",
                    shadowColor: "#C4A574",
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.25,
                    shadowRadius: 14,
                    elevation: 6,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "45%",
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      borderRadius: 26,
                    }}
                  />
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons name="save" size={22} color="#FFF" />
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 16,
                        fontWeight: "800",
                        letterSpacing: 0.3,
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
                    paddingVertical: 16,
                    borderRadius: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1.5,
                    borderColor: "rgba(107, 142, 78, 0.3)",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 8,
                    elevation: 3,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons name="refresh" size={20} color="#6B8E4E" />
                    <Text
                      style={{
                        color: "#6B8E4E",
                        fontSize: 15,
                        fontWeight: "800",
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
              marginTop: 32,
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginBottom: 12,
              }}
            >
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
              Pro tip: Try singing a melody or{"\n"}speaking in different rhythms for hilarious results!
            </Text>
          </View>

          {/* Mascot Watermark */}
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
  );
}
