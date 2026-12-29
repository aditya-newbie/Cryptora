import type { BannerItem, PortfolioSnapshot } from "@/db/type";
import { formatNumber, formatSignedNumber } from "@/utils/format";
import { Eye, EyeOff, ImagePlus } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

interface PortfolioValueBannerProps {
  totalValue: number;
  portfolioSnapshots: PortfolioSnapshot[];
  now: number;
  bannerPreset: string;
  banners: BannerItem[];
  setIsBannerDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface Change24H {
  value: string;
  percent: string;
  isPositive: boolean;
}


function get24hTotalValueChange(
  totalValue: number,
  portfolioSnapshots: PortfolioSnapshot[],
  now: number,
): Change24H {

  const portfolioSnapshot24hAgo = portfolioSnapshots.findLast(
    (snapshot) => snapshot.timestamp <= now - 1000 * 60 * 60 * 24,
  );

  if (!portfolioSnapshot24hAgo) {
    return {
      value: `₹${formatSignedNumber(totalValue) ?? 0}`,
      percent: totalValue > 0 ? "+100%" : "0.00%",
      isPositive: true,
    };
  }

  const change = totalValue - portfolioSnapshot24hAgo.value;
  const percentValue =
    portfolioSnapshot24hAgo.value > 0
      ? (change / portfolioSnapshot24hAgo.value) * 100
      : 0;

  return {
    value: `₹${formatSignedNumber(change) ?? 0}`,
    percent: `${formatSignedNumber(percentValue) ?? "0.00"}%`,
    isPositive: change >= 0,
  };
}

const DAY_MS = 1000 * 60 * 60 * 24;

const TIMESPAN_MS: Record<string, number> = {
  "1D": DAY_MS,
  "1W": 7 * DAY_MS,
  "1M": 30 * DAY_MS,
  "3M": 90 * DAY_MS,
  "1Y": 365 * DAY_MS,
};

const timespans = ["1D", "1W", "1M", "3M", "1Y", "All"];

export default function PortfolioValueBanner({
  totalValue,
  portfolioSnapshots,
  now,
  bannerPreset,
  banners,
  setIsBannerDialogOpen,
}: PortfolioValueBannerProps) {
  const [selectedTimespan, setSelectedTimespan] = useState(timespans[5]);
  const [isPortfolioValueVisible, setIsPortfolioValueVisible] = useState(false);


  function handleTimespanChange(event: ChangeEvent<HTMLInputElement>) {
    setSelectedTimespan(event.target.value);
  }

  const formattedTotalValue = `₹${formatNumber(totalValue) ?? 0}`;
  const change24h = get24hTotalValueChange(totalValue, portfolioSnapshots, now);
  const windowMs = TIMESPAN_MS[selectedTimespan];
  const selectedPorfolioSnapshots = [...portfolioSnapshots]
    .filter((snapshot) => (windowMs ? snapshot.timestamp >= now - windowMs : true))
    .sort((a, b) => a.timestamp - b.timestamp);
  const bannerUrl =
    banners.find((banner) => banner.id === bannerPreset)?.url ?? banners[0]?.url;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-card-border bg-card p-4 sm:p-5">
      <img
        src={bannerUrl}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left & Middle: Value + Timeframe + Graph (~2/3 width) */}
        <div className="grid grid-rows-[auto_1fr] gap-3 lg:col-span-8">
          <div className="grid grid-cols-[1fr_auto] items-end gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-300 sm:text-sm z-10">
              <span>Portfolio Value</span>
              <button
                type="button"
                aria-label={isPortfolioValueVisible ? "Hide portfolio value" : "Show portfolio value"}
                onClick={() => setIsPortfolioValueVisible((prev) => !prev)}
                className="inline-flex cursor-pointer items-center transition hover:text-white"
              >
                {isPortfolioValueVisible ? (
                  <Eye className="h-4 w-4 text-gray-400" />
                ) : (
                  <EyeOff className="h-4 w-4 text-gray-500" />
                )}
              </button>
            </div>

            <div
              aria-hidden={!isPortfolioValueVisible}
              className={`flex flex-wrap items-center gap-1 rounded-xl border border-card-border bg-canvas/70 p-1 transition-opacity duration-150 ${isPortfolioValueVisible ? "opacity-100" : "pointer-events-none invisible opacity-0"
                }`}
            >
              {timespans.map((span) => (
                <label
                  key={span}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition z-10 ${selectedTimespan === span
                    ? "bg-accent text-white"
                    : "text-gray-400 hover:text-white"
                    }`}
                >
                  <input
                    type="radio"
                    className="hidden"
                    name="timespan"
                    value={span}
                    checked={selectedTimespan === span}
                    onChange={handleTimespanChange}
                    tabIndex={isPortfolioValueVisible ? 0 : -1}
                  />
                  <span>{span}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[auto_1fr] sm:gap-6 z-10">
            <div
              aria-hidden={!isPortfolioValueVisible}
              className={`shrink-0 transition-opacity duration-150 ${isPortfolioValueVisible
                ? "opacity-100"
                : "pointer-events-none invisible select-none opacity-0"
                }`}
            >
              <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                {formattedTotalValue}
              </p>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${change24h.isPositive
                    ? "bg-gain/15 text-gain"
                    : "bg-loss/15 text-loss"
                    }`}
                >
                  {change24h.percent}
                </span>
                <span
                  className={`font-medium tabular-nums ${change24h.isPositive ? "text-gain" : "text-loss"
                    }`}
                >
                  {change24h.value} (24h)
                </span>
              </div>
            </div>

            <div className="grid h-18 w-full overflow-hidden bg-transparent sm:h-20">
              <div
                aria-hidden={!isPortfolioValueVisible}
                className={`col-start-1 row-start-1 h-full w-full transition-opacity duration-150 ${isPortfolioValueVisible ? "opacity-100" : "pointer-events-none invisible opacity-0"
                  }`}
              >
                <ResponsiveContainer width="100%" height="100%" >
                  <AreaChart
                    data={selectedPorfolioSnapshots}
                    margin={{ top: 8, right: 10, bottom: 8, left: 10 }}
                  >
                    <defs>
                      <linearGradient id="portfolioValueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="timestamp"
                      type="number"
                      domain={["dataMin", "dataMax"]}
                      hide
                    />
                    <YAxis domain={["dataMin", "dataMax"]} hide />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8B5CF6"
                      strokeWidth={2}
                      fill="url(#portfolioValueGradient)"
                      baseValue="dataMin"
                      dot={false}
                      activeDot={false}
                      isAnimationActive={true}
                      animationDuration={600}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Top-right Banner Upload / Edit Controls (~1/3 width) */}
        <div className="flex items-start justify-end gap-1.5 lg:col-span-4 z-10 opacity-65">
          <button
            type="button"
            aria-label="Upload banner image"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-canvas/70 text-gray-300 transition hover:text-white"
            onClick={() => { setIsBannerDialogOpen(true) }}
          >
            <ImagePlus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
