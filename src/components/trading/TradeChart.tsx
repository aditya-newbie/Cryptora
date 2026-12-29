import {
  Camera,
  Maximize2,
  SlidersHorizontal,
} from "lucide-react";
import type { Timeframe } from "@/types/Trading";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import dayjs from "dayjs";
import { ohlcvQuery } from "@/api/gecko-terminal/query";
import { useQuery } from "@tanstack/react-query";
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type UTCTimestamp,
  type HistogramData,
  ColorType,
  CrosshairMode,
  LineStyle,
  TickMarkType,
} from "lightweight-charts"
import { useRequestCountStore } from "@/stores/request-count-store";
import { getBaseToQuoteRate } from "@/utils/calc";
import { useTradeStore } from "@/stores/trade-store";
import { useThemeStore } from "@/stores/theme-store";
import ErrorState from "../ErrorState";
import { PendingOverlay } from "../Pending";

interface TradeChartProps {
  networkId: string | null;
  poolAddress: string | undefined;
  quoteTokenInUsd: string;
}

const timeframes: Timeframe[] = [
  { unit: "minute", value: "1", name: "1m" },
  { unit: "minute", value: "5", name: "5m" },
  { unit: "minute", value: "15", name: "15m" },
  { unit: "hour", value: "1", name: "1h" },
  { unit: "hour", value: "4", name: "4h" },
  { unit: "day", value: "1", name: "1D" },
]

function formatChartUsdPrice(price: number): string {
  if (!Number.isFinite(price)) return "$0.00";
  const abs = Math.abs(price);
  if (abs >= 1) {
    return `$${price.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  if (abs >= 0.01) return `$${price.toFixed(4)}`;
  if (abs >= 0.0001) return `$${price.toFixed(6)}`;
  if (abs === 0) return "$0.00";
  return `$${price.toFixed(8)}`;
}

export default function TradeChart({ networkId, poolAddress, quoteTokenInUsd }: TradeChartProps) {
  const [activeTimeframe, setActiveTimeframe] = useState(timeframes[0].name);
  const activeTimeframeData: Timeframe | undefined = useMemo(() => (
    timeframes.find(timeframe => timeframe.name === activeTimeframe)
  ), [activeTimeframe])
  const requests = useRequestCountStore((state) => state.requests)
  const maxRequests = useRequestCountStore((state) => state.maxRequests)
  const setExchangeRate = useTradeStore(state => state.setExchangeRate)
  const theme = useThemeStore((state) => state.theme);
  const availableRequests = maxRequests - requests.length

  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleLayerRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeLayerRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const isFitContent = useRef<boolean>(false);

  const ohlcv = useQuery(ohlcvQuery(networkId, poolAddress, activeTimeframeData ?? timeframes[0], availableRequests))

  const baseTokenInUsd = ohlcv.data?.data.attributes.ohlcv_list[1][4];
  const baseTokenInQuoteToken = getBaseToQuoteRate(baseTokenInUsd ?? 0, Number(quoteTokenInUsd));

  useEffect(() => {
    setExchangeRate(baseTokenInQuoteToken)
  }, [baseTokenInQuoteToken, setExchangeRate])

  useEffect(() => {
    if (!containerRef.current) return;

    const isLight = useThemeStore.getState().theme === "light";
    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: isLight ? "#FFFFFF" : "#111327" },
        textColor: isLight ? "#64748B" : "#94a3b8",
        panes: {
          separatorColor: isLight ? "#E5E3F3" : "#404463",
          separatorHoverColor: isLight ? "#C4B5FD" : "#626680",
          enableResize: true,
        }
      },
      grid: {
        vertLines: { color: isLight ? "#F1EFFB" : "#0d1420" },
        horzLines: { color: isLight ? "#E5E3F3" : "#1e293b" },
      },
      rightPriceScale: {
        borderColor: isLight ? "#E5E3F3" : "#334155",
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: isLight ? "#7C3AED" : "#64748b",
          width: 1,
          labelBackgroundColor: isLight ? "#7C3AED" : "#334155",
          style: LineStyle.LargeDashed,
        },
        horzLine: {
          color: isLight ? "#7C3AED" : "#64748b",
          width: 1,
          labelBackgroundColor: isLight ? "#7C3AED" : "#334155",
          style: LineStyle.LargeDashed,
        },

      },
      timeScale: {
        borderColor: isLight ? "#E5E3F3" : "#334155",
        fixLeftEdge: true,
        fixRightEdge: true,
        timeVisible: true,
        secondsVisible: false,
        tickMarkFormatter: (time: UTCTimestamp, tickMarkType: TickMarkType) => {
          const ms = Number(time) * 1000;
          switch (tickMarkType) {
            case TickMarkType.Year:
              return dayjs(ms).format("YYYY");
            case TickMarkType.Month:
              return dayjs(ms).format("MMM 'YY");
            case TickMarkType.DayOfMonth:
              return dayjs(ms).format("D MMM");
            default:
              return dayjs(ms).format("HH:mm");
          }
        },
      }
    })
    const candleLayer = chart.addSeries(CandlestickSeries, {
      upColor: "#059669",
      downColor: "#E11D48",
      wickUpColor: "#059669",
      wickDownColor: "#E11D48",
      borderVisible: false,
      priceFormat: {
        type: "custom",
        minMove: 0.00000001,
        formatter: formatChartUsdPrice,
      },
    }, 0)
    const volumeLayer = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' }
    }, 1)

    chartRef.current = chart;
    candleLayerRef.current = candleLayer;
    volumeLayerRef.current = volumeLayer;

    return () => {
      chart.remove();
      chartRef.current = null;
      volumeLayerRef.current = null;
      candleLayerRef.current = null;
    }
  }, [])

  useEffect(() => {
    const isLight = theme === "light";
    chartRef.current?.applyOptions({
      layout: {
        background: { type: ColorType.Solid, color: isLight ? "#FFFFFF" : "#111327" },
        textColor: isLight ? "#64748B" : "#94a3b8",
        panes: {
          separatorColor: isLight ? "#E5E3F3" : "#404463",
          separatorHoverColor: isLight ? "#C4B5FD" : "#626680",
          enableResize: true,
        },
      },
      grid: {
        vertLines: { color: isLight ? "#F1EFFB" : "#0d1420" },
        horzLines: { color: isLight ? "#E5E3F3" : "#1e293b" },
      },
      rightPriceScale: {
        borderColor: isLight ? "#E5E3F3" : "#334155",
      },
      crosshair: {
        vertLine: {
          color: isLight ? "#7C3AED" : "#64748b",
          labelBackgroundColor: isLight ? "#7C3AED" : "#334155",
        },
        horzLine: {
          color: isLight ? "#7C3AED" : "#64748b",
          labelBackgroundColor: isLight ? "#7C3AED" : "#334155",
        },
      },
      timeScale: {
        borderColor: isLight ? "#E5E3F3" : "#334155",
      },
    });
  }, [theme])

  useEffect(() => {
    chartRef.current?.applyOptions({
      timeScale: {
        timeVisible: activeTimeframe !== "1D",
        secondsVisible: false,
      },
    });
  }, [activeTimeframe])

  useEffect(() => {
    const ohlcvList = ohlcv.data?.data.attributes.ohlcv_list

    if (!ohlcvList) return;
    if (!chartRef.current || !candleLayerRef.current || !volumeLayerRef.current) return;

    const seen = new Set<number>();
    const sortedOhlcv = [...ohlcvList].sort((a, b) => a[0] - b[0]);

    const candleData: CandlestickData<UTCTimestamp>[] = [];
    const volumeData: HistogramData<UTCTimestamp>[] = [];

    for (const data of sortedOhlcv) {
      const time = (data[0] > 1e12 ? Math.floor(data[0] / 1000) : Math.floor(data[0])) as UTCTimestamp;
      if (seen.has(time)) continue;
      seen.add(time);

      const open = Number(data[1]);
      const high = Number(data[2]);
      const low = Number(data[3]);
      const close = Number(data[4]);
      const volume = Number(data[5]);

      if (
        !Number.isFinite(time) ||
        !Number.isFinite(open) ||
        !Number.isFinite(high) ||
        !Number.isFinite(low) ||
        !Number.isFinite(close) ||
        !Number.isFinite(volume)
      ) {
        continue;
      }

      candleData.push({ time, open, high, low, close });
      volumeData.push({
        time,
        value: volume,
        color: close >= open ? "#059669" : "#E11D48",
      });
    }

    if (!isFitContent.current) {
      chartRef.current.timeScale().fitContent();
      isFitContent.current = true;
    }

    candleLayerRef.current.setData(candleData);
    volumeLayerRef.current.setData(volumeData);
  }, [ohlcv.data])

  function handleTimeframeChange(event: ChangeEvent<HTMLInputElement>) {
    setActiveTimeframe(event.target.value)
  }

  return (
    <div className="theme-card border rounded-xl p-4">
      {/* Chart Toolbar */}
      <div className="flex flex-end items-center justify-end gap-3 pb-3 border-b border-divider">

        <div className="flex flex-wrap items-center gap-2">
          {/* Timeframe Selector */}
          <div className="flex items-center gap-0.5 bg-surface border border-card-border rounded-lg p-1 text-xs">
            {timeframes.map(timeframe => {
              return (
                <label key={timeframe.name} className={`cursor-pointer px-2.5 py-1 rounded transition-all ${activeTimeframe === timeframe.name
                  ? "bg-accent text-white hover:opacity-90"
                  : "text-muted hover:text-foreground"
                  }`}>
                  <span>{timeframe.name}</span>
                  <input
                    type="radio"
                    className="hidden"
                    name="timeframe"
                    value={timeframe.name}
                    onChange={handleTimeframeChange}
                  />
                </label>
              )
            })}
          </div>

          {/* Indicators */}
          <button
            type="button"
            className="bg-surface border border-card-border hover-card rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 text-foreground"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Indicators</span>
          </button>

          {/* Snapshot & Fullscreen */}
          <button
            type="button"
            className="bg-surface border border-card-border hover-card rounded-lg p-1.5 text-muted hover:text-foreground"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="bg-surface border border-card-border hover-card rounded-lg p-1.5 text-muted hover:text-foreground"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative mt-3 h-90 w-full rounded-lg border border-card-border bg-card overflow-hidden">
        <div className="h-full w-full" ref={containerRef} />
        {ohlcv.isPending && (
          <PendingOverlay message="Loading chart data..." className="rounded-lg" />
        )}
        {!ohlcv.data && ohlcv.isError && (
          <ErrorState
            message={ohlcv.error.message}
            cols
            onRetry={ohlcv.refetch}
            className="absolute inset-0 h-full w-full rounded-lg bg-card"
          />
        )}
      </div>
    </div>
  )
}