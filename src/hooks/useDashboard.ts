import { useQuery } from "@tanstack/react-query";
import type MarketCoin from "../types/MarketCoin";
import type { TrendingResponse } from "../types/TrendingCoin";
import type GlobalMarketResponse from "../types/GlobalMarket";
import type { CategoryMarkets } from "../types/Dashboard";
import { marketQuery, trendingQuery, globalQuery, categoryQuery } from "../queries/coingecko";

interface DashboardApi {
  market: MarketCoin[] | undefined,
  trending: TrendingResponse | undefined,
  global: GlobalMarketResponse | undefined,
  categories: CategoryMarkets | undefined,
  isLoading: boolean,
  error: Error | null,
  isError: boolean,
  isPending: boolean,
}

export default function useDashboard(): DashboardApi {

  const market = useQuery(marketQuery())
  const trending = useQuery(trendingQuery())
  const global = useQuery(globalQuery())
  const category = useQuery(categoryQuery())

  let error = null;

  if (market.isError) {
    error = market.error
  }
  if (trending.isError) {
    error = trending.error
  }
  if (global.isError) {
    error = global.error
  }
  if (category.isError) {
    error = category.error
  }

  return {
    market: market.data,
    trending: trending.data,
    global: global.data,
    categories: category.data,
    isLoading: market.isLoading || trending.isLoading || global.isLoading || category.isLoading,
    error,
    isError: market.isError || trending.isError || global.isError || category.isError,
    isPending: market.isPending || trending.isPending || global.isPending || category.isPending,
  }

}