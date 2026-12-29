import type { Networks, OhlcvResponse, Pool, Pools, PoolTradesResponse, Timeframe } from "@/types/Trading";
import { ApiError } from "@/utils/api-error";
import { useRequestCountStore } from "@/stores/request-count-store";
import { useTradeStore } from "@/stores/trade-store";

const url = "https://api.geckoterminal.com";

export async function fetchGeckoTerminal(
  endpoint: string,
  signal?: AbortSignal
): Promise<Response> {
  
  while (!useRequestCountStore.getState().canMakeRequest(1)) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  useRequestCountStore.getState().addRequest();
  return fetch(endpoint, { signal });
}


export async function fetchNetworks(signal?: AbortSignal): Promise<Networks> {
  const pages = await Promise.all([
    fetchGeckoTerminal(`${url}/api/v2/networks?page=1`, signal),
    fetchGeckoTerminal(`${url}/api/v2/networks?page=2`, signal),
    fetchGeckoTerminal(`${url}/api/v2/networks?page=3`, signal),
  ])

  const failedPage = pages.find((page) => !page.ok);
  if (failedPage) {
    throw new ApiError("Failed to fetch networks", failedPage.status);
  }

  const page1Data = await pages[0].json()
  const page2Data = await pages[1].json()
  const page3Data = await pages[2].json()

  return { data: [...page1Data.data, ...page2Data.data, ...page3Data.data] }
}

export async function fetchPools(networkId: string, signal?: AbortSignal): Promise<Pools> {
  const pages = await Promise.all([
    fetchGeckoTerminal(`${url}/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=1`, signal),
    fetchGeckoTerminal(`${url}/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=2`, signal),
    fetchGeckoTerminal(`${url}/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=3`, signal),
  ]);

  const failedPage = pages.find((page) => !page.ok);
  if (failedPage) {
    throw new ApiError("Failed to fetch pools", failedPage.status);
  }

  const poolPages: Pools[] = await Promise.all(pages.map((page) => page.json()));

  return {
    data: poolPages.flatMap((page) => page.data),
    included: poolPages.flatMap((page) => page.included),
  };
}

export async function fetchSelectedPools(
  network: string,
  tokenAddress: string,
  signal?: AbortSignal
): Promise<Pools> {
  const poolsUrl = `${url}/api/v2/networks/${network}/tokens/${tokenAddress}/pools`;

  const pools: Pools = {
    data: [],
    included: [],
  };

  for (let page = 1; page <= 3; page++) {
    const response = await fetchGeckoTerminal(
      `${poolsUrl}?include=base_token,quote_token,dex&page=${page}`,
      signal
    );

    if (!response.ok) {
      throw new ApiError("Failed to fetch pools", response.status);
    }

    const result: Pools = await response.json();

    pools.data.push(...result.data);
    pools.included.push(...(result.included ?? []));

    if (result.data.length < 20) break;
  }

  return pools;
}

let previousTimeFrame: string | undefined

export async function fetchOHLCVData(networkId: string, poolAddress: string, timeframe: Timeframe, signal?: AbortSignal, limit: string = '500'): Promise<OhlcvResponse> {
  const res = await fetchGeckoTerminal(`${url}/api/v2/networks/${networkId}/pools/${poolAddress}/ohlcv/${timeframe.unit}?aggregate=${timeframe.value}&limit=${limit}&currency=usd`, signal)

  if (previousTimeFrame === undefined || previousTimeFrame === timeframe.name) {
    useTradeStore.getState().setCanExecuteTrade(true);
  }

  if (!res.ok) {
    throw new ApiError("Failed to fetch OHLCV data", res.status);
  }
  previousTimeFrame = timeframe.name

  return res.json();
}

export async function fetchPool(networkId: string, poolAddress: string, signal?: AbortSignal): Promise<Pool> {
  const res = await fetchGeckoTerminal(`${url}/api/v2/networks/${networkId}/pools/${poolAddress}?include_volume_breakdown=true&include=base_token,quote_token,dex&sort=h24_volume_usd_desc&include_composition=true`, signal)

  if (!res.ok) {
    throw new ApiError("failed to fetch pool data", res.status);
  }

  const result: { data: Pool } = await res.json();
  return result.data;
}

export async function fetchRecentTrades(
  networkId: string,
  poolAddress: string,
  signal?: AbortSignal
): Promise<PoolTradesResponse> {
  const res = await fetchGeckoTerminal(
    `${url}/api/v2/networks/${networkId}/pools/${poolAddress}/trades`,
    signal
  );

  if (!res.ok) {
    throw new ApiError("Failed to fetch recent trades", res.status);
  }

  return res.json();
}
