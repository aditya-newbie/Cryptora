
export async function fetchCurrencyRate() {
  const res = await fetch(
    "https://open.er-api.com/v6/latest/USD"
  );

  if (!res.ok) {
    throw new Error("failed to fetch rupee value")
  }

  return res.json()
}