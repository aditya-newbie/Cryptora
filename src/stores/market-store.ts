import type { Coin } from "@/types/Market";
import type MarketCoin from "@/types/Market";
import { create } from "zustand";

interface MarketStore {
  data: MarketCoin[];
  setData(data: MarketCoin[]): void;
  coinsMap: Map<string, Coin>;
  setCoinsMap(coinsMap: Map<string, Coin>): void;
}

export const useMarketStore = create<MarketStore>((set) => ({
  data: [],
  setData(data) {
    set(() => ({
      data,
    }));
  },
  coinsMap: new Map(),
  setCoinsMap(coinsMap) {
    set(() => ({
      coinsMap,
    }));
  },
}));
