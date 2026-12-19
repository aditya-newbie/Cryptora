import DialogBg from "@/assets/6930f1b8-4b0f-4e90-9d11-5e301397df26.png";
import {
  ArrowRight,
  CloudUpload,
  Image as ImageIcon,
  Sparkles,
  Star,
  User,
  X,
} from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

interface BannerDialogProps {
  FEATURED_BANNERS: string[];
  bannerPreset: string;
  setBannerPreset: React.Dispatch<React.SetStateAction<string>>;
  isBannerDialogOpen: boolean;
  setIsBannerDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  ref: React.RefObject<HTMLDivElement | null>;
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
  const selectedBannerRef = useRef<string>(bannerPreset)

  function handleOptionChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedOption(event.target.value as OptionId);
  }

  function handleBannerChange(event: React.ChangeEvent<HTMLInputElement>) {
    selectedBannerRef.current = event.target.value;
    setSelectedBanner(event.target.value)
  }

  function applyBannerChange() {
    setBannerPreset(selectedBannerRef.current);
    setIsBannerDialogOpen(false)
  }

  return (
    <div
      className={` ${isBannerDialogOpen === true && "flex inset-0 z-50 fixed items-center justify-center bg-black/65 p-4 backdrop-blur-xs"}`}
      ref={ref}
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

              {/* Recommended Header Card */}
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

              {/* banner List */}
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
