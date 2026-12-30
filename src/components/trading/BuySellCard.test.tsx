// @vitest-environment jsdom
import "fake-indexeddb/auto"
import { userEvent } from "@testing-library/user-event"
import { screen } from "@testing-library/react"
import { describe, it, expect, beforeEach } from "vitest"
import { renderWithQuery } from "@/tests/renderer"
import { makePool, makeToken } from "@/tests/factories"
import BuySellCard from "./BuySellCard"
import type { Pool, Token } from "@/types/Trading"


describe("BuySellCard", () => {
  const networkId = "eth";
  let pool: Pool;
  let baseToken: Token;
  let quoteToken: Token;

  beforeEach(() => {
    pool = makePool("eth-0x1", "pool", "0x1")
    baseToken = makeToken({
      attributes: {
        name: "baseToken",
        address: "0y1",
        symbol: "bt"
      }
    })
    quoteToken = makeToken({
      attributes: {
        name: "quoteToken",
        address: "0y1",
        symbol: "qt"
      }
    })
  })

  it("writes amount into input then rerenders with different pool", async () => {
    const user = userEvent.setup()
    const { rerenderWithQuery } = renderWithQuery(
      <BuySellCard
        key={pool.id}
        networkId={networkId}
        currentPool={pool}
        baseToken={baseToken}
        quoteToken={quoteToken}
      />
    )

    const input = screen.getByLabelText("Amount") as HTMLInputElement
    const quoteTokenSpan = screen.getByTestId("quoteToken") as HTMLSpanElement
    await user.clear(input)
    await user.type(input, "500")

    expect(input.value).toBe("500")
    expect(quoteTokenSpan.textContent).toContain("qt")


    pool = makePool("eth-0x2", "pool", "0x2")
    quoteToken = makeToken({
      attributes: {
        name: "quoteToken2",
        address: "0y2",
        symbol: "qt2"
      }
    })
    rerenderWithQuery(
      <BuySellCard
        key={pool.id}
        networkId={networkId}
        currentPool={pool}
        baseToken={baseToken}
        quoteToken={quoteToken}
      />
    )

    const input2 = screen.getByLabelText("Amount") as HTMLInputElement
    const quoteTokenSpan2 = screen.getByTestId("quoteToken") as HTMLSpanElement

    expect(input2.value).toBe("")
    expect(quoteTokenSpan2.textContent).toContain("qt2")
  })
})
