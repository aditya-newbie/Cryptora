import DialogBg from "@/assets/6930f1b8-4b0f-4e90-9d11-5e301397df26.png";
import type { BannerItem } from "@/db";
import {
  ArrowRight,
  CloudUpload,
  Folder,
  Image as ImageIcon,
  Info,
  Sparkles,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import React, { useState, type ChangeEvent } from "react";
import { toast } from "sonner";

interface BannerDialogProps {
  FEATURED_BANNERS: BannerItem[];
  customBanners: BannerItem[];
  bannerPreset: string;
  onApplyBanner: (bannerId: string) => Promise<void>;
  onSaveCustomBanner: (selectedFile: File | undefined) => Promise<void>;
  onDeleteCustomBanner: (bannerId: string) => Promise<void>;
  setIsBannerDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  ref: React.RefObject<HTMLDivElement | null>;
}

interface FeaturedBannersProps {
  FEATURED_BANNERS: BannerItem[];
  selectedBanner: string;
  handleBannerChange(event: React.ChangeEvent<HTMLInputElement>): void;
}

interface MyBannersProps {
  customBanners: BannerItem[];
  selectedBanner: string;
  handleBannerChange(event: React.ChangeEvent<HTMLInputElement>): void;
  handleDeleteCustomBanner(bannerId: string): Promise<void>;
}

interface UploadCustomProps {
  isDragging: boolean;
  handleDrop(event: React.DragEvent<HTMLDivElement>): Promise<void>;
  handleDragEnter(event: React.DragEvent<HTMLDivElement>): void;
  handleDragLeave(event: React.DragEvent<HTMLDivElement>): void;
  onSaveCustomBanner(selectedFile: File | undefined): Promise<void>;
}

const OPTIONS = [
  { id: "featured", name: "Featured", icon: Star },
  { id: "my-banners", name: "My Banners", icon: User },
  { id: "upload-custom", name: "Upload Custom", icon: CloudUpload },
] as const;

type OptionId = (typeof OPTIONS)[number]["id"];

export default function BannerDialog({
  FEATURED_BANNERS,
  customBanners,
  bannerPreset,
  onApplyBanner,
  onSaveCustomBanner,
  onDeleteCustomBanner,
  setIsBannerDialogOpen,
  ref,
}: BannerDialogProps) {
  const [selectedOption, setSelectedOption] = useState<OptionId>("featured");
  const [selectedBanner, setSelectedBanner] = useState(bannerPreset);
  const [isDragging, setIsDragging] = useState(false);

  const allBanners = [...FEATURED_BANNERS, ...customBanners];
  const selectedBannerUrl =
    allBanners.find((banner) => banner.id === selectedBanner)?.url ??
    FEATURED_BANNERS[0]?.url;

  function handleOptionChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedOption(event.target.value as OptionId);
  }

  function handleBannerChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSelectedBanner(event.target.value);
  }

  async function applyBannerChange() {
    await onApplyBanner(selectedBanner);
    setIsBannerDialogOpen(false);
  }

  function handleDragEnter(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }

  async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];

    try {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        throw new Error("Please select an image");
      }
      if (file.size > 1024 * 1024 * 5) {
        throw new Error("Image must be smaller then 5 MB");
      }

      await onSaveCustomBanner(file);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  }

  async function handleDeleteCustomBanner(bannerId: string) {
    await onDeleteCustomBanner(bannerId);
    if (selectedBanner === bannerId) {
      setSelectedBanner(
        bannerPreset === bannerId ? FEATURED_BANNERS[0].id : bannerPreset
      );
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-2 backdrop-blur-xs sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="banner-dialog-title"
        className="dialog-animation-slide relative mx-auto flex max-h-[85dvh] w-[60vw] max-w-3xl flex-col overflow-hidden rounded-2xl border border-accent/50 bg-[#0d0e1f] p-3 text-white shadow-[0_0_50px_rgba(139,92,246,0.2)] sm:max-h-[calc(100dvh-2rem)] sm:w-full sm:p-6"
        ref={ref}
      >
        <img
          src={DialogBg}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 sm:items-start sm:gap-4">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/50 bg-accent/20 text-accent shadow-[0_0_16px_rgba(139,92,246,0.25)] sm:h-11 sm:w-11 sm:rounded-xl">
                <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <h2 id="banner-dialog-title" className="truncate text-sm font-semibold leading-tight sm:text-lg">
                  Select Banner
                </h2>
                <p className="mt-0.5 hidden truncate text-xs text-slate-300/80 sm:block">
                  Choose a banner for your portfolio profile
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close banner dialog"
              onClick={() => setIsBannerDialogOpen(false)}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white sm:h-8 sm:w-8"
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>

          {/* Main Content (scrollable on mobile, 2-col on md+) */}
          <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto scrollbar-hide sm:mt-4 sm:gap-4 md:mt-5 md:grid md:grid-cols-[1.55fr_1fr] md:overflow-visible">
            {/* Left Column: Tabs + Banner List */}
            <div className="flex min-w-0 flex-col gap-2.5 sm:gap-3">
              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
                {OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isActive = selectedOption === option.id;

                  return (
                    <label
                      key={option.id}
                      className={`inline-flex cursor-pointer flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1 py-1.5 text-[10px] font-medium transition sm:flex-row sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${isActive
                        ? "bg-accent text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]"
                        : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                      <input
                        name="option-tab"
                        type="radio"
                        value={option.id}
                        checked={isActive}
                        onChange={handleOptionChange}
                        className="sr-only"
                      />
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {option.id === "my-banners" ? (
                          <>
                            <span className="sm:hidden">Saved</span>
                            <span className="hidden sm:inline">{option.name}</span>
                          </>
                        ) : option.id === "upload-custom" ? (
                          <>
                            <span className="sm:hidden">Upload</span>
                            <span className="hidden sm:inline">{option.name}</span>
                          </>
                        ) : (
                          option.name
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Banner List */}
              {selectedOption === "featured" && (
                <FeaturedBanners
                  FEATURED_BANNERS={FEATURED_BANNERS}
                  selectedBanner={selectedBanner}
                  handleBannerChange={handleBannerChange}
                />
              )}

              {selectedOption === "my-banners" && (
                <MyBanners
                  customBanners={customBanners}
                  selectedBanner={selectedBanner}
                  handleBannerChange={handleBannerChange}
                  handleDeleteCustomBanner={handleDeleteCustomBanner}
                />
              )}

              {selectedOption === "upload-custom" && (
                <UploadCustom
                  isDragging={isDragging}
                  handleDrop={handleDrop}
                  handleDragEnter={handleDragEnter}
                  handleDragLeave={handleDragLeave}
                  onSaveCustomBanner={onSaveCustomBanner}
                />
              )}
            </div>

            {/* Right Column: Preview + Actions (desktop md+) */}
            <div className="hidden min-w-0 flex-col justify-between gap-4 border-l border-white/10 pl-5 md:flex">
              <div className="rounded-xl border border-accent/30 bg-white/5 p-3">
                <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg">
                  <img
                    className="absolute inset-0 h-full w-full object-cover object-right"
                    src={selectedBannerUrl}
                    alt=""
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-white">Banner Preview</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
                  This is how your banner will look on your portfolio.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsBannerDialogOpen(false)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:opacity-90"
                  onClick={applyBannerChange}
                >
                  <span>Apply Banner</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Pinned Footer Actions (mobile < md) */}
          <div className="mt-3 flex shrink-0 flex-col-reverse gap-2 border-t border-white/10 pt-3 sm:mt-4 sm:flex-row sm:items-center sm:gap-2.5 md:hidden">
            <button
              type="button"
              onClick={() => setIsBannerDialogOpen(false)}
              className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white sm:flex-1 sm:px-4 sm:py-2.5"
            >
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:opacity-90 sm:flex-1 sm:px-4 sm:py-2.5"
              onClick={applyBannerChange}
            >
              <span>Apply Banner</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedBanners({
  FEATURED_BANNERS,
  selectedBanner,
  handleBannerChange,
}: FeaturedBannersProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-white/5 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-white">Recommended</p>
            <p className="truncate text-[11px] text-slate-400">
              A popular choice among Cryptora users
            </p>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2 pr-1 h-20 overflow-auto scrollbar-thin scrollbar-thumb-[#391294] md:h-44">
        {FEATURED_BANNERS.map((banner) => {
          return (
            <label
              key={banner.id}
              className={`relative flex h-15 w-full shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border ${selectedBanner === banner.id
                ? "border-accent/90"
                : "border-card/90"
                }`}
            >
              <img
                src={banner.url}
                className="absolute inset-0 h-full w-full object-cover object-right"
              />
              <input
                type="radio"
                name="featured-banner"
                className="hidden"
                value={banner.id}
                checked={selectedBanner === banner.id}
                onChange={handleBannerChange}
              />
            </label>
          );
        })}
      </div>
    </>
  );
}

function MyBanners({
  customBanners,
  selectedBanner,
  handleBannerChange,
  handleDeleteCustomBanner,
}: MyBannersProps) {
  return (
    <div className="flex w-full flex-col gap-2 pr-1 h-20 overflow-auto scrollbar-thin scrollbar-thumb-[#391294] md:h-44">
      {customBanners.map((banner) => {
        return (
          <div key={banner.id} className="relative h-15 w-full shrink-0">
            <label
              className={`relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border ${selectedBanner === banner.id
                ? "border-accent/90"
                : "border-card/90"
                }`}
            >
              <img
                src={banner.url}
                className="absolute inset-0 h-full w-full object-cover object-right"
              />
              <input
                type="radio"
                name="custom-banner"
                className="hidden"
                value={banner.id}
                checked={selectedBanner === banner.id}
                onChange={handleBannerChange}
              />
            </label>
            <button
              type="button"
              aria-label="Delete banner"
              onClick={() => handleDeleteCustomBanner(banner.id)}
              className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg bg-black/40 text-slate-200 transition hover:bg-black/60 hover:text-accent"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function UploadCustom({
  isDragging,
  handleDrop,
  handleDragEnter,
  handleDragLeave,
  onSaveCustomBanner,
}: UploadCustomProps) {
  return (
    <div
      onDrop={handleDrop}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(e) => e.preventDefault()}
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-3 py-4 text-center transition-all duration-200 sm:px-4 sm:py-5 ${isDragging
        ? "scale-[1.02] border-accent bg-accent/15 shadow-[0_0_25px_rgba(139,92,246,0.35)]"
        : "border-accent/50 bg-white/[0.03]"
        }`}
    >
      <CloudUpload
        className={`h-9 w-9 transition-all duration-200 ${isDragging ? "-translate-y-1 scale-110 text-accent" : "text-indigo-400"
          }`}
      />
      <p className="mt-2 text-sm font-medium text-white">
        Drag and drop an image here
      </p>
      <p className="mt-1 text-xs text-slate-400">or</p>

      <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-accent/40 bg-accent/15 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-accent/25">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            onSaveCustomBanner(e.target.files?.[0]);
          }}
        />
        <Folder className="h-3.5 w-3.5 text-slate-200" />
        <span>Choose File</span>
      </label>

      <div className="mt-3 flex w-full items-center gap-2 text-[11px] text-slate-300/80">
        <span className="h-px flex-1 bg-white/10" />
        <span className="inline-flex items-center justify-center gap-1 text-center">
          <span>Recommended aspect ratio: 8:1</span>
          <Info className="h-3 w-3 shrink-0 text-slate-400" />
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <p className="mt-1 text-[11px] text-slate-400">
        Supports JPG, PNG, WebP • Max size: 5 MB
      </p>
    </div>
  );
}
