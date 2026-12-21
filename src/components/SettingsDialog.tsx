import { dbPromise, type Users } from "@/db";
import { useThemeStore } from "@/stores/theme-store";
import { updateUser } from "@/utils/db";
import { Info, Palette, Settings, X } from "lucide-react";
import type React from "react";
import { useEffect, useRef } from "react";

interface SettingsDialogProps {
  isSettingsOpen: boolean
  setIsSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>
  settingsRef: React.RefObject<HTMLDivElement | null>
}

export function SettingsDialog({ isSettingsOpen, setIsSettingsOpen, settingsRef }: SettingsDialogProps) {
  const setTheme = useThemeStore((state) => state.setTheme);
  const darkInputRef = useRef<HTMLInputElement | null>(null);
  const lightInputRef = useRef<HTMLInputElement | null>(null);
  const systemInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isSettingsOpen) return;
    let cancelled = false;

    async function loadUserTheme() {
      const db = await dbPromise;
      const user = await db.get("users", "local-user");
      if (cancelled) return;

      const savedTheme: Users["theme"] = user?.theme ?? "dark";
      if (darkInputRef.current) {
        darkInputRef.current.checked = savedTheme === "dark";
      }
      if (lightInputRef.current) {
        lightInputRef.current.checked = savedTheme === "light";
      }
      if (systemInputRef.current) {
        systemInputRef.current.checked = false;
      }
    }

    loadUserTheme();

    return () => {
      cancelled = true;
    };
  }, [isSettingsOpen]);

  async function handleApplyTheme() {
    let selectedTheme: Users["theme"];

    if (lightInputRef.current?.checked) {
      selectedTheme = "light";
    } else if (systemInputRef.current?.checked) {
      selectedTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } else if (darkInputRef.current?.checked) {
      selectedTheme = "dark";
    } else {
      return;
    }

    await updateUser({ theme: selectedTheme });
    setTheme(selectedTheme);
    setIsSettingsOpen(false);
  }

  return (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center bg-overlay p-3 backdrop-blur-sm sm:p-4 ${isSettingsOpen ? "flex" : "hidden"}`}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        className="dialog-animation-slide theme-card relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-accent/35 text-foreground shadow-[0_0_50px_rgba(139,92,246,0.18)] md:min-h-[460px] md:flex-row"
        ref={settingsRef}
      >
        {/* Subtle ambient glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-accent/15 blur-3xl" />

        {/* Left Sidebar */}
        <aside className="relative z-10 flex shrink-0 flex-col border-b border-divider bg-surface/80 md:w-52 md:border-r md:border-b-0">
          <div className="flex items-center justify-between px-4 py-4 md:px-5 md:pt-6 md:pb-5">
            <div className="flex items-center gap-2.5">
              <Settings className="h-5 w-5 text-accent" />
              <h2
                id="settings-dialog-title"
                className="text-sm font-semibold tracking-tight text-foreground"
              >
                Settings
              </h2>
            </div>

            <button
              type="button"
              aria-label="Close settings dialog"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-card-hover hover:text-foreground md:hidden"
              onClick={() => { setIsSettingsOpen(false) }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex px-2 pb-3 md:flex-col md:px-0 md:py-1">
            <button
              type="button"
              className="relative flex items-center gap-2.5 rounded-xl bg-accent-soft px-3 py-2.5 text-left text-xs font-medium text-foreground md:mx-2"
            >
              <span className="absolute top-1.5 bottom-1.5 -left-2 hidden w-1 rounded-r-full bg-accent shadow-[0_0_12px_rgba(139,92,246,0.9)] md:block" />
              <Palette className="h-4 w-4 shrink-0 text-accent" />
              <span>Theme</span>
            </button>
          </nav>
        </aside>

        {/* Right Content */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-between overflow-y-auto p-5 sm:p-7">
          {/* Desktop Close Button */}
          <button
            type="button"
            aria-label="Close settings dialog"
            className="absolute top-5 right-5 hidden h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-card-hover hover:text-foreground md:flex"
            onClick={() => { setIsSettingsOpen(false) }}
          >
            <X className="h-4 w-4" />
          </button>

          <div>
            {/* Section Header */}
            <div className="flex items-start gap-3">
              <Palette className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
              <div>
                <h3 className="text-base font-semibold text-foreground sm:text-lg">
                  Theme
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Choose how Cryptora looks and feels.
                </p>
              </div>
            </div>

            {/* Theme Cards */}
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Dark */}
              <label className="group flex cursor-pointer flex-col rounded-xl border border-card-border bg-surface/50 p-2.5 transition hover:border-accent/40 hover:bg-card-hover has-checked:border-accent has-checked:bg-accent-soft/50 has-checked:shadow-[0_0_24px_rgba(139,92,246,0.22)]">
                <input
                  ref={darkInputRef}
                  type="radio"
                  name="theme-option"
                  value="dark"
                  defaultChecked
                  className="sr-only"
                />

                <div className="flex h-24 w-full overflow-hidden rounded-lg border border-white/10 bg-[#0d0e1f]">
                  <div className="flex w-[26%] shrink-0 flex-col justify-center gap-2 border-r border-white/8 bg-[#12142b] px-2 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5CF6]" />
                      <span className="h-1 flex-1 rounded-full bg-white/12" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                      <span className="h-1 flex-1 rounded-full bg-white/12" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                      <span className="h-1 flex-1 rounded-full bg-white/12" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                      <span className="h-1 flex-1 rounded-full bg-white/12" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                      <span className="h-1 flex-1 rounded-full bg-white/12" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-2">
                    <div className="flex justify-end">
                      <span className="h-1 w-4 rounded-full bg-white/15" />
                    </div>
                    <div className="flex flex-1 items-end overflow-hidden rounded-md border border-white/8 bg-[#090a16] p-1">
                      <svg
                        viewBox="0 0 120 48"
                        className="h-full w-full"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="preview-dark" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6 L118 48 L2 48 Z"
                          fill="url(#preview-dark)"
                        />
                        <path
                          d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6"
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M113 6 L118 6 L118 11"
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="mt-3 mb-0.5 flex items-center justify-center gap-2">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-subtle transition group-hover:border-foreground group-has-checked:border-accent group-has-checked:bg-accent/20">
                    <span className="hidden h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(139,92,246,0.9)] group-has-checked:block" />
                  </span>
                  <span className="text-xs font-medium text-muted group-has-checked:text-foreground">Dark</span>
                </div>
              </label>

              {/* Light */}
              <label className="group flex cursor-pointer flex-col rounded-xl border border-card-border bg-surface/50 p-2.5 transition hover:border-accent/40 hover:bg-card-hover has-checked:border-accent has-checked:bg-accent-soft/50 has-checked:shadow-[0_0_24px_rgba(139,92,246,0.22)]">
                <input
                  ref={lightInputRef}
                  type="radio"
                  name="theme-option"
                  value="light"
                  className="sr-only"
                />

                <div className="flex h-24 w-full overflow-hidden rounded-lg border border-indigo-200/80 bg-[#f1f0fb]">
                  <div className="flex w-[26%] shrink-0 flex-col justify-center gap-2 border-r border-indigo-200/70 bg-[#e6e4f7] px-2 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5CF6]" />
                      <span className="h-1 flex-1 rounded-full bg-indigo-300/60" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                      <span className="h-1 flex-1 rounded-full bg-indigo-300/60" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a5b4fc]" />
                      <span className="h-1 flex-1 rounded-full bg-indigo-300/60" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a5b4fc]" />
                      <span className="h-1 flex-1 rounded-full bg-indigo-300/60" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a5b4fc]" />
                      <span className="h-1 flex-1 rounded-full bg-indigo-300/60" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-2">
                    <div className="flex justify-end">
                      <span className="h-1 w-4 rounded-full bg-indigo-300/70" />
                    </div>
                    <div className="flex flex-1 items-end overflow-hidden rounded-md border border-indigo-200/70 bg-white/85 p-1">
                      <svg
                        viewBox="0 0 120 48"
                        className="h-full w-full"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="preview-light" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6 L118 48 L2 48 Z"
                          fill="url(#preview-light)"
                        />
                        <path
                          d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6"
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M113 6 L118 6 L118 11"
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="mt-3 mb-0.5 flex items-center justify-center gap-2">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-subtle transition group-hover:border-foreground group-has-checked:border-accent group-has-checked:bg-accent/20">
                    <span className="hidden h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(139,92,246,0.9)] group-has-checked:block" />
                  </span>
                  <span className="text-xs font-medium text-muted group-has-checked:text-foreground">Light</span>
                </div>
              </label>

              {/* System */}
              <label className="group flex cursor-pointer flex-col rounded-xl border border-card-border bg-surface/50 p-2.5 transition hover:border-accent/40 hover:bg-card-hover has-checked:border-accent has-checked:bg-accent-soft/50 has-checked:shadow-[0_0_24px_rgba(139,92,246,0.22)]">
                <input
                  ref={systemInputRef}
                  type="radio"
                  name="theme-option"
                  value="system"
                  className="sr-only"
                />

                <div className="relative h-24 w-full overflow-hidden rounded-lg">
                  {/* Dark left half */}
                  <div
                    className="absolute inset-0 flex overflow-hidden rounded-lg border border-white/10 bg-[#0d0e1f]"
                    style={{ clipPath: "inset(0 50% 0 0)" }}
                  >
                    <div className="flex w-[26%] shrink-0 flex-col justify-center gap-2 border-r border-white/8 bg-[#12142b] px-2 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5CF6]" />
                        <span className="h-1 flex-1 rounded-full bg-white/12" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                        <span className="h-1 flex-1 rounded-full bg-white/12" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                        <span className="h-1 flex-1 rounded-full bg-white/12" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                        <span className="h-1 flex-1 rounded-full bg-white/12" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#334155]" />
                        <span className="h-1 flex-1 rounded-full bg-white/12" />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-2">
                      <div className="flex justify-end">
                        <span className="h-1 w-4 rounded-full bg-white/15" />
                      </div>
                      <div className="flex flex-1 items-end overflow-hidden rounded-md border border-white/8 bg-[#090a16] p-1">
                        <svg
                          viewBox="0 0 120 48"
                          className="h-full w-full"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="preview-system-dark" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6 L118 48 L2 48 Z"
                            fill="url(#preview-system-dark)"
                          />
                          <path
                            d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6"
                            fill="none"
                            stroke="#8B5CF6"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Light right half */}
                  <div
                    className="absolute inset-0 flex overflow-hidden rounded-lg border border-indigo-200/80 bg-[#f1f0fb]"
                    style={{ clipPath: "inset(0 0 0 50%)" }}
                  >
                    <div className="flex w-[26%] shrink-0 flex-col justify-center gap-2 border-r border-indigo-200/70 bg-[#e6e4f7] px-2 py-2" />
                    <div className="flex flex-1 flex-col gap-1.5 p-2">
                      <div className="flex justify-end">
                        <span className="h-1 w-4 rounded-full bg-indigo-300/70" />
                      </div>
                      <div className="flex flex-1 items-end overflow-hidden rounded-md border border-indigo-200/70 bg-white/85 p-1">
                        <svg
                          viewBox="0 0 120 48"
                          className="h-full w-full"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="preview-system-light" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6 L118 48 L2 48 Z"
                            fill="url(#preview-system-light)"
                          />
                          <path
                            d="M2 42 L20 33 L36 37 L54 24 L68 29 L88 15 L100 19 L118 6"
                            fill="none"
                            stroke="#8B5CF6"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M113 6 L118 6 L118 11"
                            fill="none"
                            stroke="#8B5CF6"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 mb-0.5 flex items-center justify-center gap-2">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-subtle transition group-hover:border-foreground group-has-checked:border-accent group-has-checked:bg-accent/20">
                    <span className="hidden h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(139,92,246,0.9)] group-has-checked:block" />
                  </span>
                  <span className="text-xs font-medium text-muted group-has-checked:text-foreground">System</span>
                </div>
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 text-xs text-muted">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-muted" />
              <span>Click Apply to save your theme preference.</span>
            </div>

            <button
              type="button"
              onClick={handleApplyTheme}
              className="cursor-pointer rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:opacity-90"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
