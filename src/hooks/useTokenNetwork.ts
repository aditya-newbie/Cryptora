import { useQuery } from "@tanstack/react-query";
import type { Coin } from "../types/Coin";
import { useMemo } from "react";
import useNetwork from "./useNetwork";
import type { TokenNetwork } from "../types/trade";
import { coinsListQuery } from "../queries/coingecko";

interface Api {
  tokenNetworks?: TokenNetwork[];
  isLoading?: boolean;
}



export default function useTokenNetwork(coinId: string | undefined): Api {

  const { data: coins } = useQuery(coinsListQuery());
  const { networks, isLoading } = useNetwork();

  const coinsMap = useMemo(() => {
    const map = new Map<string, Coin>()
    if (!coins) return map;

    for (const coin of coins) {
      map.set(coin.id, coin)
    }
    return map;
  }, [coins]);

  if (!coinId) return {};

  const coin = coinsMap.get(coinId);
  const platforms = coin?.platforms;
  if (!platforms || Object.keys(platforms).length < 1) return {};

  const tokenNetworks: TokenNetwork[] = [];

  networks.forEach((network) => {
    if (!Object.hasOwn(platforms, network.cg_platId)) return;
    tokenNetworks.push({
      id: network.id,
      name: network.name,
      tokenAddress: platforms[network.cg_platId]
    })
  })

  return { tokenNetworks, isLoading };
}