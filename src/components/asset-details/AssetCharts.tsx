import { ResponsiveContainer, AreaChart, Area, LineChart, Line, CartesianGrid, YAxis, XAxis, Tooltip, Bar, BarChart } from "recharts";
import dayjs from "dayjs"
import { getPriceTicks, getTimeTicks } from "@/utils/format";
import type { TimeSpan } from "@/app/routes/pages/AssetDetails";
import { getBarChartData } from "@/utils/mutate";
import { useQuery } from "@tanstack/react-query";
import { getCurrentRsi, getRsiData } from "@/utils/calc";
import { marketChartQuery } from "@/api/coingecko/query";
import type React from "react";
import { useState } from "react";
import { useActiveTimeStore } from "@/stores/asset-details-store";
import { useThemeStore } from "@/stores/theme-store";
import { Info } from "lucide-react";
import { CardPending } from "../Pending";
import ErrorState from "../ErrorState";

interface MarketTrendProp {
  coinId: string | undefined;
  timeSpans: TimeSpan[];
}

interface TreadingVolumeProp {
  coinId: string | undefined;
  timeSpans: TimeSpan[];
}

interface RsiProp {
  coinId: string | undefined;
  timeSpans: TimeSpan[];
}

export function MarketTrend({ coinId, timeSpans }: MarketTrendProp) {

  const activeTimeSpan = useActiveTimeStore((state) => state.activeTimeSpan);
  const setActiveTimeSpan = useActiveTimeStore((state) => state.setActiveTimeSpan);
  const theme = useThemeStore((state) => state.theme);
  const [activePrimaryChart, setActivePrimaryChart] = useState("Price");
  const isLight = theme === "light";
  const tickColor = isLight ? "#64748B" : "#9CA3AF";
  const gridColor = isLight ? "#E5E3F3" : "#64748b";
  const dotFill = isLight ? "#FFFFFF" : "#241e41";
  const dotStroke = isLight ? "#7C3AED" : "#afafaf";

  const marketChart = useQuery(marketChartQuery(coinId, activeTimeSpan));

  const marketTrendData = (activePrimaryChart === "Price" ? marketChart.data?.price : marketChart.data?.market_caps) ?? []
  const time = timeSpans.find(timeSpan => timeSpan.days === activeTimeSpan)?.time;
  const gain = marketTrendData[0]?.price < marketTrendData[marketTrendData.length - 1]?.price
  const strokeColor = gain ? "#059669" : "#E11D48"
  const gradientId = gain ? "marketTrendGainGradient" : "marketTrendLossGradient"

  function handleChartChange(event: React.ChangeEvent<HTMLInputElement>) {
    setActivePrimaryChart(event.target.value)
  }

  function handleTimeSpanChange(event: React.ChangeEvent<HTMLInputElement>) {
    setActiveTimeSpan(event.target.value)
  }

  if (marketChart.isPending) return <CardPending className="min-h-[260px] sm:min-h-[310px]" />

  if (marketChart.isError) return (
    <ErrorState
      message={marketChart.error.message}
      cols
      onRetry={marketChart.refetch}
      className="min-h-[260px] sm:min-h-[310px]"
    />
  )

  return (
    <div className="theme-card rounded-xl border p-3 sm:p-4">
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-1.5">

          {["Price", "Market Cap"].map(option => {
            return (
              <label key={option} className={`cursor-pointer rounded-lg border px-3.5 py-1 transition-colors ${activePrimaryChart === option
                ? "border-accent bg-accent-soft text-accent font-medium"
                : "border-card-border bg-surface/50 text-muted hover:text-foreground"
                }`} >
                <span className="text-xs">{option}</span>
                <input
                  type="radio"
                  name="primary-chart-option"
                  className="hidden"
                  value={option}
                  onChange={handleChartChange}
                />

              </label>
            )
          })}

        </div>
        <div className="flex items-center rounded-xl border border-card-border bg-surface/60 p-0.5">
          {timeSpans.map(timeSpan => {
            return (
              <label key={timeSpan.time} className={`cursor-pointer px-2 py-0.5 rounded-lg transition-colors ${timeSpan.days === activeTimeSpan
                ? "bg-accent text-white"
                : "text-muted hover:text-foreground"
                }`}>
                <span className="text-xs">
                  {timeSpan.time}
                </span>
                <input
                  type="radio"
                  name="time-span"
                  className="hidden"
                  value={timeSpan.days}
                  onChange={handleTimeSpanChange}
                />
              </label>
            )
          })}
        </div>
      </div>

      <div className="mt-1 h-50 sm:h-[250px]">
        <ResponsiveContainer>
          <AreaChart data={marketTrendData}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={isLight ? 0.28 : 0.35} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke={gridColor}
              strokeOpacity={isLight ? 1 : 0.2}
              strokeDasharray="3 3"
            />
            <Tooltip
              cursor={{ stroke: "#94A3B8", strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) {
                  return null
                }

                const point = payload[0]
                const price = typeof point.value === "number"
                  ? point.value
                  : Number(point.value)

                if (!Number.isFinite(price)) {
                  return null
                }

                return (
                  <div className="rounded-lg border border-card-border bg-popover px-3 py-2 text-xs shadow-lg">
                    <p className="mb-1 text-subtle">
                      {dayjs(label).format(time === "24H" ? "DD MMM, ha" : "DD MMM YYYY, h:mm A")}
                    </p>
                    <p className="font-semibold tabular-nums text-foreground">
                      ₹{price.toLocaleString("en-IN", {
                        maximumFractionDigits: price < 1 ? 6 : 2,
                      })}
                    </p>
                  </div>
                )
              }}
            />
            <XAxis
              dataKey="time"
              type="number"
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getTimeTicks(marketTrendData)}
              tickFormatter={(timeMs) => {
                switch (time) {
                  case "24H":
                    return dayjs(timeMs).format("ha");
                  case "7D":
                    return dayjs(timeMs).format("ddd");
                  case "1M":
                    return dayjs(timeMs).format("D MMM");
                  case "3M":
                    return dayjs(timeMs).format("D MMM");
                  case "1Y":
                    return dayjs(timeMs).format("MMM");
                  default:
                    return dayjs(timeMs).format("DD MMM YYYY")
                }
              }}
            />
            <YAxis
              type="number"
              domain={["dataMin", "dataMax"]}
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getPriceTicks(marketTrendData)}
              tickFormatter={(price) => {
                if (price < 1) {
                  return String(price.toFixed(6))
                } else if (price < 10) {
                  return String(price.toFixed(4))
                } else if (price < 1000) {
                  return String(price.toFixed(2))
                } else if (price < 10 ** 6) {
                  return `${(price / 1000).toFixed(1)}k`
                } else if (price < 10 ** 9) {
                  return `${(price / 10 ** 6).toFixed(2)}M`
                } else if (price < 10 ** 12) {
                  return `${(price / 10 ** 9).toFixed(2)}B`
                } else {
                  return `${(price / 10 ** 12).toFixed(2)}T`
                }
              }}
            />


            <Area
              type="linear"
              dataKey="price"
              stroke={strokeColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              baseValue="dataMin"
              dot={false}
              activeDot={{
                r: 5,
                fill: dotFill,
                stroke: dotStroke,
                strokeWidth: 2,
              }}
              isAnimationActive={true}
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function TreadingVolume({ coinId, timeSpans }: TreadingVolumeProp) {

  const activeTimeSpan = useActiveTimeStore((state) => state.activeTimeSpan);
  const theme = useThemeStore((state) => state.theme);
  const tickColor = theme === "light" ? "#64748B" : "#9CA3AF";
  const marketChart = useQuery(marketChartQuery(coinId, activeTimeSpan));

  const volumeData = marketChart.data?.total_volumes ?? [];
  const time = timeSpans.find(timeSpan => timeSpan.days === activeTimeSpan)?.time;

  const aggregatedData = getBarChartData(volumeData);

  if (marketChart.isPending) return <CardPending className="min-h-[150px] sm:min-h-[150x]" />

  if (marketChart.isError) return (
    <ErrorState
      message={marketChart.error.message}
      cols
      onRetry={marketChart.refetch}
      className="min-h-[250px] sm:min-h-[150px]"
    />
  )

  return (
    <div className="rounded-xl border border-card-border p-2.5">
      <div className="mb-1 flex items-center justify-between text-[10px]">
        <span className="flex items-center gap-1.5 font-semibold">
          Trading Volume
          <Info className="h-3 w-3 text-subtle" />
        </span>
      </div>

      <div className="h-[105px]">
        <ResponsiveContainer>
          <BarChart data={aggregatedData}>
            <XAxis
              dataKey="time"
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getTimeTicks(aggregatedData)}
              tickFormatter={(timeMs) => {
                switch (time) {
                  case "24H":
                    return dayjs(timeMs).format("ha");
                  case "7D":
                    return dayjs(timeMs).format("ddd");
                  case "1M":
                    return dayjs(timeMs).format("D MMM");
                  case "3M":
                    return dayjs(timeMs).format("D MMM");
                  case "1Y":
                    return dayjs(timeMs).format("MMM");
                  default:
                    return dayjs(timeMs).format("DD MMM YYYY")
                }
              }}
            />
            <YAxis
              type="number"
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getPriceTicks(aggregatedData)}
              tickFormatter={(price) => {
                if (price < 1) {
                  return String(price.toFixed(6))
                } else if (price < 10) {
                  return String(price.toFixed(4))
                } else if (price < 1000) {
                  return String(price.toFixed(2))
                } else if (price < 10 ** 6) {
                  return `${(price / 1000).toFixed(1)}k`
                } else if (price < 10 ** 9) {
                  return `${(price / 10 ** 6).toFixed(2)}M`
                } else if (price < 10 ** 12) {
                  return `${(price / 10 ** 9).toFixed(2)}B`
                } else {
                  return `${(price / 10 ** 12).toFixed(2)}T`
                }
              }}
            />
            <Bar
              dataKey="price"
              fill="#8B5CF6"
              radius={[3, 3, 0, 0]}
              maxBarSize={16}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}


export function RsiChart({ coinId, timeSpans }: RsiProp) {

  const activeTimeSpan = useActiveTimeStore(state => state.activeTimeSpan);
  const theme = useThemeStore((state) => state.theme);
  const isLight = theme === "light";
  const tickColor = isLight ? "#64748B" : "#9CA3AF";
  const gridColor = isLight ? "#E5E3F3" : "#64748b";
  const dotFill = isLight ? "#FFFFFF" : "#241e41";
  const dotStroke = isLight ? "#7C3AED" : "#afafaf";
  const { data: hourlyData, isPending: isHourlyDataPending } = useQuery(marketChartQuery(coinId, "90"))
  const { data: dailyData, isPending: isDailyDataPending } = useQuery(marketChartQuery(coinId, "365"))
  const marketChart = useQuery(marketChartQuery(coinId, activeTimeSpan));
  const isPending = isHourlyDataPending || isDailyDataPending || marketChart.isPending
  const time = timeSpans.find(timeSpan => timeSpan.days === activeTimeSpan)?.time;

  if (isPending) return <CardPending className="min-h-[150px]" />

  if (marketChart.isError) return (
    <ErrorState
      message={marketChart.error.message}
      cols
      onRetry={marketChart.refetch}
      className="min-h-[150px]"
    />
  )

  if (!coinId) return null;
  if (!hourlyData || !dailyData) return null;
  const rsiData = time === "365D" ? getRsiData(dailyData.price, time) : getRsiData(hourlyData.price, time ?? "")

  return (
    <div className="rounded-xl border border-card-border p-2.5">
      <div className="mb-1 flex items-center justify-between text-[10px]">
        <span className="flex items-center gap-1.5 font-semibold">
          RSI (14)
          <Info className="h-3 w-3 text-subtle" />
        </span>
        <span className="font-bold">
          {getCurrentRsi(marketChart?.data?.price, time)}
          <span className="ml-1 rounded-full border border-card-border px-2 py-0.5 text-[9px] font-normal text-muted">
            Neutral
          </span>
        </span>
      </div>
      <div className="h-[105px]">
        <ResponsiveContainer>
          <LineChart data={rsiData}>
            <CartesianGrid
              vertical={false}
              stroke={gridColor}
              strokeOpacity={isLight ? 1 : 0.2}
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="time"
              type="number"
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getTimeTicks(rsiData)}
              tickFormatter={(timeMs) => {
                switch (time) {
                  case "24H":
                    return dayjs(timeMs).format("ha");
                  case "7D":
                    return dayjs(timeMs).format("ddd");
                  case "1M":
                    return dayjs(timeMs).format("D MMM");
                  case "3M":
                    return dayjs(timeMs).format("D MMM");
                  case "1Y":
                    return dayjs(timeMs).format("MMM");
                  default:
                    return dayjs(timeMs).format("DD MMM YYYY")
                }
              }}
            />
            <YAxis
              type="number"
              tick={{ fill: tickColor, fontSize: 12 }}
              ticks={getPriceTicks(rsiData)}
              tickFormatter={(price) => {
                if (price < 1) {
                  return String(price.toFixed(6))
                } else if (price < 10) {
                  return String(price.toFixed(4))
                } else if (price < 1000) {
                  return String(price.toFixed(2))
                } else if (price < 10 ** 6) {
                  return `${(price / 1000).toFixed(1)}k`
                } else if (price < 10 ** 9) {
                  return `${(price / 10 ** 6).toFixed(2)}M`
                } else if (price < 10 ** 12) {
                  return `${(price / 10 ** 9).toFixed(2)}B`
                } else {
                  return `${(price / 10 ** 12).toFixed(2)}T`
                }
              }}
            />


            <Line
              type="linear"
              dataKey="price"

              stroke="#8B5CF6"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 5,
                fill: dotFill,
                stroke: dotStroke,
                strokeWidth: 2,
              }}
              isAnimationActive={true}
              animationDuration={600}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div >
  )

}