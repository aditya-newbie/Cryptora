import { useQuery } from "@tanstack/react-query"
import { marketQuery, trendingQuery, categoryQuery } from "../queries/coingecko";


export default function useMarket() {

  const trending = useQuery(trendingQuery())
  const market = useQuery(marketQuery())
  const category = useQuery(categoryQuery())

  let error = null;

  if (market.isError) {
    error = market.error
  }
  if (trending.isError) {
    error = trending.error
  }
  if (category.isError) {
    error = category.error
  }

  return {
    market: market.data,
    trending: trending.data,
    categories: category.data,
    isLoading: market.isLoading || trending.isLoading || category.isLoading,
    error,
    isError: market.isError || trending.isError || category.isError,
    isPending: market.isPending || trending.isPending || category.isPending,
  }
}