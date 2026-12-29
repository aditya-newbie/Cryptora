import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRequestCountStore } from "./request-count-store";

describe("useRequestCountStore", () => {
  const store = useRequestCountStore.getState();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    useRequestCountStore.setState({ requests: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("expires older requests outside the 60s window and keeps the 2 recent ones", () => {
    
    // 3 requests at t = 0s
    store.addRequest();
    store.addRequest();
    store.addRequest();

    // 2 requests at t = 40s (total 5 requests)
    vi.advanceTimersByTime(40_000);
    store.addRequest();
    store.addRequest();

    expect(useRequestCountStore.getState().requests).toHaveLength(5);
    expect(useRequestCountStore.getState().getRequestsCount()).toBe(5);

    // Advance another 40s to t = 80s: the 3 requests from t = 0s are expired (> 60s old)
    vi.advanceTimersByTime(40_000);

    expect(useRequestCountStore.getState().getRequestsCount()).toBe(2);
    expect(useRequestCountStore.getState().getAvailableRequestsCount()).toBe(3);
    expect(useRequestCountStore.getState().canMakeRequest(3)).toBe(true);
    expect(useRequestCountStore.getState().canMakeRequest(4)).toBe(false);
  });

  it("calls can make request 1 second earlier and later it allows", () => {

    store.addRequest()
    store.addRequest()
    store.addRequest()
    store.addRequest()
    store.addRequest()

    vi.advanceTimersByTime(59_000)

    expect(store.canMakeRequest(1)).toBe(false);
    
    vi.advanceTimersByTime(2_000)

    expect(store.canMakeRequest(5)).toBe(true)
  });

  it("adds more the 5 requests", () => {
    store.addRequest()
    store.addRequest()
    store.addRequest()
    store.addRequest()
    store.addRequest()
    store.addRequest()

    expect(store.getAvailableRequestsCount()).toBe(0)
    expect(store.canMakeRequest(1)).toBe(false)

  })

  it("requests for 6 requests", () => {
    expect(store.getAvailableRequestsCount()).toBe(5)
    expect(store.canMakeRequest(6)).toBe(false)
  })
});
