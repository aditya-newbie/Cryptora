import { useVirtualizer } from "@tanstack/react-virtual";
import React, { useEffect, useSyncExternalStore } from "react";
import { formatMatricPrefix, formatNumber, formatSignedNumber } from "@/utils/format";
import MiniChart from "../MiniChart";
import { convertChartData } from "@/utils/mutate";
import type MarketCoin from "@/types/Market";
import { Link } from "react-router";
import { CardPending } from "../Pending";
import ErrorState from "../ErrorState";
import { getErrorMessage } from "@/utils/api-error";

interface AssetTableProps {
  marketData: MarketCoin[];
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  reFetch(): void
}

const MOBILE_QUERY = "(max-width: 619px)";

function subscribeMobileQuery(callback: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

const gridTemplateColumns =
  "minmax(42px, 0.35fr) minmax(180px, 1.6fr) minmax(120px, 1fr) minmax(90px, 0.7fr) minmax(90px, 0.7fr) minmax(130px, 1.1fr) minmax(130px, 1.1fr) minmax(180px, 1.5fr) minmax(120px, 1fr)";

export default function AssetTable({
  marketData,
  isPending,
  isError,
  error,
  reFetch
}: AssetTableProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const isMobile = useSyncExternalStore(
    subscribeMobileQuery,
    getIsMobileSnapshot,
    () => false
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: marketData.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => (isMobile ? 76 : 65),
  });

  useEffect(() => {
    virtualizer.measure();
  }, [isMobile, virtualizer]);

  const virtualItems = virtualizer.getVirtualItems();

  if (isPending) {
    return <CardPending className="mt-6 min-h-[55vh]" />;
  }

  if (marketData.length === 0 && isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        cols
        onRetry={reFetch}
        className="mt-6 min-h-[55vh]"
      />
    );
  }

  if (isMobile) {
    return (
      <section
        ref={scrollContainerRef}
        className="theme-card mt-4 max-h-[70vh] overflow-y-auto rounded-xl border scrollbar-hide"
      >
        <div
          className="relative w-full"
          style={{ height: `${virtualizer.getTotalSize()}px` }}
        >
          {virtualItems.map((virtualItem) => {
            const coin = marketData[virtualItem.index];
            const is24hGain = coin.price_change_percentage_24h >= 0;
            const is7dGain = (coin.price_change_percentage_7d_in_currency ?? 0) >= 0;

            return (
              <Link
                key={coin.id}
                to={`/market/${coin.id}`}
                className="hover-card absolute left-0 top-0 flex w-full items-center justify-between gap-3 border-b border-divider px-3.5 py-3 last:border-b-0"
                style={{
                  height: `${virtualItem.size}px`,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-5 shrink-0 text-xs font-medium tabular-nums text-subtle">
                    {coin.market_cap_rank}
                  </span>
                  <img
                    className="h-8 w-8 shrink-0 rounded-full"
                    src={coin.image}
                    alt=""
                  />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {coin.name}
                      </span>
                      <span className="shrink-0 text-[10px] font-medium uppercase text-subtle">
                        {coin.symbol}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted">
                      MCap ₹{formatMatricPrefix(coin.market_cap)}
                      <span className="mx-1.5 text-subtle">·</span>
                      Vol ₹{formatMatricPrefix(coin.total_volume)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-semibold text-foreground">
                    ₹{formatNumber(coin.current_price) ?? coin.current_price}
                  </p>
                  <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[11px]">
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-semibold leading-none ${
                        is24hGain ? "bg-gain/15 text-gain" : "bg-loss/15 text-loss"
                      }`}
                    >
                      {formatSignedNumber(coin.price_change_percentage_24h)}%
                    </span>
                    <span
                      className={`text-[10px] ${
                        is7dGain ? "text-gain" : "text-loss"
                      }`}
                    >
                      7d {formatSignedNumber(coin.price_change_percentage_7d_in_currency)}%
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={scrollContainerRef}
      className="theme-card mt-6 max-h-[70vh] overflow-auto scrollbar-thumb-accent/30 rounded-xl border"
    >
      <table className="grid min-w-270 w-full text-sm">
        <thead className="sticky top-0 z-10 grid bg-card">
          <tr
            className="grid w-full border-b border-divider text-left text-xs text-subtle"
            style={{ gridTemplateColumns }}
          >
            <th className="px-5 py-4 font-medium">#</th>
            <th className="px-5 py-4 font-medium">Asset</th>
            <th className="px-5 py-4 font-medium">Price</th>
            <th className="px-5 py-4 font-medium">24h %</th>
            <th className="px-5 py-4 font-medium">7d %</th>
            <th className="px-5 py-4 font-medium">Market Cap</th>
            <th className="px-5 py-4 font-medium">Volume (24h)</th>
            <th className="px-5 py-4 font-medium">Circulating Supply</th>
            <th className="px-5 py-4 font-medium">Last 7 Days</th>
          </tr>
        </thead>

        <tbody
          className="relative grid"
          style={{ height: `${virtualizer.getTotalSize()}px` }}
        >
          {virtualItems.map((virtualItem) => {
            const coin = marketData[virtualItem.index];

            return (
              <tr
                key={coin.id}
                className="absolute left-0 top-0 grid w-full border-b border-divider hover-card"
                style={{
                  height: `${virtualItem.size}px`,
                  gridTemplateColumns,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <td className="flex items-center px-5 py-4 text-muted">
                  {coin.market_cap_rank}
                </td>
                <td className="flex min-w-0 items-center">
                  <Link
                    to={`/market/${coin.id}`}
                    className="flex min-w-0 items-center px-5 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        className="h-8 w-8 shrink-0 rounded-full"
                        src={coin.image}
                        alt=""
                      />
                      <div className="min-w-0 truncate">
                        <span className="font-medium">{coin.name}</span>
                        <span className="ml-2 text-xs text-subtle">
                          {coin.symbol}
                        </span>
                      </div>
                    </div>
                  </Link>
                </td>
                <td className="flex items-center px-5 py-4 font-medium tabular-nums">
                  ₹{coin.current_price}
                </td>
                <td
                  className={`flex items-center px-5 py-4 tabular-nums ${coin.price_change_percentage_24h >= 0
                    ? "text-gain"
                    : "text-loss"
                    }`}
                >
                  {formatSignedNumber(coin.price_change_percentage_24h)}%
                </td>
                <td
                  className={`flex items-center px-5 py-4 tabular-nums ${(coin.price_change_percentage_7d_in_currency ?? 0) >= 0
                    ? "text-gain"
                    : "text-loss"
                    }`}
                >
                  {formatSignedNumber(coin.price_change_percentage_7d_in_currency)}%
                </td>
                <td className="flex items-center px-5 py-4 tabular-nums">
                  ₹{formatMatricPrefix(coin.market_cap)}
                </td>
                <td className="flex items-center px-5 py-4 tabular-nums">
                  ₹{formatMatricPrefix(coin.total_volume)}
                </td>
                <td className="flex items-center px-5 py-4 tabular-nums">
                  {formatMatricPrefix(coin.circulating_supply)}{" "}
                  {coin.symbol.toUpperCase()}
                </td>
                <td className="flex items-center px-5 py-4">
                  <div className="h-8 w-24 rounded bg-surface/60">
                    <MiniChart
                      data={convertChartData(coin.sparkline_in_7d?.price)}
                      gain={
                        (coin.price_change_percentage_7d_in_currency ?? 1) >= 0
                      }
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  )
}