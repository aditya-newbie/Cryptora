import { memo, useMemo } from "react";

interface MiniChartProps {
  data: number[] | undefined;
  gain: boolean;
}

function MiniChart({ data, gain }: MiniChartProps) {
  const points = useMemo(function () {
    if (!data || data.length < 2) return "";

    let min = data[0];
    let max = data[0];
    for (let i = 1; i < data.length; i++) {
      if (data[i] < min) min = data[i];
      if (data[i] > max) max = data[i];
    }

    const range = max - min;
    const lastIndex = data.length - 1;
    const coords: string[] = new Array(data.length);

    for (let i = 0; i < data.length; i++) {
      const x = 2 + (i / lastIndex) * 96;
      const y = range === 0 ? 16 : 30 - ((data[i] - min) / range) * 28;
      coords[i] = `${x.toFixed(2)},${y.toFixed(2)}`;
    }

    return coords.join(" ");
  }, [data]);

  if (!points) return null;

  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className="h-full w-full"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={gain ? "#059669" : "#E11D48"}
        strokeWidth={1.1}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        points={points}
      />
    </svg>
  );
}

export default memo(MiniChart);