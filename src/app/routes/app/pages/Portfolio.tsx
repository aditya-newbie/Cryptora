import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Clock,
  Coins,
  Eye,
  ImagePlus,
  Layers,
  MoreHorizontal,
  Pencil,
  TrendingUp,
} from "lucide-react";

const holdings = [
  {
    symbol: "ETH",
    badgeBg: "bg-indigo-500/20 text-indigo-300",
    amount: "2.3465",
    avgPrice: "₹2,06,738.41",
    currentPrice: "₹2,27,839.12",
    pnl: "+10.19%",
    pnlClass: "text-gain",
    value: "₹5,34,205.18",
  },
  {
    symbol: "BTC",
    badgeBg: "bg-amber-500/20 text-amber-300",
    amount: "0.0850",
    avgPrice: "₹80,12,430.77",
    currentPrice: "₹82,04,112.50",
    pnl: "+2.40%",
    pnlClass: "text-gain",
    value: "₹6,97,349.56",
  },
  {
    symbol: "SOL",
    badgeBg: "bg-cyan-500/20 text-cyan-300",
    amount: "12.60",
    avgPrice: "₹15,563.49",
    currentPrice: "₹17,567.68",
    pnl: "+12.87%",
    pnlClass: "text-gain",
    value: "₹2,21,352.77",
  },
  {
    symbol: "ARB",
    badgeBg: "bg-blue-500/20 text-blue-300",
    amount: "256.00",
    avgPrice: "₹92.96",
    currentPrice: "₹106.07",
    pnl: "+15.18%",
    pnlClass: "text-gain",
    value: "₹27,153.92",
  },
  {
    symbol: "USDC",
    badgeBg: "bg-sky-500/20 text-sky-300",
    amount: "35.00",
    avgPrice: "₹83.00",
    currentPrice: "₹83.00",
    pnl: "0.00%",
    pnlClass: "text-gray-400",
    value: "₹2,905.00",
  },
];

const allocations = [
  { name: "ETH", percent: "42.8%", dotClass: "bg-accent" },
  { name: "BTC", percent: "24.1%", dotClass: "bg-amber-400" },
  { name: "SOL", percent: "10.6%", dotClass: "bg-sky-400" },
  { name: "ARB", percent: "6.4%", dotClass: "bg-pink-400" },
  { name: "Others", percent: "16.1%", dotClass: "bg-gray-500" },
];

const recentTransactions = [
  {
    type: "Buy",
    badgeClass: "bg-gain/15 text-gain",
    iconText: "ETH",
    iconBg: "bg-indigo-500/20 text-indigo-300",
    title: "Buy ETH",
    subtitle: "0.25 ETH",
    date: "Jan 26, 12:34",
    amount: "₹56,884.62",
    amountClass: "text-gain",
  },
  {
    type: "Swap",
    badgeClass: "bg-accent/15 text-accent",
    isSwap: true,
    iconBg: "bg-card-hover text-gray-200",
    title: "Swap SOL → USDC",
    subtitle: "5.00 SOL",
    date: "Jan 25, 18:21",
    amount: "₹87,734.20",
    amountClass: "text-white",
  },
  {
    type: "Sell",
    badgeClass: "bg-loss/15 text-loss",
    iconText: "ARB",
    iconBg: "bg-blue-500/20 text-blue-300",
    title: "Sell ARB",
    subtitle: "100.00 ARB",
    date: "Jan 25, 11:07",
    amount: "₹10,718.90",
    amountClass: "text-loss",
  },
  {
    type: "Buy",
    badgeClass: "bg-gain/15 text-gain",
    iconText: "BTC",
    iconBg: "bg-amber-500/20 text-amber-300",
    title: "Buy BTC",
    subtitle: "0.0100 BTC",
    date: "Jan 24, 15:43",
    amount: "₹82,041.12",
    amountClass: "text-gain",
  },
  {
    type: "Swap",
    badgeClass: "bg-accent/15 text-accent",
    isSwap: true,
    iconBg: "bg-card-hover text-gray-200",
    title: "Swap ETH → SOL",
    subtitle: "0.50 ETH",
    date: "Jan 23, 20:17",
    amount: "₹1,13,919.56",
    amountClass: "text-white",
  },
  {
    type: "Sell",
    badgeClass: "bg-loss/15 text-loss",
    iconText: "SOL",
    iconBg: "bg-cyan-500/20 text-cyan-300",
    title: "Sell SOL",
    subtitle: "3.00 SOL",
    date: "Jan 22, 14:38",
    amount: "₹52,703.04",
    amountClass: "text-loss",
  },
];

export default function Portfolio() {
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
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        idx === 0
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
                    8
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-card-border bg-canvas/70 p-1 text-xs">
                  <button
                    type="button"
                    className="rounded-md bg-accent px-3 py-1 font-medium text-white"
                  >
                    Value
                  </button>
                  <button
                    type="button"
                    className="rounded-md px-3 py-1 font-medium text-gray-400 hover:text-white"
                  >
                    Allocation
                  </button>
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
                      <tr key={holding.symbol} className="hover-card">
                        <td className="py-2.5">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${holding.badgeBg}`}
                            >
                              {holding.symbol.slice(0, 2)}
                            </span>
                            <span className="font-semibold text-white">
                              {holding.symbol}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {holding.amount}
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {holding.avgPrice}
                        </td>
                        <td className="py-2.5 text-right text-gray-200">
                          {holding.currentPrice}
                        </td>
                        <td className={`py-2.5 text-right font-semibold ${holding.pnlClass}`}>
                          {holding.pnl}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-white">
                          {holding.value}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            aria-label={`More actions for ${holding.symbol}`}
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
              {recentTransactions.map((tx, idx) => (
                <div
                  key={`${tx.title}-${idx}`}
                  className="flex items-center justify-between gap-2.5 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`w-11 shrink-0 rounded-md py-1 text-center text-[11px] font-semibold ${tx.badgeClass}`}
                    >
                      {tx.type}
                    </span>

                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${tx.iconBg}`}
                    >
                      {tx.isSwap ? (
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      ) : (
                        tx.iconText?.slice(0, 2)
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {tx.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-400 tabular-nums">
                        {tx.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[11px] text-gray-400">{tx.date}</p>
                    <p className={`mt-0.5 text-xs font-semibold tabular-nums ${tx.amountClass}`}>
                      {tx.amount}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
