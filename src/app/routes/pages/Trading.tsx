import {
  ExternalLink,
  Info,
  Star,
} from "lucide-react";
import useNetwork from "@/hooks/useNetwork";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Pool } from "@/types/Trading";
import { MarketSelectorBar } from "@/components/trading/MarketSelectorBar";
import PoolIcon from "@/components/PoolIcon";
import { formatInr as formatUsdToInr, formatMatricSufix, formatNumber, formatSignedNumber } from "@/utils/format";
import BuySellCard from "@/components/trading/BuySellCard";
import { poolQuery, poolsQuery } from "@/api/gecko-terminal/query";
import { RateQuery } from "@/api/rates/query";
import Pending, { CardPending } from "@/components/Pending";
import ErrorState from "@/components/ErrorState";
import { EmptyState, InvalidState } from "@/components/trading/TradingStates";
import { getErrorMessage } from "@/utils/api-error";
import TradeChart from "@/components/trading/TradeChart";
import { PoolInfo } from "@/components/trading/PoolInfo";
import RecentTrades from "@/components/trading/RecentTrades";
import useWatchlist from "@/hooks/useWatchlist";
import { useStickySidebar } from "@/hooks/useStickySidebar";
import { toast } from "sonner";

const emptyPool: Pool = {
  id: "",
  type: "pool",
  attributes: {
    base_token_price_usd: "",
    base_token_price_native_currency: "",
    base_token_balance: "",
    base_token_liquidity_usd: "",
    quote_token_balance: "",
    quote_token_liquidity_usd: "",
    quote_token_price_usd: "",
    quote_token_price_native_currency: "",
    base_token_price_quote_token: "",
    quote_token_price_base_token: "",

    address: "",
    name: "",
    pool_created_at: "",

    fdv_usd: "",
    market_cap_usd: "",

    price_change_percentage: {
      m5: "",
      m15: "",
      m30: "",
      h1: "",
      h6: "",
      h24: "",
    },

    transactions: {
      m5: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
      m15: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
      m30: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
      h1: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
      h6: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
      h24: {
        buys: 0,
        sells: 0,
        buyers: 0,
        sellers: 0,
        unique_traders: 0,
      },
    },

    volume_usd: {
      m5: "",
      m15: "",
      m30: "",
      h1: "",
      h6: "",
      h24: "",
    },

    reserve_in_usd: "",
  },

  relationships: {
    base_token: {
      data: {
        id: "",
        type: "token",
      },
    },
    quote_token: {
      data: {
        id: "",
        type: "token",
      },
    },
    dex: {
      data: {
        id: "",
        type: "dex",
      },
    },
  },
};

export default function TrendingTerminal() {

  const workspaceGridRef = useStickySidebar<HTMLDivElement>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { networks, isNetworkFetching, isNetworkError, networkError, networkRefetch } = useNetwork();
  const selectedNetworkId = searchParams.get("network");
  const selectedPoolId = searchParams.get("pool");
  const currentNetwork = networks.find(network => (network.id === selectedNetworkId)) ?? { name: "", id: "", cg_platId: "" };

  const {
    data: rateData,
    isError: isRateError
  } = useQuery(RateQuery());
  const {
    data: pools,
    isPending: isPoolsPending,
    isError: isAllPoolsError,
    error: allPoolsError,
    refetch: refetchPools,
  } = useQuery(poolsQuery.all(selectedNetworkId));

  const {
    data: included,
    isPending: isIncludedPending,
    isError: isIncludedError,
    error: includedError,
    refetch: refetchIncluded,
  } = useQuery(poolsQuery.included(selectedNetworkId, selectedPoolId))
  const isPoolsLoading = Boolean(selectedNetworkId) && (isPoolsPending || isIncludedPending);
  const isPoolsError = Boolean(selectedNetworkId) && (isAllPoolsError || isIncludedError);
  const poolsErrorMessage = isPoolsError
    ? getErrorMessage(allPoolsError ?? includedError)
    : undefined;

  function handleRetryPools() {
    if (isAllPoolsError) refetchPools();
    if (isIncludedError) refetchIncluded();
  }
  const matchedPool = pools?.data?.find(pool => (pool.id === selectedPoolId));
  const currentPoolQuery = useQuery(poolQuery(selectedNetworkId, matchedPool?.attributes.address))


  const currentPool: Pool = currentPoolQuery.data ?? matchedPool ?? emptyPool;
  const error = networkError || allPoolsError
  const inrRate = rateData?.rates?.INR;
  const baseToken = included?.baseToken;
  const quoteToken = included?.quoteToken;
  const { isInWatchlist, toggleItem } = useWatchlist();
  const watchlistKey = baseToken?.attributes.coingecko_coin_id
    ? baseToken.attributes.coingecko_coin_id
    : selectedNetworkId && baseToken?.attributes.address
      ? `${selectedNetworkId}:${baseToken.attributes.address.toLowerCase()}`
      : undefined;
  const isWatchlisted = isInWatchlist(watchlistKey);
  const dex = included?.dex ?? {
    id: "",
    type: "dex",
    attributes: {
      name: ""
    }
  }
  const buys = currentPool?.attributes.transactions.h24.buys ?? 0;
  const sells = currentPool?.attributes.transactions.h24.sells ?? 0;
  const buyVolume = Number(currentPool?.attributes.buy_volume_usd?.h24);
  const sellVolume = Number(currentPool?.attributes.sell_volume_usd?.h24);


  const buySellRatio = sells > 0
    ? (buys / sells).toFixed(2)
    : null;

  const buyPercent = (buyVolume / (buyVolume + sellVolume)) * 100;
  const sellPercent = 100 - buyPercent;


  const formatInr = (usd: string) => formatUsdToInr(usd, inrRate, isRateError);

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Cryptora Market",
          text: "checkout this market",
          url
        })
      } catch (error) {
        if ((error as DOMException).name) {
          throw console.error("failed to share")
        } else {
          await navigator.clipboard.writeText(url)
          toast.success("Link copied to clipboard")
        }
      }
    }
  }

  if (isNetworkFetching) return <Pending />

  if (networks.length === 0 && isNetworkError) return (
    <ErrorState
      message={getErrorMessage(error)}
      cols
      onRetry={networkRefetch}
      className="min-h-[calc(100vh-4.5rem)]"
    />
  )

  return (
    <div className="min-h-screen bg-canvas text-foreground font-body px-4 p-2 md:p-4">
      <div className="max-w-360 mx-auto space-y-4">
        {/* Top Selector Bar */}
        <MarketSelectorBar
          setSearchParams={setSearchParams}
          currentNetwork={currentNetwork}
          networks={networks}
          currentPool={currentPool}
          pools={pools}
          selectedNetworkId={selectedNetworkId}
          selectedPoolId={selectedPoolId}
          isPoolsLoading={isPoolsLoading}
          isPoolsError={isPoolsError}
          poolsErrorMessage={poolsErrorMessage}
          onRetryPools={handleRetryPools}
        />

        {/* Main Workspace Grid */}
        {!selectedPoolId ? (
          <EmptyState />
        ) : !currentPool ? (
          <InvalidState />
        ) : (
          <div
            ref={workspaceGridRef}
            className="grid grid-cols-1 lg:grid-cols-12 lg:items-start gap-4"
          >
            {/* Left Sidebar */}
            <aside className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3 lg:sticky lg:top-(--sidebar-sticky-top,0px) lg:max-h-[calc(100dvh-var(--sidebar-top,0px)-1rem)] lg:overflow-y-auto scrollbar-hide">
              {/* Token Pair & Stats Card */}
              <div className="theme-card border border-card-border rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <PoolIcon
                        networkId={selectedNetworkId ?? ""}
                        poolId={selectedPoolId ?? ""}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h1 className="text-sm font-semibold">{currentPool.attributes.name}</h1>
                        <ExternalLink onClick={handleShare} className="w-3.5 h-3.5 text-muted cursor-pointer" />
                      </div>
                      <p className="text-xs text-muted">{dex.attributes.name}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
                    aria-pressed={isWatchlisted}
                    onClick={() => {
                      if (!baseToken || !watchlistKey) return;
                      const priceUsd = Number(currentPool.attributes.base_token_price_usd);
                      const marketCapUsd = Number(currentPool.attributes.market_cap_usd);
                      const volume24hUsd = Number(currentPool.attributes.volume_usd.h24);
                      const change24hNum = Number(currentPool.attributes.price_change_percentage.h24);
                      const hasRate = typeof inrRate === "number" && Number.isFinite(inrRate);

                      toggleItem({
                        key: watchlistKey,
                        kind: baseToken.attributes.coingecko_coin_id ? "coin" : "pool",
                        addedAt: Date.now(),
                        coinId: baseToken.attributes.coingecko_coin_id ?? undefined,
                        networkId: selectedNetworkId ?? undefined,
                        poolId: selectedPoolId ?? undefined,
                        poolAddress: currentPool.attributes.address || undefined,
                        tokenAddress: baseToken.attributes.address || undefined,
                        name: baseToken.attributes.name,
                        symbol: baseToken.attributes.symbol,
                        image: baseToken.attributes.image_url ?? "",
                        priceInr: hasRate && Number.isFinite(priceUsd) ? priceUsd * inrRate : undefined,
                        change24h: Number.isFinite(change24hNum) ? change24hNum : undefined,
                        marketCapInr: hasRate && Number.isFinite(marketCapUsd) && marketCapUsd > 0 ? marketCapUsd * inrRate : undefined,
                        volume24hInr: hasRate && Number.isFinite(volume24hUsd) && volume24hUsd > 0 ? volume24hUsd * inrRate : undefined,
                      });
                    }}
                    className={`p-2 rounded-lg border transition hover-card ${isWatchlisted
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-card-border text-muted"
                      }`}
                  >
                    <Star className={`w-4 h-4 ${isWatchlisted ? "fill-accent" : ""}`} />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2.5 flex-wrap">
                  <span className="text-lg font-semibold tabular-nums">{formatNumber(Number(currentPool.attributes.base_token_price_quote_token))} {quoteToken?.attributes.name ?? ""}</span>
                  <span className="bg-gain/15 text-gain text-xs font-medium px-2.5 py-0.5 rounded-full tabular-nums">
                    {formatSignedNumber(Number(currentPool.attributes.price_change_percentage.h24)) ?? "0"}% (24h)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-4 mt-4 border-t border-divider">
                  <div>
                    <p className="text-[11px] text-muted">24h Volume</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.volume_usd.h24)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Liquidity</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.reserve_in_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">24h Txns</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{Number(currentPool.attributes.transactions.h24.buys) + Number(currentPool.attributes.transactions.h24.sells)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Market Cap</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.market_cap_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">FDV</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.fdv_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Buy/Sell Ratio</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{buySellRatio}</p>
                  </div>
                </div>
              </div>

              {/* Buy / Sell Swap Card */}
              <BuySellCard
                key={currentPool.id}
                networkId={selectedNetworkId}
                currentPool={currentPool}
                baseToken={baseToken}
                quoteToken={quoteToken}
                isLoading={isPoolsLoading || (Boolean(matchedPool?.attributes.address) && currentPoolQuery.isPending)}
                isError={isPoolsError || (!currentPoolQuery.data && currentPoolQuery.isError)}
                errorMessage={
                  poolsErrorMessage ??
                  (currentPoolQuery.isError ? getErrorMessage(currentPoolQuery.error) : undefined)
                }
                onRetry={() => {
                  if (isPoolsError) handleRetryPools();
                  if (currentPoolQuery.isError) currentPoolQuery.refetch();
                }}
              />
            </aside>

            {/* Right Main Area */}
            <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
              {/* Price Chart Card */}
              <TradeChart
                networkId={selectedNetworkId}
                poolAddress={currentPool.attributes.address}
                quoteTokenInUsd={currentPool.attributes.quote_token_price_usd}
              />

              {/* Bottom Analytics & Recent Trades */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className="xl:col-span-7 flex flex-col gap-4">
                  {currentPoolQuery.isPending ? (
                    <CardPending className="min-h-72 flex-1" />
                  ) : !currentPoolQuery.data && currentPoolQuery.isError ? (
                    <ErrorState
                      className="min-h-72 flex-1"
                      message={currentPoolQuery.error.message}
                      cols
                      onRetry={currentPoolQuery.refetch}
                    />
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Buy / Sell Activity */}
                        <div className="theme-card border border-card-border rounded-xl p-4">
                          <div className="flex items-center gap-1.5 text-xs text-muted font-medium">
                            <span>Buy / Sell Activity (24h)</span>
                            <Info className="w-3.5 h-3.5 text-muted" />
                          </div>

                          <div className="flex items-center justify-between mt-3 text-base font-semibold tabular-nums">
                            <span className="text-gain">{buyPercent.toFixed(1)}% Buy</span>
                            <span className="text-loss">{sellPercent.toFixed(1)}% Sell</span>
                          </div>

                          <div className="h-2 w-full rounded-full overflow-hidden flex bg-surface/80 mt-2.5">
                            <div className='bg-gain' style={{ width: `${Math.round(buyPercent)}%` }} />
                            <div className='bg-loss' style={{ width: `${Math.round(sellPercent)}%` }} />
                          </div>

                          <div className="flex items-center justify-between mt-3 text-[11px] text-muted tabular-nums">
                            <span>{formatInr(currentPool.attributes.buy_volume_usd?.h24 ?? "")} Buy Vol</span>
                            <span>{formatInr(currentPool.attributes.sell_volume_usd?.h24 ?? "")} Sell Vol</span>
                          </div>
                        </div>

                        {/* Liquidity Card */}
                        <div className="theme-card border border-card-border rounded-xl p-4">
                          <div className="flex items-center gap-1.5 text-xs text-muted font-medium">
                            <span>Liquidity</span>
                            <Info className="w-3.5 h-3.5 text-muted" />
                          </div>

                          <div className="flex items-center gap-2.5 mt-3">
                            <span className="text-xl font-bold tabular-nums">{formatInr(currentPool.attributes.reserve_in_usd)}</span>
                            <span className="bg-gain/15 text-gain text-[11px] font-medium px-2 py-0.5 rounded-full">
                              Deep
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-divider">
                            <div>
                              <p className="text-[11px] text-muted">{baseToken?.attributes.symbol.toUpperCase()} Reserve</p>
                              <p className="text-xs font-medium tabular-nums mt-0.5">
                                {formatMatricSufix(Number(currentPool.attributes.base_token_balance))} {baseToken?.attributes.symbol.toUpperCase()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[11px] text-muted">{quoteToken?.attributes.symbol.toUpperCase()} Reserve</p>
                              <p className="text-xs font-medium tabular-nums mt-0.5">
                                {formatMatricSufix(Number(currentPool.attributes.quote_token_balance))} {quoteToken?.attributes.symbol.toUpperCase()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Pool Info Card */}
                      <PoolInfo
                        currentNetwork={currentNetwork}
                        currentPool={currentPool}
                        dex={dex}
                        baseToken={baseToken}
                      />
                    </>
                  )}
                </div>


                {/* Right Bottom Column: Recent Trades */}
                <div className="xl:col-span-5 xl:relative min-h-0">
                  <RecentTrades
                    networkId={selectedNetworkId}
                    poolAddress={currentPool.attributes.address}
                    baseToken={baseToken}
                    quoteToken={quoteToken}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
