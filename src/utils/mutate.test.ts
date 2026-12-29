import type MarketCoin from "@/types/Market";
import { beforeEach, describe, expect, it } from "vitest";
import { filterCategory, filterMarketCap, filterVolume24h } from "./mutate";
import type { CategoryMarkets } from "@/types/Market";

function makeCoin(overrides: Partial<MarketCoin>): MarketCoin {
  return {
    id: "coin",
    symbol: "coin",
    name: "Coin",
    image: "",
    current_price: 100,
    market_cap: 1_000_000_000_000,
    market_cap_rank: 1,
    fully_diluted_valuation: 1_000_000_000_000,
    total_volume: 500_000_000,
    high_24h: 105,
    low_24h: 95,
    price_change_24h: 1,
    price_change_percentage_24h: 1,
    market_cap_change_24h: 1_000_000,
    market_cap_change_percentage_24h: 1,
    circulating_supply: 1_000_000,
    total_supply: 1_000_000,
    max_supply: 1_000_000,
    ath: 200,
    ath_change_percentage: -50,
    ath_date: "2024-01-01T00:00:00.000Z",
    atl: 1,
    atl_change_percentage: 9900,
    atl_date: "2020-01-01T00:00:00.000Z",
    roi: null,
    last_updated: "2026-12-29T00:00:00.000Z",
    ...overrides,
  };
}

const dummyMarket: MarketCoin[] = [
  makeCoin({
    id: "bitcoin",
    symbol: "btc",
    name: "Bitcoin",
    current_price: 8_500_000,
    market_cap: 10_000_000_000_000, 
    total_volume: 2_000_000_000,    
    price_change_percentage_24h: 6.5, 
    atl_date: "2013-07-06T00:00:00.000Z",
  }),
  makeCoin({
    id: "solana",
    symbol: "sol",
    name: "Solana",
    current_price: 15_000,
    market_cap: 2_000_000_000_000, 
    total_volume: 500_000_000,
    price_change_percentage_24h: 2.3, 
    atl_date: "2020-05-11T00:00:00.000Z",
  }),
  makeCoin({
    id: "arbitrum",
    symbol: "arb",
    name: "Arbitrum",
    current_price: 80,
    market_cap: 500_000_000_000, 
    total_volume: 50_000_000,
    price_change_percentage_24h: -3.1, 
    atl_date: "2023-09-11T00:00:00.000Z",
  }),
  makeCoin({
    id: "pepe",
    symbol: "pepe",
    name: "Pepe",
    current_price: 0.0012,
    market_cap: 300_000_000_000, 
    total_volume: 1_500_000_000,
    price_change_percentage_24h: -8.4, 
    atl_date: "2024-04-17T00:00:00.000Z",
  }),
  makeCoin({
    id: "unlisted",
    symbol: "unl",
    name: "Unlisted",
    current_price: null,
    market_cap: null,            
    total_volume: null,          
    price_change_percentage_24h: 0,
    atl_date: null,              
  }),
];


describe("testing market filter", () => {
  let market: MarketCoin[] | undefined
  beforeEach(() => {
    market = dummyMarket.map(marketCoin => makeCoin(marketCoin))
  })
  it("it filters catagory", () => {
    const categoryMarket: CategoryMarkets = {
      layer1: [dummyMarket[0], dummyMarket[1]],
      layer2: [dummyMarket[2]],
      defi: [makeCoin({ id: "uniswap", symbol: "uni", name: "Uniswap" })],
      memeCoins: [dummyMarket[3]],
      gaming: [makeCoin({ id: "immutable-x", symbol: "imx", name: "Immutable" })],
      stablecoins: [makeCoin({ id: "usd-coin", symbol: "usdc", name: "USDC" })],
      rwa: [makeCoin({ id: "ondo-finance", symbol: "ondo", name: "Ondo" })],
      privacyCoins: [makeCoin({ id: "monero", symbol: "xmr", name: "Monero" })],
    };
    const filteredMarket = filterCategory("", categoryMarket, market)

    expect(filteredMarket).toEqual(market)
  })

  it("it filters MarketCap", () => {
    market = []
    const filteredMarket = filterMarketCap("large-cap", market)


    expect(filteredMarket).toEqual(market)
  })

  describe("filterVolume24h", () => {
    const volumeMarket: MarketCoin[] = [
      makeCoin({ id: "very-high", total_volume: 100_000_000_001 }), // > ₹10,000 Cr
      makeCoin({ id: "high-upper", total_volume: 100_000_000_000 }), // ₹10,000 Cr
      makeCoin({ id: "high-lower", total_volume: 10_000_000_000 }), // ₹1,000 Cr
      makeCoin({ id: "medium-upper", total_volume: 9_999_999_999 }), // just below ₹1,000 Cr
      makeCoin({ id: "at-1b", total_volume: 1_000_000_000 }), // ₹100 Cr
      makeCoin({ id: "medium-below", total_volume: 500_000_000 }), // ₹50 Cr
      makeCoin({ id: "low", total_volume: 50_000_000 }), // ₹5 Cr
      makeCoin({ id: "zero", total_volume: 0 }),
      makeCoin({ id: "null", total_volume: null }),
      makeCoin({ id: "nan", total_volume: Number.NaN }),
    ];

    it("filters very-high volume (> ₹10,000 Cr)", () => {
      const result = filterVolume24h("very-high", volumeMarket);

      expect(result.map((coin) => coin.id)).toEqual(["very-high"]);
    });

    it("filters high volume (₹1,000 Cr to ₹10,000 Cr)", () => {
      const result = filterVolume24h("high", volumeMarket);

      expect(result.map((coin) => coin.id)).toEqual(["high-upper", "high-lower"]);
    });

    it("filters medium volume (₹100 Cr to < ₹1,000 Cr)", () => {
      const result = filterVolume24h("medium", volumeMarket);

      expect(result.map((coin) => coin.id)).toEqual(["medium-upper", "at-1b"]);
    });

    it("filters low volume (< ₹100 Cr), including 0, and excludes null and NaN", () => {
      const result = filterVolume24h("low", volumeMarket);

      expect(result.map((coin) => coin.id)).toEqual(["medium-below", "low", "zero"]);
    });

    it("returns all coins for default/unknown filter", () => {
      expect(filterVolume24h("all", volumeMarket)).toEqual(volumeMarket);
      expect(filterVolume24h("unknown", volumeMarket)).toEqual(volumeMarket);
    });

    it("returns an empty array when market is undefined", () => {
      expect(filterVolume24h("very-high", undefined)).toEqual([]);
      expect(filterVolume24h("high", undefined)).toEqual([]);
      expect(filterVolume24h("medium", undefined)).toEqual([]);
      expect(filterVolume24h("low", undefined)).toEqual([]);
    });

    it("excludes 0, null, and NaN for very-high, high, and medium, and keeps only 0 for low", () => {
      const edgeCaseMarket: MarketCoin[] = [
        makeCoin({ id: "zero", total_volume: 0 }),
        makeCoin({ id: "null", total_volume: null }),
        makeCoin({ id: "nan", total_volume: Number.NaN }),
      ];

      expect(filterVolume24h("very-high", edgeCaseMarket)).toEqual([]);
      expect(filterVolume24h("high", edgeCaseMarket)).toEqual([]);
      expect(filterVolume24h("medium", edgeCaseMarket)).toEqual([]);
      expect(filterVolume24h("low", edgeCaseMarket).map((coin) => coin.id)).toEqual(["zero"]);
    });
  });
})