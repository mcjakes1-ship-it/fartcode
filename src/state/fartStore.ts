import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface FartSound {
  id: string;
  name: string;
  description: string;
  audioUri: string;
  color: string;
  createdAt: number;
  effects: AudioEffects;
}

export interface AudioEffects {
  reverb: number; // 0-1
  pitch: number; // -12 to 12 semitones
  delay: number; // 0-1
}

interface FartStore {
  farts: FartSound[];
  isGenerating: boolean;
  addFart: (fart: FartSound) => void;
  removeFart: (id: string) => void;
  updateFart: (id: string, updates: Partial<FartSound>) => void;
  setIsGenerating: (isGenerating: boolean) => void;
}

const useFartStore = create<FartStore>()(
  persist(
    (set, get) => ({
      farts: [],
      isGenerating: false,
      addFart: (fart) => set({ farts: [...get().farts, fart] }),
      removeFart: (id) => set({ farts: get().farts.filter((f) => f.id !== id) }),
      updateFart: (id, updates) =>
        set({
          farts: get().farts.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        }),
      setIsGenerating: (isGenerating) => set({ isGenerating }),
    }),
    {
      name: "fart-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useFartStore;
