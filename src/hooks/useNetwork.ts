import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { networkQuery } from "@/api/gecko-terminal/query";

export interface NormalizedNetwork {
  name: string;
  id: string;
  cg_platId: string;
}

export default function useNetwork() {
  const network  = useQuery(networkQuery())
  const networks: NormalizedNetwork[]  = useMemo(() => ((network.data?.data ?? []).map(network => {
    return { name: network.attributes.name, id: network.id, cg_platId: network.attributes.coingecko_asset_platform_id }
  })), [network.data])

  return { networks, isNetworkFetching: network.isFetching, isNetworkError: network.isError, networkError: network.error, networkRefetch: network.refetch }
}