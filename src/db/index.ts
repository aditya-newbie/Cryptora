import { openDB } from "idb";
import type { IDBPTransaction, StoreNames } from "idb";
import type { Pool, Token } from "../types/Trading";
import { getCurrentPriceByAddress } from "../utils/calc";
import type { CryptoraDB, Holding, RecentPool, Users, WatchlistItem } from "./type";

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




type SwapTx = IDBPTransaction<CryptoraDB, ["holdings", "transaction", "portfolioSnapshots"], "readwrite">
type FiatTx = IDBPTransaction<CryptoraDB, ["holdings", "users", "transaction", "portfolioSnapshots"], "readwrite">


export async function addRecentPool(
  pool: Pool,
  networkId: string
): Promise<RecentPool[]> {
  const recentPool: RecentPool = {
    id: pool.id,
    name: pool.attributes.name,
    networkId,
  };

  const db = await dbPromise;
  const tx = db.transaction("recentPools", "readwrite");
  const prev = (await tx.store.get("pools")) ?? [];
  const next = [recentPool, ...prev.filter((p) => p.id !== pool.id)].slice(0, 3);
  await tx.store.put(next, "pools");
  await tx.done;

  return next;
}

async function getItem(key: string) {
  const db = await dbPromise;
  return db.get("queryCache", key)
}

async function setItem(key: string, value: string) {
  const db = await dbPromise;
  return db.put("queryCache", value, key);
}

async function removeItem(key: string) {
  const db = await dbPromise;
  return db.delete("queryCache", key);
}

export const storage = {
  getItem,
  setItem,
  removeItem,
}

export async function updateUser(update: Partial<Users>) {
  const db = await dbPromise;
  const tx = db.transaction("users", "readwrite")

  const users = await tx.store.get("local-user");

  if (!users) {
    await tx.done;
    return;
  }

  tx.store.put({
    ...users,
    ...update
  })

  await tx.done;
}

async function savePortfolioSnapshot(
  tx: IDBPTransaction<CryptoraDB, StoreNames<CryptoraDB>[], "readwrite">,
  timestamp: number,
) {
  const portfolioStore = tx.objectStore("portfolioSnapshots");
  const holdingStore = tx.objectStore("holdings");

  const holdings: Holding[] = await holdingStore.getAll();

  const value = holdings.reduce((accumulator, holding) => {
    const currentPrice = getCurrentPriceByAddress(holding.tokenAddress)
    if (!currentPrice) return accumulator;
    return accumulator + holding.amount * currentPrice;
  }, 0);

  const savedPortfolioSnapshots = await portfolioStore.get("local-user");

  const newPortfolioSnapshot = {
    timestamp,
    value,
  };

  await portfolioStore.put(
    [...(savedPortfolioSnapshots ?? []), newPortfolioSnapshot],
    "local-user",
  );
}

export async function addSwapTransaction(
  tx: SwapTx,
  kind: "Buy" | "Sell",
  networkId: string,
  currentPool: Pool,
  baseToken: Token,
  quoteToken: Token,
  tokenAmount: number,
  quoteAmount: number,
) {
  const transactionStore = tx.objectStore("transaction");
  const transactionId = "tx-" + crypto.randomUUID();
  const now = Date.now();

  await transactionStore.add({
    key: transactionId,

    type: "swap",
    kind: kind,
    timestamp: now,

    networkId: networkId,
    poolAddress: currentPool.attributes.address,

    tokenAddress: baseToken.attributes.address,
    tokenName: baseToken.attributes.name,
    tokenSymbol: baseToken.attributes.symbol,
    tokenImgUrl: baseToken.attributes.image_url ?? "",

    quoteTokenAddress: quoteToken.attributes.address,
    quoteTokenSymbol: quoteToken.attributes.symbol,
    quoteTokenImgUrl: quoteToken.attributes.image_url ?? "",

    tokenAmount: tokenAmount,
    quoteAmount: quoteAmount,
  });

  await savePortfolioSnapshot(tx, now);
}

export async function addFiatTransaction(
  tx: FiatTx,
  type: "buy" | "sell",
  networkId: string,
  tokenAddress: string,
  tokenName: string,
  tokenSymbol: string,
  tokenImg: string,
  tokenAmount: number,
  inrAmount: number,
) {
  const transactionStore = tx.objectStore("transaction");
  const transactionId = "tx-" + crypto.randomUUID();
  const now = Date.now();

  await transactionStore.add({
    key: transactionId,
    type: type,
    timestamp: now,

    networkId: networkId,

    tokenAddress: tokenAddress,
    tokenName: tokenName,
    tokenSymbol: tokenSymbol,
    tokenImgUrl: tokenImg,

    tokenAmount: tokenAmount,
    inrAmount: inrAmount,
  });

  await savePortfolioSnapshot(tx, now);
}

export async function getWatchlist(): Promise<WatchlistItem[]> {
  const db = await dbPromise;
  const items = await db.getAll("watchlist");
  return items.sort((a, b) => b.addedAt - a.addedAt);
}

export async function toggleWatchlistItem(
  item: WatchlistItem
): Promise<{ added: boolean; items: WatchlistItem[] }> {
  const db = await dbPromise;
  const tx = db.transaction("watchlist", "readwrite");
  const existing = await tx.store.get(item.key);

  let added = false;
  if (existing) {
    await tx.store.delete(item.key);
  } else {
    await tx.store.put(item);
    added = true;
  }

  const items = (await tx.store.getAll()).sort((a, b) => b.addedAt - a.addedAt);
  await tx.done;

  return { added, items };
}

export async function removeFromWatchlist(key: string): Promise<WatchlistItem[]> {
  const db = await dbPromise;
  const tx = db.transaction("watchlist", "readwrite");
  await tx.store.delete(key);
  const items = (await tx.store.getAll()).sort((a, b) => b.addedAt - a.addedAt);
  await tx.done;

  return items;
}

