import { create } from "zustand";

export type TimeSlot = "morning" | "afternoon" | "evening";

/** What the player could interact with right now. */
export interface Nearby {
  id: string;
  name: string;
  action: string;
}

interface GameState {
  /** True once the village has been drawn for the first time. */
  ready: boolean;
  day: number;
  timeSlot: TimeSlot;
  /** 0-100. The mug overflows at 100. */
  spill: number;
  hintCount: number;
  nearby: Nearby | null;
  /** The line shown after interacting. Cleared when the player walks away. */
  message: string | null;
  setReady: (ready: boolean) => void;
  setNearby: (nearby: Nearby | null) => void;
  setMessage: (message: string | null) => void;
}

/** Shared between the Phaser scene (via getState) and the React overlay (via the hook). */
export const useGameStore = create<GameState>()((set) => ({
  ready: false,
  day: 1,
  timeSlot: "evening",
  spill: 0,
  hintCount: 0,
  nearby: null,
  message: null,
  setReady: (ready) => set({ ready }),
  setNearby: (nearby) => set({ nearby, message: null }),
  setMessage: (message) => set({ message }),
}));
