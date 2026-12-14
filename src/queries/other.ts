import { queryOptions } from "@tanstack/react-query"
import { fetchCurrencyRate } from "../services/other"

export const RateQuery = () => {
  return queryOptions({
    queryKey: ["ruppeRate"],
    queryFn: ({ signal }) => fetchCurrencyRate(signal),
    staleTime: 1000 * 60 * 60 * 24,
  })
}