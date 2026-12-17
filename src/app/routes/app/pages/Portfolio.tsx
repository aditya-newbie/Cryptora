import { dbPromise, type Holding, type Transaction } from "@/db";
import { useMarketStore } from "@/stores/market-store";
import { capitalise, formatNumber } from "@/utils/format";
import dayjs from "dayjs";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Clock,
  Coins,
  Eye,
  ImagePlus,
  Layers,
  LogOut,
  MoreHorizontal,
  MoveRight,
  Pencil,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";

const allocations = [
  { name: "ETH", percent: "42.8%", dotClass: "bg-accent" },
  { name: "BTC", percent: "24.1%", dotClass: "bg-amber-400" },
  { name: "SOL", percent: "10.6%", dotClass: "bg-sky-400" },
  { name: "ARB", percent: "6.4%", dotClass: "bg-pink-400" },
  { name: "Others", percent: "16.1%", dotClass: "bg-gray-500" },
];

export default function Portfolio() {

  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [transaction, setTransaction] = useState<Transaction[]>([]);

  const coinsMap = useMarketStore(state => state.coinsMap)
  const marketData = useMarketStore(state => state.data)

  useEffect(() => {
    async function getHodings() {
      const db = await dbPromise;
      const holdings = await db.getAll("holdings")
      setHoldings(holdings)
    }
    async function getTransactions() {
      const db = await dbPromise;
      const transaction = await db.getAll("transaction")
      setTransaction(transaction);
    }
    getHodings();
    getTransactions();
  }, [])

  function getCurrentPriceByAddress(address: string) {
    const coinId = coinsMap.get(address)?.id;
    if (!coinId) return;
    const price = marketData.find(coin => coin.id === coinId)?.current_price;
    return price
  }

  function getformatedCurrentPriceByAddress(address: string): string {
    const currentPrice = getCurrentPriceByAddress(address)
    if (!currentPrice) return "N/A";
    return `₹${currentPrice.toFixed(3)}`
  }

  function getTotalValue(address: string, amount: number): string {
    const currentPrice = getCurrentPriceByAddress(address)
    if (!currentPrice) return "N/A";
    return `₹${formatNumber(currentPrice * amount)}`
  }

  function getPNL(holding: Holding) {
    const avgPrice = holding.avgPrice;
    const currentPrice = getCurrentPriceByAddress(holding.tokenAddress);
    if (!currentPrice) return { formatedPnlPercent: "N/A", pnlClass: "" };
    const pnlPercent = ((currentPrice - avgPrice) / avgPrice) * 100
    return {
      formatedPnlPercent: `${pnlPercent.toFixed(2)}%`,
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
    const priceInr = getCurrentPriceByAddress(tx.tokenAddress);
    const inrTotal = priceInr ? priceInr * tx.tokenAmount : null;
    return {
      text: inrTotal
        ? `₹${formatNumber(inrTotal) ?? inrTotal}`
        : `${formatNumber(tx.quoteAmount) ?? tx.quoteAmount} ${tx.quoteTokenSymbol.toUpperCase()}`,
      className: "text-white",
    };
  }

  const sortedTransactions = [...transaction].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <main className="font-body min-h-screen bg-canvas px-3 py-4 text-white sm:px-6">
      <div className="mx-auto max-w-350 space-y-4">
        {/* Top Portfolio Value Card */}
        <section className="rounded-2xl border border-card-border bg-card p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left & Middle: Value + Timeframe + Graph Placeholder (~2/3 width) */}
            <div className="flex flex-col justify-between gap-2 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-300 sm:text-sm">
                  <span>Portfolio Value</span>
                  <Eye className="h-4 w-4 text-gray-400" />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-card-border bg-canvas/70 p-1">
                  {["1D", "1W", "1M", "3M", "1Y", "All"].map((span, idx) => (
                    <button
                      key={span}
                      type="button"
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${idx === 0
                        ? "bg-accent text-white"
                        : "text-gray-400 hover:text-white"
                        }`}
                    >
                      {span}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
                <div className="shrink-0">
                  <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    ₹10,67,842.13
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    <span className="rounded-full bg-gain/15 px-2.5 py-0.5 font-semibold tabular-nums text-gain">
                      +5.42%
                    </span>
                    <span className="font-medium tabular-nums text-gain">
                      +₹54,871.36 (24h)
                    </span>
                  </div>
                </div>

                <div className="h-16 w-full flex-1 rounded-xl border border-card bg-transparent sm:h-20" />
              </div>
            </div>

            {/* Right: Top-right Banner Upload / Edit Controls (~1/3 width) */}
            <div className="flex items-start justify-end gap-1.5 lg:col-span-4">
              <button
                type="button"
                aria-label="Upload banner image"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-canvas/70 text-gray-300 transition hover:text-white"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Edit banner"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-card-border bg-canvas/70 text-gray-300 transition hover:text-white"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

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
                    ₹9,92,970.77
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Unrealized P&amp;L</p>
                  <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-gain sm:text-base">
                    +₹74,871.36 <span className="text-xs font-semibold">(+7.54%)</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-card-border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">24h P&amp;L</p>
                  <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-gain sm:text-base">
                    +₹54,871.36 <span className="text-xs font-semibold">(+5.42%)</span>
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
                    8 Assets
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
                  <div className="flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border border-card bg-transparent text-center">
                    <span className="text-xs font-bold tabular-nums text-white">
                      ₹10,67,842.13
                    </span>
                    <span className="mt-0.5 text-[10px] text-gray-400">
                      Total Value
                    </span>
                  </div>

                  <ul className="w-full flex-1 space-y-2.5 text-xs">
                    {allocations.map((item) => (
                      <li key={item.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-gray-200">
                          <span className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`} />
                          <span>{item.name}</span>
                        </span>
                        <span className="font-medium tabular-nums text-gray-300">
                          {item.percent}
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
                    <span className="rounded-full bg-gain/15 px-2.5 py-0.5 font-semibold tabular-nums text-gain">
                      +7.54%
                    </span>
                  </div>
                </div>

                <div className="mt-4 min-h-36 flex-1 rounded-xl border border-card bg-transparent" />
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
