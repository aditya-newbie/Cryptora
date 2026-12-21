import { openDB, type DBSchema } from "idb";

export interface Users {
  key: string;
  theme: "light" | "dark";
  currency: "USD" | "INR";
  paperCurrency: number;

  trade: {
    selectedNetwork: string;
    selectedPool: string;
  }
}

export interface RecentPool {
  id: string;
  name: string;
  networkId: string;
}

export interface Holding {
  networkId: string;
  tokenAddress: string;
  tokenSymbol: string;
  imgUrl: string;
  amount: number;
  avgPrice: number
}

interface SwapTransaction {
  key: string;

  type: "swap"
  kind: "Buy" | "Sell";
  timestamp: number;

  networkId: string;
  poolAddress: string;

  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenImgUrl: string;

  quoteTokenAddress: string;
  quoteTokenSymbol: string;
  quoteTokenImgUrl: string

  tokenAmount: number;
  quoteAmount: number;
}
interface BuyTransaction {
  key: string;
  type: "buy";
  timestamp: number;

  networkId: string;

  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenImgUrl: string;

  tokenAmount: number;
  inrAmount: number;

}

interface SellTransaction {
  key: string;
  type: "sell";
  timestamp: number;

  networkId: string;

  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenImgUrl: string;

  tokenAmount: number;
  inrAmount: number;
}

export type Transaction = (SwapTransaction | BuyTransaction | SellTransaction);

export interface PortfolioSnapshot {
  timestamp: number,
  value: number,
}

export interface BannerItem {
  id: string;
  url: string;
}

export interface CustomBannerItem {
  id: string;
  blob: Blob;
}

export interface CustomBanner {
  key: string;
  bannerPreset: string;
  banners: CustomBannerItem[];
}

export interface ChangePercent {
  timestamp: number;
  value: number
}

export interface portfolioPerformance {
  key: string;
  changePercent: ChangePercent[];
}

export interface WatchlistItem {
  key: string;
  kind: "coin" | "pool";
  addedAt: number;
  coinId?: string;
  networkId?: string;
  poolId?: string;
  poolAddress?: string;
  tokenAddress?: string;
  name: string;
  symbol: string;
  image: string;
  priceInr?: number;
  change24h?: number;
  marketCapInr?: number;
  volume24hInr?: number;
}

export interface CryptoraDB extends DBSchema {
  queryCache: {
    key: string,
    value: string,
  }

  recentPools: {
    key: string,
    value: RecentPool[],
  }

  users: {
    key: string,
    value: Users,
  }

  holdings: {
    key: [string, string],
    value: Holding,
  }

  transaction: {
    key: string,
    value: Transaction;
  }

  portfolioSnapshots: {
    key: string,
    value: PortfolioSnapshot[],
  }

  banners: {
    key: string,
    value: CustomBanner
  }

  portfolioPerformance: {
    key: string;
    value: portfolioPerformance;
  }

  watchlist: {
    key: string;
    value: WatchlistItem;
  }

}

export const dbPromise = openDB<CryptoraDB>("cryptoraDB", 1, {
  upgrade(db) {
    db.createObjectStore("queryCache");
    db.createObjectStore("recentPools");
    db.createObjectStore("users", { keyPath: "key" });
    db.createObjectStore("holdings", { keyPath: ["networkId", "tokenAddress"] });
    db.createObjectStore("transaction", { keyPath: "key" });
    db.createObjectStore("portfolioSnapshots");
    db.createObjectStore("banners", { keyPath: "key" });
    db.createObjectStore("portfolioPerformance", { keyPath: "key" })
    db.createObjectStore("watchlist", { keyPath: "key" });
  }
})

