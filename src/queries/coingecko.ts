import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import { fetchCategory, fetchCoinDetail, fetchCoinMarket, fetchCoinsList, fetchGlobal, fetchMarket, fetchTrending } from "../services/coingecko"

export const coinDetailQuery = (coinId: string | undefined) => {
  return queryOptions({
    queryKey: ["coinDetail", coinId],
    queryFn: ({ signal }) => fetchCoinDetail(coinId, signal),
    enabled: !!coinId,
  })
}

export const marketChartQuery = (coinId: string | undefined, activeTimeSpan: string) => {
  return queryOptions({
    queryKey: ["MarketChart", coinId, activeTimeSpan],
    queryFn: ({ signal }) => fetchCoinMarket(coinId, activeTimeSpan, signal),
    enabled: !!coinId,
    placeholderData: keepPreviousData,
  })
}

export const marketQuery = () => {
  return queryOptions({
    queryKey: ["market"],
    queryFn: ({ signal }) => fetchMarket(signal)
  })
}

export const trendingQuery = () => {
  return queryOptions({
    queryKey: ["trending"],
    queryFn: ({ signal }) => fetchTrending(signal)
  })
}

export const globalQuery = () => {
  return queryOptions({
    queryKey: ["global"],
    queryFn: ({ signal }) => fetchGlobal(signal)
  })
}

export const categoryQuery = () => {
  return queryOptions({
    queryKey: ["categories"],
    queryFn: ({ signal }) => fetchCategory(signal),
    staleTime: 1000 * 60 * 60 * 24 * 14,
  })
}

export const coinsListQuery = () => {
  return queryOptions({
    queryKey: ["coinsList"],
    queryFn: ({ signal }) => fetchCoinsList(signal),
    staleTime: 1000 * 60 * 60 * 24,
  })
}