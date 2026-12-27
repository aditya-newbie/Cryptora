import { queryOptions } from "@tanstack/react-query";
import { fetchNetworks, fetchOHLCVData, fetchPool, fetchPools, fetchRecentTrades, fetchSelectedPools } from "./fetcher";
import type { Timeframe, TokenNetwork } from "@/types/Trading";

export const networkQuery = () => {
  return queryOptions({
    queryKey: ["network"],
    queryFn: ({ signal }) => fetchNetworks(signal),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 3,

  })
}

export const poolsQuery = {
  all(selectedNetworkId: string | null) {
    return queryOptions({
      queryKey: ["pools", selectedNetworkId],
      queryFn: ({ signal }) => fetchPools(selectedNetworkId ?? "", signal),
      enabled: !!selectedNetworkId,
      staleTime: 1000 * 60 * 60,
      gcTime: 1000 * 60 * 60 * 3,
    })
  },
  included(selectedNetworkId: string | null, poolId: string | null) {
    return queryOptions({
      ...poolsQuery.all(selectedNetworkId),
      select: (res) => {
        const pool = res.data?.find(pool => pool.id === poolId)
        const tokens = res.included?.filter(value => value.type === "token") ?? [];
        const dexs = res.included?.filter(value => value.type === "dex") ?? [];
        const baseToken = tokens.find(token => token.id === pool?.relationships.base_token.data.id)
        const quoteToken = tokens.find(token => token.id === pool?.relationships.quote_token.data.id)
        const dex = dexs.find(dex => dex.id === pool?.relationships.dex.data.id)

        return {
          baseToken,
          quoteToken,
          dex
        }
      }
    })
  },
}

export const selectedPoolQuery = (selectedNetwork: TokenNetwork) => {
  return queryOptions({
    queryKey: ["selectedPools", selectedNetwork.id, selectedNetwork.tokenAddress],
    queryFn: ({ signal }) => fetchSelectedPools(selectedNetwork.id, selectedNetwork.tokenAddress, signal),
    enabled: !!selectedNetwork.id && !!selectedNetwork?.tokenAddress,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 3,
  })
}

export const ohlcvQuery = (
  networkId: string | null,
  poolAddress: string | undefined,
  activeTimeframe: Timeframe,
  availableRequests: number,
) => {
  return queryOptions({
    queryKey: ["ohlcv", networkId, poolAddress, activeTimeframe],
    queryFn: ({ signal }) => fetchOHLCVData(networkId ?? "", poolAddress ?? "", activeTimeframe, signal),
    enabled: !!networkId && !!poolAddress,
    refetchInterval: availableRequests < 2 ? false : 60_000 / availableRequests,
    gcTime: 1000 * 60 * 3
  })
}

export const poolQuery = (networkId: string | null, poolAddress: string | undefined,) => {
  return queryOptions({
    queryKey: ["pool", networkId, poolAddress],
    queryFn: ({ signal }) => fetchPool(networkId ?? "", poolAddress ?? "", signal),
    enabled: !!networkId && !!poolAddress,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 3,
  })
}

export const recentTradeQuery = (networkId: string | null, poolAddress: string | undefined) => {
  return queryOptions({
    queryKey: ["recentTrades", networkId, poolAddress],
    queryFn: ({ signal }) => fetchRecentTrades(networkId ?? "", poolAddress ?? "", signal),
    enabled: !!networkId && !!poolAddress,
    staleTime: 1000,
    gcTime: 1000,
  })
}
