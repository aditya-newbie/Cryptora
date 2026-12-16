import { ArrowUpDown } from "lucide-react"
import type { Pool, Token } from "@/types/trade"
import React, { useEffect, useRef, useState } from "react"
import { TokenIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "@/assets/not-available-network.svg"
import { formatNumber } from "@/utils/format";
import { dbPromise, type Holding } from "@/db";
import { useTradeStore } from "@/stores/trade-store";
import { toast } from "sonner";
import { FilterSelect } from "@/components/select";
import { calculateMinAmountOut } from "@/utils/calc";
import { useQuery } from "@tanstack/react-query";
import { RateQuery } from "@/queries/other";


interface CardProp {
  networkId: string | null;
  currentPool: Pool
  baseToken: Token | undefined;
  quoteToken: Token | undefined;
}

export default function BuySellCard({ networkId, currentPool, baseToken, quoteToken }: CardProp) {
  const [tradeType, setTradeType] = useState<"Buy" | "Sell">("Buy");
  const [inputAmount, setInputAmount] = useState("0")
  const [slippageTolerance, setSlippageTolerance] = useState("0.50")
  const [customSlippageTolerance, setCustomSlippageTolerance] = useState("1.00")
  const inputToken = tradeType === "Buy" ? quoteToken : baseToken;
  const outputToken = tradeType === "Sell" ? quoteToken : baseToken;
  const [inputTokenHoldingAmount, setInputTokenHoldingAmount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const isLockedRef = useRef(false)
  const receiveAmountRef = useRef<number | null>(null)
  const outputTokenInInrRef = useRef<number | null>(null)

  const setCanExecuteTrade = useTradeStore((state) => state.setCanExecuteTrade)
  const baseTokenInQuoteToken = useTradeStore((state) => state.exchangeRate) ?? Number(currentPool.attributes.base_token_price_quote_token);
  const exchangeRate = tradeType === "Buy" ? baseTokenInQuoteToken : 1 / baseTokenInQuoteToken;
  const inputAmountNumber = Number(inputAmount);
  const receiveAmount = inputAmountNumber / exchangeRate || 0;
  const activeSlippage = slippageTolerance === "custom" ? customSlippageTolerance : slippageTolerance;
  const parsedSlippage = Math.min(50, Math.max(0, Number(activeSlippage) || 0));
  const minReceiveAmount = calculateMinAmountOut(receiveAmount, parsedSlippage);

  const { data: rate } = useQuery(RateQuery())

  useEffect(() => {
    const inrRate = rate?.rates?.INR ?? 0;
    outputTokenInInrRef.current = tradeType === "Buy"
      ? Number(currentPool.attributes.base_token_price_usd) * inrRate
      : Number(currentPool.attributes.quote_token_price_usd) * inrRate;

    receiveAmountRef.current = receiveAmount

  }, [receiveAmount, tradeType, currentPool, rate])

  useEffect(() => {
    async function getInputToken() {
      if (!networkId) return;
      const db = await dbPromise;
      const inputTokenHolding = await db.get("holdings", [networkId ?? "", inputToken?.attributes.address ?? ""])
      setInputTokenHoldingAmount(inputTokenHolding?.amount ?? 0)
    }
    getInputToken();
  }, [inputToken, networkId, isProcessing])

  function getIconSymbol(symbol: string) {
    return symbol.toUpperCase() === "WETH" ? "ETH" : symbol;
  }

  function handleAmountChange(event: React.ChangeEvent<HTMLInputElement>) {
    setInputAmount(event.target.value)
  }

  async function executeTrade() {

    if (isLockedRef.current) return;
    if (!receiveAmountRef.current) return;

    isLockedRef.current = true;
    setIsProcessing(true)
    setCanExecuteTrade(false)

    try {
      if (!networkId) return;
      if (!inputToken?.attributes.address || !outputToken?.attributes.address || !baseToken?.attributes.address || !quoteToken?.attributes.address) return;
      console.log(receiveAmountRef.current)
      let loopCount = 0;


      // it turns true when new ohlcv data arrives.
      while (!useTradeStore.getState().canExecuteTrade) {
        await new Promise(resolve => {
          setTimeout(resolve, 1000)

          if (loopCount > 60) {
            throw new Error("Transaction failed")
          }
          loopCount += 1;
        })
      }

      if (receiveAmountRef.current < minReceiveAmount) {
        throw new Error("Price impact exceeds your slippage tolerance.")
      }

      const db = await dbPromise;
      const tx = db.transaction(["holdings", "transaction"], "readwrite");
      const holdingsStore = tx.objectStore("holdings");
      const transactionStore = tx.objectStore("transaction")
      const savedInputToken = await holdingsStore.get([networkId, inputToken?.attributes.address]);
      const savedOutputToken = await holdingsStore.get([networkId, outputToken?.attributes.address]);
      const transactionId = "tx-" + crypto.randomUUID();
      const now = Date.now();
      const incomingAvg = (outputTokenInInrRef.current ?? (
        tradeType === "Buy"
          ? Number(currentPool.attributes.base_token_price_usd)
          : Number(currentPool.attributes.quote_token_price_usd)
      ) * (rate?.rates?.INR ?? 0));

      if (!savedInputToken || inputAmountNumber > savedInputToken.amount) return;
      if (!Number.isFinite(inputAmountNumber) || inputAmountNumber <= 0) return;

      if (!savedOutputToken) {
        const newOutputToken: Holding = {
          networkId: networkId ?? "",
          tokenAddress: outputToken?.attributes.address ?? "",
          amount: receiveAmountRef.current,
          avgPrice: incomingAvg
        }
        await holdingsStore.add(newOutputToken)

      } else {
        const avgPrice = ((savedOutputToken.amount * savedOutputToken.avgPrice) + (incomingAvg * receiveAmountRef.current)) / (savedOutputToken.amount + receiveAmountRef.current)

        await holdingsStore.put({
          ...savedOutputToken,
          amount: savedOutputToken.amount + receiveAmountRef.current,
          avgPrice: avgPrice,
        })
      }

      const newInputToken: Holding = {
        ...savedInputToken,
        amount: savedInputToken.amount - inputAmountNumber
      }
      await holdingsStore.put(newInputToken);

      await transactionStore.add({
        key: transactionId,

        type: "swap",
        kind: tradeType,
        timestamp: now,

        networkId: networkId,
        poolAddress: currentPool.attributes.address,

        tokenAddress: baseToken.attributes.address,
        tokenName: baseToken.attributes.name,
        tokenSymbol: baseToken.attributes.symbol,

        quoteTokenAddress: quoteToken.attributes.address,
        quoteTokenSymbol: quoteToken.attributes.symbol,

        tokenAmount: inputAmountNumber,
        quoteAmount: receiveAmountRef.current,
      })

      await tx.done;
      setInputAmount("0");

    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
      } else {
        toast.error("Transaction failed")
      }
    } finally {
      isLockedRef.current = false;
      setIsProcessing(false)
    }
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
            <span className="ml-auto">Balance: {inputTokenHoldingAmount.toFixed(8)} {inputToken?.attributes.symbol}</span>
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
              <span className="font-bold text-xl">{formatNumber(receiveAmount)}</span>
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
            Minimum received: {formatNumber(minReceiveAmount)} {outputToken?.attributes.symbol} ({parsedSlippage}%)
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
            <div className="flex items-center gap-2">
              <FilterSelect
                value={slippageTolerance}
                onChange={setSlippageTolerance}
                values={[
                  { id: "0.10", name: "0.10%" },
                  { id: "0.50", name: "0.50%" },
                  { id: "1.00", name: "1.00%" },
                  { id: "2.00", name: "2.00%" },
                  { id: "3.00", name: "3.00%" },
                  { id: "custom", name: "Custom" },
                ]}
                className="flex h-7 items-center justify-between gap-1 rounded-md border border-card bg-canvas/70 px-2 py-1 text-xs font-medium tabular-nums hover-card cursor-pointer transition-colors outline-none focus:border-accent"
              />
              {slippageTolerance === "custom" && (
                <label className="flex h-7 items-center gap-1 rounded-md border border-card bg-canvas/70 px-2 py-1">
                  <input
                    aria-label="Custom slippage tolerance"
                    className="w-12 bg-transparent text-right font-medium tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    type="number"
                    min="0"
                    max="50"
                    step="0.1"
                    value={customSlippageTolerance}
                    onChange={(event) => setCustomSlippageTolerance(event.target.value)}
                  />
                  <span className="font-medium">%</span>
                </label>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="mt-5 w-full hover:opacity-90 text-white text-sm bg-accent font-semibold py-3 rounded-xl transition disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        disabled={inputTokenHoldingAmount < inputAmountNumber || inputAmountNumber <= 0 || isProcessing}
        onClick={executeTrade}
      >
        {isProcessing ? "Processing" : `${tradeType.toUpperCase()} ${baseToken?.attributes.symbol}`}
      </button>
    </div>
  )
}