import { useQuery } from "@tanstack/react-query"
import { marketQuery, trendingQuery, categoryQuery } from "../queries/coingecko";


export default function useMarket() {

  const trending = useQuery(trendingQuery())
  const market = useQuery(marketQuery())
  const category = useQuery(categoryQuery())
  
  return {
    market: {
      marketData: market.data,
      isMarketPending: market.isPending,
      marketError: market.error,
      isMarketError: market.isError,
      marketReFetch: market.refetch
    },
    trending: {
      trendingData: trending.data,
      isTrendingPending: trending.isPending,
      trendingError: trending.error,
      isTrendingError: trending.isError,
      trendingReFetch: trending.refetch
    },
    categories: {
      categoriesData: category.data,
      isCategoriesPending: category.isPending,
      categoriesError: category.error,
      isCategoriesError: category.isError,
    },
  }
}