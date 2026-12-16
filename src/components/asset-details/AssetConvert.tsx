import { ArrowDown, ArrowLeftRight, ChevronDown, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NetworkIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "@/assets/not-available-network.svg";
import { dbPromise, type Holding } from "@/db";
import { coinDetailQuery } from "@/queries/coingecko";
import type { TokenNetwork } from "@/types/trade";
import { formatNumber } from "@/utils/format";

interface AssetFiatProps {
  coinId: string | undefined;
  isFiatOpen: boolean;
  setIsFiatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fiatDropdownRef: React.RefObject<HTMLFormElement | null>;
  tokenNetworks: TokenNetwork[] | undefined;
}

export default function AssetConvert({
  coinId,
  isFiatOpen,
  setIsFiatOpen,
  fiatDropdownRef,
  tokenNetworks,
}: AssetFiatProps) {
  const [isFiatNetworkOpen, setIsFiatNetworkOpen] = useState(false);
  const [fiatSelectedNetwork, setFiatSelectedNetwork] = useState<TokenNetwork | null>(null);
  const [availableBalance, setAvailableBalance] = useState<number>(0);
  const [inputAmount, setInputAmount] = useState("0");
  const [isConverting, setIsConverting] = useState(false);
  const isConvertingRef = useRef(false);

  const coinDetail = useQuery(coinDetailQuery(coinId));

  useEffect(() => {
    async function getBalance() {
      const db = await dbPromise;
      const user = await db.get("users", "local-user");
      if (!user) return;
      setAvailableBalance(user.paperCurrency);
    }
    getBalance();
  }, [isFiatOpen]);

  const showNetworkMenu = isFiatOpen && isFiatNetworkOpen;

  const coin = coinDetail.data;
  const inputAmountNumber = Number(inputAmount);
  const exchangeRate = coin?.market_data.current_price.inr ?? 1;
  const reciveAmount = inputAmountNumber / exchangeRate;

  async function handleFiat(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isConverting || isConvertingRef.current) return;
    isConvertingRef.current = true;
    setIsConverting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const amount = Number(formData.get("amount"));

      if (availableBalance === undefined || availableBalance < inputAmountNumber) return;
      if (!Number.isFinite(amount) || amount <= 0) return;
      if (!fiatSelectedNetwork) return;
      if (!fiatSelectedNetwork.id || !fiatSelectedNetwork.name || !fiatSelectedNetwork.tokenAddress) return;

      const db = await dbPromise;
      const tx = db.transaction(["users", "holdings"], "readwrite");
      const userStore = tx.objectStore("users");
      const holdingsStore = tx.objectStore("holdings");
      const users = await userStore.get("local-user");

      if (!users) {
        await tx.done;
        return;
      }

      const newBalance = users.paperCurrency - amount;
      const reciveToken = amount / exchangeRate;

      userStore.put({
        ...users,
        paperCurrency: newBalance,
      });

      const savedToken = await holdingsStore.get([
        fiatSelectedNetwork.id,
        fiatSelectedNetwork.tokenAddress,
      ]);

      if (!savedToken) {
        const newToken: Holding = {
          networkId: fiatSelectedNetwork.id,
          tokenAddress: fiatSelectedNetwork.tokenAddress,
          amount: reciveToken,
        };

        holdingsStore.add(newToken);
      } else {
        holdingsStore.put({
          ...savedToken,
          amount: savedToken.amount + reciveToken,
        });
      }

      await tx.done;
      setAvailableBalance(newBalance);
    } finally {
      setIsFiatOpen(false);
      setIsFiatNetworkOpen(false);
      setInputAmount("0");
      isConvertingRef.current = false;
      setIsConverting(false);
    }
  }

  function handleFiatAmount(event: React.ChangeEvent<HTMLInputElement>) {
    setInputAmount(event.target.value);
  }

  return (
    <form
      className={`bg-card absolute top-12 right-0 z-30 w-72 border border-card-border rounded-xl p-3.5 shadow-2xl sm:right-12 ${isFiatOpen ? "visible" : "hidden"
        }`}
      onSubmit={handleFiat}
      ref={fiatDropdownRef}
    >
      <div className="text-slate-400 text-xs font-semibold flex items-center justify-between">
        <span>
          <ArrowLeftRight className="size-3 inline-block mr-2 -translate-y-[1px]" />
          Fiat {coin?.symbol.toUpperCase()}
        </span>
        <button
          type="button"
          aria-label="Close fiat"
          onClick={() => {
            setIsFiatOpen(false);
            setIsFiatNetworkOpen(false);
          }}
          className="rounded p-0.5 text-slate-400 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <p className="text-[10px] text-slate-300 mt-2 text-right">
        Current Balance: {availableBalance ?? 0} INR
      </p>

      <div className="relative mt-3">
        <span className="absolute -top-2 left-1.5 z-10 text-slate-400 text-[10px] bg-card px-1">
          Network
        </span>
        <button
          type="button"
          disabled={!tokenNetworks?.length}
          onClick={() => setIsFiatNetworkOpen((prev) => !prev)}
          className="flex w-full items-center justify-between border border-accent/40 rounded-md px-2 h-8 text-xs text-gray-200 transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {fiatSelectedNetwork && (
              <NetworkIcon
                name={fiatSelectedNetwork.name}
                variant="branded"
                size={16}
                fallback={
                  <img
                    src={notAvailableIcon}
                    alt={fiatSelectedNetwork.name}
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                }
                className="shrink-0"
              />
            )}
            <span className="truncate">
              {fiatSelectedNetwork?.name ?? (tokenNetworks?.length ? "Select Network" : "No networks available")}
            </span>
          </span>
          <ChevronDown
            className={`ml-2 h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${showNetworkMenu ? "rotate-180" : ""
              }`}
          />
        </button>

        {showNetworkMenu && tokenNetworks && tokenNetworks.length > 0 && (
          <div className="absolute left-0 right-0 top-9 z-40 max-h-40 overflow-auto rounded-lg border border-card-border bg-card p-1 shadow-xl scrollbar-thin scrollbar-thumb-slate-700/90">
            {tokenNetworks.map((network) => {
              const isSelected = fiatSelectedNetwork?.id === network.id;

              return (
                <button
                  key={network.id}
                  type="button"
                  onClick={() => {
                    setFiatSelectedNetwork(network);
                    setIsFiatNetworkOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${isSelected
                      ? "bg-accent/20 text-white"
                      : "text-gray-200 hover:bg-card-hover hover:text-white"
                    }`}
                >
                  <NetworkIcon
                    name={network.name}
                    variant="branded"
                    size={16}
                    fallback={
                      <img
                        src={notAvailableIcon}
                        alt={network.name}
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    }
                    className="shrink-0"
                  />
                  <span className="truncate">{network.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="relative mt-4">
        <span className="absolute -top-2 left-1.5 text-slate-400 text-[10px] bg-card px-1">
          Amount
        </span>
        <div className="flex items-center justify-between border border-accent/40 rounded-md px-2 h-8 text-gray-200">
          <input
            className="outline-0 h-full text-xs leading-none w-full min-w-0 bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            name="amount"
            type="number"
            inputMode="decimal"
            placeholder="0.00"
            value={inputAmount}
            onChange={handleFiatAmount}
          />
          <span className="ml-2 shrink-0 text-xs">INR</span>
        </div>
      </div>

      <div className="border border-accent/60 rounded-full size-5 flex items-center justify-center mx-auto mt-2">
        <ArrowDown className="size-3.5 text-gray-100 stroke-2" />
      </div>

      <div className="relative mt-2">
        <span className="absolute -top-2 left-1.5 text-slate-400 text-[10px] bg-card px-1">
          You Receive
        </span>
        <div className="flex items-center justify-between border border-accent/40 bg-accent/5 rounded-md px-2 h-8 text-gray-200 text-xs">
          <span className="truncate tabular-nums">{formatNumber(reciveAmount)}</span>
          <span className="ml-2 shrink-0">{coin?.symbol.toUpperCase()}</span>
        </div>
      </div>

      <p className="flex items-center justify-between text-slate-300 text-[10px] mt-3">
        <span>Rate:</span>
        <span className="tabular-nums">
          1 {coin?.symbol.toUpperCase()} = {coin?.market_data.current_price.inr ?? 0} INR
        </span>
      </p>

      <button
        className="w-full py-1.5 text-xs font-semibold bg-accent hover:opacity-90 rounded-md mt-3 transition disabled:cursor-not-allowed"
        type="submit"
        disabled={isConverting || inputAmountNumber > availableBalance || inputAmountNumber <= 0}
      >
        Confirm
      </button>
    </form>
  );
}
