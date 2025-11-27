import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Image,
  Animated,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { FlashList } from "@shopify/flash-list";
import useFartStore, { FartSound } from "../state/fartStore";
import { playSound } from "../utils/audioUtils";
import { playPitchAwareFartifiedSequence } from "../api/fartify-pitch-aware";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";

export default function CollectionScreen() {
  const insets = useSafeAreaInsets();
  const [editingFart, setEditingFart] = useState<FartSound | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCleaningUp, setIsCleaningUp] = useState(false);

  const farts = useFartStore((s) => s.farts);
  const removeFart = useFartStore((s) => s.removeFart);

  const handlePlayFart = async (fart: FartSound) => {
    try {
      setErrorMessage(null);

      // Check if this is a Fartify recording
      if (fart.isFartified && fart.fartifyData) {
        // Play the fartified sequence by reconstructing the PitchAwareResult
        await playPitchAwareFartifiedSequence({
          sequence: fart.fartifyData.sequence,
          totalDuration: fart.fartifyData.totalDuration,
          transcript: fart.fartifyData.originalTranscript,
        });
      } else {
        // Play normal fart sound
        await playSound(fart.audioUri, fart.effects);
      }
    } catch (error: any) {
      console.error("Error playing fart:", error);
      const message = error?.message || "Failed to play sound";

      if (message.includes("corrupted") || message.includes("not found")) {
        setErrorMessage(`${fart.name}: ${message}`);
      } else {
        setErrorMessage(`Failed to play ${fart.name}`);
      }
    }
  };

  const handleDeleteCorrupted = async (fartId: string) => {
    await removeFart(fartId);
    setErrorMessage(null);
  };

  const handleEditFart = (fart: FartSound) => {
    setEditingFart(fart);
  };

  const handleShareFart = async (fart: FartSound) => {
    try {
      // Check if the file exists before trying to share
      const fileInfo = await FileSystem.getInfoAsync(fart.audioUri);

      if (!fileInfo.exists) {
        setErrorMessage(`Cannot share ${fart.name}: File not found. This fart may have been created with an older version of the app. Try deleting and recreating it.`);
        return;
      }

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fart.audioUri, {
          dialogTitle: `${fart.name} - made with fart ai`,
          mimeType: "audio/mpeg",
          UTI: "public.audio",
        });
      }
    } catch (error) {
      console.error("Error sharing fart:", error);
      setErrorMessage(`Failed to share ${fart.name}. The file may be corrupted or inaccessible.`);
    }
  };

  const handleCleanupCorruptedFarts = async () => {
    setIsCleaningUp(true);
    setErrorMessage(null);

    try {
      const corruptedFarts: string[] = [];

      // Check each fart to see if its file exists
      for (const fart of farts) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(fart.audioUri);
          if (!fileInfo.exists) {
            corruptedFarts.push(fart.id);
          }
        } catch (error) {
          // If we can't check the file, assume it's corrupted
          corruptedFarts.push(fart.id);
        }
      }

      if (corruptedFarts.length === 0) {
        setErrorMessage("All farts are healthy! No corrupted files found.");
      } else {
        // Delete all corrupted farts
        for (const fartId of corruptedFarts) {
          await removeFart(fartId);
        }
        setErrorMessage(`Cleaned up ${corruptedFarts.length} corrupted fart${corruptedFarts.length !== 1 ? "s" : ""}. Your collection is now fresh!`);
      }
    } catch (error) {
      console.error("Error cleaning up farts:", error);
      setErrorMessage("Failed to clean up corrupted farts. Please try again.");
    } finally {
      setIsCleaningUp(false);
    }
  };

  return (
    <>
      <LinearGradient
        colors={["#FFF9E6", "#FFFAE8", "#FFF3D4", "#FFEFCC"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ flex: 1, paddingTop: insets.top }}
      >
        {/* Soft Radial Glow */}
        <View
          style={{
            position: "absolute",
            top: insets.top + 60,
            left: "50%",
            width: 350,
            height: 350,
            marginLeft: -175,
            borderRadius: 175,
            backgroundColor: "rgba(255, 243, 122, 0.2)",
            opacity: 0.6,
          }}
        />

        {/* Header with Logo */}
        <View style={{ paddingHorizontal: 0, paddingVertical: 16, alignItems: "center" }}>
          <View style={{ width: "100%", paddingHorizontal: 20, alignItems: "center", marginBottom: 24 }}>
            <Image
              source={require("../../assets/image-1764280803.png")}
              style={{ width: "95%", height: 240 }}
              resizeMode="contain"
            />
          </View>

          {/* Modern Glassmorphism Stats Card */}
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
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "rgba(107, 142, 78, 0.15)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="cube-outline" size={18} color="#6B8E4E" />
              </View>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "800",
                  color: "#6B8E4E",
                  letterSpacing: 0.4,
                }}
              >
                {farts.length} fart{farts.length !== 1 ? "s" : ""} saved
              </Text>
            </View>
          </View>
        </View>

        {/* Cleanup Button */}
        {farts.length > 0 && (
          <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
            <Pressable
              onPress={handleCleanupCorruptedFarts}
              disabled={isCleaningUp}
              style={{
                backgroundColor: isCleaningUp ? "rgba(209, 213, 219, 0.7)" : "rgba(239, 68, 68, 0.1)",
                paddingVertical: 14,
                paddingHorizontal: 24,
                borderRadius: 20,
                borderWidth: 1.5,
                borderColor: isCleaningUp ? "rgba(229, 231, 235, 0.8)" : "rgba(239, 68, 68, 0.25)",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              {isCleaningUp ? (
                <>
                  <ActivityIndicator size="small" color="#9CA3AF" />
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#9CA3AF" }}>
                    Scanning...
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="trash-outline" size={18} color="#DC2626" />
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#DC2626" }}>
                    Clean Up Corrupted Farts
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        )}

        {/* Error/Success Message */}
        {errorMessage ? (
          <View
            style={{
              marginHorizontal: 24,
              marginTop: 20,
              backgroundColor: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up")
                ? "rgba(240, 253, 244, 0.9)"
                : "rgba(254, 242, 242, 0.9)",
              borderWidth: 1.5,
              borderColor: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up")
                ? "rgba(134, 239, 172, 0.4)"
                : "rgba(252, 165, 165, 0.4)",
              borderRadius: 24,
              padding: 20,
              flexDirection: "row",
              alignItems: "flex-start",
              shadowColor: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up") ? "#10B981" : "#EF4444",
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
                backgroundColor: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up")
                  ? "rgba(16, 185, 129, 0.15)"
                  : "rgba(239, 68, 68, 0.15)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name={errorMessage.includes("healthy") || errorMessage.includes("Cleaned up") ? "checkmark-circle" : "alert-circle"}
                size={20}
                color={errorMessage.includes("healthy") || errorMessage.includes("Cleaned up") ? "#10B981" : "#EF4444"}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text
                style={{
                  fontSize: 14,
                  color: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up") ? "#065F46" : "#991B1B",
                  fontWeight: "600",
                  lineHeight: 20
                }}
              >
                {errorMessage}
              </Text>
              <Pressable onPress={() => setErrorMessage(null)} style={{ marginTop: 10 }}>
                <Text
                  style={{
                    fontSize: 13,
                    color: errorMessage.includes("healthy") || errorMessage.includes("Cleaned up") ? "#10B981" : "#EF4444",
                    fontWeight: "800"
                  }}
                >
                  Dismiss
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Collection Grid */}
        {farts.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 60, paddingHorizontal: 40 }}>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.6)",
                borderRadius: 32,
                padding: 48,
                alignItems: "center",
                borderWidth: 1.5,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.08,
                shadowRadius: 20,
                elevation: 8,
              }}
            >
              <Text style={{ fontSize: 72, marginBottom: 20 }}>💨</Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: "#6B8E4E",
                  marginBottom: 10,
                  letterSpacing: 0.5,
                }}
              >
                No farts yet
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  color: "#6B8E4E",
                  textAlign: "center",
                  lineHeight: 24,
                  opacity: 0.8,
                  fontWeight: "600",
                }}
              >
                Generate your first fart sound{"\n"}to start your collection
              </Text>
              <View style={{ marginTop: 16, flexDirection: "row", gap: 10 }}>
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
            </View>
          </View>
        ) : (
          <FlashList
            data={farts}
            renderItem={({ item: fart }) => <FartCard fart={fart} onPlay={handlePlayFart} onEdit={handleEditFart} onShare={handleShareFart} />}
            keyExtractor={(item) => item.id}
            numColumns={3}
            estimatedItemSize={240}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 28,
              paddingBottom: insets.bottom + 28,
            }}
          />
        )}
      </LinearGradient>

      {/* Edit Modal */}
      {editingFart && (
        <EditFartModal fart={editingFart} onClose={() => setEditingFart(null)} />
      )}
    </>
  );
}

// Fart Card Component with Enhanced Microinteractions
function FartCard({
  fart,
  onPlay,
  onEdit,
  onShare,
}: {
  fart: FartSound;
  onPlay: (fart: FartSound) => void;
  onEdit: (fart: FartSound) => void;
  onShare: (fart: FartSound) => void;
}) {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.94,
      useNativeDriver: true,
      tension: 180,
      friction: 10,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 180,
      friction: 10,
    }).start();
  };

  return (
    <View
      style={{
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 6,
        alignItems: "center",
        justifyContent: "flex-start",
      }}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: "100%" }}>
        {/* Main Fart Button - Modern Glass Card */}
        <View style={{ alignItems: "center" }}>
          <Pressable
            onPress={() => onPlay(fart)}
            onLongPress={() => onEdit(fart)}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={{
              width: 110,
              height: 110,
              borderRadius: 26,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: fart.color,
              borderWidth: 2,
              borderColor: "rgba(255, 255, 255, 0.35)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.15,
              shadowRadius: 14,
              elevation: 8,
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
                backgroundColor: "rgba(255, 255, 255, 0.25)",
                borderRadius: 26,
              }}
            />
            <Text style={{ fontSize: 56 }}>💨</Text>
          </Pressable>

          {/* Fart Name */}
          <Text
            numberOfLines={2}
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: "#6B8E4E",
              marginTop: 12,
              textAlign: "center",
              width: "100%",
              paddingHorizontal: 4,
              letterSpacing: 0.3,
              minHeight: 38,
              lineHeight: 18,
            }}
          >
            {fart.name}
          </Text>

          {/* Action Buttons - Modern Glass Pills */}
          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 10, gap: 8 }}>
            <Pressable
              onPress={() => onEdit(fart)}
              style={{
                width: 38,
                height: 38,
                backgroundColor: "rgba(255, 255, 255, 0.75)",
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <Ionicons name="create-outline" size={18} color="#6B8E4E" />
            </Pressable>
            <Pressable
              onPress={() => onShare(fart)}
              style={{
                width: 38,
                height: 38,
                backgroundColor: "rgba(255, 255, 255, 0.75)",
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <Ionicons name="share-social-outline" size={18} color="#6B8E4E" />
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

interface EditFartModalProps {
  fart: FartSound;
  onClose: () => void;
}

function EditFartModal({ fart, onClose }: EditFartModalProps) {
  const [name, setName] = useState(fart.name);
  const [color, setColor] = useState(fart.color);
  const [pitch, setPitch] = useState(fart.effects.pitch);
  const [reverb, setReverb] = useState(fart.effects.reverb);
  const [delay, setDelay] = useState(fart.effects.delay);
  const [isFocused, setIsFocused] = useState(false);

  const updateFart = useFartStore((s) => s.updateFart);
  const removeFart = useFartStore((s) => s.removeFart);

  const baseColors = [
    "#EF4444", "#F97316", "#F59E0B", "#EAB308",
    "#84CC16", "#10B981", "#06B6D4", "#3B82F6",
    "#6366F1", "#8B5CF6", "#A855F7", "#EC4899",
  ];

  const opacityLevels = [1, 0.8, 0.6, 0.4];

  const handleSave = () => {
    updateFart(fart.id, {
      name,
      color,
      effects: { pitch, reverb, delay },
    });
    onClose();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Fart",
      "Are you sure you want to delete this fart sound?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeFart(fart.id);
            onClose();
          },
        },
      ],
    );
  };

  const handlePreview = async () => {
    try {
      await playSound(fart.audioUri, { pitch, reverb, delay });
    } catch (error) {
      console.error("Error previewing fart:", error);
    }
  };

  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const normalizeColor = (color: string): string => {
    if (color.startsWith("rgba")) return color;
    if (color.startsWith("#")) return hexToRgba(color, 1);
    return color;
  };

  const colorsMatch = (color1: string, color2: string): boolean => {
    return normalizeColor(color1) === normalizeColor(color2);
  };

  return (
    <Modal
      visible={true}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <LinearGradient
        colors={["#FFF9E6", "#FFFAE8", "#FFF3D4"]}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            paddingVertical: 18,
            backgroundColor: "rgba(255, 255, 255, 0.65)",
            borderBottomWidth: 1.5,
            borderBottomColor: "rgba(255, 255, 255, 0.6)",
          }}
        >
          <Pressable onPress={onClose}>
            <Text style={{ fontSize: 16, color: "#6B8E4E", fontWeight: "700" }}>
              Cancel
            </Text>
          </Pressable>
          <Text style={{ fontSize: 18, fontWeight: "800", color: "#6B8E4E", letterSpacing: 0.4 }}>
            Edit Fart
          </Text>
          <Pressable onPress={handleSave}>
            <Text style={{ fontSize: 16, color: "#6B8E4E", fontWeight: "800" }}>
              Save
            </Text>
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1, paddingHorizontal: 24, paddingVertical: 28 }}>
          {/* Preview */}
          <View style={{ alignItems: "center", marginBottom: 36 }}>
            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 36,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 24,
                backgroundColor: color,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.35)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.2,
                shadowRadius: 20,
                elevation: 12,
                overflow: "hidden",
              }}
            >
              {/* Glossy Highlight */}
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "45%",
                  backgroundColor: "rgba(255, 255, 255, 0.25)",
                  borderRadius: 36,
                }}
              />
              <Text style={{ fontSize: 84 }}>💨</Text>
            </View>

            {/* Preview Button - Modern Pill */}
            <Pressable
              onPress={handlePreview}
              style={{
                backgroundColor: "#C4A574",
                paddingHorizontal: 36,
                paddingVertical: 16,
                borderRadius: 24,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.35)",
                shadowColor: "#C4A574",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 14,
                elevation: 6,
                overflow: "hidden",
              }}
            >
              {/* Glossy highlight */}
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "45%",
                  backgroundColor: "rgba(255, 255, 255, 0.25)",
                  borderRadius: 24,
                }}
              />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="play" size={16} color="#FFF" />
                </View>
                <Text style={{ color: "#FFF", fontWeight: "800", fontSize: 16, letterSpacing: 0.4 }}>
                  Preview Sound
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Name Input - Modern Glass Card */}
          <View style={{ marginBottom: 28 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#6B8E4E", marginBottom: 12, letterSpacing: 0.3 }}>
              Name
            </Text>
            <View
              style={{
                backgroundColor: isFocused
                  ? "rgba(255, 255, 255, 0.92)"
                  : "rgba(255, 255, 255, 0.75)",
                borderWidth: 2,
                borderColor: isFocused
                  ? "rgba(107, 142, 78, 0.4)"
                  : "rgba(255, 255, 255, 0.85)",
                borderRadius: 20,
                paddingHorizontal: 20,
                paddingVertical: 16,
                shadowColor: isFocused ? "#6B8E4E" : "#000",
                shadowOffset: { width: 0, height: isFocused ? 8 : 4 },
                shadowOpacity: isFocused ? 0.15 : 0.06,
                shadowRadius: isFocused ? 14 : 10,
                elevation: isFocused ? 6 : 3,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: "rgba(107, 142, 78, 0.12)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="cloud-outline" size={20} color="#6B8E4E" />
                </View>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Fart name"
                  placeholderTextColor="rgba(107, 142, 78, 0.35)"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={{
                    flex: 1,
                    fontSize: 16,
                    color: "#6B8E4E",
                    fontWeight: "600",
                  }}
                />
              </View>
            </View>
          </View>

          {/* Color Picker - Glass Card */}
          <View style={{ marginBottom: 28 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#6B8E4E", marginBottom: 12, letterSpacing: 0.3 }}>
              Color
            </Text>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                borderRadius: 24,
                padding: 20,
                borderWidth: 1.5,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.06,
                shadowRadius: 12,
                elevation: 4,
              }}
            >
              {opacityLevels.map((opacity, rowIndex) => (
                <View key={rowIndex} style={{ flexDirection: "row", marginBottom: rowIndex === opacityLevels.length - 1 ? 0 : 10 }}>
                  {baseColors.map((baseColor) => {
                    const colorWithOpacity = hexToRgba(baseColor, opacity);
                    const isSelected = colorsMatch(color, colorWithOpacity);

                    return (
                      <Pressable
                        key={`${baseColor}-${opacity}`}
                        onPress={() => setColor(colorWithOpacity)}
                        style={{
                          flex: 1,
                          aspectRatio: 1,
                          marginHorizontal: 3,
                          borderRadius: 12,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: colorWithOpacity,
                          borderWidth: isSelected ? 3 : 0,
                          borderColor: "#78350F",
                          shadowColor: isSelected ? "#000" : "transparent",
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.2,
                          shadowRadius: 6,
                          elevation: isSelected ? 4 : 0,
                        }}
                      >
                        {isSelected && (
                          <View
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 13,
                              backgroundColor: "rgba(255, 255, 255, 0.5)",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <View
                              style={{
                                width: 14,
                                height: 14,
                                borderRadius: 7,
                                backgroundColor: "#FFF",
                              }}
                            />
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>

          {/* Effects - Glass Card */}
          <View style={{ marginBottom: 28 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#6B8E4E", marginBottom: 12, letterSpacing: 0.3 }}>
              Sound Effects
            </Text>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                borderRadius: 24,
                padding: 24,
                borderWidth: 1.5,
                borderColor: "rgba(255, 255, 255, 0.85)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.06,
                shadowRadius: 12,
                elevation: 4,
              }}
            >
              {/* Pitch */}
              <EffectSlider
                label="Pitch"
                value={pitch}
                displayValue={`${pitch > 0 ? "+" : ""}${pitch}`}
                onIncrement={() => setPitch(Math.min(24, pitch + 1))}
                onDecrement={() => setPitch(Math.max(-24, pitch - 1))}
                progress={((pitch + 24) / 48) * 100}
              />

              {/* Reverb */}
              <EffectSlider
                label="Reverb"
                value={reverb}
                displayValue={`${Math.round(reverb * 100)}%`}
                onIncrement={() => setReverb(Math.min(1, reverb + 0.1))}
                onDecrement={() => setReverb(Math.max(0, reverb - 0.1))}
                progress={reverb * 100}
              />

              {/* Delay */}
              <EffectSlider
                label="Delay"
                value={delay}
                displayValue={`${Math.round(delay * 100)}%`}
                onIncrement={() => setDelay(Math.min(1, delay + 0.1))}
                onDecrement={() => setDelay(Math.max(0, delay - 0.1))}
                progress={delay * 100}
                isLast
              />
            </View>
          </View>

          {/* Delete Button */}
          <Pressable
            onPress={handleDelete}
            style={{
              backgroundColor: "#EF4444",
              paddingVertical: 18,
              borderRadius: 24,
              alignItems: "center",
              marginTop: 8,
              marginBottom: 40,
              borderWidth: 2,
              borderColor: "rgba(255, 255, 255, 0.35)",
              shadowColor: "#EF4444",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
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
                borderRadius: 24,
              }}
            />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="trash-outline" size={18} color="#FFF" />
              </View>
              <Text style={{ color: "#FFF", fontWeight: "800", fontSize: 16, letterSpacing: 0.4 }}>
                Delete Fart
              </Text>
            </View>
          </Pressable>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

// Effect Slider Component
function EffectSlider({
  label,
  value,
  displayValue,
  onIncrement,
  onDecrement,
  progress,
  isLast = false,
}: {
  label: string;
  value: number;
  displayValue: string;
  onIncrement: () => void;
  onDecrement: () => void;
  progress: number;
  isLast?: boolean;
}) {
  return (
    <View style={{ marginBottom: isLast ? 0 : 24 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
        <Text style={{ fontSize: 14, color: "#6B8E4E", fontWeight: "600" }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: "800", color: "#6B8E4E" }}>
          {displayValue}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          onPress={onDecrement}
          style={{
            width: 44,
            height: 44,
            backgroundColor: "rgba(107, 142, 78, 0.12)",
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(107, 142, 78, 0.25)",
          }}
        >
          <Ionicons name="remove" size={22} color="#6B8E4E" />
        </Pressable>
        <View
          style={{
            flex: 1,
            height: 10,
            backgroundColor: "rgba(107, 142, 78, 0.15)",
            borderRadius: 5,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${progress}%`,
              height: "100%",
              backgroundColor: "#6B8E4E",
              borderRadius: 5,
            }}
          />
        </View>
        <Pressable
          onPress={onIncrement}
          style={{
            width: 44,
            height: 44,
            backgroundColor: "rgba(107, 142, 78, 0.12)",
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(107, 142, 78, 0.25)",
          }}
        >
          <Ionicons name="add" size={22} color="#6B8E4E" />
        </Pressable>
      </View>
    </View>
  );
}
