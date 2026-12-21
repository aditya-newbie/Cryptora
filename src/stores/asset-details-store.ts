import { create } from "zustand";

interface ActiveTime {
  activeTimeSpan: string;
  setActiveTimeSpan(day: string): void
}

export const useActiveTimeStore = create<ActiveTime>((set) => ({
  activeTimeSpan: "1",
  setActiveTimeSpan(day) {
    set(() => ({activeTimeSpan: day}))
  }
}))