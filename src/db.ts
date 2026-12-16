import { openDB, type DBSchema } from "idb";

export interface Users {
  key: string;
  theme: "light" | "dark" | "system";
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

  quoteTokenAddress: string;
  quoteTokenSymbol: string;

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

  tokenAmount: number;
  inrAmount: number;
}


interface CryptoraDB extends DBSchema {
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
    value: SwapTransaction | BuyTransaction | SellTransaction;
  }

}

export const dbPromise = openDB<CryptoraDB>("cryptoraDB", 1, {
  upgrade(db) {
    db.createObjectStore("queryCache");
    db.createObjectStore("recentPools");
    db.createObjectStore("users", { keyPath: "key" });
    db.createObjectStore("holdings", { keyPath: ["networkId", "tokenAddress"] });
    db.createObjectStore("transaction", { keyPath: "key" });
  }
})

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
