import { expect, it, afterEach, describe, beforeEach } from "vitest"
import { calculateMinAmountOut, getAllocations, getCurrentPriceByAddress } from "./calc";
import type { Holding } from "@/db/type";
import type { AllocationAsset, Coin } from "@/types/Market";
import type MarketCoin from "@/types/Market";
import { useMarketStore } from "@/stores/market-store";




it("it calculates minimum receive amount", () => {
  const expectedOutput = 1000;
  const slippageTolerance = 1;

  const minAmount = calculateMinAmountOut(expectedOutput, slippageTolerance)

  expect(minAmount).toBeCloseTo(990)
})

describe("tests current price by address and allocations", () => {

  beforeEach(() => {
    const usdsAddress = "0x820c137fa70c8691f0e44dc420a5e53c168921dc";
    const usdcAddress = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

    useMarketStore.setState({
      coinsMap: new Map<string, Coin>([
        [
          usdsAddress,
          {
            id: "usds",
            symbol: "usds",
            name: "USDS",
            platforms: { base: usdsAddress },
          },
        ],
        [
          usdcAddress,
          {
            id: "usd-coin",
            symbol: "usdc",
            name: "USDC",
            platforms: { ethereum: usdcAddress },
          },
        ],
      ]),
      data: [
        { id: "usds", current_price: 0 },
        { id: "usd-coin", current_price: 93.59 },
      ] as MarketCoin[],
    });
  })

  afterEach(() => {
    useMarketStore.setState({
      coinsMap: new Map<string, Coin>(),
      data: []
    })
  })

  it("gets current price by address", () => {

    const usdsPrice = getCurrentPriceByAddress("0x820c137fa70c8691f0e44dc420a5e53c168921dc".toUpperCase());

    expect(usdsPrice).toBe(0)
  })

  it("it gets allocations", () => {
    const holdings: Holding[] = [{
      networkId: 'base',
      tokenAddress: '0x820c137fa70c8691f0e44dc420a5e53c168921dc',
      tokenSymbol: 'USDS',
      imgUrl: 'https://coin-images.coingecko.com/coins/images/39926/thumb/usds.webp?1726666683',
      amount: 107.688,
      avgPrice: 92.86
    },
    {
      amount: 10.768,
      avgPrice: 92.86,
      networkId: "eth",
      imgUrl: "https://coin-images.coingecko.com/coins/images/6319/thumb/USDC.png?1769615602",
      tokenAddress: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
      tokenSymbol: "USDC",
    }];

    const usdsAddress = "0x820c137fa70c8691f0e44dc420a5e53c168921dc";
    const usdcAddress = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

    useMarketStore.setState({
      coinsMap: new Map<string, Coin>([
        [
          usdsAddress,
          {
            id: "usds",
            symbol: "usds",
            name: "USDS",
            platforms: { base: usdsAddress },
          },
        ],
        [
          usdcAddress,
          {
            id: "usd-coin",
            symbol: "usdc",
            name: "USDC",
            platforms: { ethereum: usdcAddress },
          },
        ],
      ]),
      data: [
        { id: "usds", current_price: 93.50 },
        { id: "usd-coin", current_price: 93.50 },
      ] as MarketCoin[],
    });

    const totalValue = 10_000;
    const usdsPrice = 93.50;
    const value = usdsPrice * holdings[0].amount;
    const percent = (value / totalValue) * 100
    const usds: AllocationAsset = {
      networkId: 'base',
      address: '0x820c137fa70c8691f0e44dc420a5e53c168921dc',
      symbol: 'USDS',
      image_url: 'https://coin-images.coingecko.com/coins/images/39926/thumb/usds.webp?1726666683',
      percent: percent,
      formatedPercent: `${Math.round(percent)}%`
    }


    const allocations = getAllocations(holdings, totalValue)

    expect(allocations.get(`base:0x820c137fa70c8691f0e44dc420a5e53c168921dc`)).toEqual(usds)
  })

})