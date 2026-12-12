import {
  Info,
  DollarSign,
  BarChart3,
  Gauge,
  Bitcoin,
} from "lucide-react";

import { formatNumber, formatMatricPrefix, capitalise } from "../../../../utils/format";
import { getMarketBreadth } from "../../../../utils/calc";
import useDashboard from "../../../../hooks/useDashboard";
import { useShallow } from "zustand/react/shallow";
import { useFilterStore } from "../../../../stores/dashboard-filter-store";
import { FilterSelect } from "../../../../components/select";
import {
  filter24hChange,
  filterCategory,
  filterMarketCap,
} from "../../../../utils/mutate";
import { useMemo } from "react";
import AssetTable from "../../../../components/AssetTable";
import { CardPending } from "../../../../components/Pending";
import ErrorState from "../../../../components/ErrorState";
import { getErrorMessage } from "../../../../utils/api-error";


export default function Dashboard() {

  const {
    market: { marketData, isMarketPending, marketError, isMarketError, marketRefetch },
    trending: { trendingData, isTrendingPending, isTrendingError, trendingError, trendingRefetch },
    global: { globalData, isGlobalPending, globalError, isGlobalError, globalRefetch },
    categories: { categoriesData },
  } = useDashboard();

  const { category, categoryFilters, setCategory, marketCap, marketCapFilters, setMarketCap, change24h, change24hFilters, setChange24h } = useFilterStore(useShallow((state) => ({
    category: state.category,
    categoryFilters: state.categoryFilters,
    setCategory: state.setCategory,
    marketCap: state.marketCap,
    marketCapFilters: state.marketCapFilters,
    setMarketCap: state.setMarketCap,
    change24h: state.change24h,
    change24hFilters: state.change24hFilters,
    setChange24h: state.setChange24h,
  })))

  const filteredMarket = useMemo(() => {
    const filteredCategory = filterCategory(category, categoriesData, marketData);
    const filteredByMarketCap = filterMarketCap(marketCap, filteredCategory);
    return filter24hChange(change24h, filteredByMarketCap);
  }, [category, categoriesData, marketData, marketCap, change24h])

  const marketBreadth = getMarketBreadth(marketData);
  const marketCapChangePercentage = globalData?.data.market_cap_change_percentage_24h_usd;
  const fearGreedIndex = globalData?.data.fear_and_greed_index;


  return (
    <main className="font-body min-h-screen bg-canvas text-white">
      {/* ── Ticker Tape ── */}
      <section className="h-11 px-3 py-1 sm:px-6">
        {isTrendingPending ? <CardPending className="rounded-lg" /> :
          !trendingData && isTrendingError ?
            <ErrorState
              message={getErrorMessage(trendingError)}
              onRetry={trendingRefetch}
            /> : (
              <div className="w-full overflow-x-auto scrollbar-hide border-b border-card bg-canvas">
                <div className="flex items-center gap-8 px-2 py-1.5 whitespace-nowrap min-w-max">

                  {trendingData?.coins.map(coin => {
                    return (
                      <div key={coin.item.id} className="flex items-center gap-2">
                        <img
                          className="flex h-5 w-5 items-center justify-center"
                          src={coin.item.thumb}
                          alt={coin.item.name}
                        />
                        <span className="text-sm text-gray-300">{coin.item.name}</span>
                        <span className="text-sm font-medium tabular-nums">₹{formatNumber(coin.item.data.price)}</span>
                        <span className={`text-sm 
                          ${coin.item.data.price_change_percentage_24h.inr >= 0
                            ? "text-gain"
                            : "text-loss"
                          } tabular-nums`}>{formatNumber(coin.item.data.price_change_percentage_24h.inr)}%</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
        }
      </section>

      {/* ── Main Content ── */}
      <div className="mx-auto max-w-350 px-3 py-5 sm:px-6 sm:py-8">
        {/* ── Overview Header + Stats Cards ── */}
        <section className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between">

          {isMarketPending ? <CardPending className="min-h-36 flex-2" /> : (
            !marketData && isMarketError ? (
              <ErrorState
                message={getErrorMessage(marketError)}
                onRetry={marketRefetch}
                cols
                className="min-h-36 flex-2"
              />
            ) : (
              <div className="flex flex-2 flex-col justify-between gap-2.5">
                <div>
                  <h1 className="text-2xl font-bold leading-tight">Overview</h1>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Your portfolio, market overview and top assets.
                  </p>
                </div>

                {/* Market Breadth Card */}
                <div className="w-full rounded-xl border border-card bg-card px-4 py-3 sm:w-fit">
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <span>Market Breadth</span>
                    <Info className="h-3.5 w-3.5 text-gray-500" />
                    <span className="ml-4 text-gray-400">
                      <span className="text-xs text-gain">{formatNumber(marketBreadth?.advancing)}%</span>
                      <span className="mx-1">·</span>
                      <span className="text-xs text-loss">{formatNumber(marketBreadth?.declining)}%</span>
                    </span>
                  </div>
                  <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full sm:w-60">
                    <div className="bg-gain" style={{ width: `${marketBreadth?.advancing}%` }}></div>
                    <div className="bg-loss" style={{ width: `${marketBreadth?.declining}%` }}></div>
                  </div>
                </div>
              </div>
            )
          )}

          {isGlobalPending ? <CardPending className="min-h-36 flex-7" /> : (
            !globalData && isGlobalError ? (
              <ErrorState
                message={getErrorMessage(globalError)}
                onRetry={globalRefetch}
                cols
                className="min-h-36 flex-7"
              />
            ) : (
              <div className="grid flex-7 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {/* Total Market Cap */}
                <div className="rounded-xl border border-card bg-card px-6 py-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <DollarSign className="h-4 w-4 text-accent" />
                    <span>Total Market Cap</span>
                  </div>
                  <p className="mt-3 text-3xl font-bold tabular-nums">₹{formatMatricPrefix(globalData?.data?.total_market_cap?.inr)}</p>
                  <p className={
                    `mt-1 text-sm tabular-nums 
                  ${(marketCapChangePercentage ?? 1) >= 0 ? "text-gain" : "text-loss"}`
                  }>{formatNumber(marketCapChangePercentage)}%</p>
                </div>

                {/* 24h Volume */}
                <div className="rounded-xl border border-card bg-card px-6 py-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <BarChart3 className="h-4 w-4 text-accent" />
                    <span>24h Volume</span>
                  </div>
                  <p className="mt-3 text-3xl font-bold tabular-nums">₹{formatMatricPrefix(globalData?.data?.total_volume?.inr)}</p>
                  <p
                    className={
                      `mt-1 text-sm tabular-nums
                    ${(globalData?.data?.volume_change_percentage_24h_usd ?? 1) >= 0
                        ? "text-gain"
                        : "text-loss"}`
                    }
                  >{formatNumber(globalData?.data?.volume_change_percentage_24h_usd)}%</p>
                </div>

                {/* Market Sentiment */}
                <div className="rounded-xl border border-card bg-card px-6 py-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Gauge className="h-4 w-4 text-accent" />
                    <span>Market Sentiment</span>
                  </div>
                  <div className="mt-3 flex flex-col items-center">
                    <span className="text-3xl font-bold tabular-nums">{fearGreedIndex?.value}</span>
                    <span className={
                      `mt-1 text-sm 
                    ${(fearGreedIndex?.sentiment === "fear") || (fearGreedIndex?.sentiment === "extreme_fear") ? "text-loss" : "text-gain"}`
                    }>{capitalise(fearGreedIndex?.sentiment)}</span>
                  </div>
                </div>

                {/* BTC Dominance */}
                <div className="rounded-xl border border-card bg-card px-6 py-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Bitcoin className="h-4 w-4 text-accent" />
                    <span>BTC Dominance</span>
                  </div>
                  <p className="mt-4 text-3xl font-bold tabular-nums">{(globalData?.data?.market_cap_percentage.btc)?.toFixed(1)}%</p>
                </div>
              </div>

            ))}
        </section>

        {/* ── Filter Bar ── */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Filters */}
          <div className="flex flex-wrap items-center gap-3">

            {/* Category Dropdown */}
            <FilterSelect value={category} onChange={setCategory} values={categoryFilters} placeholder="Category" />

            {/* Market Cap Dropdown */}
            <FilterSelect value={marketCap} onChange={setMarketCap} values={marketCapFilters} placeholder="MarketCap" />

            {/* 24h Change Dropdown */}
            <FilterSelect value={change24h} onChange={setChange24h} values={change24hFilters} placeholder="24h Change" />
          </div>


        </div>

        {/* ── Asset Table ── */}
        <AssetTable
          marketData={filteredMarket.slice(0, 10)}
          isPending={isMarketPending}
          isError={isMarketError}
          error={marketError}
          reFetch={marketRefetch}
        />
      </div>
    </main>
  );
}
