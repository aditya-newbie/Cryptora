import { dbPromise } from "@/db";
import type { Users } from "@/db/type";
import { useEffect } from "react";
import { coinsListQuery, marketQuery } from "@/api/coingecko/query";
import { useQuery } from "@tanstack/react-query";
import { useMarketStore } from "@/stores/market-store";
import { useThemeStore } from "@/stores/theme-store";
import type { Coin } from "@/types/Market";

const INITIAL_PAPER_BALANCE = 250000

export function AppDataSync() {
  const { data: coins } = useQuery(coinsListQuery());
  const { data: marketData } = useQuery(marketQuery())
  const setCoinsMap = useMarketStore((state) => state.setCoinsMap)
  const setData = useMarketStore((state) => state.setData)
  const setTheme = useThemeStore((state) => state.setTheme)

  useEffect(()=> {
  if (!coins) return;

  function buildCoinsMap() {
    const map = new Map<string, Coin>();
    for (const coin of coins!) {
      for (const address of Object.values(coin.platforms)) {
        if (address) {
          map.set(address.toLowerCase(), coin);
        }
      }
    }
    setCoinsMap(map);
  }

  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(buildCoinsMap);
    return () => { window.cancelIdleCallback(id); };
  }

  const timer = setTimeout(buildCoinsMap, 0);
  return () => { clearTimeout(timer); };
}, [coins, setCoinsMap]);

  useEffect(() => {
    async function initialiseUser() {
      const db = await dbPromise
      const existingUser = await db.get("users", "local-user")

      if (existingUser) {
        setTheme(existingUser.theme ?? "dark");
        return existingUser;
      }

      const newUser: Users = {
        key: "local-user",
        theme: "dark",
        currency: "INR",
        paperCurrency: INITIAL_PAPER_BALANCE,

        trade: {
          selectedNetwork: "eth",
          selectedPool: "eth_0xe9c19e5bd10e5096519fe1d2a9d783f79b8211da",
        }
      }
      await db.add("users", newUser)
      setTheme(newUser.theme);

      return newUser;
    }

    initialiseUser();
  }, [setTheme])

  useEffect(() => {
    setData(marketData ?? [])
  }, [marketData, setData])

  return null;
}