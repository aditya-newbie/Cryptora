import type { TrendingResponse } from "../types/TrendingCoin";
import type { CategoryMarkets } from "../types/Dashboard";
import type GlobalMarketResponse from "../types/GlobalMarket";
import type MarketCoin from "../types/MarketCoin";
import type { ApiMarketData, Coin, CoinDetail, MarketChartData } from "../types/Coin";
import { ApiError } from "../utils/api-error";


const API_KEY = import.meta.env.VITE_COINGECKO_API_KEY

function fetchCoinGecko(url: string, signal?: AbortSignal) {
  return fetch(url, {
    signal,
    headers: {
      "x-cg-demo-api-key": API_KEY,
    },
  });
}

export async function fetchGlobal(signal?: AbortSignal): Promise<GlobalMarketResponse> {
  const res = await fetchCoinGecko("https://api.coingecko.com/api/v3/global?vs_currency=inr", signal);

  if (!res.ok) {
    throw new ApiError("Failed to fetch global data", res.status);
  }


  return res.json();
}

export async function fetchMarket(signal?: AbortSignal): Promise<MarketCoin[]> {

  const res = await fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&order=market_cap_desc&per_page=250&page=1&sparkline=true&price_change_percentage=1h,24h,7d", signal);

  if (!res.ok) {
    throw new ApiError("Failed to fetch market data", res.status);
  }


  return res.json();
}

export async function fetchCategory(signal?: AbortSignal): Promise<CategoryMarkets> {

  const categories = await Promise.all([
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=layer-1", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=layer-2", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=decentralized-finance-defi", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=meme-token", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=gaming", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=stablecoins", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=real-world-assets-rwa", signal),
    fetchCoinGecko("https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&category=privacy-coins", signal),
  ])

  const failedCategory = categories.find((category) => !category.ok);
  if (failedCategory) {
    throw new ApiError("Failed to fetch market category data", failedCategory.status);
  }

  const [layer1, layer2, defi, memeCoins, gaming, stablecoins, rwa, privacyCoins] =
    await Promise.all(categories.map((category) => category.json()));

  return {
    layer1,
    layer2,
    defi,
    memeCoins,
    gaming,
    stablecoins,
    rwa,
    privacyCoins,
  };
}



export async function fetchTrending(signal?: AbortSignal): Promise<TrendingResponse> {
  const res = await fetchCoinGecko("https://api.coingecko.com/api/v3/search/trending?vs_currency=inr", signal);

  if (!res.ok) {
    throw new ApiError("Failed to fetch trending data", res.status);
  }

  return res.json();
}

export async function fetchCoinMarket(coinId: string | undefined, days: string, signal?: AbortSignal):
  Promise<MarketChartData> {
  if (!coinId) {
    throw new ApiError("Coin id is not defined", 400);
  }
  const coinMarketData = await fetchCoinGecko(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=inr&days=${days}`, signal)
  if (!coinMarketData.ok) {
    throw new ApiError("Failed to fetch asset market", coinMarketData.status);
  }
  const data: Record<string, ApiMarketData> = await coinMarketData.json()

  const updatedData = Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, (
      value.map(([time, price]) => ({ time, price }))
    )]).map(([key, value]) => [key === "prices" ? "price" : key, value])
  )

  return updatedData

}

export async function fetchCoinDetail(coinId: string | undefined, signal?: AbortSignal): Promise<CoinDetail> {
  if (!coinId) {
    throw new ApiError("Coin id is not defined", 400);
  }

  const coinData = await fetchCoinGecko(`https://api.coingecko.com/api/v3/coins/${coinId}?vs_currency=inr`, signal)

  if (!coinData.ok) {
    throw new ApiError("Failed to fetch asset details", coinData.status);
  }

  return coinData.json()
}


export async function fetchCoinsList(signal?: AbortSignal): Promise<Coin[]> {
  const response = await fetchCoinGecko(
    "https://api.coingecko.com/api/v3/coins/list?include_platform=true",
    signal
  );

  if (!response.ok) {
    throw new ApiError(`Failed to fetch coins: ${response.status}`, response.status);
  }

  return response.json();
}
