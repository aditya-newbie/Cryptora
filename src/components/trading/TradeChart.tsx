import {
  Camera,
  CandlestickChart,
  Maximize2,
  SlidersHorizontal,
  TrendingUp
} from "lucide-react";
import type { Timeframe } from "@/types/trade";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ohlcvQuery } from "@/queries/gecko-terminal";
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
} from "lightweight-charts"

interface TradeChartProps {
  networkId: string | null;
  poolAddress: string | undefined;
}

const timeframes: Timeframe[] = [
  { unit: "minute", value: "1", name: "1m" },
  { unit: "minute", value: "5", name: "5m" },
  { unit: "minute", value: "15", name: "15m" },
  { unit: "hour", value: "1", name: "1h" },
  { unit: "hour", value: "4", name: "4h" },
  { unit: "day", value: "1", name: "1D" },
]

export default function TradeChart({ networkId, poolAddress }: TradeChartProps) {
  const [activeTimeframe, setActiveTimeframe] = useState(timeframes[0].name);
  const activeTimeframeData: Timeframe | undefined = useMemo(() => (
    timeframes.find(timeframe => timeframe.name === activeTimeframe)
  ), [activeTimeframe])

  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleLayerRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeLayerRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  const ohlcv = useQuery(ohlcvQuery(networkId, poolAddress, activeTimeframeData ?? timeframes[0]))
  console.log(ohlcv.data?.data.attributes.ohlcv_list);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: '#080914' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      rightPriceScale: {
        borderColor: '#334155',
      },
      timeScale: {
        borderColor: '#334155',
      },
    })
    const candleLayer = chart.addSeries(CandlestickSeries, {
      upColor: "#059669",
      downColor: "#E11D48",
      wickUpColor: "#059669",
      wickDownColor: "#E11D48",
      borderVisible: false,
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


    candleLayerRef.current.setData(candleData);
    volumeLayerRef.current.setData(volumeData);
    chartRef.current.timeScale().fitContent();
  }, [ohlcv.data])

  function handleTimeframeChange(event: ChangeEvent<HTMLInputElement>) {
    setActiveTimeframe(event.target.value)
  }

  return (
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
            {timeframes.map(timeframe => {
              return (
                <label key={timeframe.name} className={`px-2.5 py-1 rounded transition-all  ${activeTimeframe === timeframe.name
                  ? "bg-accent text-white hover:bg-accent/50 hover:border border-accent"
                  : "bg-card  text-slate-400 hover:text-white"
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
      <div className="mt-3 h-90 w-full rounded-lg border border-dashed border-card bg-canvas/40"
        ref={containerRef}
      >
      </div>
    </div>
  )
}