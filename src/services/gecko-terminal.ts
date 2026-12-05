import type { Networks } from "../types/trade";
import type { Pools } from "../types/trade";


export async function fetchNetworks(): Promise<Networks> {
  const pages = await Promise.all([
    fetch("https://api.geckoterminal.com/api/v2/networks?page=1"),
    fetch("https://api.geckoterminal.com/api/v2/networks?page=2"),
    fetch("https://api.geckoterminal.com/api/v2/networks?page=3"),
  ])

  if (pages.some(page => !page.ok)) {
    throw new Error("Failed to fetch networks")
  }

  const page1Data = await pages[0].json()
  const page2Data = await pages[1].json()
  const page3Data = await pages[2].json()

  return { data: [...page1Data.data, ...page2Data.data, ...page3Data.data] }
}

export async function fetchPools(networkId: string): Promise<Pools> {
  const pages = await Promise.all([
    fetch(`https://api.geckoterminal.com/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=1`),
    fetch(`https://api.geckoterminal.com/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=2`),
    fetch(`https://api.geckoterminal.com/api/v2/networks/${networkId}/pools?include=base_token,quote_token,dex&sort=h24_volume_usd_desc&page=3`),
  ]);

  if (pages.some((page) => !page.ok)) {
    throw new Error("Failed to fetch pools")
  }

  const poolPages: Pools[] = await Promise.all(pages.map((page) => page.json()));

  return {
    data: poolPages.flatMap((page) => page.data),
    included: poolPages.flatMap((page) => page.included),
  };
}

export async function fetchPool(networkId: string, poolAddress: string) {
  const pool = await fetch(`https://api.geckoterminal.com/api/v2/networks/${networkId}/pools/${poolAddress}`)

  if (!pool.ok) {
    throw new Error("Failed to fetch the pool")
  }

  return pool.json()
}


export async function fetchSelectedPools(
  network: string,
  tokenAddress: string
): Promise<Pools> {
  const url = `https://api.geckoterminal.com/api/v2/networks/${network}/tokens/${tokenAddress}/pools`;

  const pools: Pools = {
    data: [],
    included: [],
  };


  for (let page = 1; page <= 3; page++) {
    const response = await fetch(
      `${url}?include=base_token,quote_token,dex&page=${page}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch pools");
    }

    const result: Pools = await response.json();

    pools.data.push(...result.data);
    pools.included.push(...(result.included ?? []));

    if (result.data.length < 20) break;

  }



  return pools;
}
