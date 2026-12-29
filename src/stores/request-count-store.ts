import { create } from "zustand";

interface Request {
  timespan: number;
}

interface UseRequestCountStore {
  requests: Request[],
  maxRequests: number;
  window_ms: number;
  addRequest(): void;
  getRequestsCount(): number;
  getAvailableRequestsCount(): number;
  canMakeRequest(Requests: number): boolean;
}

const MAX_REQUEST = 5;
const WINDOW_MS = 60_000;

export const useRequestCountStore = create<UseRequestCountStore>((set, get) => ({
  requests: [],
  maxRequests: MAX_REQUEST,
  window_ms: WINDOW_MS,

  addRequest() {
    const now = Date.now();
    set((state) => ({
      requests: [
        ...state.requests.filter(request => (now - request.timespan) < WINDOW_MS),
        { timespan: now }
      ]
    }))
  },

  getRequestsCount() {
    const now = Date.now();

    return get().requests.filter(request => now - request.timespan < WINDOW_MS).length;
  },

  getAvailableRequestsCount() {
    if (get().getRequestsCount() > MAX_REQUEST) return 0;

    return MAX_REQUEST - get().getRequestsCount()
  },

  canMakeRequest(requests) {
    return get().getAvailableRequestsCount() >= requests;
  }
}))