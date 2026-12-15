export interface Network {
  "id": string,
  "type": string,
  "attributes": {
    "name": string,
    "coingecko_asset_platform_id": string
  }
}

export interface TokenNetwork {
  id: string;
  name: string;
  tokenAddress: string;
}

export interface Networks {
  data: Network[];
}

export interface Pool {
  id: string;
  type: "pool";
  attributes: PoolAttributes;
  relationships: PoolRelationships;
}

interface PoolAttributes {
  base_token_price_usd: string;
  base_token_price_native_currency: string;
  base_token_balance: string;
  base_token_liquidity_usd: string;
  quote_token_balance: string;
  quote_token_liquidity_usd: string;
  quote_token_price_usd: string;
  quote_token_price_native_currency: string;
  base_token_price_quote_token: string;
  quote_token_price_base_token: string;

  address: string;
  name: string;
  pool_created_at: string;

  fdv_usd: string;
  market_cap_usd: string;

  price_change_percentage: PriceChangePercentage;
  transactions: TransactionPeriods;
  volume_usd: VolumePeriods;

  buy_volume_usd?: VolumeBreakdown;
  sell_volume_usd?: VolumeBreakdown;

  reserve_in_usd: string;
}

interface PriceChangePercentage {
  m5: string;
  m15: string;
  m30: string;
  h1: string;
  h6: string;
  h24: string;
}

interface TransactionPeriods {
  m5: TransactionStats;
  m15: TransactionStats;
  m30: TransactionStats;
  h1: TransactionStats;
  h6: TransactionStats;
  h24: TransactionStats;
}

interface TransactionStats {
  buys: number;
  sells: number;
  buyers: number;
  sellers: number;
  unique_traders: number;
}

interface VolumePeriods {
  m5: string;
  m15: string;
  m30: string;
  h1: string;
  h6: string;
  h24: string;
}

interface VolumeBreakdown {
  "m5": string;
  "m15": string;
  "m30": string;
  "h1": string;
  "h6": string;
  "h24": string;
}

interface PoolRelationships {
  base_token: {
    data: ResourceIdentifier;
  };
  quote_token: {
    data: ResourceIdentifier;
  };
  dex: {
    data: ResourceIdentifier;
  };
}

interface ResourceIdentifier {
  id: string;
  type: "token" | "dex";
}

export interface Token {
  id: string;
  type: "token";
  attributes: {
    address: string;
    name: string;
    symbol: string;
    image_url: string | null;
    coingecko_coin_id: string | null | undefined;
  };
}

export interface Dex {
  id: string;
  type: "dex";
  attributes: {
    name: string;
  }
};

export interface Pools {
  data: Pool[];
  included: (Token | Dex)[];
}

export interface Timeframe {
  unit: string,
  value: string,
  name: string,
}

export type OhlcvCandle = [
  timestamp: number,
  open: number,
  high: number,
  low: number,
  close: number,
  volume: number,
];

export interface OhlcvTokenMeta {
  name: string;
  symbol: string;
  coingecko_coin_id: string | null;
  address: string;
}

export interface OhlcvResponse {
  data: {
    id: string;
    type: "ohlcv_request_response";
    attributes: {
      ohlcv_list: OhlcvCandle[];
    };
  };
  meta: {
    base: OhlcvTokenMeta;
    quote: OhlcvTokenMeta;
  };
}

export interface PoolTrade {
  id: string;
  type: "trade";
  attributes: {
    block_number: number;
    tx_hash: string;
    tx_from_address: string;
    from_token_amount: string;
    to_token_amount: string;
    price_from_in_currency_token: string;
    price_to_in_currency_token: string;
    price_from_in_usd: string;
    price_to_in_usd: string;
    block_timestamp: string;
    kind: "buy" | "sell" | string;
    volume_in_usd: string;
    from_token_address: string;
    to_token_address: string;
  };
}

export interface PoolTradesResponse {
  data: PoolTrade[];
}


