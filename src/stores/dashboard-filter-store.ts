import { create } from "zustand";
import type { SelectItem } from "../types/Market";

interface FilterStore {
  category: string;
  setCategory(cat: string): void;
  marketCap: string;
  setMarketCap(cap: string): void;
  change24h: string;
  setChange24h(chng: string): void;
  volume24h: string;
  setVolume24h(vol: string): void;
};

export const CATEGORY_FILTERS: SelectItem[] = [
  { name: "All Categories", id: "all" },
  { name: "Layer 1 (L1)", id: "layer-1" },
  { name: "Layer 2 (L2)", id: "layer-2" },
  { name: "DeFi", id: "decentralized-finance-defi" },
  { name: "Meme Coins", id: "meme-token" },
  { name: "Gaming", id: "gaming" },
  { name: "Stablecoins", id: "stablecoins" },
  { name: "Real World Assets (RWA)", id: "real-world-assets-rwa" },
  { name: "Privacy Coins", id: "privacy-coins" },
]

export const MARKET_CAP_FILTERS: SelectItem[] = [
  { name: "All Market Caps", id: "all" },
  { name: "Large Cap (Above ₹8.3 Lakh Cr)", id: "large-cap" },
  { name: "Mid Cap (₹83,000 Cr - ₹8.3 Lakh Cr)", id: "mid-cap" },
  { name: "Small Cap (Below ₹83,000 Cr)", id: "small-cap" },
]

export const CHANGE_24H_FILTERS: SelectItem[] = [
  { name: "All Changes", id: "all" },
  { name: "Gainers", id: "gainers" },
  { name: "Losers", id: "losers" },
  { name: "Strong Gainers (Above +5%)", id: "strong-gainers" },
  { name: "Strong Losers (Below -5%)", id: "strong-losers" },
]

export const VOLUME_24H_FILTERS: SelectItem[] = [
  { name: "All Volume", id: "all" },
  { name: "Very High (Above ₹10,000 Cr)", id: "very-high" },
  { name: "High (₹1,000 Cr - ₹10,000 Cr)", id: "high" },
  { name: "Medium (₹100 Cr - ₹1,000 Cr)", id: "medium" },
  { name: "Low (Below ₹100 Cr)", id: "low" },
]

export const useFilterStore = create<FilterStore>((set) => ({
  category: "",
  setCategory(cat) {
    set(() => ({ category: cat }))
  },
  marketCap: "",
  setMarketCap(cap) {
    set(() => ({ marketCap: cap }))
  },
  change24h: "",
  setChange24h(chng) {
    set(() => ({ change24h: chng }))
  },

  volume24h: "",
  setVolume24h(vol) {
    set(() => ({ volume24h: vol }))
  },

}));