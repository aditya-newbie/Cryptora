import { dbPromise, type BannerItem, type PortfolioSnapshot, type Holding, type Transaction, type portfolioPerformance } from "@/db";
import { capitalise, formatNumber, formatSignedNumber } from "@/utils/format";
import dayjs from "dayjs";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Clock,
  Coins,
  Layers,
  MoreHorizontal,
  MoveRight,
  TrendingUp,
} from "lucide-react";
import PortfolioValueBanner from "@/components/portfolio/PortfolioValueBanner";
import PerformanceChart from "@/components/portfolio/PerformanceChart";
import { useEffect, useRef, useState } from "react";
import BannerDialog from "@/components/portfolio/BannerDialog";
import { useEventListener } from "@/hooks/useEventListener";
import { getAllocations, getCurrentPriceByAddress } from "@/utils/calc";
import { useMarketStore } from "@/stores/market-store";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

const ALLOCATION_COLORS = ["#8B5CF6", "#F59E0B", "#38BDF8", "#F472B6", "#6B7280"];

const FEATURED_BANNERS: BannerItem[] = [
  { id: "featured-1", url: "/Banners/banner1.jpg" },
  { id: "featured-2", url: "/Banners/banner2.jpg" },
  { id: "featured-3", url: "/Banners/banner3.jpg" },
  { id: "featured-4", url: "/Banners/banner4.jpg" },
  { id: "featured-5", url: "/Banners/banner5.jpg" },
  { id: "featured-6", url: "/Banners/banner6.jpg" },
];

export default function Portfolio() {

  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [portfolioSnapshots, setPortfolioSnapshots] = useState<PortfolioSnapshot[]>([])
  const [portforlioPerformance, setPortfolioPerformance] = useState<portfolioPerformance | undefined>()
  const [now, setNow] = useState(() => Date.now())
  const [bannerPreset, setBannerPreset] = useState<string>(FEATURED_BANNERS[0].id);
  const [customBanners, setCustomBanners] = useState<BannerItem[]>([]);
  const [isBannerDialogOpen, setIsBannerDialogOpen] = useState(false)
  const bannerDialogRef = useRef<HTMLDivElement | null>(null)
  const createdUrlsRef = useRef<Set<string>>(new Set());
  const coinsMap = useMarketStore(state => state.coinsMap);
  const marketData = useMarketStore(state => state.data);

  const [hasPerformanceLoaded, setHasPerformanceLoaded] = useState(false)
  const [hasHoldingLoaded, setHasHoldingLoaded] = useState(false)
  const [hasSnapshotsLoaded, setHasSnapshotsLoaded] = useState(false)

  const totalValue = holdings.reduce((accum, holding) => {
    const currentPrice = getCurrentPriceByAddress(holding.tokenAddress, coinsMap, marketData);
    if (!currentPrice) return accum;
    return accum + holding.amount * currentPrice;
  }, 0);

  useEffect(() => {
    async function loadPortfolioPerformance() {
      const db = await dbPromise;
      const savedPortfolioPerformance = await db.get("portfolioPerformance", "local-user")
      setPortfolioPerformance(savedPortfolioPerformance)
      setHasPerformanceLoaded(true)
    }
    loadPortfolioPerformance()
  }, [])

  useEffect(() => {
    let cancelled = false;
    const ONE_HOUR_MS = 1000 * 60 * 60;

    async function savePorfolioPerformance() {
      if (!hasHoldingLoaded || !hasPerformanceLoaded || !hasSnapshotsLoaded) return;
      if (holdings.length > 0 && (coinsMap.size === 0 || marketData.length === 0)) return;

      const currentNow = Date.now();
      const snapshot1hAgo = portfolioSnapshots.findLast(
        (snap) => snap.timestamp <= currentNow - ONE_HOUR_MS
      );
      const change1hValue = snapshot1hAgo ? totalValue - snapshot1hAgo.value : totalValue;
      const change1hPercent = snapshot1hAgo
        ? snapshot1hAgo.value > 0
          ? (change1hValue / snapshot1hAgo.value) * 100
          : 0
        : totalValue > 0
          ? 100
          : 0;

      const db = await dbPromise;
      const tx = db.transaction("portfolioPerformance", "readwrite");
      const existing = await tx.store.get("local-user");
      const lastTimestamp = existing?.changePercent.at(-1)?.timestamp;

      if (!existing || !lastTimestamp) {
        const nextPerformance: portfolioPerformance = {
          key: "local-user",
          changePercent: [{ timestamp: currentNow, value: change1hPercent }],
        };
        await tx.store.put(nextPerformance);
        await tx.done;
        if (!cancelled) setPortfolioPerformance(nextPerformance);
        return;
      }

      if (lastTimestamp <= currentNow - ONE_HOUR_MS) {
        const nextPerformance: portfolioPerformance = {
          ...existing,
          changePercent: [
            ...existing.changePercent,
            { timestamp: currentNow, value: change1hPercent },
          ],
        };
        await tx.store.put(nextPerformance);
        await tx.done;
        if (!cancelled) setPortfolioPerformance(nextPerformance);
        return;
      }

      await tx.done;
    }

    savePorfolioPerformance();
    return () => {
      cancelled = true;
    };
  }, [
    portfolioSnapshots,
    totalValue,
    holdings.length,
    coinsMap.size,
    marketData.length,
    hasHoldingLoaded,
    hasPerformanceLoaded,
    hasSnapshotsLoaded,
  ]);

  useEffect(() => {

    async function getPortfolioSnapshots() {
      const db = await dbPromise;
      const portfolio = await db.get("portfolioSnapshots", "local-user")
      setPortfolioSnapshots(portfolio ?? []);
      setNow(Date.now());
      setHasSnapshotsLoaded(true)
    }
    async function getHodings() {
      const db = await dbPromise;
      const holdings = await db.getAll("holdings")
      setHoldings(holdings)
      setHasHoldingLoaded(true)
    }
    async function getTransactions() {
      const db = await dbPromise;
      const transaction = await db.getAll("transaction")
      setTransactions(transaction);
    }
    getPortfolioSnapshots();
    getHodings();
    getTransactions();
  }, [])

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

  useEventListener("mousedown", (event) => {
    if (!isBannerDialogOpen) return;
    if (!bannerDialogRef.current?.contains(event.target as Node)) {
      setIsBannerDialogOpen(false)
    }
  })



  function getformatedCurrentPriceByAddress(address: string): string {
    const currentPrice = getCurrentPriceByAddress(address, coinsMap, marketData)
    if (!currentPrice) return "N/A";
    return `₹${currentPrice.toFixed(3)}`
  }

  function getTotalValue(address: string, amount: number): string {
    const currentPrice = getCurrentPriceByAddress(address, coinsMap, marketData)
    if (!currentPrice) return "N/A";
    return `₹${formatNumber(currentPrice * amount)}`
  }

  function getPNL(holding: Holding) {
    const avgPrice = holding.avgPrice;
    const currentPrice = getCurrentPriceByAddress(holding.tokenAddress, coinsMap, marketData);
    if (!currentPrice || !avgPrice) return { formatedPnlPercent: "N/A", pnlClass: "" };
    const pnlPercent = ((currentPrice - avgPrice) / avgPrice) * 100
    return {
      formatedPnlPercent: `${formatSignedNumber(pnlPercent) ?? "0"}%`,
      pnlClass: pnlPercent >= 0 ? "text-gain" : "text-loss"
    }
  }

  function getTxBadge(type: Transaction["type"]): string {
    if (type === "buy") {
      return "bg-gain/15 text-gain";
    } else if (type === "sell") {
      return "bg-loss/15 text-loss";
    } else {
      return "bg-accent/15 text-accent";
    }
  }

  function getTxSubtitle(tx: Transaction): string {
    if (tx.type === "buy") {
      return `${formatNumber(tx.tokenAmount) ?? tx.tokenAmount} ${tx.tokenSymbol.toUpperCase()} • via INR`;
    }
    if (tx.type === "sell") {
      return `${formatNumber(tx.tokenAmount) ?? tx.tokenAmount} ${tx.tokenSymbol.toUpperCase()}`;
    }
    if (tx.kind === "Buy") {
      return `${formatNumber(tx.quoteAmount) ?? tx.quoteAmount} ${tx.quoteTokenSymbol.toUpperCase()}`;
    }
    return `${formatNumber(tx.tokenAmount) ?? tx.tokenAmount} ${tx.tokenSymbol.toUpperCase()}`;
  }

  function getTxAmount(tx: Transaction): { text: string; className: string } {
    if (tx.type === "buy") {
      return { text: `₹${formatNumber(tx.inrAmount) ?? tx.inrAmount}`, className: "text-gain" };
    }
    if (tx.type === "sell") {
      return { text: `₹${formatNumber(tx.inrAmount) ?? tx.inrAmount}`, className: "text-loss" };
    }
    const priceInr = getCurrentPriceByAddress(tx.tokenAddress, coinsMap, marketData);
    const inrTotal = priceInr ? priceInr * tx.tokenAmount : null;
    return {
      text: inrTotal
        ? `₹${formatNumber(inrTotal) ?? inrTotal}`
        : `${formatNumber(tx.quoteAmount) ?? tx.quoteAmount} ${tx.quoteTokenSymbol.toUpperCase()}`,
      className: "text-white",
    };
  }

  const allBanners = [...FEATURED_BANNERS, ...customBanners];

  const snapshot24hAgo = portfolioSnapshots.findLast(
    (snapshot) => snapshot.timestamp <= now - 1000 * 60 * 60 * 24,
  );
  const change24hValue = snapshot24hAgo ? totalValue - snapshot24hAgo.value : totalValue;
  const change24hPercent = snapshot24hAgo
    ? snapshot24hAgo.value > 0
      ? (change24hValue / snapshot24hAgo.value) * 100
      : 0
    : totalValue > 0
      ? 100
      : 0;

  const invested = holdings.reduce((accum, holding) => {
    const currentPrice = getCurrentPriceByAddress(holding.tokenAddress, coinsMap, marketData);
    if (!currentPrice) return accum;
    return accum + (holding.avgPrice * holding.amount)
  }, 0)

  const sortedTransactions = [...transactions].sort((a, b) => b.timestamp - a.timestamp);
  const unrealizedPNLValue = totalValue - invested;
  const unrealizedPNL = {
    value: unrealizedPNLValue,
    percent:
      invested === 0
        ? "N/A"
        : `${formatSignedNumber(Number(((unrealizedPNLValue / invested) * 100).toFixed(2)))}%`,
    isPositive: unrealizedPNLValue >= 0,
  };

  const change24h = {
    value: `₹${formatSignedNumber(change24hValue) ?? 0}`,
    percent: `${formatSignedNumber(change24hPercent) ?? "0.00"}%`,
    isPositive: !snapshot24hAgo || change24hValue >= 0,
  };

  const allocations = getAllocations(holdings, totalValue);
  const allocationList = Array.from(allocations, ([id, asset], index) => ({
    id,
    ...asset,
    color: id === "others" ? "#6B7280" : (ALLOCATION_COLORS[index] ?? "#6B7280"),
  }));

  return (
    <main className="font-body min-h-screen bg-canvas px-3 py-4 text-white sm:px-6 relative">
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
        />
      )}
      <div className="mx-auto max-w-350 space-y-4">
        <PortfolioValueBanner
          totalValue={totalValue}
          portfolioSnapshots={portfolioSnapshots}
          now={now}
          bannerPreset={bannerPreset}
          banners={allBanners}
          setIsBannerDialogOpen={setIsBannerDialogOpen}
        />

        {/* Main Content Grid */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Left Column */}
          <div className="flex flex-col gap-4">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[0.85fr_1.15fr_1.15fr_0.85fr]">
              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Coins className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Invested</p>
                  <p className="mt-0.5 truncate text-base font-bold tabular-nums text-white sm:text-lg">
                    ₹{formatNumber(invested)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Unrealized P&amp;L</p>
                  <p className={`mt-0.5 truncate text-sm font-bold tabular-nums sm:text-base ${unrealizedPNL.isPositive ? "text-gain" : "text-loss"}`}>
                    ₹{formatNumber(unrealizedPNL.value)} <span className="text-xs font-semibold">({unrealizedPNL.percent})</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">24h P&amp;L</p>
                  <p className={`mt-0.5 truncate text-sm font-bold tabular-nums sm:text-base ${change24h.isPositive ? "text-gain" : "text-loss"}`}>
                    {change24h.value} <span className="text-xs font-semibold">({change24h.percent})</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Layers className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Holdings</p>
                  <p className="mt-0.5 text-base font-bold tabular-nums text-white sm:text-lg">
                    {holdings.length} Assets
                  </p>
                </div>
              </div>
            </div>

            {/* Allocation & Performance Row */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Allocation Card */}
              <div className="rounded-2xl border border-card-border bg-card p-5 lg:col-span-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Layers className="h-4 w-4 text-accent" />
                  <h2>Allocation</h2>
                </div>

                <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
                  <div className="relative h-32 w-32 shrink-0">
                    {allocationList.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={allocationList}
                            dataKey="percent"
                            nameKey="symbol"
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={60}
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                            paddingAngle={allocationList.length > 1 ? 2 : 0}
                          >
                            {allocationList.map((entry) => (
                              <Cell key={entry.id} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full w-full rounded-full border-12 border-card-border/50" />
                    )}

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                      <span className="max-w-full truncate text-xs font-bold tabular-nums text-white">
                        ₹{formatNumber(totalValue) ?? 0}
                      </span>
                      <span className="mt-0.5 text-[10px] text-gray-400">
                        Total Value
                      </span>
                    </div>
                  </div>

                  <ul className="w-full flex-1 space-y-2.5 text-xs">
                    {allocationList.map((asset) => (
                      <li key={asset.id} className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2 text-gray-200">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: asset.color }}
                          />
                          {asset.image_url && (
                            <img
                              src={asset.image_url}
                              alt={asset.symbol}
                              className="h-4 w-4 shrink-0 rounded-full object-cover"
                            />
                          )}
                          <span className="truncate">
                            {asset.id === "others" ? "Others" : asset.symbol.toUpperCase()}
                          </span>
                        </span>
                        <span className="shrink-0 font-medium tabular-nums text-gray-300">
                          {asset.formatedPercent}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Performance Card */}
              <div className="flex flex-col rounded-2xl border border-card-border bg-card p-5 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <BarChart3 className="h-4 w-4 text-accent" />
                    <h2>Performance</h2>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-400">Total</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${
                        unrealizedPNL.percent === "N/A"
                          ? "bg-card-hover text-gray-400"
                          : unrealizedPNL.isPositive
                            ? "bg-gain/15 text-gain"
                            : "bg-loss/15 text-loss"
                      }`}
                    >
                      {unrealizedPNL.percent}
                    </span>
                  </div>
                </div>

                <div className="mt-4 h-36 min-h-36 w-full flex-1">
                  <PerformanceChart data={portforlioPerformance?.changePercent ?? []} />
                </div>
              </div>
            </div>

            {/* Holdings Table Card */}
            <div className="rounded-2xl border border-card-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-accent" />
                  <h2 className="text-sm font-semibold">Holdings</h2>
                  <span className="rounded-md border border-card-border bg-canvas/70 px-2 py-0.5 text-xs font-medium tabular-nums text-gray-300">
                    {holdings.length}
                  </span>
                </div>

              </div>

              <div className="mt-4 overflow-x-auto scrollbar-hide">
                <table className="w-full min-w-160 text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-card-border text-left text-gray-400">
                      <th className="pb-3 font-medium">Asset</th>
                      <th className="pb-3 font-medium text-right">Amount</th>
                      <th className="pb-3 font-medium text-right">Avg. Price</th>
                      <th className="pb-3 font-medium text-right">Current Price</th>
                      <th className="pb-3 font-medium text-right">P&amp;L</th>
                      <th className="pb-3 font-medium text-right">Value</th>
                      <th className="pb-3 text-right font-medium" aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border/70">
                    {holdings.map((holding) => (
                      <tr key={holding.tokenSymbol} className="hover-card">
                        <td className="py-2.5">
                          <div className="flex items-center gap-2.5">
                            <img className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold `} src={holding.imgUrl} />

                            <span className="font-semibold text-white">
                              {holding.tokenSymbol}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {holding.amount.toFixed(3)}
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {holding.avgPrice.toFixed(3)}
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {getformatedCurrentPriceByAddress(holding.tokenAddress)}
                        </td>
                        <td className={`py-2.5 text-right font-semibold ${getPNL(holding).pnlClass}`}>
                          {getPNL(holding).formatedPnlPercent}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-white">
                          {getTotalValue(holding.tokenAddress, holding.amount)}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            aria-label={`More actions for ${holding.tokenSymbol}`}
                            className="rounded-md p-1 text-gray-400 hover:bg-card-hover hover:text-white"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Recent Transactions */}
          <aside className="flex flex-col rounded-2xl border border-card-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4 text-accent" />
                <h2>Recent Transactions</h2>
              </div>

              <button
                type="button"
                className="flex items-center gap-1 text-xs font-medium text-accent hover:opacity-80"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-card-border/70">
              {sortedTransactions.length === 0 ? (
                <p className="py-8 text-center text-xs text-gray-400">
                  No recent transactions yet.
                </p>
              ) : (
                sortedTransactions.slice(0, 7).map((tx) => {
                  const txAmount = getTxAmount(tx);
                  const swapFromSymbol = tx.type === "swap"
                    ? (tx.kind === "Buy" ? tx.quoteTokenSymbol : tx.tokenSymbol).toUpperCase()
                    : "";
                  const swapToSymbol = tx.type === "swap"
                    ? (tx.kind === "Buy" ? tx.tokenSymbol : tx.quoteTokenSymbol).toUpperCase()
                    : "";

                  return (
                    <div
                      key={tx.key}
                      className="flex items-center justify-between gap-2 py-3.5 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full py-0.5 px-1 text-[8px] font-semibold ${getTxBadge(tx.type)}`}
                        >
                          {tx.type === "buy" && <ArrowUp className="size-2" />}
                          {tx.type === "swap" && <ArrowLeftRight className="size-2" />}
                          {tx.type === "sell" && <ArrowDown className="size-" />}
                          <span>{capitalise(tx.type)}</span>
                        </span>

                        <div
                          className={`flex h-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${tx.type === "swap" ? "px-0.5" : "w-6 overflow-hidden bg-card-hover"}`}
                        >
                          {tx.type === "swap" ? (
                            <div className="flex items-center gap-0.5">
                              <img
                                src={tx.kind === "Buy" ? tx.quoteTokenImgUrl : tx.tokenImgUrl}
                                alt={swapFromSymbol}
                                className="size-4 shrink-0 rounded-full object-cover"
                              />
                              <ArrowRight className="size-2.5 shrink-0 text-gray-300" />
                              <img
                                src={tx.kind === "Buy" ? tx.tokenImgUrl : tx.quoteTokenImgUrl}
                                alt={swapToSymbol}
                                className="size-4 shrink-0 rounded-full object-cover"
                              />
                            </div>
                          ) : (
                            <img
                              src={tx.tokenImgUrl}
                              alt={tx.tokenSymbol}
                              className="h-6 w-6 object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1 truncate text-[10px] font-semibold text-white">
                            {tx.type === "swap" ? (
                              <>
                                <span>Swap {swapFromSymbol}</span>
                                <MoveRight className="size-3 shrink-0 text-gray-300" />
                                <span>{swapToSymbol}</span>
                              </>
                            ) : (
                              <span>{`${capitalise(tx.type)} ${tx.tokenSymbol.toUpperCase()}`}</span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-gray-400 tabular-nums">
                            {getTxSubtitle(tx)}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[11px] text-gray-400">
                          {dayjs(tx.timestamp).format("MMM D, HH:mm")}
                        </p>
                        <p className={`mt-0.5 text-xs font-semibold tabular-nums ${txAmount.className}`}>
                          {txAmount.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
