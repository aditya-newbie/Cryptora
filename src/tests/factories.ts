import type { Holding, Users, WatchlistItem } from "@/db/type";
import type MarketCoin from "@/types/Market";
import type { Pool, Token } from "@/types/Trading";

export function makeWatchlistItem(overrides: Partial<WatchlistItem> = {}): WatchlistItem   {
  return {
    key: "bitcoin",
    kind: "coin",
    addedAt: 1000,
    coinId: "bitcoin",
    name: "Bitcoin",
    symbol: "btc",
    image: "https://example.com/btc.png",
    priceInr: 100,
    change24h: 2,
    marketCapInr: 5000,
    volume24hInr: 1000,
    ...overrides,
  };
}

export function makePool(id: string, name: string, address: string): Pool {
  const emptyStats = { buys: 0, sells: 0, buyers: 0, sellers: 0, unique_traders: 0 };
  const emptyPeriods = { m5: "0", m15: "0", m30: "0", h1: "0", h6: "0", h24: "0" };

  return {
    id,
    type: "pool",
    attributes: {
      base_token_price_usd: "1",
      base_token_price_native_currency: "1",
      base_token_balance: "100",
      base_token_liquidity_usd: "100",
      quote_token_balance: "100",
      quote_token_liquidity_usd: "100",
      quote_token_price_usd: "1",
      quote_token_price_native_currency: "1",
      base_token_price_quote_token: "1",
      quote_token_price_base_token: "1",
      address,
      name,
      pool_created_at: "2025-01-01T00:00:00.000Z",
      fdv_usd: "1000",
      market_cap_usd: "1000",
      price_change_percentage: emptyPeriods,
      transactions: {
        m5: emptyStats,
        m15: emptyStats,
        m30: emptyStats,
        h1: emptyStats,
        h6: emptyStats,
        h24: emptyStats,
      },
      volume_usd: emptyPeriods,
      reserve_in_usd: "200",
    },
    relationships: {
      base_token: { data: { id: "eth_base", type: "token" } },
      quote_token: { data: { id: "eth_quote", type: "token" } },
      dex: { data: { id: "uniswap", type: "dex" } },
    },
  };
}

export function makeUser(overrides: Partial<Users> = {}): Users {
  return {
    key: "local-user",
    theme: "dark",
    currency: "INR",
    paperCurrency: 1000,
    trade: {
      selectedNetwork: "eth",
      selectedPool: "pool-1",
    },
    ...overrides,
  };
}

export function makeToken(overrides: Omit<Partial<Token>, "attributes"> & { attributes?: Partial<Token["attributes"]> } = {}): Token {
  const { attributes, ...rest } = overrides;
  return {
    id: "eth_token",
    type: "token",
    attributes: {
      address: "0xtoken",
      name: "Token",
      symbol: "tkn",
      image_url: "https://example.com/tkn.png",
      coingecko_coin_id: "token",
      ...attributes,
    },
    ...rest,
  };
}

export function makeHolding(overrides: Partial<Holding> = {}): Holding {
  return {
    networkId: "eth",
    tokenAddress: "0xAbCd",
    tokenSymbol: "tkn",
    imgUrl: "https://example.com/tkn.png",
    amount: 2,
    avgPrice: 50,
    ...overrides,
  };
}

export function makeMarketCoin(id: string, currentPrice: number | null): MarketCoin {
  return {
    id,
    symbol: id,
    name: id,
    image: "",
    current_price: currentPrice,
    market_cap: 1000,
    market_cap_rank: 1,
    fully_diluted_valuation: 1000,
    total_volume: 100,
    high_24h: 100,
    low_24h: 100,
    price_change_24h: 0,
    price_change_percentage_24h: 0,
    market_cap_change_24h: 0,
    market_cap_change_percentage_24h: 0,
    circulating_supply: 100,
    total_supply: 100,
    max_supply: 100,
    ath: 100,
    ath_change_percentage: 0,
    ath_date: "2025-01-01T00:00:00.000Z",
    atl: 100,
    atl_change_percentage: 0,
    atl_date: "2025-01-01T00:00:00.000Z",
    roi: null,
    last_updated: "2025-01-01T00:00:00.000Z",
  };
}
