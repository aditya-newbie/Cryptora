import { useQuery } from "@tanstack/react-query"
import { marketQuery, trendingQuery, categoryQuery } from "../queries/coingecko";


export default function useMarket() {

  const trending = useQuery(trendingQuery())
  const market = useQuery(marketQuery())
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
    categories: {
      categoriesData: category.data,
      categoriesIsPending: category.isPending,
      categoriesError: category.error,
      categoriesIsError: category.isError,
    },
  }
}