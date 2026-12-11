import { openDB, type DBSchema } from "idb";
import type { Token } from "./types/trade";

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

interface Holding {
  key: string;
  address: string;
  name: string;
  symbol: string;
  coinGeckoCoinId: string;
  amount: number;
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
    key: string,
    value: Holding,
  }
}

interface TradeData {
  inputToken: (Token | number)[],
  outputToken: (Token | number)[],
}

export const dbPromise = openDB<CryptoraDB>("cryptoraDB", 1, {
  upgrade(db) {
    db.createObjectStore("queryCache");
    db.createObjectStore("recentPools");
    db.createObjectStore("users", { keyPath: "key" });
    db.createObjectStore("holdings", {keyPath: "key" });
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

export async function executeTrade({inputToken, outputToken}: TradeData) {
  const db = await dbPromise;
  const tx = db.transaction("holdings", "readwrite");
  if (typeof inputToken[0] === "number" || typeof inputToken[1] !== "number") return;
  if (typeof outputToken[0] === "number" || typeof outputToken[1] !== "number") return;

  let savedInputToken = await tx.store.get(inputToken[0].id);
  let savedOutputToken = await tx.store.get(inputToken[0].id);

  if (!savedInputToken) {
    const inputTokenData = inputToken[0]
    const newInputToken: Holding = {
      key: inputTokenData.id,
      address: inputTokenData.attributes.address,
      name: inputTokenData.attributes.name,
      symbol: inputTokenData.attributes.symbol,
      coinGeckoCoinId: inputTokenData.attributes.coingecko_coin_id ?? "",
      amount: inputToken[1],
    }

    const inputTokenId = await tx.store.add(newInputToken)
    savedInputToken = await tx.store.get(inputTokenId)
  }

  if (!savedOutputToken) {
    const inputTokenData = inputToken[0]
    const newInputToken: Holding = {
      key: inputTokenData.id,
      address: inputTokenData.attributes.address,
      name: inputTokenData.attributes.name,
      symbol: inputTokenData.attributes.symbol,
      coinGeckoCoinId: inputTokenData.attributes.coingecko_coin_id ?? "",
      amount: inputToken[1],
    }

    const inputTokenId = await tx.store.add(newInputToken)
    savedOutputToken = await tx.store.get(inputTokenId)
  }
  

}