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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { FlashList } from "@shopify/flash-list";
import useFartStore, { FartSound } from "../state/fartStore";
import { playSound } from "../utils/audioUtils";
import { playPitchAwareFartifiedSequence } from "../api/fartify-pitch-aware";
import * as Sharing from "expo-sharing";

export default function CollectionScreen() {
  const insets = useSafeAreaInsets();
  const [editingFart, setEditingFart] = useState<FartSound | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
        {/* Radial Spotlight Behind Logo */}
        <View
          style={{
            position: "absolute",
            top: insets.top + 40,
            left: "50%",
            width: 300,
            height: 300,
            marginLeft: -150,
            borderRadius: 150,
            backgroundColor: "rgba(255, 243, 122, 0.3)",
            opacity: 0.6,
          }}
        />

        {/* Header with Logo */}
        <View style={{ paddingHorizontal: 0, paddingVertical: 12, alignItems: "center" }}>
          <View style={{ width: "100%", paddingHorizontal: 16, alignItems: "center", marginBottom: 20 }}>
            <Image
              source={require("../../assets/image-1764280652.jpeg")}
              style={{ width: "95%", height: 240 }}
              resizeMode="contain"
            />
          </View>

          {/* Glassy Stats Card */}
          <View
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.7)",
              paddingVertical: 10,
              paddingHorizontal: 24,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.9)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="cube-outline" size={18} color="#6B8E4E" />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: "#6B8E4E",
                  letterSpacing: 0.3,
                }}
              >
                {farts.length} fart{farts.length !== 1 ? "s" : ""} saved
              </Text>
            </View>
          </View>
        </View>

        {/* Error Message */}
        {errorMessage ? (
          <View
            style={{
              marginHorizontal: 20,
              marginTop: 16,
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
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontSize: 14, color: "#DC2626", fontWeight: "500" }}>
                {errorMessage}
              </Text>
              <Pressable onPress={() => setErrorMessage(null)} style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 13, color: "#B91C1C", fontWeight: "600" }}>
                  Dismiss
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Collection Grid */}
        {farts.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.6)",
                borderRadius: 32,
                padding: 40,
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.08,
                shadowRadius: 16,
                elevation: 6,
              }}
            >
              <Text style={{ fontSize: 72, marginBottom: 16 }}>💨</Text>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "700",
                  color: "#6B8E4E",
                  marginBottom: 8,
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
                  lineHeight: 22,
                  opacity: 0.8,
                }}
              >
                Generate your first fart sound{"\n"}to start your collection
              </Text>
              <View style={{ marginTop: 12, flexDirection: "row", gap: 6 }}>
                <Ionicons name="sparkles" size={16} color="#6B8E4E" />
                <Ionicons name="sparkles" size={20} color="#8BAC6B" />
                <Ionicons name="sparkles" size={16} color="#6B8E4E" />
              </View>
            </View>
          </View>
        ) : (
          <FlashList
            data={farts}
            renderItem={({ item: fart }) => <FartCard fart={fart} onPlay={handlePlayFart} onEdit={handleEditFart} onShare={handleShareFart} />}
            keyExtractor={(item) => item.id}
            numColumns={3}
            estimatedItemSize={220}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 20,
              paddingBottom: insets.bottom + 20,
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

// Fart Card Component with Microinteractions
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
      toValue: 0.92,
      useNativeDriver: true,
      tension: 150,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 150,
      friction: 8,
    }).start();
  };

  return (
    <View
      style={{
        flex: 1,
        paddingVertical: 20,
        paddingHorizontal: 6,
        alignItems: "center",
        justifyContent: "flex-start",
      }}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: "100%" }}>
        {/* Main Fart Button - Glassy Gel Style */}
        <View style={{ alignItems: "center" }}>
          <Pressable
            onPress={() => onPlay(fart)}
            onLongPress={() => onEdit(fart)}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={{
              width: 100,
              height: 100,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: fart.color,
              borderWidth: 2,
              borderColor: "rgba(255, 255, 255, 0.4)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 8,
              overflow: "hidden",
            }}
          >
            {/* Inner Glow Effect */}
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.25)",
                borderRadius: 22,
              }}
            />
            <Text style={{ fontSize: 52 }}>💨</Text>
          </Pressable>

          {/* Fart Name */}
          <Text
            numberOfLines={2}
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: "#6B8E4E",
              marginTop: 10,
              textAlign: "center",
              width: "100%",
              paddingHorizontal: 4,
              letterSpacing: 0.2,
              minHeight: 36,
            }}
          >
            {fart.name}
          </Text>

          {/* Action Buttons - Glassy Style */}
          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 12, gap: 8 }}>
            <Pressable
              onPress={() => onEdit(fart)}
              style={{
                width: 36,
                height: 36,
                backgroundColor: "rgba(255, 255, 255, 0.8)",
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.08,
                shadowRadius: 6,
                elevation: 2,
              }}
            >
              <Ionicons name="create-outline" size={18} color="#6B8E4E" />
            </Pressable>
            <Pressable
              onPress={() => onShare(fart)}
              style={{
                width: 36,
                height: 36,
                backgroundColor: "rgba(255, 255, 255, 0.8)",
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.08,
                shadowRadius: 6,
                elevation: 2,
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
            paddingHorizontal: 20,
            paddingVertical: 16,
            backgroundColor: "rgba(255, 255, 255, 0.7)",
            borderBottomWidth: 1,
            borderBottomColor: "rgba(255, 255, 255, 0.5)",
          }}
        >
          <Pressable onPress={onClose}>
            <Text style={{ fontSize: 16, color: "#6B8E4E", fontWeight: "600" }}>
              Cancel
            </Text>
          </Pressable>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#6B8E4E", letterSpacing: 0.3 }}>
            Edit Fart
          </Text>
          <Pressable onPress={handleSave}>
            <Text style={{ fontSize: 16, color: "#6B8E4E", fontWeight: "700" }}>
              Save
            </Text>
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 24 }}>
          {/* Preview */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View
              style={{
                width: 140,
                height: 140,
                borderRadius: 32,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
                backgroundColor: color,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.4)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.2,
                shadowRadius: 16,
                elevation: 10,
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
                  backgroundColor: "rgba(255, 255, 255, 0.25)",
                  borderRadius: 32,
                }}
              />
              <Text style={{ fontSize: 80 }}>💨</Text>
            </View>

            {/* Preview Button - Glossy Gel Style */}
            <Pressable
              onPress={handlePreview}
              style={{
                backgroundColor: "#C4A574",
                paddingHorizontal: 32,
                paddingVertical: 14,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.3)",
                shadowColor: "#C4A574",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
                overflow: "hidden",
              }}
            >
              {/* Inner highlight */}
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "50%",
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  borderRadius: 18,
                }}
              />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="play" size={18} color="#FFF" />
                <Text style={{ color: "#FFF", fontWeight: "700", fontSize: 16, letterSpacing: 0.3 }}>
                  Preview Sound
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Name Input - Glassy Card */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#6B8E4E", marginBottom: 10 }}>
              Name
            </Text>
            <View
              style={{
                backgroundColor: isFocused
                  ? "rgba(255, 255, 255, 0.95)"
                  : "rgba(255, 255, 255, 0.7)",
                borderWidth: 2,
                borderColor: isFocused
                  ? "rgba(107, 142, 78, 0.5)"
                  : "rgba(255, 255, 255, 0.9)",
                borderRadius: 16,
                paddingHorizontal: 16,
                paddingVertical: 14,
                shadowColor: isFocused ? "#6B8E4E" : "#000",
                shadowOffset: { width: 0, height: isFocused ? 6 : 4 },
                shadowOpacity: isFocused ? 0.2 : 0.08,
                shadowRadius: isFocused ? 12 : 8,
                elevation: isFocused ? 6 : 3,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Ionicons name="cloud-outline" size={20} color="#6B8E4E" />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Fart name"
                  placeholderTextColor="rgba(107, 142, 78, 0.4)"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={{
                    flex: 1,
                    fontSize: 16,
                    color: "#6B8E4E",
                    fontWeight: "500",
                  }}
                />
              </View>
            </View>
          </View>

          {/* Color Picker - Glassy Card */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#6B8E4E", marginBottom: 10 }}>
              Color
            </Text>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                borderRadius: 20,
                padding: 16,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 10,
                elevation: 3,
              }}
            >
              {opacityLevels.map((opacity, rowIndex) => (
                <View key={rowIndex} style={{ flexDirection: "row", marginBottom: 8 }}>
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
                          borderRadius: 10,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: colorWithOpacity,
                          borderWidth: isSelected ? 2 : 0,
                          borderColor: "#78350F",
                          shadowColor: isSelected ? "#000" : "transparent",
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.15,
                          shadowRadius: 4,
                          elevation: isSelected ? 3 : 0,
                        }}
                      >
                        {isSelected && (
                          <View
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 12,
                              backgroundColor: "rgba(255, 255, 255, 0.4)",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <View
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 6,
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

          {/* Effects - Glassy Card */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#6B8E4E", marginBottom: 10 }}>
              Sound Effects
            </Text>
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.7)",
                borderRadius: 20,
                padding: 20,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.9)",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 10,
                elevation: 3,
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
              paddingVertical: 16,
              borderRadius: 18,
              alignItems: "center",
              marginTop: 8,
              marginBottom: 40,
              borderWidth: 2,
              borderColor: "rgba(255, 255, 255, 0.3)",
              shadowColor: "#EF4444",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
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
                height: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                borderRadius: 18,
              }}
            />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="trash-outline" size={20} color="#FFF" />
              <Text style={{ color: "#FFF", fontWeight: "700", fontSize: 16, letterSpacing: 0.3 }}>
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
    <View style={{ marginBottom: isLast ? 0 : 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
        <Text style={{ fontSize: 14, color: "#6B8E4E", fontWeight: "500" }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: "700", color: "#6B8E4E" }}>
          {displayValue}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          onPress={onDecrement}
          style={{
            width: 42,
            height: 42,
            backgroundColor: "rgba(107, 142, 78, 0.15)",
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(107, 142, 78, 0.3)",
          }}
        >
          <Ionicons name="remove" size={22} color="#6B8E4E" />
        </Pressable>
        <View
          style={{
            flex: 1,
            height: 8,
            backgroundColor: "rgba(107, 142, 78, 0.15)",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${progress}%`,
              height: "100%",
              backgroundColor: "#6B8E4E",
              borderRadius: 4,
            }}
          />
        </View>
        <Pressable
          onPress={onIncrement}
          style={{
            width: 42,
            height: 42,
            backgroundColor: "rgba(107, 142, 78, 0.15)",
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "rgba(107, 142, 78, 0.3)",
          }}
        >
          <Ionicons name="add" size={22} color="#6B8E4E" />
        </Pressable>
      </View>
    </View>
  );
}
