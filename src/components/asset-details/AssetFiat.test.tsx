// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "@testing-library/jest-dom/vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import React, { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dbPromise } from "@/db";
import { makeUser } from "@/tests/factories";
import { renderWithQuery } from "@/tests/renderer";
import type { TokenNetwork } from "@/types/Trading";
import AssetFiat from "./AssetFiat";

const mockFetchCoinDetail = vi.fn();

vi.mock("@/api/coingecko/fetcher", () => ({
  fetchCoinDetail: (...args: unknown[]) => mockFetchCoinDetail(...args),
}));

vi.mock("@web3icons/react/dynamic", () => ({
  NetworkIcon: ({ name }: { name: string }) => <span>{name}</span>,
}));

function makeCoinDetail(priceInr: number) {
  return {
    id: "bitcoin",
    symbol: "btc",
    name: "Bitcoin",
    image: {
      thumb: "https://example.com/btc.png",
      small: "https://example.com/btc.png",
      large: "https://example.com/btc.png",
    },
    market_data: {
      current_price: {
        inr: priceInr,
      },
    },
  };
}

const tokenNetworks: TokenNetwork[] = [
  {
    id: "eth",
    name: "Ethereum",
    tokenAddress: "0x1234",
  },
];

function renderAssetFiat() {
  const fiatDropdownRef = createRef<HTMLFormElement>();
  const setIsFiatOpen = vi.fn() as React.Dispatch<React.SetStateAction<boolean>>;

  return {
    setIsFiatOpen,
    ...renderWithQuery(
      <AssetFiat
        coinId="bitcoin"
        isFiatOpen={true}
        setIsFiatOpen={setIsFiatOpen}
        fiatDropdownRef={fiatDropdownRef}
        tokenNetworks={tokenNetworks}
      />,
    ),
  };
}

async function selectEthereumNetwork(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Select Network" }));
  await user.click(screen.getByRole("button", { name: /Ethereum/i }));
}

describe("AssetFiat", () => {
  beforeEach(async () => {
    const db = await dbPromise;
    const tx = db.transaction(
      ["users", "holdings", "transaction", "portfolioSnapshots"],
      "readwrite",
    );
    await Promise.all([
      tx.objectStore("users").clear(),
      tx.objectStore("holdings").clear(),
      tx.objectStore("transaction").clear(),
      tx.objectStore("portfolioSnapshots").clear(),
    ]);
    await tx.objectStore("users").put(makeUser({ paperCurrency: 1000 }));
    await tx.done;

    mockFetchCoinDetail.mockResolvedValue(makeCoinDetail(100));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("should not be able to confirm when input amount is 0", async () => {
    const user = userEvent.setup();
    renderAssetFiat();

    await screen.findByText("1 BTC = 100 INR");
    await waitFor(() => {
      expect(screen.getByText(/Current Balance:.*1,000.*INR/)).toBeInTheDocument();
    });

    await selectEthereumNetwork(user);

    const amountInput = screen.getByPlaceholderText("0.00");
    await user.type(amountInput, "0");

    const confirmButton = screen.getByRole("button", { name: "Confirm" });
    expect(confirmButton).toBeDisabled();

    await user.click(confirmButton);
    const db = await dbPromise;
    expect(await db.getAll("transaction")).toHaveLength(0);
    expect((await db.get("users", "local-user"))?.paperCurrency).toBe(1000);
  });

  it("should not be able to confirm when receive amount is 0", async () => {
    mockFetchCoinDetail.mockResolvedValue(makeCoinDetail(0));
    const user = userEvent.setup();
    renderAssetFiat();

    await screen.findByText("1 BTC = 0 INR");
    await waitFor(() => {
      expect(screen.getByText(/Current Balance:.*1,000.*INR/)).toBeInTheDocument();
    });

    await selectEthereumNetwork(user);

    const amountInput = screen.getByPlaceholderText("0.00");
    await user.type(amountInput, "500");

    const confirmButton = screen.getByRole("button", { name: "Confirm" });
    expect(confirmButton).toBeDisabled();

    await user.click(confirmButton);
    const db = await dbPromise;
    expect(await db.getAll("transaction")).toHaveLength(0);
    expect((await db.get("users", "local-user"))?.paperCurrency).toBe(1000);
  });

  it("should not be able to confirm when network is not selected", async () => {
    const user = userEvent.setup();
    renderAssetFiat();

    await screen.findByText("1 BTC = 100 INR");
    await waitFor(() => {
      expect(screen.getByText(/Current Balance:.*1,000.*INR/)).toBeInTheDocument();
    });

    const amountInput = screen.getByPlaceholderText("0.00");
    await user.type(amountInput, "500");

    const confirmButton = screen.getByRole("button", { name: "Confirm" });
    expect(confirmButton).toBeDisabled();

    await user.click(confirmButton);
    const db = await dbPromise;
    expect(await db.getAll("transaction")).toHaveLength(0);
    expect((await db.get("users", "local-user"))?.paperCurrency).toBe(1000);
  });
});
