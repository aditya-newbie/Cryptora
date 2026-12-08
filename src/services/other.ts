
export async function fetchCurrencyRate(signal?: AbortSignal) {
  const res = await fetch(
    "https://open.er-api.com/v6/latest/USD", {signal}
  );

  if (!res.ok) {
    throw new Error("failed to fetch rupee value")
  }

  return res.json()
}