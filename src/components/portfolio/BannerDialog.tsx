import DialogBg from "@/assets/6930f1b8-4b0f-4e90-9d11-5e301397df26.png";
import { dbPromise } from "@/db";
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
import React, { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

interface BannerDialogProps {
  FEATURED_BANNERS: string[];
  bannerPreset: string;
  setBannerPreset: React.Dispatch<React.SetStateAction<string>>;
  isBannerDialogOpen: boolean;
  setIsBannerDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  ref: React.RefObject<HTMLDivElement | null>;
}

interface FeacturedBannersProps {
  FEATURED_BANNERS: string[],
  selectedBanner: string,
  handleBannerChange(event: React.ChangeEvent<HTMLInputElement>): void;
}

interface NormalizedCustomBanner {
  id: string;
  url: string;
}

interface MyBannersProps {
  customBanners: NormalizedCustomBanner[];
  selectedBanner: string;
  handleBannerChange(event: React.ChangeEvent<HTMLInputElement>): void;
  handleDeleteCustomBanner(bannerId: string): Promise<void>;
}

interface UploadCustomProps {
  isDragging: boolean;
  handleDrop(event: React.DragEvent<HTMLDivElement>): Promise<void>;
  handleDragEnter(event: React.DragEvent<HTMLDivElement>): void;
  handleDragLeave(event: React.DragEvent<HTMLDivElement>): void;
  saveBanner(selectedFile: File | undefined): Promise<void>;
}

const OPTIONS = [
  { id: "featured", name: "Featured", icon: Star },
  { id: "my-banners", name: "My Banners", icon: User },
  { id: "upload-custom", name: "Upload Custom", icon: CloudUpload },
] as const;

type OptionId = (typeof OPTIONS)[number]["id"];

export default function BannerDialog({
  FEATURED_BANNERS,
  bannerPreset,
  setBannerPreset,
  isBannerDialogOpen,
  setIsBannerDialogOpen,
  ref,
}: BannerDialogProps) {
  const [selectedOption, setSelectedOption] = useState<OptionId>("featured");
  const [selectedBanner, setSelectedBanner] = useState(bannerPreset)
  const [customBanners, setCustomBanners] = useState<NormalizedCustomBanner[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    async function getCustomBanners() {
      const db = await dbPromise;
      const savedCustomBanners = await db.get('customBanners', 'local-user');
      const normalizedCustomBanners = (savedCustomBanners?.banners ?? []).map((banner) => ({
        id: banner.id,
        url: URL.createObjectURL(banner.blob),
      }));
      setCustomBanners(normalizedCustomBanners);
    }
    getCustomBanners()
  }, [])


  function handleOptionChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedOption(event.target.value as OptionId);
  }

  function handleBannerChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSelectedBanner(event.target.value)
  }

  function applyBannerChange() {
    setBannerPreset(selectedBanner);
    setIsBannerDialogOpen(false)
  }

  async function saveBanner(selectedFile: File | undefined) {
    if (!selectedFile) return;
    const db = await dbPromise;
    const savedBanners = await db.get("customBanners", "local-user");
    const id = "banner-" + crypto.randomUUID();
    const url = URL.createObjectURL(selectedFile);
    const newEntry = { id, blob: selectedFile };
    const nextSavedBanners = savedBanners ? [...savedBanners.banners, newEntry] : [newEntry];

    await db.put("customBanners", {
      key: "local-user",
      banners: nextSavedBanners,
      selectedBanner: savedBanners?.selectedBanner ?? selectedBanner,
    });

    setCustomBanners((prev) => [...prev, { id, url }]);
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
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image')
      }
      if (file.size > 1024 * 1024 * 5) {
        throw new Error("Image must be smaller then 5 MB")
      }

      await saveBanner(file)

    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
      } else { toast.error("Something went wrong") }
    }
  }

  async function handleDeleteCustomBanner(bannerId: string) {
    const db = await dbPromise;
    const savedBanners = await db.get("customBanners", "local-user");
    if (!savedBanners) return;

    const newSavedBanners = savedBanners.banners.filter((banner) => banner.id !== bannerId);
    await db.put("customBanners", {
      key: "local-user",
      banners: newSavedBanners,
      selectedBanner: savedBanners.selectedBanner === bannerId ? bannerPreset : savedBanners.selectedBanner,
    });

    const removed = customBanners.find((banner) => banner.id === bannerId);
    if (removed) {
      URL.revokeObjectURL(removed.url);
      if (selectedBanner === removed.url) {
        setSelectedBanner(bannerPreset);
      }
    }

    const newCustomBanners = customBanners.filter((banner) => banner.id !== bannerId);
    setCustomBanners(newCustomBanners);
  }

  return (
    <div
      className={` ${isBannerDialogOpen === true && "flex inset-0 z-50 fixed items-center justify-center bg-black/65 p-4 backdrop-blur-xs"}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="banner-dialog-title"
        className={`${isBannerDialogOpen === true
          ? "relative w-full max-w-3xl overflow-hidden rounded-2xl border border-accent/50 bg-[#0d0e1f] p-5 text-white shadow-[0_0_50px_rgba(139,92,246,0.2)] sm:p-6 "
          : "hidden"
          }`}
        ref={ref}
      >
        <img
          src={DialogBg}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/50 bg-accent/20 text-accent shadow-[0_0_16px_rgba(139,92,246,0.25)]">
                <ImageIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 id="banner-dialog-title" className="text-lg font-semibold leading-tight">
                  Select Banner
                </h2>
                <p className="mt-0.5 text-xs text-slate-300/80">
                  Choose a banner for your portfolio profile
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close banner dialog"
              onClick={() => setIsBannerDialogOpen(false)}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Main Content */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-[1.55fr_1fr]">
            {/* Left Column */}
            <div className="flex min-w-0 flex-col gap-3">
              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isActive = selectedOption === option.id;

                  return (
                    <label
                      key={option.id}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${isActive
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
                      <Icon className="h-3.5 w-3.5" />
                      <span>{option.name}</span>
                    </label>
                  );
                })}
              </div>



              {/* banner List */}
              {selectedOption === "featured" && (
                <FeaturedBanners
                  FEATURED_BANNERS={FEATURED_BANNERS}
                  selectedBanner={selectedBanner}
                  handleBannerChange={handleBannerChange}
                />
              )}

              {selectedOption === "my-banners" && (<MyBanners
                customBanners={customBanners}
                selectedBanner={selectedBanner}
                handleBannerChange={handleBannerChange}
                handleDeleteCustomBanner={handleDeleteCustomBanner}
              />)}

              {selectedOption === "upload-custom" && (
                <UploadCustom
                  isDragging={isDragging}
                  handleDrop={handleDrop}
                  handleDragEnter={handleDragEnter}
                  handleDragLeave={handleDragLeave}
                  saveBanner={saveBanner}
                />
              )}
            </div>

            {/* Right Column: Preview + Actions */}
            <div className="flex min-w-0 flex-col justify-between gap-4 border-t border-white/10 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
              <div className="rounded-xl border border-accent/30 bg-white/5 p-3">
                <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg">
                  <img className="absolute inset-0 h-full w-full object-cover object-right" src={selectedBanner} alt="" />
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] transition hover:opacity-90 text-nowrap"
                  onClick={applyBannerChange}
                >
                  <span>Apply Banner</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function FeaturedBanners({ FEATURED_BANNERS, selectedBanner, handleBannerChange }: FeacturedBannersProps) {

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
        <span className="shrink-0 rounded-lg border border-accent/30 bg-accent/15 px-2.5 py-1 text-[11px] font-medium text-slate-200">
          8:1 Ratio
        </span>
      </div>

      <div className="flex h-40 w-full flex-col gap-2 overflow-auto pr-1 scrollbar-thin scrollbar-thumb-[#391294]">
        {FEATURED_BANNERS.map(banner => {
          return (
            <label key={banner} className={`relative flex h-15 w-full shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border ${selectedBanner === banner
              ? 'border-accent/90'
              : 'border-card/90'
              }`}
            >
              <img src={banner} className="absolute inset-0 h-full w-full object-cover object-right" />
              <input
                type="radio"
                name="featured-banner"
                className="hidden"
                value={banner}
                checked={selectedBanner === banner}
                onChange={handleBannerChange} />
            </label>

          )
        })}
      </div>

    </>
  )
}

function MyBanners({
  customBanners,
  selectedBanner,
  handleBannerChange,
  handleDeleteCustomBanner,
}: MyBannersProps) {
  return (
    <div className="flex h-40 w-full flex-col gap-2 overflow-auto pr-1 scrollbar-thin scrollbar-thumb-[#391294]">
      {customBanners.map((banner) => {
        return (
          <div key={banner.id} className="relative h-15 w-full shrink-0">
            <label
              className={`relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border ${
                selectedBanner === banner.url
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
                value={banner.url}
                checked={selectedBanner === banner.url}
                onChange={handleBannerChange}
              />
            </label>
            <button
              type="button"
              aria-label="Delete banner"
              onClick={() => handleDeleteCustomBanner(banner.id)}
              className="absolute left-4 top-3 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-transparent text-slate-300 transition hover:text-accent"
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
  saveBanner,
}: UploadCustomProps) {
  return (
    <div
      onDrop={handleDrop}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(e) => e.preventDefault()}
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-all duration-200 ${isDragging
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
            saveBanner(e.target.files?.[0]);
          }}
        />
        <Folder className="h-3.5 w-3.5 text-slate-200" />
        <span>Choose File</span>
      </label>

      <div className="mt-3 flex w-full items-center gap-2 text-[11px] text-slate-300/80">
        <span className="h-px flex-1 bg-white/10" />
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>Recommended aspect ratio: 8:1</span>
          <Info className="h-3 w-3 text-slate-400" />
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <p className="mt-1 text-[11px] text-slate-400">
        Supports JPG, PNG, WebP • Max size: 5 MB
      </p>
    </div>
  );
}
