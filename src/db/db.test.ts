import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  dbPromise,
  addFiatTransaction,
  addRecentPool,
  addSwapTransaction,
  removeFromWatchlist,
  toggleWatchlistItem,
  updateUser,
} from "./index";
import type {
  Holding,
  PortfolioSnapshot,
  RecentPool,
  Transaction,
  Users,
  WatchlistItem,
} from "./type";
import { useMarketStore } from "@/stores/market-store";
import type MarketCoin from "@/types/Market";
import type { Coin } from "@/types/Market";
import type { Pool, Token } from "@/types/Trading";

function makeWatchlistItem(overrides: Partial<WatchlistItem> = {}): WatchlistItem {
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

function makePool(id: string, name: string, address: string): Pool {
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

function makeUser(overrides: Partial<Users> = {}): Users {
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

function makeToken(overrides: Omit<Partial<Token>, "attributes"> & { attributes?: Partial<Token["attributes"]> } = {}): Token {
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

function makeHolding(overrides: Partial<Holding> = {}): Holding {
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

function makeMarketCoin(id: string, currentPrice: number | null): MarketCoin {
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

function seedMarket(entries: Array<{ address: string; id: string; price: number | null }>): void {
  const coinsMap = new Map<string, Coin>();
  const data: MarketCoin[] = [];

  for (const entry of entries) {
    coinsMap.set(entry.address.toLowerCase(), {
      id: entry.id,
      symbol: entry.id,
      name: entry.id,
      platforms: { ethereum: entry.address.toLowerCase() },
    });
    data.push(makeMarketCoin(entry.id, entry.price));
  }

  useMarketStore.setState({ coinsMap, data });
}

describe("utils/db", () => {
  beforeEach(async () => {
    const db = await dbPromise;
    const tx = db.transaction(
      ["watchlist", "recentPools", "users", "holdings", "transaction", "portfolioSnapshots"],
      "readwrite",
    );
    await Promise.all([
      tx.objectStore("watchlist").clear(),
      tx.objectStore("recentPools").clear(),
      tx.objectStore("users").clear(),
      tx.objectStore("holdings").clear(),
      tx.objectStore("transaction").clear(),
      tx.objectStore("portfolioSnapshots").clear(),
    ]);
    await tx.done;

    useMarketStore.setState({ coinsMap: new Map(), data: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("toggleWatchlistItem & removeFromWatchlist", () => {
    it("adds a new item and persists it in the watchlist store", async () => {
      const btc = makeWatchlistItem({ key: "bitcoin", addedAt: 1000 });

      const result = await toggleWatchlistItem(btc);

      expect(result).toEqual({ added: true, items: [btc] });

      const db = await dbPromise;
      expect(await db.get("watchlist", "bitcoin")).toEqual(btc);
      expect(await db.getAll("watchlist")).toEqual([btc]);
    });

    it("toggles off an existing item and deletes it from the watchlist store", async () => {
      const btc = makeWatchlistItem({ key: "bitcoin", addedAt: 1000 });
      const eth = makeWatchlistItem({
        key: "ethereum",
        coinId: "ethereum",
        name: "Ethereum",
        symbol: "eth",
        addedAt: 2000,
      });

      await toggleWatchlistItem(btc);
      await toggleWatchlistItem(eth);

      const result = await toggleWatchlistItem(btc);

      expect(result).toEqual({ added: false, items: [eth] });

      const db = await dbPromise;
      expect(await db.get("watchlist", "bitcoin")).toBeUndefined();
      expect(await db.getAll("watchlist")).toEqual([eth]);
    });

    it("returns items sorted by addedAt descending", async () => {
      const older = makeWatchlistItem({ key: "bitcoin", addedAt: 1000 });
      const newer = makeWatchlistItem({
        key: "solana",
        coinId: "solana",
        name: "Solana",
        symbol: "sol",
        addedAt: 3000,
      });

      await toggleWatchlistItem(older);
      const result = await toggleWatchlistItem(newer);

      expect(result).toEqual({ added: true, items: [newer, older] });
    });

    it("removes an existing key and safely ignores a non-existent key", async () => {
      const btc = makeWatchlistItem({ key: "bitcoin", addedAt: 1000 });
      const eth = makeWatchlistItem({
        key: "ethereum",
        coinId: "ethereum",
        name: "Ethereum",
        symbol: "eth",
        addedAt: 2000,
      });

      await toggleWatchlistItem(btc);
      await toggleWatchlistItem(eth);

      const afterMissing = await removeFromWatchlist("does-not-exist");
      expect(afterMissing).toEqual([eth, btc]);

      const db = await dbPromise;
      expect(await db.getAll("watchlist")).toHaveLength(2);

      const afterDelete = await removeFromWatchlist("ethereum");
      expect(afterDelete).toEqual([btc]);

      expect(await db.get("watchlist", "ethereum")).toBeUndefined();
      expect(await db.getAll("watchlist")).toEqual([btc]);
    });
  });

  describe("addRecentPool", () => {
    it("stores pools in most-recent-first order", async () => {
      const pool1 = makePool("pool-1", "ETH / USDC", "0x1");
      const pool2 = makePool("pool-2", "WBTC / ETH", "0x2");

      await addRecentPool(pool1, "eth");
      const result = await addRecentPool(pool2, "eth");

      const expected: RecentPool[] = [
        { id: "pool-2", name: "WBTC / ETH", networkId: "eth" },
        { id: "pool-1", name: "ETH / USDC", networkId: "eth" },
      ];

      expect(result).toEqual(expected);

      const db = await dbPromise;
      expect(await db.get("recentPools", "pools")).toEqual(expected);
    });

    it("deduplicates an existing pool and moves it to the front", async () => {
      const pool1 = makePool("pool-1", "ETH / USDC", "0x1");
      const pool2 = makePool("pool-2", "WBTC / ETH", "0x2");

      await addRecentPool(pool1, "eth");
      await addRecentPool(pool2, "eth");
      const result = await addRecentPool(pool1, "base");

      const expected: RecentPool[] = [
        { id: "pool-1", name: "ETH / USDC", networkId: "base" },
        { id: "pool-2", name: "WBTC / ETH", networkId: "eth" },
      ];

      expect(result).toEqual(expected);

      const db = await dbPromise;
      expect(await db.get("recentPools", "pools")).toEqual(expected);
    });

    it("caps stored recent pools at 3 and drops the oldest entry", async () => {
      const pool1 = makePool("pool-1", "Pool 1", "0x1");
      const pool2 = makePool("pool-2", "Pool 2", "0x2");
      const pool3 = makePool("pool-3", "Pool 3", "0x3");
      const pool4 = makePool("pool-4", "Pool 4", "0x4");

      await addRecentPool(pool1, "eth");
      await addRecentPool(pool2, "eth");
      await addRecentPool(pool3, "eth");
      const result = await addRecentPool(pool4, "eth");

      const expected: RecentPool[] = [
        { id: "pool-4", name: "Pool 4", networkId: "eth" },
        { id: "pool-3", name: "Pool 3", networkId: "eth" },
        { id: "pool-2", name: "Pool 2", networkId: "eth" },
      ];

      expect(result).toEqual(expected);

      const db = await dbPromise;
      expect(await db.get("recentPools", "pools")).toEqual(expected);
    });
  });

  describe("updateUser", () => {
    it("applies a partial update and preserves untouched fields", async () => {
      const initialUser = makeUser({
        theme: "dark",
        currency: "INR",
        paperCurrency: 500,
        trade: {
          selectedNetwork: "eth",
          selectedPool: "pool-1",
        },
      });

      const db = await dbPromise;
      await db.put("users", initialUser);

      await updateUser({
        currency: "USD",
        trade: {
          selectedNetwork: "base",
          selectedPool: "pool-2",
        },
      });

      const expected: Users = {
        key: "local-user",
        theme: "dark",
        currency: "USD",
        paperCurrency: 500,
        trade: {
          selectedNetwork: "base",
          selectedPool: "pool-2",
        },
      };

      expect(await db.get("users", "local-user")).toEqual(expected);
      expect(await db.getAll("users")).toEqual([expected]);
    });

    it("does nothing when local-user does not exist", async () => {
      await updateUser({ theme: "light", paperCurrency: 200 });

      const db = await dbPromise;
      expect(await db.get("users", "local-user")).toBeUndefined();
      expect(await db.getAll("users")).toEqual([]);
    });
  });

  describe("addFiatTransaction", () => {
    it("stores a buy transaction and records a portfolio snapshot using live market prices", async () => {
      vi.spyOn(Date, "now").mockReturnValue(5000);
      vi.spyOn(crypto, "randomUUID").mockReturnValue("00000000-0000-0000-0000-000000000001");

      const db = await dbPromise;
      await db.put("holdings", makeHolding({ tokenAddress: "0xAbCd", amount: 2 }));
      await db.put("holdings", makeHolding({ tokenAddress: "0xEfGh", tokenSymbol: "eth", amount: 3 }));
      seedMarket([
        { address: "0xabcd", id: "token-a", price: 100 },
        { address: "0xefgh", id: "token-b", price: 50 },
      ]);

      const tx = db.transaction(["holdings", "users", "transaction", "portfolioSnapshots"], "readwrite");
      await addFiatTransaction(
        tx,
        "buy",
        "eth",
        "0xAbCd",
        "Token A",
        "tka",
        "https://example.com/tka.png",
        2,
        200,
      );
      await tx.done;

      const expectedTx: Transaction = {
        key: "tx-00000000-0000-0000-0000-000000000001",
        type: "buy",
        timestamp: 5000,
        networkId: "eth",
        tokenAddress: "0xAbCd",
        tokenName: "Token A",
        tokenSymbol: "tka",
        tokenImgUrl: "https://example.com/tka.png",
        tokenAmount: 2,
        inrAmount: 200,
      };
      const expectedSnapshots: PortfolioSnapshot[] = [{ timestamp: 5000, value: 350 }];

      expect(await db.get("transaction", expectedTx.key)).toEqual(expectedTx);
      expect(await db.getAll("transaction")).toEqual([expectedTx]);
      expect(await db.get("portfolioSnapshots", "local-user")).toEqual(expectedSnapshots);
    });

    it("stores a sell transaction and appends to existing portfolio snapshots", async () => {
      vi.spyOn(Date, "now").mockReturnValue(6000);
      vi.spyOn(crypto, "randomUUID").mockReturnValue("00000000-0000-0000-0000-000000000002");

      const db = await dbPromise;
      await db.put("portfolioSnapshots", [{ timestamp: 1000, value: 500 }], "local-user");
      await db.put("holdings", makeHolding({ tokenAddress: "0xabcd", amount: 1 }));
      seedMarket([{ address: "0xabcd", id: "token-a", price: 100 }]);

      const tx = db.transaction(["holdings", "users", "transaction", "portfolioSnapshots"], "readwrite");
      await addFiatTransaction(
        tx,
        "sell",
        "eth",
        "0xabcd",
        "Token A",
        "tka",
        "https://example.com/tka.png",
        1,
        100,
      );
      await tx.done;

      const expectedTx: Transaction = {
        key: "tx-00000000-0000-0000-0000-000000000002",
        type: "sell",
        timestamp: 6000,
        networkId: "eth",
        tokenAddress: "0xabcd",
        tokenName: "Token A",
        tokenSymbol: "tka",
        tokenImgUrl: "https://example.com/tka.png",
        tokenAmount: 1,
        inrAmount: 100,
      };
      const expectedSnapshots: PortfolioSnapshot[] = [
        { timestamp: 1000, value: 500 },
        { timestamp: 6000, value: 100 },
      ];

      expect(await db.get("transaction", expectedTx.key)).toEqual(expectedTx);
      expect(await db.get("portfolioSnapshots", "local-user")).toEqual(expectedSnapshots);
    });

    it("records snapshot value of 0 when holdings have no usable market price", async () => {
      vi.spyOn(Date, "now").mockReturnValue(7000);
      vi.spyOn(crypto, "randomUUID").mockReturnValue("00000000-0000-0000-0000-000000000003");

      const db = await dbPromise;
      await db.put("holdings", makeHolding({ tokenAddress: "0xmissing", amount: 5 }));
      await db.put("holdings", makeHolding({ tokenAddress: "0xnullprice", tokenSymbol: "nul", amount: 4 }));
      seedMarket([{ address: "0xnullprice", id: "token-null", price: null }]);

      const tx = db.transaction(["holdings", "users", "transaction", "portfolioSnapshots"], "readwrite");
      await addFiatTransaction(
        tx,
        "buy",
        "eth",
        "0xmissing",
        "Missing",
        "mis",
        "",
        5,
        250,
      );
      await tx.done;

      expect(await db.get("portfolioSnapshots", "local-user")).toEqual([
        { timestamp: 7000, value: 0 },
      ]);
    });
  });

  describe("addSwapTransaction", () => {
    it("stores a Buy swap transaction and saves a portfolio snapshot", async () => {
      vi.spyOn(Date, "now").mockReturnValue(8000);
      vi.spyOn(crypto, "randomUUID").mockReturnValue("00000000-0000-0000-0000-000000000004");

      const pool = makePool("pool-1", "WETH / USDC", "0xpool1");
      const baseToken = makeToken({
        id: "eth_base",
        attributes: {
          address: "0xbase",
          name: "Wrapped Ether",
          symbol: "weth",
          image_url: "https://example.com/weth.png",
        },
      });
      const quoteToken = makeToken({
        id: "eth_quote",
        attributes: {
          address: "0xquote",
          name: "USD Coin",
          symbol: "usdc",
          image_url: "https://example.com/usdc.png",
        },
      });

      const db = await dbPromise;
      await db.put("holdings", makeHolding({ tokenAddress: "0xbase", tokenSymbol: "weth", amount: 4 }));
      seedMarket([{ address: "0xbase", id: "weth", price: 100 }]);

      const tx = db.transaction(["holdings", "transaction", "portfolioSnapshots"], "readwrite");
      await addSwapTransaction(tx, "Buy", "eth", pool, baseToken, quoteToken, 4, 400);
      await tx.done;

      const expectedTx: Transaction = {
        key: "tx-00000000-0000-0000-0000-000000000004",
        type: "swap",
        kind: "Buy",
        timestamp: 8000,
        networkId: "eth",
        poolAddress: "0xpool1",
        tokenAddress: "0xbase",
        tokenName: "Wrapped Ether",
        tokenSymbol: "weth",
        tokenImgUrl: "https://example.com/weth.png",
        quoteTokenAddress: "0xquote",
        quoteTokenSymbol: "usdc",
        quoteTokenImgUrl: "https://example.com/usdc.png",
        tokenAmount: 4,
        quoteAmount: 400,
      };
      const expectedSnapshots: PortfolioSnapshot[] = [{ timestamp: 8000, value: 400 }];

      expect(await db.get("transaction", expectedTx.key)).toEqual(expectedTx);
      expect(await db.getAll("transaction")).toEqual([expectedTx]);
      expect(await db.get("portfolioSnapshots", "local-user")).toEqual(expectedSnapshots);
    });

    it("stores a Sell swap transaction, defaults null image_url to empty string, and appends snapshot", async () => {
      vi.spyOn(Date, "now").mockReturnValue(9000);
      vi.spyOn(crypto, "randomUUID").mockReturnValue("00000000-0000-0000-0000-000000000005");

      const pool = makePool("pool-2", "AAA / BBB", "0xpool2");
      const baseToken = makeToken({
        id: "eth_aaa",
        attributes: {
          address: "0xaaa",
          name: "Token AAA",
          symbol: "aaa",
          image_url: null,
        },
      });
      const quoteToken = makeToken({
        id: "eth_bbb",
        attributes: {
          address: "0xbbb",
          name: "Token BBB",
          symbol: "bbb",
          image_url: null,
        },
      });

      const db = await dbPromise;
      await db.put("portfolioSnapshots", [{ timestamp: 1000, value: 200 }], "local-user");
      await db.put("holdings", makeHolding({ tokenAddress: "0xbbb", tokenSymbol: "bbb", amount: 3 }));
      seedMarket([{ address: "0xbbb", id: "bbb", price: 20 }]);

      const tx = db.transaction(["holdings", "transaction", "portfolioSnapshots"], "readwrite");
      await addSwapTransaction(tx, "Sell", "base", pool, baseToken, quoteToken, 2, 60);
      await tx.done;

      const expectedTx: Transaction = {
        key: "tx-00000000-0000-0000-0000-000000000005",
        type: "swap",
        kind: "Sell",
        timestamp: 9000,
        networkId: "base",
        poolAddress: "0xpool2",
        tokenAddress: "0xaaa",
        tokenName: "Token AAA",
        tokenSymbol: "aaa",
        tokenImgUrl: "",
        quoteTokenAddress: "0xbbb",
        quoteTokenSymbol: "bbb",
        quoteTokenImgUrl: "",
        tokenAmount: 2,
        quoteAmount: 60,
      };
      const expectedSnapshots: PortfolioSnapshot[] = [
        { timestamp: 1000, value: 200 },
        { timestamp: 9000, value: 60 },
      ];

      expect(await db.get("transaction", expectedTx.key)).toEqual(expectedTx);
      expect(await db.getAll("transaction")).toEqual([expectedTx]);
      expect(await db.get("portfolioSnapshots", "local-user")).toEqual(expectedSnapshots);
    });
  });

});


