import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Blocks,
  CalendarDays,
  ChevronRight,
  CircleDot,
  Coins,
  Globe,
  Info,
  Link2,
  Share2,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useParams } from "react-router";
import { formatMatricPrefix, formatNumber, formatSignedNumber } from "@/utils/format";
import { changeTextClass } from "@/utils/other";
import Description from "@/components/Description";
import { MarketTrend, RsiChart, TreadingVolume } from "@/components/asset-details/AssetCharts";
import { useRef, useState } from "react";
import { useEventListener } from "@/hooks/useEventListener";
import { coinDetailQuery } from "@/api/coingecko/query";
import AssetSwap from "@/components/asset-details/AssetSwap";
import useTokenNetwork from "@/hooks/useTokenNetwork";
import Pending from "@/components/Pending";
import ErrorState from "@/components/ErrorState";
import { getErrorMessage } from "@/utils/api-error";
import AssetFiat from "@/components/asset-details/AssetFiat";
import useWatchlist from "@/hooks/useWatchlist";

export interface TimeSpan {
  time: string,
  days: string
}

const timeSpans: TimeSpan[] = [
  { time: "24H", days: "1" },
  { time: "7D", days: "7" },
  { time: "1M", days: "30" },
  { time: "3M", days: "90" },
  { time: "1Y", days: "365" },
]

export default function AssetDetails() {
  const { coinId } = useParams();
  const [isFiatOpen, setIsFiatOpen] = useState(false);
  const { tokenNetworks } = useTokenNetwork(coinId);
  const [isSwapOpen, setIsSwapOpen] = useState(false);

  const fiatDropdownRef = useRef<HTMLFormElement>(null);
  const swapDropdownRef = useRef<HTMLDivElement>(null);
  const fiatButtonRef = useRef<HTMLButtonElement>(null);
  const swapButtonRef = useRef<HTMLButtonElement>(null);

  const coinDetail = useQuery(coinDetailQuery(coinId));
  const { isInWatchlist, toggleItem } = useWatchlist();
  const isWatchlisted = isInWatchlist(coinId);

  useEventListener<MouseEvent>("mousedown", (event) => {
    if ((!swapDropdownRef.current?.contains(event.target as Node)) && (!swapButtonRef.current?.contains(event.target as Node))) {
      setIsSwapOpen(false);
    }
    if ((!fiatDropdownRef.current?.contains(event.target as Node)) && (!fiatButtonRef.current?.contains(event.target as Node))) {
      setIsFiatOpen(false);
    }
  })

  const coin = coinDetail.data;
  const marketData = coin?.market_data;
  const athChange = marketData?.ath_change_percentage.inr;
  const atlChange = marketData?.atl_change_percentage.inr;
  const priceChangeTimeframes = [
    { label: "24H", value: marketData?.price_change_percentage_24h },
    { label: "7D", value: marketData?.price_change_percentage_7d },
    { label: "30D", value: marketData?.price_change_percentage_30d },
    { label: "1Y", value: marketData?.price_change_percentage_1y },
  ];

  function changeBadgeClass(change: number | null | undefined) {
    if (change == null) {
      return "bg-gray-500/15 text-subtle";
    }

    return change < 0 ? "bg-loss/15 text-loss" : "bg-gain/15 text-gain";
  }

  if (coinDetail.isPending) return <Pending />

  if (!coinDetail.data && coinDetail.isError) return (
    <ErrorState
      message={getErrorMessage(coinDetail.error)}
      cols
      onRetry={coinDetail.refetch}
      className="min-h-[calc(100vh-4.5rem)]"
    />
  )

  return (
    <main className="min-h-screen bg-canvas px-3 pb-7 text-foreground sm:px-6">
      <div className="mx-auto max-w-350">
        <div className="flex h-7 items-center gap-2 text-[10px] text-subtle">
          <span className="text-accent">⌃ Markets</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-muted">
            {coin?.name} ({coin?.symbol.toUpperCase()})
          </span>
        </div>

        <section className="theme-card flex min-h-18 flex-wrap items-center justify-between gap-y-3 rounded-xl border px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-3">
            <img className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" src={coinDetail?.data?.image.large} />

            <div className="min-w-0">
              <h1 className="text-lg font-bold">{coin?.name}</h1>
              <p className="text-[10px] text-muted">
                {coin?.symbol.toUpperCase()}
                <span className="mx-1">•</span>
                Rank #{marketData?.market_cap_rank}
              </p>
              <div className="mt-1 flex gap-1">
                {coin?.categories[1] && (
                  <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                    {coin.categories[1]}
                  </span>
                )}
                {coin?.categories[0] && (
                  <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                    {coin.categories[0]}
                  </span>
                )}
              </div>
            </div>

            <div className="ml-1 border-l border-card-border pl-4 sm:ml-8 sm:pl-5">
              <p className="whitespace-nowrap text-xl font-bold tabular-nums sm:text-2xl">
                ₹{formatNumber(marketData?.current_price.inr)}
              </p>
              <p className={`mt-1 inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${changeBadgeClass(marketData?.price_change_percentage_24h)}`}>
                {formatSignedNumber(marketData?.price_change_24h)} (
                {formatSignedNumber(marketData?.price_change_percentage_24h)}%)
                <span className="ml-1 font-normal text-muted">24h</span>
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-7 rounded-xl border border-card-border bg-surface/70 px-5 py-2 sm:flex lg:gap-9 lg:px-6">
            {priceChangeTimeframes.map(({ label, value }) => (
              <div key={label} className="min-w-17 text-center">
                <p className="text-[11px] text-muted">{label}</p>
                <p className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${changeBadgeClass(value)}`}>
                  {formatSignedNumber(value)}%
                </p>
              </div>
            ))}
          </div>

          <div className="relative flex flex-wrap items-center gap-2 sm:ml-3">
            <button
              type="button"
              className={`flex h-9 min-w-24 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition hover:opacity-90 ${tokenNetworks
                ? "bg-accent text-white"
                : "bg-accent/15 text-subtle"
                }`}
              onClick={() => {
                setIsSwapOpen(prev => !prev);
                setIsFiatOpen(false)
              }}
              disabled={!tokenNetworks}
              ref={swapButtonRef}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Swap</span>
            </button>

            <AssetSwap
              coinId={coinId}
              isSwapOpen={isSwapOpen}
              swapDropdownRef={swapDropdownRef}
              tokenNetworks={tokenNetworks}
            />

            <button
              type="button"
              className="hover-card flex h-9 min-w-26 items-center justify-center gap-1.5 rounded-lg border border-card-border bg-surface px-4 text-xs font-semibold text-foreground transition"
              onClick={() => {
                setIsFiatOpen(prev => !prev);
                setIsSwapOpen(false)
              }}
              ref={fiatButtonRef}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Fiat</span>
            </button>

            <AssetFiat
              coinId={coinId}
              isFiatOpen={isFiatOpen}
              setIsFiatOpen={setIsFiatOpen}
              fiatDropdownRef={fiatDropdownRef}
              tokenNetworks={tokenNetworks}
            />

            <button
              type="button"
              aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
              aria-pressed={isWatchlisted}
              onClick={() => {
                if (!coin) return;
                toggleItem({
                  key: coin.id,
                  kind: "coin",
                  addedAt: Date.now(),
                  coinId: coin.id,
                  name: coin.name,
                  symbol: coin.symbol,
                  image: coin.image.large || coin.image.small,
                  priceInr: marketData?.current_price.inr ?? undefined,
                  change24h: marketData?.price_change_percentage_24h ?? undefined,
                  marketCapInr: marketData?.market_cap.inr ?? undefined,
                  volume24hInr: marketData?.total_volume.inr ?? undefined,
                });
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                isWatchlisted
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-accent text-foreground hover-card"
              }`}
            >
              <Star className={`h-4 w-4 ${isWatchlisted ? "fill-accent" : ""}`} />
            </button>
            <button
              type="button"
              aria-label="Share"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border text-foreground"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,2fr)_minmax(245px,1fr)]">
          <MarketTrend
            coinId={coinId}
            timeSpans={timeSpans}
          />

          <aside className="theme-card rounded-xl border p-3 sm:p-4">
            <h2 className="text-sm font-bold">Market Statistics</h2>
            <div className="mt-1.5">
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <CircleDot className="size-3 shrink-0" />
                  Market Cap
                  <Info className="h-2.5 w-2.5 text-subtle" />
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.market_cap.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <Coins className="size-3 shrink-0" />
                  Fully Diluted Valuation
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.fully_diluted_valuation.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <Wallet className="h-3 w-3 shrink-0" />
                  24h Volume
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.total_volume.inr)}</span>
              </div>

              <div className="my-1 border-t border-card-border" />

              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Circulating Supply
                </span>
                <span className="shrink-0">{formatMatricPrefix(coinDetail?.data?.market_data.circulating_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Total Supply
                </span>
                <span>{formatMatricPrefix(coinDetail?.data?.market_data.total_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-divider text-[12px]">
                <span className="flex items-center gap-2 text-muted">
                  <Coins className="h-3 w-3 shrink-0" />
                  Max Supply
                </span>
                <span>{formatMatricPrefix(coinDetail?.data?.market_data.max_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
              </div>

              <div className="my-2 border-t border-card-border" />

              <div className="flex mb-1.5 min-h-[22px] items-center justify-between gap-2 text-[14px]">
                <span className="flex items-center gap-2 text-muted">
                  <ArrowUpRight className="h-3 w-3" />
                  All-Time High
                  <Info className="h-2.5 w-2.5 text-subtle" />
                </span>
                <span>
                  ₹{marketData?.ath.inr}{" "}
                  <span className={changeTextClass(athChange)}>
                    ({formatSignedNumber(athChange)}%)
                  </span>
                </span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 text-[14px]">
                <span className="flex items-center gap-2 text-muted">
                  <ArrowDownRight className="h-3 w-3" />
                  All-Time Low
                </span>
                <span>
                  ₹{marketData?.atl.inr}{" "}
                  <span className={changeTextClass(atlChange)}>
                    ({formatSignedNumber(atlChange)}%)
                  </span>
                </span>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-2.5 theme-card rounded-xl border p-3 sm:p-4">
          <h2 className="text-sm font-bold">Technical &amp; Market Activity</h2>
          <div className="mt-2 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <TreadingVolume coinId={coinId} timeSpans={timeSpans} />
            <RsiChart coinId={coinId} timeSpans={timeSpans} />
          </div>
        </section>

        <section className="mt-2.5 theme-card rounded-xl border p-3 sm:p-4">
          <h2 className="text-base font-bold">About {coin?.name}</h2>
          <div className="mt-1.5 grid gap-4 text-[10px] sm:grid-cols-[1.15fr_1fr_0.7fr]">
            <Description description={coinDetail?.data?.description.en ?? ''} />

            <div className="space-y-0.5 sm:border-r sm:border-card-border sm:pr-4">
              <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                <Globe className="h-3 w-3 shrink-0 text-subtle" />
                <span className="w-20 shrink-0 text-muted">Website</span>
                <a className="truncate text-accent underline" href={coinDetail?.data?.links.homepage[0]} target="_blank" rel="noreferrer">
                  {coinDetail?.data?.links.homepage[0]}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                <Blocks className="h-3 w-3 shrink-0 text-subtle" />
                <span className="w-20 shrink-0 text-muted">Whitepaper</span>
                <a className="truncate text-accent underline" href={coinDetail?.data?.links.whitepaper} target="_blank" rel="noreferrer">
                  {coinDetail?.data?.links.whitepaper}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                <CircleDot className="h-3 w-3 shrink-0 text-subtle" />
                <span className="w-20 shrink-0 text-muted">Blockchain</span>
                <a className="min-w-0 flex-1 truncate text-accent underline" href={coinDetail?.data?.links.blockchain_site[0]} target="_blank" rel="noreferrer">
                  {coinDetail?.data?.links.blockchain_site[0]}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                <CalendarDays className="h-3 w-3 shrink-0 text-subtle" />
                <span className="w-20 shrink-0 text-muted">Genesis Date</span>
                <span className="truncate text-accent">{coinDetail?.data?.genesis_date}</span>
              </div>
              <div className="flex min-h-5 flex-wrap items-center gap-2">
                <Link2 className="h-3 w-3 shrink-0 text-subtle" />
                <span className="w-20 shrink-0 text-muted">Categories</span>
                {coinDetail?.data?.categories[1] && (
                  <span className="min-h-[18px] min-w-10 rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                    {coinDetail.data.categories[1]}
                  </span>
                )}
                {coinDetail?.data?.categories[0] && (
                  <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                    {coinDetail.data.categories[0]}
                  </span>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-medium">Community</h3>
              <div className="mt-1 space-y-0.5">
                <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                  <CircleDot className="h-3 w-3 shrink-0 text-subtle" />
                  <span className="w-14 shrink-0 text-muted">X</span>
                  <span className="truncate text-accent">{coinDetail?.data?.links.twitter_screen_name}</span>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                  <CircleDot className="h-3 w-3 shrink-0 text-subtle" />
                  <span className="w-14 shrink-0 text-muted">Reddit</span>
                  <a href={coinDetail?.data?.links.subreddit_url ?? ""} target="_blank" rel="noreferrer" className="truncate text-accent">{coinDetail?.data?.links.subreddit_url}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                  <CircleDot className="h-3 w-3 shrink-0 text-subtle" />
                  <span className="w-14 shrink-0 text-muted">GitHub</span>
                  <a href={coinDetail.data?.links.repos_url.github[0] ?? ""} target="_blank" rel="noreferrer" className="truncate text-accent">{coinDetail.data?.links.repos_url.github[0]}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-divider">
                  <CircleDot className="h-3 w-3 shrink-0 text-subtle" />
                  <span className="w-14 shrink-0 text-muted">Telegram</span>
                  <span className="truncate text-accent">{coinDetail?.data?.links.telegram_channel_identifier}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div >
    </main >
  );
}
