import type { Users } from "@/db/type";
import { create } from "zustand";

interface ThemeState {
  theme: Users["theme"];
  setTheme: (theme: Users["theme"]) => void;
}

function applyThemeToDocument(theme: Users["theme"]) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: "dark",
  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },
}));
