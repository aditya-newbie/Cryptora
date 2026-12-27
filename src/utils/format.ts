import type { ChartData } from "../types/Market";
import dayjs from "dayjs";
import { convertToINR } from "./calc";

const inrFormatters = {
  2: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }),
  4: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 }),
  6: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 6 }),
  8: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 8 }),
};

export function formatNumber(num: number | undefined | null): string | null {
  if (num === undefined || num === null || !Number.isFinite(num)) {
    return null;
  }

  if (num === 0) {
    return "0";
  }

  const abs = Math.abs(num);
  let maximumFractionDigits: keyof typeof inrFormatters = 8;

  if (abs >= 1) {
    maximumFractionDigits = 2;
  } else if (abs >= 0.01) {
    maximumFractionDigits = 4;
  } else if (abs >= 0.0001) {
    maximumFractionDigits = 6;
  }

  return inrFormatters[maximumFractionDigits].format(num);
}

export function formatSignedNumber(num: number | undefined | null): string | null {
  if (num === undefined || num === null || !Number.isFinite(num)) {
    return null;
  }

  if (num === 0) {
    return "0";
  }

  const formatted = formatNumber(num);
  if (formatted === null) {
    return null;
  }

  return num > 0 ? `+${formatted}` : formatted;
}

export function getGainOrLoss(num: number): "gain" | "loss" {
  return num < 0 ? "loss" : "gain";
}

export function formatMatricPrefix(num: number | undefined | null): string {

  if (!num) return ""
  if (num >= 10 ** 12) {
    return (num / 10 ** 12).toFixed(2) + "T"
  } else if (num >= 10 ** 9) {
    return (num / 10 ** 9).toFixed(2) + "B"
  } else if (num >= 10 ** 6) {
    return (num / 10 ** 6).toFixed(2) + "M"
  } else if (num >= 10 ** 3) {
    return (num / 10 ** 3).toFixed(2) + "K"
  } else { return String(num) }
}

export function capitalise(str: string | undefined): string {
  if (!str) return "";

  return str.charAt(0).toUpperCase() + str.slice(1);
}


export function getTimeTicks(data: ChartData[]): number[] {
  const tickCount = 7;

  if (data.length === 0) return [];

  if (data.length <= tickCount) {
    return data.map(point => point.time);
  }

  const step = (data.length - 1) / (tickCount - 1);

  return Array.from({ length: tickCount }, (_, i) => {
    const index = Math.round(i * step);
    return data[index].time;
  });

}

export function getPriceTicks(data: ChartData[], tickCount = 5): number[] {
  if (data.length === 0) return [];

  const prices = data.map(point => point.price);

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (min === max) return [min];

  const step = (max - min) / (tickCount - 1);

  return Array.from({ length: tickCount }, (_, i) => {
    return min + step * i;
  });
}

export function formatChartPrice(timeSpan: string, timeMs: number) {
  switch (timeSpan) {
    case "24H":
      return dayjs(timeMs).format("ha");
    case "7D":
      return dayjs(timeMs).format("dddd");
    case "1M":
      return dayjs(timeMs).format("D MMM");
    case "3M":
      return dayjs(timeMs).format("D MMM");
    case "1Y":
      return dayjs(timeMs).format("MMM");
    default:
      return dayjs(timeMs).format("DD MMM YYYY")

  }
}

export function formatInr(
  usd: string | number,
  inrRate: number | undefined,
  isRateError = false
): string {
  if (typeof inrRate !== "number") {
    return isRateError ? "Rate unavailable" : "Loading rate...";
  }

  const amountInr = convertToINR(Number(usd), inrRate);
  if (!Number.isFinite(amountInr)) return "Invalid amount";

  const formattedAmount = amountInr >= 1_000
    ? formatMatricPrefix(amountInr)
    : amountInr.toLocaleString("en-IN", { maximumFractionDigits: 2 });

  return `₹${formattedAmount}`;
}