import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchCoinsList } from "../services/coingecko";
import type { Coin } from "../types/Coin";

export default function useTokenAddress(
  coinId: string | undefined,
  coingeckoPlatformId: string | undefined
) {
  const { data: coins } = useQuery({
    queryKey: ["coinsList"],
    queryFn: fetchCoinsList,
    staleTime: 1000 * 60 * 60 * 24,
  });

  const coinsMap = useMemo(() => {
    const map = new Map<string, Coin>();
    if (!coins) return map;

    for (const coin of coins) {
      map.set(coin.id, coin);
    }

    return map;
  }, [coins]);

  if (!coinId || !coingeckoPlatformId) return undefined;

  const coin = coinsMap.get(coinId);
  return coin?.platforms?.[coingeckoPlatformId];
}
