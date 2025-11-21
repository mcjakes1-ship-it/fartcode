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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { FlashList } from "@shopify/flash-list";
import useFartStore, { FartSound } from "../state/fartStore";
import { playSound } from "../utils/audioUtils";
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
      await playSound(fart.audioUri, fart.effects);
    } catch (error: any) {
      console.error("Error playing fart:", error);
      const message = error?.message || "Failed to play sound";

      // Show error message with option to delete corrupted fart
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
          dialogTitle: `Share ${fart.name}`,
          mimeType: "audio/mpeg",
        });
      }
    } catch (error) {
      console.error("Error sharing fart:", error);
    }
  };

  return (
    <>
      <View className="flex-1 bg-[#FFF9E6]" style={{ paddingTop: insets.top }}>
        {/* Header */}
        <View className="border-b border-gray-200 items-center" style={{ paddingHorizontal: 0, paddingVertical: 16 }}>
          <View style={{ width: '100%', paddingHorizontal: 16, alignItems: 'center' }}>
            <Image
              source={require("../../assets/image-1763688097.png")}
              style={{ width: '100%', height: 600 }}
              resizeMode="contain"
            />
          </View>
          <Text className="text-sm text-gray-600 mt-2">
            {farts.length} fart{farts.length !== 1 ? "s" : ""} saved
          </Text>
        </View>

        {/* Error Message */}
        {errorMessage ? (
          <View className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex-row items-start">
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <View className="flex-1 ml-2">
              <Text className="text-sm text-red-600">{errorMessage}</Text>
              <Pressable onPress={() => setErrorMessage(null)} className="mt-2">
                <Text className="text-xs text-red-700 font-semibold">Dismiss</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Collection Grid */}
        {farts.length === 0 ? (
          <View className="flex-1 items-center justify-center py-20">
            <Text className="text-6xl mb-4">💨</Text>
            <Text className="text-xl font-semibold text-gray-900 mb-2">
              No farts yet
            </Text>
            <Text className="text-base text-gray-500 text-center">
              Generate your first fart sound to start your collection
            </Text>
          </View>
        ) : (
          <FlashList
            data={farts}
            renderItem={({ item: fart }) => (
              <View style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' }}>
                {/* Main Fart Button */}
                <Pressable
                  onPress={() => handlePlayFart(fart)}
                  onLongPress={() => handleEditFart(fart)}
                  style={{
                    width: 90,
                    height: 90,
                    borderWidth: 2,
                    borderColor: fart.color,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: fart.color,
                  }}
                >
                  <Text style={{ fontSize: 48 }}>💨</Text>
                </Pressable>

                {/* Fart Name */}
                <Text
                  className="text-xs font-medium text-gray-900 mt-2 text-center"
                  numberOfLines={2}
                  style={{ width: '100%', paddingHorizontal: 4 }}
                >
                  {fart.name}
                </Text>

                {/* Action Buttons */}
                <View className="flex-row justify-center mt-2 gap-2">
                  <Pressable
                    onPress={() => handleEditFart(fart)}
                    className="bg-gray-100 rounded-lg p-2.5"
                    style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Ionicons name="create-outline" size={24} color="#374151" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleShareFart(fart)}
                    className="bg-gray-100 rounded-lg p-2.5"
                    style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Ionicons
                      name="share-social-outline"
                      size={24}
                      color="#374151"
                    />
                  </Pressable>
                </View>
              </View>
            )}
            keyExtractor={(item) => item.id}
            numColumns={3}
            estimatedItemSize={160}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingTop: 16,
              paddingBottom: insets.bottom + 16,
            }}
          />
        )}
      </View>

      {/* Edit Modal */}
      {editingFart && (
        <EditFartModal
          fart={editingFart}
          onClose={() => setEditingFart(null)}
        />
      )}
    </>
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

  const updateFart = useFartStore((s) => s.updateFart);
  const removeFart = useFartStore((s) => s.removeFart);

  // Generate gradient colors with varying opacity
  const baseColors = [
    "#EF4444", // red
    "#F97316", // orange
    "#F59E0B", // amber
    "#EAB308", // yellow
    "#84CC16", // lime
    "#10B981", // emerald
    "#06B6D4", // cyan
    "#3B82F6", // blue
    "#6366F1", // indigo
    "#8B5CF6", // violet
    "#A855F7", // purple
    "#EC4899", // pink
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
    // If already rgba format, return as is
    if (color.startsWith("rgba")) {
      return color;
    }
    // If hex format, convert to rgba with full opacity
    if (color.startsWith("#")) {
      return hexToRgba(color, 1);
    }
    return color;
  };

  const colorsMatch = (color1: string, color2: string): boolean => {
    const normalized1 = normalizeColor(color1);
    const normalized2 = normalizeColor(color2);
    return normalized1 === normalized2;
  };

  return (
    <Modal
      visible={true}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
          <Pressable onPress={onClose}>
            <Text className="text-base text-blue-500 font-medium">Cancel</Text>
          </Pressable>
          <Text className="text-lg font-semibold text-gray-900">Edit Fart</Text>
          <Pressable onPress={handleSave}>
            <Text className="text-base text-blue-500 font-semibold">Save</Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-6 py-6">
          {/* Preview */}
          <View className="items-center mb-8">
            <View
              className="w-32 h-32 rounded-3xl items-center justify-center mb-4"
              style={{ backgroundColor: color }}
            >
              <Text className="text-7xl">💨</Text>
            </View>
            <Pressable
              onPress={handlePreview}
              className="bg-blue-500 rounded-xl px-6 py-3"
            >
              <Text className="text-white font-semibold">Preview Sound</Text>
            </Pressable>
          </View>

          {/* Name */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Fart name"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-900"
            />
          </View>

          {/* Color */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">
              Color
            </Text>

            {/* Color Gradient Grid */}
            <View className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
              {opacityLevels.map((opacity, rowIndex) => (
                <View key={rowIndex} className="flex-row mb-2">
                  {baseColors.map((baseColor, colIndex) => {
                    const colorWithOpacity = hexToRgba(baseColor, opacity);
                    const isSelected = colorsMatch(color, colorWithOpacity);

                    return (
                      <Pressable
                        key={`${baseColor}-${opacity}`}
                        onPress={() => setColor(colorWithOpacity)}
                        className="flex-1 aspect-square mx-0.5 rounded-lg items-center justify-center"
                        style={{ backgroundColor: colorWithOpacity }}
                      >
                        {isSelected && (
                          <View className="w-5 h-5 rounded-full bg-white/30 items-center justify-center">
                            <View className="w-3 h-3 rounded-full bg-white" />
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              <Text className="text-xs text-gray-500 text-center mt-2">
                Tap any color to select
              </Text>
            </View>
          </View>

          {/* Effects */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-4">
              Sound Effects
            </Text>

            {/* Pitch */}
            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-sm text-gray-600">Pitch</Text>
                <Text className="text-sm font-medium text-gray-900">
                  {pitch > 0 ? "+" : ""}
                  {pitch}
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={() => setPitch(Math.max(-24, pitch - 1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="remove" size={20} color="#374151" />
                </Pressable>
                <View className="flex-1 h-2 bg-gray-200 rounded-full">
                  <View
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${((pitch + 24) / 48) * 100}%` }}
                  />
                </View>
                <Pressable
                  onPress={() => setPitch(Math.min(24, pitch + 1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="add" size={20} color="#374151" />
                </Pressable>
              </View>
            </View>

            {/* Reverb */}
            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-sm text-gray-600">Reverb</Text>
                <Text className="text-sm font-medium text-gray-900">
                  {Math.round(reverb * 100)}%
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={() => setReverb(Math.max(0, reverb - 0.1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="remove" size={20} color="#374151" />
                </Pressable>
                <View className="flex-1 h-2 bg-gray-200 rounded-full">
                  <View
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${reverb * 100}%` }}
                  />
                </View>
                <Pressable
                  onPress={() => setReverb(Math.min(1, reverb + 0.1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="add" size={20} color="#374151" />
                </Pressable>
              </View>
            </View>

            {/* Delay */}
            <View className="mb-4">
              <View className="flex-row justify-between mb-2">
                <Text className="text-sm text-gray-600">Delay</Text>
                <Text className="text-sm font-medium text-gray-900">
                  {Math.round(delay * 100)}%
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={() => setDelay(Math.max(0, delay - 0.1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="remove" size={20} color="#374151" />
                </Pressable>
                <View className="flex-1 h-2 bg-gray-200 rounded-full">
                  <View
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${delay * 100}%` }}
                  />
                </View>
                <Pressable
                  onPress={() => setDelay(Math.min(1, delay + 0.1))}
                  className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center"
                >
                  <Ionicons name="add" size={20} color="#374151" />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Delete Button */}
          <Pressable
            onPress={handleDelete}
            className="bg-red-500 rounded-xl py-3 items-center mt-4"
          >
            <Text className="text-white font-semibold">Delete Fart</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}
