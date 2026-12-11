
import { ApiError } from "../utils/api-error";

export async function fetchCurrencyRate(signal?: AbortSignal) {
  const res = await fetch(
    "https://open.er-api.com/v6/latest/USD", {signal}
  );

  if (!res.ok) {
    throw new ApiError("failed to fetch rupee value", res.status);
  }

  return res.json()
}