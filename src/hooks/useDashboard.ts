import { useQuery } from "@tanstack/react-query";
import type MarketCoin from "../types/MarketCoin";
import type { TrendingResponse } from "../types/TrendingCoin";
import type GlobalMarketResponse from "../types/GlobalMarket";
import type { CategoryMarkets } from "../types/Dashboard";
import { marketQuery, trendingQuery, globalQuery, categoryQuery } from "../queries/coingecko";

interface DashboardApi {
  market: {
    marketData: MarketCoin[] | undefined;
    isMarketPending: boolean;
    marketError: Error | null;
    isMarketError: boolean;
    marketRefetch(): void;
  };
  trending: {
    trendingData: TrendingResponse | undefined;
    isTrendingPending: boolean;
    trendingError: Error | null;
    isTrendingError: boolean;
    trendingRefetch(): void;
  };
  global: {
    globalData: GlobalMarketResponse | undefined;
    isGlobalPending: boolean;
    globalError: Error | null;
    isGlobalError: boolean;
    globalRefetch(): void;
  };
  categories: {
    categoriesData: CategoryMarkets | undefined;
    isCategoriesPending: boolean;
    categoriesError: Error | null;
    isCategoriesError: boolean;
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
      isMarketPending: market.isPending,
      marketError: market.error,
      isMarketError: market.isError,
      marketRefetch: market.refetch
    },
    trending: {
      trendingData: trending.data,
      isTrendingPending: trending.isPending,
      trendingError: trending.error,
      isTrendingError: trending.isError,
      trendingRefetch: trending.refetch
    },
    global: {
      globalData: global.data,
      isGlobalPending: global.isPending,
      globalError: global.error,
      isGlobalError: global.isError,
      globalRefetch: global.refetch,
    },
    categories: {
      categoriesData: category.data,
      isCategoriesPending: category.isPending,
      categoriesError: category.error,
      isCategoriesError: category.isError,
    },
  }

}
