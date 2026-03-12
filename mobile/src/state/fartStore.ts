import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";

export interface FartSound {
  id: string;
  name: string;
  description: string;
  audioUri: string;
  color: string;
  createdAt: number;
  effects: AudioEffects;
  isFartified?: boolean; // Flag to indicate this is a Fartify recording
  fartifyData?: {
    originalTranscript: string;
    originalAudioUri: string;
    sequence: Array<{
      pitchCategory: "veryLow" | "low" | "midLow" | "mid" | "midHigh" | "high" | "veryHigh";
      index: number;
      startTime: number;
      duration: number;
    }>;
    totalDuration: number;
  };
}

export interface AudioEffects {
  reverb: number; // 0-1
  pitch: number; // -12 to 12 semitones
  delay: number; // 0-1
}

interface FartStore {
  farts: FartSound[];
  isGenerating: boolean;
  storageWarning: string | null;
  addFart: (fart: FartSound) => void;
  removeFart: (id: string) => void;
  updateFart: (id: string, updates: Partial<FartSound>) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  clearStorageWarning: () => void;
  getStorageInfo: () => { count: number; percentage: number; isNearLimit: boolean };
}

// Storage limits
const MAX_FARTS = 500; // Maximum number of farts to prevent storage issues
const WARNING_THRESHOLD = 400; // Show warning at 80% capacity

const useFartStore = create<FartStore>()(
  persist(
    (set, get) => ({
      farts: [],
      isGenerating: false,
      storageWarning: null,

      addFart: (fart) => {
        const currentFarts = get().farts;

        // Check storage limit
        if (currentFarts.length >= MAX_FARTS) {
          set({
            storageWarning: `Storage limit reached (${MAX_FARTS} farts). Please delete some farts to add new ones.`
          });
          return;
        }

        const newFarts = [...currentFarts, fart];

        // Show warning if approaching limit
        if (newFarts.length >= WARNING_THRESHOLD && newFarts.length < MAX_FARTS) {
          const remaining = MAX_FARTS - newFarts.length;
          set({
            storageWarning: `Storage nearly full! You can save ${remaining} more fart${remaining !== 1 ? 's' : ''} before reaching the limit.`
          });
        }

        set({ farts: newFarts });
      },

      removeFart: async (id) => {
        const fart = get().farts.find((f) => f.id === id);

        // Delete the audio file from FileSystem
        if (fart?.audioUri) {
          try {
            const fileInfo = await FileSystem.getInfoAsync(fart.audioUri);
            if (fileInfo.exists) {
              await FileSystem.deleteAsync(fart.audioUri, { idempotent: true });
            }
          } catch (error) {
            console.error("Error deleting audio file:", error);
            // Continue with removal even if file deletion fails
          }
        }

        set({ farts: get().farts.filter((f) => f.id !== id) });
      },

      updateFart: (id, updates) =>
        set({
          farts: get().farts.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        }),

      setIsGenerating: (isGenerating) => set({ isGenerating }),

      clearStorageWarning: () => set({ storageWarning: null }),

      getStorageInfo: () => {
        const count = get().farts.length;
        const percentage = (count / MAX_FARTS) * 100;
        const isNearLimit = count >= WARNING_THRESHOLD;
        return { count, percentage, isNearLimit };
      },
    }),
    {
      name: "fart-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useFartStore;
