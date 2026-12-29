import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import useWatchlist from "@/hooks/useWatchlist";
import { useMarketStore } from "@/stores/market-store";
import { useThemeStore } from "@/stores/theme-store";
import { formatMatricSufix, formatNumber } from "@/utils/format";
import { convertChartData } from "@/utils/mutate";
import { CardPending } from "@/components/Pending";
import type { WatchlistItem } from "@/db/type";
import type MarketCoin from "@/types/Market";

const ITEMS_PER_PAGE = 5;

function formatCompactInr(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return "—";
  }
  if (value >= 1_000) {
    return `₹${formatMatricSufix(value)}`;
  }
  return `₹${formatNumber(value) ?? "0"}`;
}

function getItemHref(item: WatchlistItem): string {
  if (item.coinId) {
    return `/market/${item.coinId}`;
  }
  if (item.networkId && item.poolId) {
    return `/trade?network=${item.networkId}&pool=${item.poolId}`;
  }
  return "/market";
}

interface WatchlistSparklineProps {
  id: string;
  prices: number[] | undefined | null;
  isPositive: boolean;
}

function WatchlistSparkline({ id, prices, isPositive }: WatchlistSparklineProps) {
  const data = useMemo(() => convertChartData(prices), [prices]);

  if (data.length < 2) {
    return <span className="text-xs text-subtle">—</span>;
  }

  const color = isPositive ? "#059669" : "#E11D48";
  const gradientId = `watchlist-spark-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div className="h-9 w-28 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Area
            type="linear"
            dataKey="price"
            stroke={color}
            strokeWidth={1.3}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface EnrichedWatchlistItem {
  item: WatchlistItem;
  marketCoin: MarketCoin | undefined;
  price: number | null;
  change24h: number | null;
  marketCap: number | null;
  volume24h: number | null;
  sparkline: number[] | null;
}

export default function Watchlist() {
  const { items, isLoading, removeItem } = useWatchlist();
  const marketData = useMarketStore((state) => state.data);
  const theme = useThemeStore((state) => state.theme);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const marketById = useMemo(() => {
    const map = new Map<string, MarketCoin>();
    for (const coin of marketData) {
      map.set(coin.id, coin);
    }
    return map;
  }, [marketData]);

  const enrichedItems = useMemo<EnrichedWatchlistItem[]>(() => {
    return items.map((item) => {
      const marketCoin = item.coinId ? marketById.get(item.coinId) : undefined;
      return {
        item,
        marketCoin,
        price: marketCoin?.current_price ?? item.priceInr ?? null,
        change24h:
          marketCoin?.price_change_percentage_24h ?? item.change24h ?? null,
        marketCap: marketCoin?.market_cap ?? item.marketCapInr ?? null,
        volume24h: marketCoin?.total_volume ?? item.volume24hInr ?? null,
        sparkline: marketCoin?.sparkline_in_7d?.price ?? null,
      };
    });
  }, [items, marketById]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return enrichedItems;
    return enrichedItems.filter(
      ({ item }) =>
        item.name.toLowerCase().includes(query) ||
        item.symbol.toLowerCase().includes(query),
    );
  }, [enrichedItems, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredItems.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  function handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value);
    setPage(1);
  }

  return (
    <main className="font-body min-h-screen bg-canvas text-foreground">
      {/* Banner Header */}
      <section className="relative overflow-hidden border-b border-card-border">
        {/* Background banner wave strip (center band only to crop black letterbox bars) */}
        <img
          src="/Banners/banner-light-1.jpeg"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-1/2 h-[290%] w-full -translate-y-1/2 object-cover object-right select-none ${
            theme === "light" ? "opacity-90" : "opacity-20"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            theme === "light"
              ? "bg-gradient-to-r from-canvas/85 via-canvas/45 to-transparent"
              : "bg-gradient-to-r from-canvas via-canvas/75 to-canvas/20"
          }`}
        />

        <div className="relative z-10 mx-auto max-w-350 px-4 py-6 sm:px-6 sm:py-8">
          <div className="flex items-center gap-4">
            <div className="theme-card flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-card-border sm:h-14 sm:w-14">
              <Star className="h-6 w-6 fill-accent text-accent sm:h-7 sm:w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Watchlist
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                Track your favorite assets.
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-5 flex max-w-xl items-center gap-3 rounded-xl border border-card-border bg-card px-4 py-2.5 shadow-xs">
            <Search className="h-4 w-4 shrink-0 text-subtle" />
            <input
              type="search"
              aria-label="Search watchlist assets"
              placeholder="Search assets (BTC, ETH, SOL...)"
              value={search}
              onChange={handleSearchChange}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle"
            />
          </div>
        </div>
      </section>

      {/* Watchlist Table Card */}
      <div className="mx-auto max-w-350 px-4 py-6 sm:px-6">
        {isLoading ? (
          <CardPending className="min-h-80" />
        ) : items.length === 0 ? (
          <div className="theme-card flex min-h-80 flex-col items-center justify-center gap-3 rounded-2xl border p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Star className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Your watchlist is empty</h2>
            <p className="max-w-sm text-sm text-muted">
              Click the star icon on any asset details or trading page to save
              it here and track its price.
            </p>
            <Link
              to="/market"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Explore Market
            </Link>
          </div>
        ) : (
          <section className="theme-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto scrollbar-hide">
              <table className="w-full min-w-[780px] text-sm">
                <thead>
                  <tr className="border-b border-divider text-left text-xs font-medium text-muted">
                    <th className="px-6 py-4 font-medium">Asset</th>
                    <th className="px-4 py-4 font-medium">Price</th>
                    <th className="px-4 py-4 font-medium">24h Change</th>
                    <th className="px-4 py-4 font-medium">Market Cap</th>
                    <th className="px-4 py-4 font-medium">Volume (24h)</th>
                    <th className="px-4 py-4 font-medium">Last 7 Days</th>
                    <th className="px-6 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-divider">
                  {paginatedItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-sm text-muted"
                      >
                        No watchlisted assets match &ldquo;{search.trim()}&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map(
                      ({
                        item,
                        price,
                        change24h,
                        marketCap,
                        volume24h,
                        sparkline,
                      }) => {
                        const isPositive = (change24h ?? 0) >= 0;
                        const hasChange =
                          typeof change24h === "number" &&
                          Number.isFinite(change24h);
                        const formattedPrice =
                          typeof price === "number" && Number.isFinite(price)
                            ? `₹${formatNumber(price)}`
                            : "—";

                        return (
                          <tr key={item.key} className="hover-card">
                            <td className="px-6 py-4">
                              <Link
                                to={getItemHref(item)}
                                className="flex min-w-0 items-center gap-3"
                              >
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                                    {item.symbol.slice(0, 3).toUpperCase()}
                                  </div>
                                )}
                                <div className="flex min-w-0 items-baseline gap-2">
                                  <span className="truncate font-semibold text-foreground">
                                    {item.name}
                                  </span>
                                  <span className="shrink-0 text-xs font-medium text-subtle uppercase">
                                    {item.symbol}
                                  </span>
                                </div>
                              </Link>
                            </td>

                            <td className="px-4 py-4 font-semibold tabular-nums text-foreground">
                              {formattedPrice}
                            </td>

                            <td className="px-4 py-4 tabular-nums">
                              {hasChange ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-semibold ${
                                    isPositive ? "text-gain" : "text-loss"
                                  }`}
                                >
                                  <span className="text-[10px]">
                                    {isPositive ? "▲" : "▼"}
                                  </span>
                                  <span>
                                    {Math.abs(change24h).toFixed(2)}%
                                  </span>
                                </span>
                              ) : (
                                <span className="text-subtle">—</span>
                              )}
                            </td>

                            <td className="px-4 py-4 font-semibold tabular-nums text-foreground">
                              {formatCompactInr(marketCap)}
                            </td>

                            <td className="px-4 py-4 font-semibold tabular-nums text-foreground">
                              {formatCompactInr(volume24h)}
                            </td>

                            <td className="px-4 py-4">
                              <WatchlistSparkline
                                id={item.key}
                                prices={sparkline}
                                isPositive={isPositive}
                              />
                            </td>

                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                aria-label={`Remove ${item.name} from watchlist`}
                                onClick={() => removeItem(item.key, item.name)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-surface/50 text-muted transition hover:border-loss/40 hover:bg-loss/10 hover:text-loss"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      },
                    )
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer + Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-6 py-3.5 text-xs text-muted">
              <span>
                Showing {paginatedItems.length} of {filteredItems.length} asset
                {filteredItems.length === 1 ? "" : "s"}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-card-border bg-surface/50 text-muted transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-current={pageNum === currentPage ? "page" : undefined}
                      className={`flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
                        pageNum === currentPage
                          ? "bg-accent text-white"
                          : "border border-card-border bg-surface/50 text-muted hover:text-foreground"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-card-border bg-surface/50 text-muted transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
