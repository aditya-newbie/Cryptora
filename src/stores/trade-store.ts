import { create } from "zustand";

interface TradeStore {
  canExecuteTrade: boolean;
  setCanExecuteTrade(to: boolean): void;
  toggleCanExecuteTrade(): void;
  exchangeRate: number | null;
  setExchangeRate(rate: number | null): void;
}

export const useTradeStore = create<TradeStore>((set) => ({
  canExecuteTrade: false,
  setCanExecuteTrade(to) {
    set(() => ({
      canExecuteTrade: to
    }))
  },
  toggleCanExecuteTrade() {
    set((state) => ({
      canExecuteTrade: !state.canExecuteTrade
    }))
  },
  exchangeRate: null,
  setExchangeRate(rate) {
    set(() => ({
      exchangeRate: rate,
    }))
  }
}))