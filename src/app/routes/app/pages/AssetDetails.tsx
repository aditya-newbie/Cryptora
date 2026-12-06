import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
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
  Search,
  Share2,
  Star,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { useParams } from "react-router";
import { fetchCoinDetail, fetchCoinMarket } from "../../../../services/coingecko";
import { formatMatricPrefix, formatNumber } from "../../../../utils/format";
import { changeTextClass } from "../../../../utils/other";
import Description from "../../../../components/Description";
import { MarketTrend, RsiChart, TreadingVolume } from "../../../../components/AssetCharts";
import React, { useEffect, useRef, useState } from "react";
import { getCurrentRsi } from "../../../../utils/calc";
import { dbPromise, updateUser } from "../../../../db";
import NetworkSelector from "../../../../components/NetworkSelector";
import { fetchSelectedPools } from "../../../../services/gecko-terminal";
import PoolSelector from "../../../../components/PoolSelector";
import useTokenNetwork from "../../../../hooks/useTokenNetwork";
import type { TokenNetwork } from "../../../../types/trade";
import { useEventListener } from "../../../../hooks/useEventListener";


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

const primaryChartOptions = ["Price", "Market Cap"]
const emptyTokenNetwork: TokenNetwork = {
  id: "",
  name: "",
  tokenAddress: "",
}

export default function AssetDetails() {
  const { coinId } = useParams();
  const [activeTimeSpan, setActiveTimeSpan] = useState(timeSpans[0].days);
  const [activePrimaryChart, setActivePrimaryChart] = useState("Price");
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState<number | undefined>();
  const [reciveAmount, setReciveAmount] = useState<number | null>(0.00)
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState<"Network" | "Pool">("Network");
  const { tokenNetworks } = useTokenNetwork(coinId);
  const [selectQuery, setSelectQuery] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState(emptyTokenNetwork)
  const convertDropdownRef = useRef<HTMLFormElement>(null);
  const tradeDropdownRef = useRef<HTMLDivElement>(null);


  const { data: selectedPools, isPending: poolsPending } = useQuery({
    queryKey: ["selectedPools", selectedNetwork.id, selectedNetwork.tokenAddress],
    queryFn: () => fetchSelectedPools(selectedNetwork.id, selectedNetwork.tokenAddress),
    enabled: !!selectedNetwork.id && !!selectedNetwork?.tokenAddress
  })

  const coinDetailQuery = useQuery({
    queryKey: ["coinDetail", coinId],
    queryFn: () => fetchCoinDetail(coinId),
  });

  const MarketChartQuery = useQuery({
    queryKey: ["MarketChart", coinId, activeTimeSpan],
    queryFn: () => fetchCoinMarket(coinId, activeTimeSpan),
  });

  useEffect(() => {
    async function getBalance() {
      const db = await dbPromise
      const user = await db.get("users", "local-user")
      setAvailableBalance(user?.paperCurrency)
    }
    getBalance()
  }, [])

  useEventListener<MouseEvent>("mousedown", (event) => {
    if ((!tradeDropdownRef.current?.contains(event.target as Node)) || (!convertDropdownRef.current?.contains(event.target as Node))) {
      setIsConvertOpen(false);
      setIsTradeOpen(false);
    }
  })

  const coin = coinDetailQuery.data;
  const marketData = coin?.market_data;
  const athChange = marketData?.ath_change_percentage.inr;
  const atlChange = marketData?.atl_change_percentage.inr;
  const activeTime = timeSpans.find(timeSpan => timeSpan.days === activeTimeSpan);
  const priceChangeTimeframes = [
    { label: "24H", value: marketData?.price_change_percentage_24h },
    { label: "7D", value: marketData?.price_change_percentage_7d },
    { label: "30D", value: marketData?.price_change_percentage_30d },
    { label: "1Y", value: marketData?.price_change_percentage_1y },
  ];

  function changeBadgeClass(change: number | null | undefined) {
    if (change == null) {
      return "bg-gray-500/15 text-gray-400";
    }

    return change < 0 ? "bg-loss/15 text-loss" : "bg-gain/15 text-gain";
  }
  async function handleConvert(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsConvertOpen(false);
    const formData = new FormData(event.currentTarget);
    const deduce = Number(formData.get("amount"))
    if (availableBalance === undefined || deduce === null) return;
    const newPaperCurrency = availableBalance - deduce
    updateUser({
      paperCurrency: newPaperCurrency
    })
    event.currentTarget.reset();
  }
  function handleConvertAmount(event: React.ChangeEvent<HTMLInputElement>) {
    const currentPrice = coinDetailQuery?.data?.market_data.current_price.inr;
    if (!currentPrice) return;
    const reciveAmmount = Number((Number(event.target.value) * 1 / currentPrice).toFixed(6));
    setReciveAmount(reciveAmmount);
  }

  function handleSelectQuery(event: React.ChangeEvent<HTMLInputElement>) {
    setSelectQuery(event.target.value)
  }

  return (
    <main className="min-h-screen bg-canvas px-3 pb-7 text-white sm:px-6">
      <div className="mx-auto max-w-350">
        <div className="flex h-7 items-center gap-2 text-[10px] text-gray-400">
          <span className="text-accent">⌃ Markets</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-200">
            {coin?.name} ({coin?.symbol.toUpperCase()})
          </span>
        </div>

        <section className="flex min-h-18 flex-wrap items-center justify-between gap-y-3 rounded-xl border border-card-border bg-card px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-3">
            <img className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" src={coinDetailQuery?.data?.image.large} />

            <div className="min-w-0">
              <h1 className="text-lg font-bold">{coin?.name}</h1>
              <p className="text-[10px] text-gray-300">
                {coin?.symbol.toUpperCase()}
                <span className="mx-1">•</span>
                Rank #{marketData?.market_cap_rank}
              </p>
              <div className="mt-1 flex gap-1">
                <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                  {coin?.categories[1]}
                </span>
                <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                  Store of Value
                </span>
              </div>
            </div>

            <div className="ml-1 border-l border-card-border pl-4 sm:ml-8 sm:pl-5">
              <p className="whitespace-nowrap text-xl font-bold tabular-nums sm:text-2xl">
                ₹{formatNumber(marketData?.current_price.inr)}
              </p>
              <p className={`mt-1 inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${changeBadgeClass(marketData?.price_change_percentage_24h)}`}>
                {formatNumber(marketData?.price_change_24h)} (
                {formatNumber(marketData?.price_change_percentage_24h)}%)
                <span className="ml-1 font-normal text-gray-300">24h</span>
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-7 rounded-xl border border-card-border bg-canvas/60 px-5 py-2 sm:flex lg:gap-9 lg:px-6">
            {priceChangeTimeframes.map(({ label, value }) => (
              <div key={label} className="min-w-17 text-center">
                <p className="text-[11px] text-gray-300">{label}</p>
                <p className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${changeBadgeClass(value)}`}>
                  {formatNumber(value)}%
                </p>
              </div>
            ))}
          </div>

          <div className="relative ml-3 flex shrink-0 items-center gap-2">
            <button
              type="button"
              className={`flex h-9 min-w-24 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition hover:opacity-90 ${tokenNetworks
                ? "bg-accent"
                : "bg-purple-900/20 text-slate-400/50"
                }`}
              onClick={() => {
                setIsTradeOpen(prev => !prev);
                setIsConvertOpen(false)
              }}
              disabled={!tokenNetworks}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Trade</span>
            </button>

            <div
              className={`absolute h-auto w-60 bg-card border border-card top-13 right-31 rounded-xl px-3 py-2 ${isTradeOpen ? "visible" : "hidden"}`}
              ref={tradeDropdownRef}
            >
              <p className="font-semibold text-sm">
                Select {isSelecting}
              </p>
              <p className="text-slate-400 text-[10px]">
                {
                  isSelecting === "Network"
                    ? "Choose the bolckchain to trade on."
                    : `Choose a trading pool for ${coinDetailQuery.data?.symbol}`
                }
              </p>

              {coinDetailQuery.data?.categories[1] === "Layer 1 (L1)" && isSelecting === "Network" && (
                <div className="mt-2 flex items-start gap-2 rounded-md border border-amber-400/70 bg-amber-500/15 p-2">
                  <Info className="mt-0.5 size-4 shrink-0 text-amber-400/70" />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[10px] font-medium leading-tight text-yellow-200">
                      Layer 1 native coins aren't available for direct trading.
                    </p>
                    <p className="text-[9px] leading-tight text-gray-300">
                      Trade a wrapped version of the token (e.g. WBTC) on a supported network instead.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-2 flex items-center border-[1.3px] rounded-md border-accent/40 px-2 py-1 text-slate-300">
                <Search className="size-4 inline-block" />
                <input
                  className="outline-none w-8/10 ml-2 text-xs"
                  placeholder={`Search ${isSelecting.toLowerCase()}s...`}
                  value={selectQuery}
                  onChange={handleSelectQuery}
                />
              </div>

              {
                isSelecting === "Network" && tokenNetworks
                  ? <NetworkSelector
                    networks={tokenNetworks}
                    query={selectQuery}
                    setSelectedNetwork={setSelectedNetwork}
                    setIsSelecting={setIsSelecting}
                  />
                  : <PoolSelector
                    pools={selectedPools}
                    query={selectQuery}
                    networkId={selectedNetwork.id}
                    poolsPending={poolsPending}
                    setIsSelecting={setIsSelecting}
                  />
              }

            </div>

            <button
              type="button"
              className="hover-card flex h-9 min-w-26 items-center justify-center gap-1.5 rounded-lg border border-card-border bg-card-hover/60 px-4 text-xs font-semibold text-gray-200 transition hover:text-white"
              onClick={() => {
                setIsConvertOpen(prev => !prev);
                setIsTradeOpen(false)
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Convert</span>
            </button>

            <form
              className={`bg-card absolute top-13 right-12 h-58 w-44 border border-card rounded-xl px-3 py-2 ${isConvertOpen
                ? "visible"
                : "hidden"
                }`}
              onSubmit={handleConvert}
              ref={convertDropdownRef}
            >
              <p className="text-slate-400 text-xs font-semibold flex items-center justify-between">
                <span>
                  <ArrowLeftRight className="size-3 inline-block mr-2 -translate-y-[1px]" />
                  Convert {coinDetailQuery.data?.symbol.toUpperCase()}
                </span>
                <button>
                  <X className="size-3" />
                </button>
              </p>
              <p
                className="text-[8px] text-slate-300 mt-2 text-right"
              >Current Balance: {availableBalance}</p>

              <div className="relative mt-4">
                <span className="absolute -top-2 left-1 text-slate-400 text-[10px] bg-card">
                  Amount
                </span>
                <div className="border border-accent/40 rounded-md px-1 h-8 text-gray-200  ">
                  <input
                    className="outline-0 h-full text-xs leading-none w-3/4 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    name="amount"
                    type="number"
                    inputMode="decimal"
                    placeholder="0.00"
                    onChange={handleConvertAmount}
                  />
                  <span className="text-xs">INR</span>
                </div>
              </div>
              <div
                className="border border-accent/60 rounded-full size-5 flex items-center justify-center mx-auto mt-2">
                <ArrowDown className="size-4 text-gray-100 stroke-2" />
              </div>
              <div className="relative mt-2">
                <span className="absolute -top-2 left-1 text-slate-400 text-[10px] bg-card">
                  You Recive
                </span>
                <div className="border border-accent/40 bg-accent/5 rounded-md px-1 h-8 text-gray-200 text-xs pt-2">
                  <span className="mr-25">{reciveAmount}</span>
                  {coinDetailQuery.data?.symbol.toUpperCase()}
                </div>
              </div>

              <p className="text-slate-300 text-[8px] mt-3">
                Rate:
                <span className="ml-12">
                  1 {coinDetailQuery.data?.symbol.toUpperCase()} = {coinDetailQuery.data?.market_data.current_price.inr ?? 0} INR
                </span>
              </p>

              <button
                className="w-full text-sm bg-accent rounded-md mt-4"
                type="submit"
              >
                Confirm
              </button>

            </form>

            <button
              type="button"
              aria-label="Add to watchlist"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent text-gray-200"
            >
              <Star className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Share"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border text-gray-200"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,2fr)_minmax(245px,1fr)]">
          <div className="rounded-xl border border-card-border bg-card p-3 sm:p-4">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-1.5">

                {primaryChartOptions.map(option => {
                  return (
                    <label key={option} className={`rounded-lg border bg-accent/20 px-3.5 py-1 ${activePrimaryChart === option
                      ? "border-accent bg-accent/20"
                      : "border-card-border text-gray-300"
                      }`} >
                      <span className="text-xs">{option}</span>
                      <input
                        type="radio"
                        name="primary-chart-option"
                        className="hidden"
                        value={option}
                        onChange={e => { setActivePrimaryChart(e.target.value) }}
                      />

                    </label>
                  )
                })}

              </div>
              <div className="flex items-center rounded-xl border-2 border-card-border">
                {timeSpans.map(timeSpan => {
                  return (
                    <label key={timeSpan.time} className={`px-1.5 rounded-lg ${timeSpan.days === activeTimeSpan
                      ? "bg-violet-500"
                      : ""
                      }`}>
                      <span className="text-xs text-gray-300">
                        {timeSpan.time}
                      </span>
                      <input
                        type="radio"
                        name="time-span"
                        className="hidden"
                        value={timeSpan.days}
                        onChange={(e) => setActiveTimeSpan(e.target.value)}
                      />
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="mt-1 h-50 sm:h-[250px]">
              <MarketTrend
                marketTrendData={
                  activePrimaryChart === "Price"
                    ? MarketChartQuery?.data?.price
                    : MarketChartQuery?.data?.market_caps
                }
                timeSpan={activeTime}
              />
            </div>
          </div>

          <aside className="rounded-xl border border-card-border bg-card p-3 sm:p-4">
            <h2 className="text-sm font-bold">Market Statistics</h2>
            <div className="mt-1.5">
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="size-3 shrink-0" />
                  Market Cap
                  <Info className="h-2.5 w-2.5 text-gray-500" />
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetailQuery?.data?.market_data.market_cap.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Coins className="size-3 shrink-0" />
                  Fully Diluted Valuation
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetailQuery?.data?.market_data.fully_diluted_valuation.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Wallet className="h-3 w-3 shrink-0" />
                  24h Volume
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetailQuery?.data?.market_data.total_volume.inr)}</span>
              </div>

              <div className="my-1 border-t border-card-border" />

              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Circulating Supply
                </span>
                <span className="shrink-0">{formatMatricPrefix(coinDetailQuery?.data?.market_data.circulating_supply)} {coinDetailQuery?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Total Supply
                </span>
                <span>{formatMatricPrefix(coinDetailQuery?.data?.market_data.total_supply)} {coinDetailQuery?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Coins className="h-3 w-3 shrink-0" />
                  Max Supply
                </span>
                <span>{formatMatricPrefix(coinDetailQuery?.data?.market_data.max_supply)} {coinDetailQuery?.data?.symbol.toUpperCase()}</span>
              </div>

              <div className="my-2 border-t border-card-border" />

              <div className="flex mb-1.5 min-h-[22px] items-center justify-between gap-2 text-[14px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <ArrowUpRight className="h-3 w-3" />
                  All-Time High
                  <Info className="h-2.5 w-2.5 text-gray-500" />
                </span>
                <span>
                  ₹{marketData?.ath.inr}{" "}
                  <span className={changeTextClass(athChange)}>
                    ({formatNumber(athChange)}%)
                  </span>
                </span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 text-[14px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <ArrowDownRight className="h-3 w-3" />
                  All-Time Low
                </span>
                <span>
                  ₹{marketData?.atl.inr}{" "}
                  <span className={changeTextClass(atlChange)}>
                    ({formatNumber(atlChange)}%)
                  </span>
                </span>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-2.5 rounded-xl border border-card-border bg-card p-3 sm:p-4">
          <h2 className="text-sm font-bold">Technical &amp; Market Activity</h2>
          <div className="mt-2 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <div className="rounded-xl border border-card-border p-2.5">
              <div className="mb-1 flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1.5 font-semibold">
                  Trading Volume
                  <Info className="h-3 w-3 text-gray-400" />
                </span>

              </div>
              <div className="h-[105px]">
                <TreadingVolume volumeData={MarketChartQuery?.data?.total_volumes} timeSpan={activeTime} />
              </div>
            </div>

            <div className="rounded-xl border border-card-border p-2.5">
              <div className="mb-1 flex items-center justify-between text-[10px]">
                <span className="flex items-center gap-1.5 font-semibold">
                  RSI (14)
                  <Info className="h-3 w-3 text-gray-400" />
                </span>
                <span className="font-bold">
                  {getCurrentRsi(MarketChartQuery?.data?.price, activeTime?.time)}
                  <span className="ml-1 rounded-full border border-card-border px-2 py-0.5 text-[9px] font-normal text-gray-300">
                    Neutral
                  </span>
                </span>
              </div>
              <div className="h-[105px]">
                <RsiChart coinId={coinId} timeSpan={activeTime} />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-2.5 rounded-xl border border-card-border bg-card p-3 sm:p-4">
          <h2 className="text-base font-bold">About Bitcoin</h2>
          <div className="mt-1.5 grid gap-4 text-[10px] sm:grid-cols-[1.15fr_1fr_0.7fr]">
            <Description description={coinDetailQuery?.data?.description.en ?? ''} />

            <div className="space-y-0.5 sm:border-r sm:border-card-border sm:pr-4">
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <Globe className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Website</span>
                <a className="truncate text-purple-300 underline" href={coinDetailQuery?.data?.links.homepage[0]} target="blank">
                  {coinDetailQuery?.data?.links.homepage[0]}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <Blocks className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Whitepaper</span>
                <a className="truncate text-purple-300 underline" href={coinDetailQuery?.data?.links.whitepaper} target="blank">
                  {coinDetailQuery?.data?.links.whitepaper}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Blockchain</span>
                <a className="w-70 truncate text-purple-300 underline whitespace-nowrap overflow-hidden" href={coinDetailQuery?.data?.links.blockchain_site[0]} target="blank">
                  {coinDetailQuery?.data?.links.blockchain_site[0]}...
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <CalendarDays className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Genesis Date</span>
                <span className="truncate text-purple-300">{coinDetailQuery?.data?.genesis_date}</span>
              </div>
              <div className="flex min-h-5 items-center gap-2">
                <Link2 className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Categories</span>
                <span className="min-h-[18px] min-w-10 rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                  {coinDetailQuery?.data?.categories[1]}
                </span>
                <span className="rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                  Store of Value
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-medium">Community</h3>
              <div className="mt-1 space-y-0.5">
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">X</span>
                  <span className="truncate text-purple-300">{coinDetailQuery?.data?.links.twitter_screen_name}</span>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">Reddit</span>
                  <a href={coinDetailQuery?.data?.links.subreddit_url ?? ""} target="blank" className="truncate text-purple-300">{coinDetailQuery?.data?.links.subreddit_url}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">GitHub</span>
                  <a href={coinDetailQuery.data?.links.repos_url.github[0] ?? ""} target="blank" className="truncate text-purple-300">{coinDetailQuery.data?.links.repos_url.github[0]}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">Telegram</span>
                  <span className="truncate text-purple-300">{coinDetailQuery?.data?.links.telegram_channel_identifier}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div >
    </main >
  );
}
