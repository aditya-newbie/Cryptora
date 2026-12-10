import { useQuery } from "@tanstack/react-query";
import type MarketCoin from "../types/MarketCoin";
import type { TrendingResponse } from "../types/TrendingCoin";
import type GlobalMarketResponse from "../types/GlobalMarket";
import type { CategoryMarkets } from "../types/Dashboard";
import { marketQuery, trendingQuery, globalQuery, categoryQuery } from "../queries/coingecko";

interface DashboardApi {
  market: {
    marketData: MarketCoin[] | undefined;
    marketIsPending: boolean;
    marketError: Error | null;
    marketIsError: boolean;
    marketReFetch(): void;
  };
  trending: {
    trendingData: TrendingResponse | undefined;
    trendingIsPending: boolean;
    trendingError: Error | null;
    trendingIsError: boolean;
    trendingReFetch(): void;
  };
  global: {
    globalData: GlobalMarketResponse | undefined;
    globalIsPending: boolean;
    globalError: Error | null;
    globalIsError: boolean;
    globalReFetch(): void;
  };
  categories: {
    categoriesData: CategoryMarkets | undefined;
    categoriesIsPending: boolean;
    categoriesError: Error | null;
    categoriesIsError: boolean;
  };
}

export default function useDashboard(): DashboardApi {

  const market = useQuery(marketQuery())
  const trending = useQuery(trendingQuery())
  const global = useQuery(globalQuery())
  const category = useQuery(categoryQuery())


  return {
    market: {
      marketData: market.data,
      marketIsPending: market.isPending,
      marketError: market.error,
      marketIsError: market.isError,
      marketReFetch: market.refetch
    },
    trending: {
      trendingData: trending.data,
      trendingIsPending: trending.isPending,
      trendingError: trending.error,
      trendingIsError: trending.isError,
      trendingReFetch: trending.refetch
    },
    global: {
      globalData: global.data,
      globalIsPending: global.isPending,
      globalError: global.error,
      globalIsError: global.isError,
      globalReFetch: global.refetch,
    },
    categories: {
      categoriesData: category.data,
      categoriesIsPending: category.isPending,
      categoriesError: category.error,
      categoriesIsError: category.isError,
    },
  }

}
