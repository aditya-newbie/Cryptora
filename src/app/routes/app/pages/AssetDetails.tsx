import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Blocks,
  CalendarDays,
  ChevronDown,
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
  X,
} from "lucide-react";
import { useParams } from "react-router";
import { formatMatricPrefix, formatNumber } from "../../../../utils/format";
import { changeTextClass } from "../../../../utils/other";
import Description from "../../../../components/Description";
import { MarketTrend, RsiChart, TreadingVolume } from "../../../../components/AssetCharts";
import React, { useEffect, useRef, useState } from "react";
import { dbPromise, type Holding } from "../../../../db";
import { useEventListener } from "../../../../hooks/useEventListener";
import { coinDetailQuery } from "../../../../queries/coingecko";
import AssetTrade from "../../../../components/AssetTrade";
import useTokenNetwork from "../../../../hooks/useTokenNetwork";
import Pending from "../../../../components/Pending";
import ErrorState from "../../../../components/ErrorState";
import { getErrorMessage } from "../../../../utils/api-error";
import { NetworkIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "../../../../assets/not-available-network.svg";
import type { TokenNetwork } from "../../../../types/trade";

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
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isConvertNetworkOpen, setIsConvertNetworkOpen] = useState(false);
  const [convertSelectedNetwork, setConverSelectedNetwork] = useState<TokenNetwork | null>(null);
  const [availableBalance, setAvailableBalance] = useState<number>(0);
  const [inputAmount, setInputAmount] = useState("0");
  const { tokenNetworks } = useTokenNetwork(coinId);
  const [isTradeOpen, setIsTradeOpen] = useState(false);

  const convertDropdownRef = useRef<HTMLFormElement>(null);
  const tradeDropdownRef = useRef<HTMLDivElement>(null);
  const convertButtonRef = useRef<HTMLButtonElement>(null);
  const tradeButtonRef = useRef<HTMLButtonElement>(null);

  const [isConverting, setIsConverting] = useState(false);
  const isConvertingRef = useRef(false);

  const coinDetail = useQuery(coinDetailQuery(coinId));

  useEffect(() => {
    async function getBalance() {
      const db = await dbPromise
      const user = await db.get("users", "local-user");
      if (!user) return;
      setAvailableBalance(user?.paperCurrency)
    }
    getBalance()
  }, [isConvertOpen])

  useEventListener<MouseEvent>("mousedown", (event) => {
    if ((!tradeDropdownRef.current?.contains(event.target as Node)) && (!tradeButtonRef.current?.contains(event.target as Node))) {
      setIsTradeOpen(false);
    }
    if ((!convertDropdownRef.current?.contains(event.target as Node)) && (!convertButtonRef.current?.contains(event.target as Node))) {
      setIsConvertOpen(false);
      setIsConvertNetworkOpen(false);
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
  const inputAmountNumber = Number(inputAmount);
  const exchangeRate = coin?.market_data.current_price.inr ?? 1;
  const reciveAmount = inputAmountNumber / exchangeRate;

  function changeBadgeClass(change: number | null | undefined) {
    if (change == null) {
      return "bg-gray-500/15 text-gray-400";
    }

    return change < 0 ? "bg-loss/15 text-loss" : "bg-gain/15 text-gain";
  }
  async function handleConvert(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isConverting) return;
    isConvertingRef.current= true;
    setIsConverting(true)

    try {
      const formData = new FormData(event.currentTarget);
      const amount = Number(formData.get("amount"))

      if (availableBalance === undefined || availableBalance < inputAmountNumber) return;
      if (!Number.isFinite(amount) || amount <= 0) return;
      if (!convertSelectedNetwork) return;
      if (!convertSelectedNetwork.id || !convertSelectedNetwork.name || !convertSelectedNetwork.tokenAddress) return;

      const db = await dbPromise;
      const tx = db.transaction(["users", "holdings"], "readwrite");
      const userStore = tx.objectStore("users");
      const holdingsStore = tx.objectStore("holdings");
      const users = await userStore.get("local-user");

      if (!users) {
        await tx.done;
        return;
      }

      const newBalance = users.paperCurrency - amount;
      const reciveToken = amount / exchangeRate;

      userStore.put({
        ...users,
        paperCurrency: newBalance
      })

      const savedToken = await holdingsStore.get([convertSelectedNetwork?.id, convertSelectedNetwork?.tokenAddress])

      if (!savedToken) {
        const newToken: Holding = {
          networkId: convertSelectedNetwork.id,
          tokenAddress: convertSelectedNetwork.tokenAddress,
          amount: reciveToken,
        }

        holdingsStore.add(newToken)
      } else {
        holdingsStore.put({
          ...savedToken,
          amount: savedToken.amount + reciveToken
        })
      }
      
      await tx.done;
      setAvailableBalance(newBalance);

    } finally {
      setIsConvertOpen(false);
      setInputAmount("0");
      isConvertingRef.current = false;
      setIsConverting(false);
    }


  }

  function handleConvertAmount(event: React.ChangeEvent<HTMLInputElement>) {
    setInputAmount(event.target.value)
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
            <img className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" src={coinDetail?.data?.image.large} />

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

          <div className="relative flex flex-wrap items-center gap-2 sm:ml-3">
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
              ref={tradeButtonRef}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Trade</span>
            </button>

            <AssetTrade
              coinId={coinId}
              isTradeOpen={isTradeOpen}
              tradeDropdownRef={tradeDropdownRef}
              tokenNetworks={tokenNetworks}
            />

            <button
              type="button"
              className="hover-card flex h-9 min-w-26 items-center justify-center gap-1.5 rounded-lg border border-card-border bg-card-hover/60 px-4 text-xs font-semibold text-gray-200 transition hover:text-white"
              onClick={() => {
                setIsConvertOpen(prev => !prev);
                setIsTradeOpen(false)
              }}
              ref={convertButtonRef}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Convert</span>
            </button>

            <form
              className={`bg-card absolute top-12 right-0 z-30 w-72 border border-card-border rounded-xl p-3.5 shadow-2xl sm:right-12 ${isConvertOpen
                ? "visible"
                : "hidden"
                }`}
              onSubmit={handleConvert}
              ref={convertDropdownRef}
            >
              <div className="text-slate-400 text-xs font-semibold flex items-center justify-between">
                <span>
                  <ArrowLeftRight className="size-3 inline-block mr-2 -translate-y-[1px]" />
                  Convert {coinDetail.data?.symbol.toUpperCase()}
                </span>
                <button
                  type="button"
                  aria-label="Close convert"
                  onClick={() => {
                    setIsConvertOpen(false);
                    setIsConvertNetworkOpen(false);
                  }}
                  className="rounded p-0.5 text-slate-400 hover:text-white"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <p
                className="text-[10px] text-slate-300 mt-2 text-right"
              >Current Balance: {availableBalance ?? 0} INR</p>

              <div className="relative mt-3">
                <span className="absolute -top-2 left-1.5 z-10 text-slate-400 text-[10px] bg-card px-1">
                  Network
                </span>
                <button
                  type="button"
                  disabled={!tokenNetworks?.length}
                  onClick={() => setIsConvertNetworkOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between border border-accent/40 rounded-md px-2 h-8 text-xs text-gray-200 transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {convertSelectedNetwork && (
                      <NetworkIcon
                        name={convertSelectedNetwork.name}
                        variant="branded"
                        size={16}
                        fallback={
                          <img
                            src={notAvailableIcon}
                            alt={convertSelectedNetwork.name}
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        }
                        className="shrink-0"
                      />
                    )}
                    <span className="truncate">
                      {convertSelectedNetwork?.name ?? (tokenNetworks?.length ? "Select Network" : "No networks available")}
                    </span>
                  </span>
                  <ChevronDown className={`ml-2 h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${isConvertNetworkOpen ? "rotate-180" : ""}`} />
                </button>

                {isConvertNetworkOpen && tokenNetworks && tokenNetworks.length > 0 && (
                  <div className="absolute left-0 right-0 top-9 z-40 max-h-40 overflow-auto rounded-lg border border-card-border bg-card p-1 shadow-xl scrollbar-thin scrollbar-thumb-slate-700/90">
                    {tokenNetworks.map((network) => {
                      const isSelected = convertSelectedNetwork?.id === network.id;

                      return (
                        <button
                          key={network.id}
                          type="button"
                          onClick={() => {
                            setConverSelectedNetwork(network);
                            setIsConvertNetworkOpen(false);
                          }}
                          className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${isSelected
                            ? "bg-accent/20 text-white"
                            : "text-gray-200 hover:bg-card-hover hover:text-white"
                            }`}
                        >
                          <NetworkIcon
                            name={network.name}
                            variant="branded"
                            size={16}
                            fallback={
                              <img
                                src={notAvailableIcon}
                                alt={network.name}
                                className="h-4 w-4 shrink-0 object-contain"
                              />
                            }
                            className="shrink-0"
                          />
                          <span className="truncate">{network.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="relative mt-4">
                <span className="absolute -top-2 left-1.5 text-slate-400 text-[10px] bg-card px-1">
                  Amount
                </span>
                <div className="flex items-center justify-between border border-accent/40 rounded-md px-2 h-8 text-gray-200">
                  <input
                    className="outline-0 h-full text-xs leading-none w-full min-w-0 bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    name="amount"
                    type="number"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={inputAmount}
                    onChange={handleConvertAmount}
                  />
                  <span className="ml-2 shrink-0 text-xs">INR</span>
                </div>
              </div>
              <div
                className="border border-accent/60 rounded-full size-5 flex items-center justify-center mx-auto mt-2">
                <ArrowDown className="size-3.5 text-gray-100 stroke-2" />
              </div>
              <div className="relative mt-2">
                <span className="absolute -top-2 left-1.5 text-slate-400 text-[10px] bg-card px-1">
                  You Receive
                </span>
                <div className="flex items-center justify-between border border-accent/40 bg-accent/5 rounded-md px-2 h-8 text-gray-200 text-xs">
                  <span className="truncate tabular-nums">{formatNumber(reciveAmount)}</span>
                  <span className="ml-2 shrink-0">{coinDetail.data?.symbol.toUpperCase()}</span>
                </div>
              </div>

              <p className="flex items-center justify-between text-slate-300 text-[10px] mt-3">
                <span>Rate:</span>
                <span className="tabular-nums">
                  1 {coinDetail.data?.symbol.toUpperCase()} = {coinDetail.data?.market_data.current_price.inr ?? 0} INR
                </span>
              </p>

              <button
                className="w-full py-1.5 text-xs font-semibold bg-accent hover:opacity-90 rounded-md mt-3 transition disabled:cursor-not-allowed"
                type="submit"
                disabled={isConverting || inputAmountNumber > availableBalance || inputAmountNumber <= 0 }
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
          <MarketTrend
            coinId={coinId}
            timeSpans={timeSpans}
          />

          <aside className="rounded-xl border border-card-border bg-card p-3 sm:p-4">
            <h2 className="text-sm font-bold">Market Statistics</h2>
            <div className="mt-1.5">
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="size-3 shrink-0" />
                  Market Cap
                  <Info className="h-2.5 w-2.5 text-gray-500" />
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.market_cap.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Coins className="size-3 shrink-0" />
                  Fully Diluted Valuation
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.fully_diluted_valuation.inr)}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Wallet className="h-3 w-3 shrink-0" />
                  24h Volume
                </span>
                <span className="shrink-0">₹{formatMatricPrefix(coinDetail?.data?.market_data.total_volume.inr)}</span>
              </div>

              <div className="my-1 border-t border-card-border" />

              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Circulating Supply
                </span>
                <span className="shrink-0">{formatMatricPrefix(coinDetail?.data?.market_data.circulating_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <CircleDot className="h-3 w-3 shrink-0" />
                  Total Supply
                </span>
                <span>{formatMatricPrefix(coinDetail?.data?.market_data.total_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
              </div>
              <div className="flex mb-1 min-h-[22px] items-center justify-between gap-2 border-b border-card-border/70 text-[12px]">
                <span className="flex items-center gap-2 text-gray-200">
                  <Coins className="h-3 w-3 shrink-0" />
                  Max Supply
                </span>
                <span>{formatMatricPrefix(coinDetail?.data?.market_data.max_supply)} {coinDetail?.data?.symbol.toUpperCase()}</span>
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
            <TreadingVolume coinId={coinId} timeSpans={timeSpans} />
            <RsiChart coinId={coinId} timeSpans={timeSpans} />
          </div>
        </section>

        <section className="mt-2.5 rounded-xl border border-card-border bg-card p-3 sm:p-4">
          <h2 className="text-base font-bold">About Bitcoin</h2>
          <div className="mt-1.5 grid gap-4 text-[10px] sm:grid-cols-[1.15fr_1fr_0.7fr]">
            <Description description={coinDetail?.data?.description.en ?? ''} />

            <div className="space-y-0.5 sm:border-r sm:border-card-border sm:pr-4">
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <Globe className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Website</span>
                <a className="truncate text-purple-300 underline" href={coinDetail?.data?.links.homepage[0]} target="blank">
                  {coinDetail?.data?.links.homepage[0]}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <Blocks className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Whitepaper</span>
                <a className="truncate text-purple-300 underline" href={coinDetail?.data?.links.whitepaper} target="blank">
                  {coinDetail?.data?.links.whitepaper}
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Blockchain</span>
                <a className="w-70 truncate text-purple-300 underline whitespace-nowrap overflow-hidden" href={coinDetail?.data?.links.blockchain_site[0]} target="blank">
                  {coinDetail?.data?.links.blockchain_site[0]}...
                </a>
              </div>
              <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                <CalendarDays className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Genesis Date</span>
                <span className="truncate text-purple-300">{coinDetail?.data?.genesis_date}</span>
              </div>
              <div className="flex min-h-5 items-center gap-2">
                <Link2 className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="w-20 shrink-0 text-gray-200">Categories</span>
                <span className="min-h-[18px] min-w-10 rounded-full border border-card-border px-2 py-0.5 text-[9px]">
                  {coinDetail?.data?.categories[1]}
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
                  <span className="truncate text-purple-300">{coinDetail?.data?.links.twitter_screen_name}</span>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">Reddit</span>
                  <a href={coinDetail?.data?.links.subreddit_url ?? ""} target="blank" className="truncate text-purple-300">{coinDetail?.data?.links.subreddit_url}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">GitHub</span>
                  <a href={coinDetail.data?.links.repos_url.github[0] ?? ""} target="blank" className="truncate text-purple-300">{coinDetail.data?.links.repos_url.github[0]}</a>
                </div>
                <div className="flex min-h-5 items-center gap-2 border-b border-card-border/70">
                  <CircleDot className="h-3 w-3 shrink-0 text-gray-400" />
                  <span className="w-14 shrink-0 text-gray-200">Telegram</span>
                  <span className="truncate text-purple-300">{coinDetail?.data?.links.telegram_channel_identifier}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div >
    </main >
  );
}
