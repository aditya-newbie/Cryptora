export type ApiMarketData = number[][];

export interface ChartData {
  time: number,
  price: number
}

export type MarketChartData = Record<string, ChartData[]>

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  description: Record<string, string>;

  image: {
    thumb: string;
    small: string;
    large: string;
  };

  categories: string[];

  links: {
    homepage: string[];
    whitepaper: string;
    blockchain_site: string[];
    official_forum_url: string[];
    chat_url: string[];
    announcement_url: string[];
    twitter_screen_name: string | null;
    facebook_username: string | null;
    subreddit_url: string | null;
    repos_url: {
      github: string[];
      bitbucket: string[];
    };
    telegram_channel_identifier: string;
  };

  genesis_date: string | null;
  country_origin: string | null;

  platforms: Record<string, string>;

  market_data: CoinMarketData;

  last_updated: string;
}


interface CoinMarketData {
  current_price: Record<string, number | null>;

  market_cap: Record<string, number | null>;
  market_cap_rank: number | null;
  fully_diluted_valuation: Record<string, number | null>;

  total_volume: Record<string, number | null>;

  high_24h: Record<string, number | null>;
  low_24h: Record<string, number | null>;

  price_change_24h: number | null;
  price_change_percentage_24h: number | null;
  price_change_percentage_7d: number | null;
  price_change_percentage_14d: number | null;
  price_change_percentage_30d: number | null;
  price_change_percentage_1y: number | null;

  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;

  ath: Record<string, number | null>;
  ath_change_percentage: Record<string, number | null>;
  ath_date: Record<string, string | null>;

  atl: Record<string, number | null>;
  atl_change_percentage: Record<string, number | null>;
  atl_date: Record<string, string | null>;
}

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  platforms: Record<string, string>;
}

export interface AllocationAsset {
  networkId: string;
  address: string;
  symbol: string;
  image_url: string;
  percent: number
  formatedPercent: string;
}

export interface MarketCoinRoi {
  times: number;
  currency: string;
  percentage: number;
}

interface Sparkline {
  price: number[];
}

export default interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  fully_diluted_valuation: number | null;
  total_volume: number | null;
  high_24h: number | null;
  low_24h: number | null;
  price_change_24h: number | null;
  price_change_percentage_24h: number;
  market_cap_change_24h: number | null;
  market_cap_change_percentage_24h: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  ath: number | null;
  ath_change_percentage: number | null;
  ath_date: string | null;
  atl: number | null;
  atl_change_percentage: number | null;
  atl_date: string | null;
  roi: MarketCoinRoi | null;
  last_updated: string;
  price_change_percentage_1h_in_currency?: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  sparkline_in_7d?: Sparkline | null;
}

export interface SelectItem {
  name: string;
  id: string;
}

export interface CategoryMarkets {
  layer1: MarketCoin[];
  layer2: MarketCoin[];
  defi: MarketCoin[];
  memeCoins: MarketCoin[];
  gaming: MarketCoin[];
  stablecoins: MarketCoin[];
  rwa: MarketCoin[];
  privacyCoins: MarketCoin[];
}