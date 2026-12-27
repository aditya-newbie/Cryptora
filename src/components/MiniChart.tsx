import { convertChartData } from "@/utils/mutate";
import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";

interface Data {
  price: number;
  time: number;
}

interface props {
  data: number[] | undefined;
  gain: boolean;
}

const MiniChart = React.memo(function MiniChart({ data, gain }: props) {

  const chartData: Data[] = convertChartData(data);
  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
    >
      <LineChart
        data={chartData}
        margin={{
          top: 2,
          right: 2,
          bottom: 2,
          left: 2,
        }}
      >
        <XAxis dataKey="time" hide />
        <YAxis
          hide
          domain={["dataMin", "dataMax"]}
        />
        <Line
          type="linear"
          dataKey="price"
          stroke={
            gain ? "#059669" : "#E11D48"
          }
          isAnimationActive={false}
          strokeWidth={1.1}
          dot={false}
          activeDot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
})

export default MiniChart;