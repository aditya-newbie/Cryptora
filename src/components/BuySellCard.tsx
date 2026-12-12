import { ArrowUpDown, ChevronDown } from "lucide-react"
import type { Pool, Token } from "../types/trade"
import React, { useEffect, useState } from "react"
import { TokenIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "../assets/not-available-network.svg"
import { formatNumber } from "../utils/format";
import { dbPromise, type Holding } from "../db";


interface CardProp {
  networkId: string | null;
  currentPool: Pool
  baseToken: Token | undefined;
  quoteToken: Token | undefined;
}

export default function BuySellCard({ networkId, currentPool, baseToken, quoteToken }: CardProp) {
  const [tradeType, setTradeType] = useState<"Buy" | "Sell">("Buy");
  const [inputAmount, setInputAmount] = useState("0")
  const inputToken = tradeType === "Buy" ? quoteToken : baseToken;
  const outputToken = tradeType === "Sell" ? quoteToken : baseToken;
  const [inputTokenHoldingAmount, setInputTokenHoldingAmount] = useState(0);

  useEffect(() => {
    async function getInputToken() {
      if(!networkId) return;
      const db = await dbPromise;
      const inputTokenHolding = await db.get("holdings", [networkId ?? "", inputToken?.attributes.address ?? ""])
      setInputTokenHoldingAmount(inputTokenHolding?.amount ?? 0)
    }
    getInputToken();
  }, [inputToken, networkId])


  const exchangeRate = tradeType === "Buy" ? currentPool.attributes.base_token_price_quote_token : currentPool.attributes.quote_token_price_base_token;
  const inputAmountNumber = Number(inputAmount);
  const receiveAmount = formatNumber(inputAmountNumber / Number(exchangeRate)) || 0;


  function getIconSymbol(symbol: string) {
    return symbol.toUpperCase() === "WETH" ? "ETH" : symbol;
  }

  function handleAmountChange(event: React.ChangeEvent<HTMLInputElement>) {
    setInputAmount(event.target.value)
  }

  async function executeTrade() {
    const db = await dbPromise;
    const tx = db.transaction("holdings", "readwrite");
    const savedInputToken = await tx.store.get([networkId ?? "", inputToken?.attributes.address ?? ""]);
    const savedOutputToken = await tx.store.get([networkId ?? "", outputToken?.attributes.address ?? ""]);

    if (!savedInputToken || inputAmountNumber > savedInputToken.amount) return;
    if (!Number.isFinite(inputAmountNumber) || inputAmountNumber <= 0) return;

      if (!savedOutputToken) {

        const newOutputToken: Holding = {
          networkId: networkId ?? "",
          tokenAddress: outputToken?.attributes.address ?? "",
          amount: receiveAmount,
        }
        await tx.store.add(newOutputToken)

      } else {
        tx.store.put({
          ...savedOutputToken,
          amount: savedOutputToken.amount + Number(receiveAmount)
        })

        console.log({
          ...savedOutputToken,
          amount: savedOutputToken.amount + Number(receiveAmount)
        })
      }

    const newInputToken: Holding = {
      ...savedInputToken,
      amount: savedInputToken.amount - Number(inputAmount)
    }
    await tx.store.put(newInputToken);

    await tx.done;
    setInputTokenHoldingAmount(newInputToken.amount)
    setInputAmount("0")
  }

  return (
    <div className="bg-card border border-card rounded-xl p-4 flex-1 flex flex-col justify-between">
      <div>
        {/* Buy / Sell Tabs */}
        <div className="flex bg-canvas border border-card relative rounded-lg p-1 mb-4">
          <div
            className={`
              absolute inset-y-1 w-[calc(50%-4px)] rounded-md
              transition-all duration-300 ease-out
              ${tradeType === "Buy"
                ? "left-1 bg-gain"
                : "left-1/2 bg-loss"
              }
    `}
          />
          <button
            type="button"
            className={` w-1/2 text-sm font-medium py-2 rounded-md z-10 transition-all duration-200 ${tradeType === "Buy"
              ? 'text-white'
              : 'text-gray-400'
              }`}
            onClick={() => { setTradeType("Buy") }}
          >
            Buy
          </button>
          <button
            type="button"
            className={`text-slate-400 w-1/2 text-sm font-medium py-2 rounded-md z-10 transition-all duration-200 ${tradeType === "Sell"
              ? 'text-white'
              : 'text-gray-400'
              }
            }`}
            onClick={() => { setTradeType("Sell") }}
          >
            Sell
          </button>
        </div>

        {/* Amount Input */}
        <div>
          <label className="flex text-xs text-slate-400 mb-1.5">
            Amount
            <span className="ml-auto">Balance: {inputTokenHoldingAmount} {inputToken?.attributes.symbol}</span>
          </label>
          <div className="bg-canvas/70 border border-card rounded-lg px-3 py-2.5 flex items-center justify-between">
            <input
              className="w-2/3 outline-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              type="number"
              inputMode="decimal"
              placeholder="0.00"
              value={inputAmount}
              onChange={handleAmountChange}
            />
            <button
              type="button"
              className="flex items-center gap-1.5 text-sm font-medium"
            >
              <TokenIcon
                key={inputToken?.attributes.symbol || "unknown"}
                symbol={getIconSymbol(inputToken?.attributes.symbol ?? "")}
                size={28}
                variant="branded"
                fallback={
                  <img
                    src={notAvailableIcon}
                    alt={inputToken?.attributes.symbol || "Unknown token"}
                    className="object-contain size-7"
                  />
                }
              />
              <span>{inputToken?.attributes.symbol}</span>
            </button>
          </div>
        </div>

        {/* Swap Direction Divider */}
        <div className="relative flex justify-center my-2 relative z-10">
          <div className="absolute top-3 h-[2px] w-full bg-card-border" />
          <button
            type="button"
            className="bg-card border border-card hover-card rounded-full p-1.5 text-slate-300 z-10"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Estimated Output */}
        <p className="text-xs text-slate-400 ">You will recive</p>
        <div className="mt-1 grid grid-rows-2 w-full bg-accent/10 border border-accent rounded-lg px-4 py-2">
          <div className="row-span-1">
            <div className="flex justify-between">
              <span className="font-bold text-xl">{receiveAmount}</span>
              <div className="flex">
                <TokenIcon
                  key={outputToken?.attributes.symbol || "unknown"}
                  symbol={getIconSymbol(outputToken?.attributes.symbol ?? "")}
                  size={28}
                  variant="branded"
                  fallback={
                    <img
                      src={notAvailableIcon}
                      alt={outputToken?.attributes.symbol || "Unknown token"}
                      className="object-contain size-7"
                    />
                  }
                />
                <span>{outputToken?.attributes.symbol}</span>
              </div>
            </div>

          </div>
          <div className="row-span-1 mt-1.5 text-[11px] text-gray-100">
            Minimum received: {receiveAmount} {outputToken?.attributes.symbol} (-0.50%)
          </div>
        </div>

        {/* Order Details */}
        <div className="space-y-2.5 text-xs mt-4 pt-4 border-t border-card">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Price</span>
            <span className="font-medium tabular-nums">
              1 {baseToken?.attributes.symbol} = {formatNumber(Number(currentPool.attributes.base_token_price_quote_token))} {quoteToken?.attributes.symbol}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Slippage Tolerance</span>
            <button
              type="button"
              className="bg-canvas/70 border border-card rounded-md px-2 py-1 flex items-center gap-1 font-medium tabular-nums hover-card"
            >
              <span>0.50%</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="mt-5 w-full hover:opacity-90 text-white text-sm bg-accent font-semibold py-3 rounded-xl transition disabled:cursor-not-allowed"
        disabled={inputTokenHoldingAmount < inputAmountNumber}
        onClick={executeTrade}
      >
        {tradeType.toUpperCase()} {baseToken?.attributes.symbol}
      </button>
    </div>
  )
}