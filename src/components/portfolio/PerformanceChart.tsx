import type { ChangePercent } from "@/db";
import { useThemeStore } from "@/stores/theme-store";
import { formatSignedNumber } from "@/utils/format";
import dayjs from "dayjs";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DAY_MS = 1000 * 60 * 60 * 24;

function getSymmetricMax(values: number[]): number {
  const maxAbs = Math.max(...values.map((value) => Math.abs(value)), 0);
  if (maxAbs === 0 || maxAbs <= 8) {
    if (maxAbs === 0) return 8;
    if (maxAbs <= 1) return 1;
    if (maxAbs <= 2) return 2;
    if (maxAbs <= 4) return 4;
    return 8;
  }
  if (maxAbs <= 10) return 10;
  return Math.ceil(maxAbs / 20) * 20;
}

function formatAxisTick(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

interface PerformanceTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    payload?: ChangePercent;
  }>;
}

function PerformanceTooltip({ active, payload }: PerformanceTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  const isPositive = point.value >= 0;
  const formatted = formatSignedNumber(point.value) ?? "0";

  return (
    <div className="rounded-lg border border-card-border bg-popover px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-sm">
      <p className="text-[10px] text-muted">
        {dayjs(point.timestamp).format("MMM D, HH:mm")}
      </p>
      <p
        className={`mt-0.5 font-semibold tabular-nums ${
          isPositive ? "text-gain" : "text-loss"
        }`}
      >
        {formatted}%
      </p>
    </div>
  );
}

interface PerformanceChartProps {
  data: ChangePercent[];
}

export default function PerformanceChart({ data }: PerformanceChartProps) {
  const theme = useThemeStore((state) => state.theme);
  const isLight = theme === "light";
  const gridColor = isLight ? "#E5E3F3" : "#222646";
  const baselineColor = isLight ? "#CBD5E1" : "#3B416E";
  const tickColor = isLight ? "#64748B" : "#9CA3AF";

  if (data.length === 0) {
    return (
      <div className="flex h-full min-h-36 w-full items-center justify-center rounded-xl border border-card-border/70 bg-transparent text-xs text-muted">
        No performance data yet.
      </div>
    );
  }

  const sortedData = [...data].sort((a, b) => a.timestamp - b.timestamp);
  const firstTimestamp = sortedData[0].timestamp;
  const lastTimestamp = sortedData[sortedData.length - 1].timestamp;
  const isSameDay = lastTimestamp - firstTimestamp < DAY_MS;

  const yMax = getSymmetricMax(sortedData.map((point) => point.value));
  const yTicks = [-yMax, -yMax / 2, 0, yMax / 2, yMax];

  return (
    <div className="h-full min-h-36 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={sortedData}
          margin={{ top: 6, right: 2, bottom: 0, left: 0 }}
          barCategoryGap="22%"
        >
          <defs>
            <linearGradient id="performanceGainGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0.55} />
            </linearGradient>
            <linearGradient id="performanceLossGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E11D48" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity={0.95} />
            </linearGradient>
          </defs>

          <CartesianGrid
            vertical={false}
            stroke={gridColor}
            strokeOpacity={isLight ? 1 : 0.6}
          />

          <XAxis
            dataKey="timestamp"
            axisLine={false}
            tickLine={false}
            minTickGap={24}
            tick={{ fill: tickColor, fontSize: 10 }}
            tickFormatter={(ts: number) =>
              dayjs(ts).format(isSameDay ? "HH:mm" : "MMM D")
            }
          />

          <YAxis
            orientation="right"
            domain={[-yMax, yMax]}
            ticks={yTicks}
            axisLine={false}
            tickLine={false}
            width={38}
            tick={{ fill: tickColor, fontSize: 10 }}
            tickFormatter={formatAxisTick}
          />

          <ReferenceLine y={0} stroke={baselineColor} strokeWidth={1} />

          <Tooltip
            content={<PerformanceTooltip />}
            cursor={{ fill: "rgba(139, 92, 246, 0.08)" }}
          />

          <Bar
            dataKey="value"
            radius={[2, 2, 0, 0]}
            maxBarSize={10}
            isAnimationActive={true}
            animationDuration={500}
          >
            {sortedData.map((entry) => (
              <Cell
                key={entry.timestamp}
                fill={
                  entry.value >= 0
                    ? "url(#performanceGainGradient)"
                    : "url(#performanceLossGradient)"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
