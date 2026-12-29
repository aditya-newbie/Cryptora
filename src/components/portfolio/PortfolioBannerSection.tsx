import { dbPromise } from "@/db";
import type { BannerItem, PortfolioSnapshot } from "@/db/type";
import BannerDialog from "./BannerDialog";
import PortfolioValueBanner from "./PortfolioValueBanner";
import { useEffect, useRef, useState } from "react";
import { useEventListener } from "@/hooks/useEventListener";

const FEATURED_BANNERS: BannerItem[] = [
  { id: "featured-1", url: "/Banners/banner1.jpg" },
  { id: "featured-2", url: "/Banners/banner2.jpg" },
  { id: "featured-3", url: "/Banners/banner3.jpg" },
  { id: "featured-4", url: "/Banners/banner4.jpg" },
  { id: "featured-5", url: "/Banners/banner5.jpg" },
  { id: "featured-6", url: "/Banners/banner6.jpg" },
  { id: "featured-7", url: "/Banners/banner-light-1.jpeg" },
];


interface PortfolioBannerSectionProps {
  totalValue: number;
  portfolioSnapshots: PortfolioSnapshot[];
  now: number;
}


export default function PortfolioBannerSection({
  totalValue,
  portfolioSnapshots,
  now,
}: PortfolioBannerSectionProps) {


  const [bannerPreset, setBannerPreset] = useState<string>(FEATURED_BANNERS[0].id);
  const [customBanners, setCustomBanners] = useState<BannerItem[]>([]);
  const [isBannerDialogOpen, setIsBannerDialogOpen] = useState(false);
  const bannerDialogRef = useRef<HTMLDivElement | null>(null)
  const createdUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    const urls = createdUrlsRef.current;

    async function loadBanners() {
      const db = await dbPromise;
      const savedBanners = await db.get("banners", "local-user");
      if (cancelled) return;

      const loadedCustomBanners: BannerItem[] = (savedBanners?.banners ?? []).map((banner) => {
        const url = URL.createObjectURL(banner.blob);
        urls.add(url);
        return {
          id: banner.id,
          url,
        };
      });
      setCustomBanners(loadedCustomBanners);

      const storedPreset = savedBanners?.bannerPreset;
      const matchedFeatured = FEATURED_BANNERS.find(
        (banner) => banner.id === storedPreset || banner.url === storedPreset
      );
      const matchedCustom = loadedCustomBanners.find(
        (banner) => banner.id === storedPreset
      );
      const resolvedPresetId =
        matchedFeatured?.id ?? matchedCustom?.id ?? FEATURED_BANNERS[0].id;

      setBannerPreset(resolvedPresetId);

      if (savedBanners && savedBanners.bannerPreset !== resolvedPresetId) {
        await db.put("banners", {
          ...savedBanners,
          bannerPreset: resolvedPresetId,
        });
      }
    }

    loadBanners();

    return () => {
      cancelled = true;
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, [])


  useEventListener("mousedown", (event) => {
    if (!isBannerDialogOpen) return;
    if (!bannerDialogRef.current?.contains(event.target as Node)) {
      setIsBannerDialogOpen(false)
    }
  })

  async function handleApplyBannerPreset(nextBannerId: string) {
    const db = await dbPromise;
    const savedBanners = await db.get("banners", "local-user");

    await db.put("banners", {
      key: "local-user",
      bannerPreset: nextBannerId,
      banners: savedBanners?.banners ?? [],
    });

    setBannerPreset(nextBannerId);
  }

  async function handleSaveCustomBanner(selectedFile: File | undefined) {
    if (!selectedFile) return;
    const db = await dbPromise;
    const savedBanners = await db.get("banners", "local-user");
    const id = "banner-" + crypto.randomUUID();
    const newEntry = { id, blob: selectedFile };
    const nextSavedBanners = savedBanners ? [...savedBanners.banners, newEntry] : [newEntry];

    await db.put("banners", {
      key: "local-user",
      banners: nextSavedBanners,
      bannerPreset: savedBanners?.bannerPreset ?? bannerPreset,
    });

    const url = URL.createObjectURL(selectedFile);
    createdUrlsRef.current.add(url);
    setCustomBanners((prev) => [...prev, { id, url }]);
  }

  async function handleDeleteCustomBanner(bannerId: string) {
    const db = await dbPromise;
    const savedBanners = await db.get("banners", "local-user");
    if (!savedBanners) return;

    const newSavedBanners = savedBanners.banners.filter((banner) => banner.id !== bannerId);
    const isActivePreset = savedBanners.bannerPreset === bannerId;
    const nextBannerPreset = isActivePreset
      ? FEATURED_BANNERS[0].id
      : savedBanners.bannerPreset;

    await db.put("banners", {
      key: "local-user",
      banners: newSavedBanners,
      bannerPreset: nextBannerPreset,
    });

    if (isActivePreset || bannerPreset === bannerId) {
      setBannerPreset(FEATURED_BANNERS[0].id);
    }

    const removed = customBanners.find((banner) => banner.id === bannerId);
    setCustomBanners((prev) => prev.filter((banner) => banner.id !== bannerId));

    if (removed) {
      URL.revokeObjectURL(removed.url);
      createdUrlsRef.current.delete(removed.url);
    }
  }


  const allBanners = [...FEATURED_BANNERS, ...customBanners];

  return (
    <>
      {isBannerDialogOpen && (
        <BannerDialog
          FEATURED_BANNERS={FEATURED_BANNERS}
          customBanners={customBanners}
          bannerPreset={bannerPreset}
          onApplyBanner={handleApplyBannerPreset}
          onSaveCustomBanner={handleSaveCustomBanner}
          onDeleteCustomBanner={handleDeleteCustomBanner}
          setIsBannerDialogOpen={setIsBannerDialogOpen}
          ref={bannerDialogRef}
        />)}


      <PortfolioValueBanner
        totalValue={totalValue}
        portfolioSnapshots={portfolioSnapshots}
        now={now}
        bannerPreset={bannerPreset}
        banners={allBanners}
        setIsBannerDialogOpen={setIsBannerDialogOpen}
      />
    </>
  )
}