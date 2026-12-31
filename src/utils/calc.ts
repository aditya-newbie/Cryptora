import type MarketCoin from "../types/Market";
import type { AllocationAsset, ChartData } from "../types/Market";
import type { Holding } from "@/db/type";
import { useMarketStore } from "@/stores/market-store";

interface MarketBreadth {
  advancing: number,
  declining: number,
}

export function getMarketBreadth(market: MarketCoin[] | undefined): MarketBreadth | undefined {

  if (!market) return;

  const total = market.length;
  const advancing = Number(((market.filter(coin => {
    if (!coin.price_change_percentage_24h_in_currency) return
    return coin.price_change_percentage_24h_in_currency >= 0
  }).length) / total * 100).toFixed(2))

  const declining = 100 - advancing;

  return {
    advancing,
    declining
  }
}

export function getRsiData(data: ChartData[], time: string): ChartData[] {

  const period: number = 14;


  if (!Number.isInteger(period) || period <= 0) {
    throw new RangeError("RSI period must be a positive integer");
  }

  if (data.length < period + 1) return [];

  let averageGain = 0;
  let averageLoss = 0;

  for (let i = 1; i <= period; i++) {
    const priceChange = data[i].price - data[i - 1].price;

    if (priceChange > 0) {
      averageGain += priceChange;
    } else {
      averageLoss += Math.abs(priceChange);
    }
  }

  averageGain /= period;
  averageLoss /= period;

  const rsiData: ChartData[] = [];

  for (let i = period; i < data.length; i++) {
    if (i > period) {
      const priceChange = data[i].price - data[i - 1].price;
      let gain = 0;
      let loss = 0;

      if (priceChange > 0) {
        gain = priceChange;
      } else {
        loss = Math.abs(priceChange);
      }

      // Smooth the averages using the previous period's values.
      averageGain = (averageGain * (period - 1) + gain) / period;
      averageLoss = (averageLoss * (period - 1) + loss) / period;
    }

    let rsi: number;

    if (averageGain === 0 && averageLoss === 0) {
      rsi = 50;
    } else if (averageLoss === 0) {
      rsi = 100;
    } else {
      const relativeStrength = averageGain / averageLoss;
      rsi = 100 - 100 / (1 + relativeStrength);
    }

    rsiData.push({ time: data[i].time, price: rsi });
  }


  if (time === "24H") {
    return rsiData.slice(-24);
  } else if (time === "7D") {
    return rsiData.slice(-168);
  } else if (time === "1M" || time === "30D") {
    return rsiData.slice(-720);
  } else {
    return rsiData;
  }
}

export function getCurrentRsi(data: ChartData[] | undefined, time: string | undefined): string | null {
  if (!data || !time) return null;
  const rsiData = getRsiData(data, time);

  if (rsiData.length === 0) return null;

  return rsiData[rsiData.length - 1].price.toFixed(2);
}

export function convertToINR(usd: number, rate: number) {
  return usd * rate;
}

export function getBaseToQuoteRate(baseTokenUsd: number | undefined, quoteTokenUsd: number | undefined): number | null {
  if (!baseTokenUsd || !quoteTokenUsd || baseTokenUsd <= 0 || quoteTokenUsd <= 0 || !Number.isFinite(baseTokenUsd) || !Number.isFinite(quoteTokenUsd)) {
    return null;
  }

  return baseTokenUsd / quoteTokenUsd;
}

export function calculateMinAmountOut(
  expectedOutput: number,
  slippageTolerance: number
) {
  return expectedOutput * (1 - slippageTolerance / 100);
}

export function getCurrentPriceByAddress(
  address: string,
  coinsMap = useMarketStore.getState().coinsMap,
  data = useMarketStore.getState().data,
) {
  const coinId = coinsMap.get(address.toLowerCase())?.id;
  if (!coinId) return;
  const price = data.find(coin => coin.id === coinId)?.current_price;
  return price
}

export function getAllocations(
  holdings: Holding[],
  totalValue: number,
): Map<string, AllocationAsset> {
  const allocations = new Map<string, AllocationAsset>();

  if (totalValue <= 0 || holdings.length === 0) {
    return allocations;
  }

  const valuedHoldings = holdings
    .map((holding) => {
      const currentPrice = getCurrentPriceByAddress(holding.tokenAddress);
      if (!currentPrice || currentPrice <= 0) return null;
      return { holding, value: currentPrice * holding.amount };
    })
    .filter((entry): entry is { holding: Holding; value: number } => entry !== null);

  const sortedHoldings = valuedHoldings.toSorted((a, b) => b.value - a.value);
  let percentageLeft = 100

  sortedHoldings.slice(0, 4).forEach(({ holding, value }) => {
    const allocationPercent = (value / totalValue) * 100;
    const id = `${holding.networkId}:${holding.tokenAddress}`;
    allocations.set(id, {
      networkId: holding.networkId,
      address: holding.tokenAddress,
      symbol: holding.tokenSymbol,
      image_url: holding.imgUrl,
      percent: allocationPercent,
      formatedPercent: `${Math.round(allocationPercent)}%`,
    });
    percentageLeft -= allocationPercent
  });
  if (sortedHoldings.length > 4) {
    allocations.set("others", {
      networkId: "",
      address: "",
      symbol: "oth",
      image_url: "",
      percent: percentageLeft,
      formatedPercent: `${Math.round(percentageLeft)}%`,
    })
  }

  return allocations;
}