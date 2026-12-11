import {
  Camera,
  CandlestickChart,
  ChevronDown,
  CircleDollarSign,
  Coins,
  Copy,
  ExternalLink,
  Info,
  Maximize2,
  SlidersHorizontal,
  Star,
  TrendingUp,
} from "lucide-react";
import useNetwork from "../../../../hooks/useNetwork";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Pool } from "../../../../types/trade";
import { MarketSelectorBar } from "../../../../components/MarketSelectorBar";
import PoolIcon from "../../../../components/icons/PoolIcon";
import { convertToINR } from "../../../../utils/calc";
import { formatMatricPrefix, formatNumber } from "../../../../utils/format";
import BuySellCard from "../../../../components/BuySellCard";
import { poolQuery } from "../../../../queries/gecko-terminal";
import { RateQuery } from "../../../../queries/other";
import Pending from "../../../../components/Pending";
import ErrorState from "../../../../components/ErrorState";
import { EmptyState, InvalidState } from "../../../../components/TradingStates";
import { getErrorMessage } from "../../../../utils/api-error";

const emptyPool: Pool = {
  id: "",
  type: "pool",
  attributes: {
    base_token_price_usd: "",
    base_token_price_native_currency: "",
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

  const [searchParams, setSearchParams] = useSearchParams();
  const { networks, isFetching: isNetworkFetching, isError: isNetworkError, error: networkError, refetch: networkRefetch } = useNetwork();
  const selectedNetworkId = searchParams.get("network");
  const selectedPoolId = searchParams.get("pool");
  const currentNetwork = networks.find(network => (network.id === selectedNetworkId)) ?? { name: "", id: "" }

  const { data: rateData, isError: isRateError } = useQuery(RateQuery());
  const { data: pools, isFetching: isPoolsFetching, isError: isPoolsError, error: poolError } = useQuery(poolQuery.all(selectedNetworkId));
  const { data: included } = useQuery(poolQuery.included(selectedNetworkId, selectedPoolId))

  const error = networkError || poolError
  const inrRate = rateData?.rates?.INR;
  const matchedPool = pools?.data?.find(pool => (pool.id === selectedPoolId));
  const currentPool = matchedPool ?? emptyPool;
  const baseToken = included?.baseToken;
  const quoteToken = included?.quoteToken;
  const dex = included?.dex ?? {
    id: "",
    type: "dex",
    attributes: {
      name: ""
    }
  }
  const buys = currentPool.attributes.transactions.h24.buys;
  const sells = currentPool.attributes.transactions.h24.sells;

  const buySellRatio = sells > 0
    ? (buys / sells).toFixed(2)
    : null;

  function formatInr(usd: string) {
    if (typeof inrRate !== "number") {
      return isRateError ? "Rate unavailable" : "Loading rate...";
    }

    const amountInr = convertToINR(Number(usd), inrRate);
    if (!Number.isFinite(amountInr)) return "Invalid amount";

    const formattedAmount = amountInr >= 1_000_000
      ? formatMatricPrefix(amountInr)
      : amountInr.toLocaleString("en-IN", { maximumFractionDigits: 2 });

    return `₹${formattedAmount}`;
  }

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
        } else (
          await navigator.clipboard.writeText(url)
        )
      }
    }


  }
  console.log(`network is fetching: ${isNetworkFetching}, pools are fetching: ${isPoolsFetching} `)

  if (isNetworkFetching || isPoolsFetching) return <Pending />

  if (networks.length === 0 && isNetworkError || (pools?.data.length === 0 || pools?.included?.length === 0) && isPoolsError) return (
    <ErrorState
      message={getErrorMessage(error)}
      cols
      onRetry={networkRefetch}
      className="min-h-[calc(100vh-4.5rem)]"
    />
  )

  return (
    <div className="min-h-screen bg-canvas text-white font-body px-4 p-2 md:p-4">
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
        />

        {/* Main Workspace Grid */}
        {!selectedPoolId ? (
          <EmptyState />
        ) : !matchedPool ? (
          <InvalidState />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Sidebar */}
            <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
              {/* Token Pair & Stats Card */}
              <div className="bg-card border border-card rounded-xl p-4">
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
                        <ExternalLink onClick={handleShare} className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                      </div>
                      <p className="text-xs text-slate-400">{dex.attributes.name}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="p-2 rounded-lg border border-card hover-card text-slate-300"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2.5 flex-wrap">
                  <span className="text-lg font-semibold tabular-nums">{formatNumber(Number(currentPool.attributes.base_token_price_quote_token))} {quoteToken?.attributes.name ?? ""}</span>
                  <span className="bg-gain/15 text-gain text-xs font-medium px-2.5 py-0.5 rounded-full tabular-nums">
                    {currentPool.attributes.price_change_percentage.h24}% (24h)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-4 mt-4 border-t border-card">
                  <div>
                    <p className="text-[11px] text-slate-400">24h Volume</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.volume_usd.h24)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Liquidity</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.reserve_in_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">24h Txns</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{Number(currentPool.attributes.transactions.h24.buys) + Number(currentPool.attributes.transactions.h24.sells)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Market Cap</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.market_cap_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">FDV</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{formatInr(currentPool.attributes.fdv_usd)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Buy/Sell Ratio</p>
                    <p className="text-sm font-semibold tabular-nums mt-0.5">{buySellRatio}</p>
                  </div>
                </div>
              </div>

              {/* Buy / Sell Swap Card */}
              <BuySellCard
                currentPool={currentPool}
                baseToken={baseToken}
                quoteToken={quoteToken}
              />
            </div>

            {/* Right Main Area */}
            <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
              {/* Price Chart Card */}
              <div className="bg-card border border-card rounded-xl p-4">
                {/* Chart Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-card">
                  <div className="flex items-center gap-1 bg-canvas/70 border border-card rounded-lg p-1">
                    <button
                      type="button"
                      className="bg-accent text-white text-xs font-medium px-3 py-1.5 rounded-md"
                    >
                      Price Chart
                    </button>
                    <button
                      type="button"
                      className="text-slate-400 hover:text-white text-xs font-medium px-3 py-1.5 rounded-md"
                    >
                      Depth
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Timeframe Selector */}
                    <div className="flex items-center gap-0.5 bg-canvas/70 border border-card rounded-lg p-1 text-xs">
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                      >
                        1m
                      </button>
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                      >
                        5m
                      </button>
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                      >
                        15m
                      </button>
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded bg-accent text-white font-medium"
                      >
                        1h
                      </button>
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                      >
                        4h
                      </button>
                      <button
                        type="button"
                        className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                      >
                        1D
                      </button>
                    </div>

                    {/* Chart Type */}
                    <div className="flex items-center gap-0.5 bg-canvas/70 border border-card rounded-lg p-1">
                      <button
                        type="button"
                        className="p-1.5 rounded bg-card text-accent"
                      >
                        <CandlestickChart className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="p-1.5 rounded text-slate-400 hover:text-white"
                      >
                        <TrendingUp className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Indicators */}
                    <button
                      type="button"
                      className="bg-canvas/70 border border-card hover-card rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 text-slate-200"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Indicators</span>
                    </button>

                    {/* Snapshot & Fullscreen */}
                    <button
                      type="button"
                      className="bg-canvas/70 border border-card hover-card rounded-lg p-1.5 text-slate-300"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="bg-canvas/70 border border-card hover-card rounded-lg p-1.5 text-slate-300"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Blank Price Chart Graph Placeholder */}
                <div className="mt-3 h-90 w-full rounded-lg border border-dashed border-card bg-canvas/40">
                  {/* Price Chart Graph Placeholder */}
                </div>
              </div>

              {/* Bottom Analytics & Recent Trades */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                {/* Left Bottom Column */}
                <div className="xl:col-span-7 flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Buy / Sell Activity */}
                    <div className="bg-card border border-card rounded-xl p-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                        <span>Buy / Sell Activity (24h)</span>
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                      </div>

                      <div className="flex items-center justify-between mt-3 text-base font-semibold tabular-nums">
                        <span className="text-gain">62% Buy</span>
                        <span className="text-loss">38% Sell</span>
                      </div>

                      <div className="h-2 w-full rounded-full overflow-hidden flex bg-canvas mt-2.5">
                        <div className="w-[62%] bg-gain" />
                        <div className="w-[38%] bg-loss" />
                      </div>

                      <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400 tabular-nums">
                        <span>$5.39M Buy Vol</span>
                        <span>$3.31M Sell Vol</span>
                      </div>
                    </div>

                    {/* Liquidity Card */}
                    <div className="bg-card border border-card rounded-xl p-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                        <span>Liquidity</span>
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                      </div>

                      <div className="flex items-center gap-2.5 mt-3">
                        <span className="text-xl font-bold tabular-nums">$12.40M</span>
                        <span className="bg-gain/15 text-gain text-[11px] font-medium px-2 py-0.5 rounded-full">
                          Deep
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-card">
                        <div>
                          <p className="text-[11px] text-slate-400">WETH Reserve</p>
                          <p className="text-xs font-medium tabular-nums mt-0.5">
                            6,203.18 WETH
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-slate-400">USDC Reserve</p>
                          <p className="text-xs font-medium tabular-nums mt-0.5">
                            $12.40M
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pool Info Card */}
                  <div className="bg-card border border-card rounded-xl p-4">
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        className="bg-accent/20 text-accent border border-accent/40 font-medium px-3 py-1.5 rounded-lg"
                      >
                        Pool Info
                      </button>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-white font-medium px-3 py-1.5 rounded-lg"
                      >
                        Token Info
                      </button>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-white font-medium px-3 py-1.5 rounded-lg"
                      >
                        Links
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 mt-3 border-t border-card">
                      <div>
                        <p className="text-[11px] text-slate-400">DEX</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <CircleDollarSign className="w-3.5 h-3.5 text-accent" />
                          <span className="text-xs font-medium">Uniswap V3</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Network</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Coins className="w-3.5 h-3.5 text-accent" />
                          <span className="text-xs font-medium">Ethereum</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Pool Address</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs font-medium tabular-nums">
                            0x8ad5...e1f2
                          </span>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Created</p>
                        <p className="text-xs font-medium mt-1">Mar 21, 2023</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Bottom Column: Recent Trades */}
                <div className="xl:col-span-5 bg-card border border-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-200 font-medium">
                      <span>Recent Trades</span>
                      <Info className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <button
                      type="button"
                      className="bg-canvas/70 border border-card hover-card rounded-lg px-2.5 py-1 text-xs flex items-center gap-1.5 text-slate-300"
                    >
                      <span>All</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>

                  <div className="overflow-x-auto scrollbar-hide">
                    <table className="w-full text-xs tabular-nums">
                      <thead>
                        <tr className="text-slate-400 border-b border-card text-left">
                          <th className="pb-2 font-medium">Time</th>
                          <th className="pb-2 font-medium">Type</th>
                          <th className="pb-2 font-medium text-right">
                            Amount (WETH)
                          </th>
                          <th className="pb-2 font-medium text-right">
                            Price (USDC)
                          </th>
                          <th className="pb-2 font-medium text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222646]">
                        <tr>
                          <td className="py-2.5 text-slate-300">12:34:21</td>
                          <td className="py-2.5 text-gain font-medium">Buy</td>
                          <td className="py-2.5 text-right">0.5230</td>
                          <td className="py-2.5 text-right">2,000.34</td>
                          <td className="py-2.5 text-right">$1,046.18</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 text-slate-300">12:34:07</td>
                          <td className="py-2.5 text-loss font-medium">Sell</td>
                          <td className="py-2.5 text-right">1.2000</td>
                          <td className="py-2.5 text-right">1,999.80</td>
                          <td className="py-2.5 text-right">$2,399.76</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 text-slate-300">12:33:52</td>
                          <td className="py-2.5 text-gain font-medium">Buy</td>
                          <td className="py-2.5 text-right">0.3000</td>
                          <td className="py-2.5 text-right">1,999.92</td>
                          <td className="py-2.5 text-right">$599.98</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 text-slate-300">12:33:41</td>
                          <td className="py-2.5 text-loss font-medium">Sell</td>
                          <td className="py-2.5 text-right">0.7500</td>
                          <td className="py-2.5 text-right">1,998.64</td>
                          <td className="py-2.5 text-right">$1,498.98</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 text-slate-300">12:33:28</td>
                          <td className="py-2.5 text-gain font-medium">Buy</td>
                          <td className="py-2.5 text-right">2.0000</td>
                          <td className="py-2.5 text-right">2,000.00</td>
                          <td className="py-2.5 text-right">$4,000.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
