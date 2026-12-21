import { ArrowDown, ArrowLeftRight, ChevronDown, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NetworkIcon } from "@web3icons/react/dynamic";
import notAvailableIcon from "@/assets/not-available-network.svg";
import { dbPromise, type Holding } from "@/db";
import { coinDetailQuery } from "@/api/coingecko/query";
import type { TokenNetwork } from "@/types/Trading";
import { formatNumber } from "@/utils/format";
import { addFiatTransaction } from "@/utils/db";

interface AssetFiatProps {
  coinId: string | undefined;
  isFiatOpen: boolean;
  setIsFiatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fiatDropdownRef: React.RefObject<HTMLFormElement | null>;
  tokenNetworks: TokenNetwork[] | undefined;
}

export default function AssetFiat({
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
  const [isFiatSubmitting, setIsFiatSubmitting] = useState(false);
  const [rampType, setRampType] = useState<"on-ramp" | "off-ramp">("on-ramp")
  const isFiatSubmittingRef = useRef(false);
  const coinDetail = useQuery(coinDetailQuery(coinId));
  const input = rampType === "on-ramp" ? "INR" : coinDetail.data?.symbol.toUpperCase();
  const output = rampType === "off-ramp" ? "INR" : coinDetail.data?.symbol.toUpperCase();

  useEffect(() => {
    async function getBalance() {
      const db = await dbPromise;
      const tx = db.transaction(["users", "holdings"], "readonly")
      const userStore = tx.objectStore("users")
      const holdingsStore = tx.objectStore("holdings")
      if (input === "INR") {
        const user = await userStore.get("local-user");
        if (!user) return;
        setAvailableBalance(user.paperCurrency);
      } else {
        if (!fiatSelectedNetwork) {
          setAvailableBalance(0);
          return;
        }
        const holding = await holdingsStore.get([fiatSelectedNetwork.id, fiatSelectedNetwork.tokenAddress]);
        setAvailableBalance(holding?.amount ?? 0);
      }
      await tx.done;
    }
    getBalance();
  }, [isFiatOpen, fiatSelectedNetwork, input]);

  const showNetworkMenu = isFiatOpen && isFiatNetworkOpen;

  const coin = coinDetail.data;
  const inputAmountNumber = Number(inputAmount);
  const priceInr = coin?.market_data.current_price.inr;
  const hasValidPrice = typeof priceInr === "number" && priceInr > 0;
  const exchangeRate = hasValidPrice ? priceInr : 0;
  const receiveAmount = hasValidPrice
    ? (rampType === "on-ramp" ? inputAmountNumber / exchangeRate : inputAmountNumber * exchangeRate)
    : 0;


  async function handleFiat(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isFiatSubmitting || isFiatSubmittingRef.current) return;
    isFiatSubmittingRef.current = true;
    setIsFiatSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const amount = Number(formData.get("amount"));

      if (!hasValidPrice) return;
      if (availableBalance === undefined || availableBalance < inputAmountNumber) return;
      if (!Number.isFinite(amount) || amount <= 0) return;
      if (!fiatSelectedNetwork) return;
      if (!fiatSelectedNetwork.id || !fiatSelectedNetwork.name || !fiatSelectedNetwork.tokenAddress) return;

      const db = await dbPromise;
      const tx = db.transaction(["users", "holdings", "transaction", "portfolioSnapshots"], "readwrite");
      const userStore = tx.objectStore("users");
      const holdingsStore = tx.objectStore("holdings");
      const users = await userStore.get("local-user");

      if (!users) return;

      const savedToken = await holdingsStore.get([
        fiatSelectedNetwork.id,
        fiatSelectedNetwork.tokenAddress,
      ]);

      if (!coinDetail.data) return;

      if (rampType === "on-ramp") {
        if (users.paperCurrency < amount) return;

        const newBalance = users.paperCurrency - amount;
        const receiveToken = amount / exchangeRate;
        const incomingAvg = coinDetail.data.market_data.current_price.inr;


        if (!incomingAvg) return;

        await userStore.put({
          ...users,
          paperCurrency: newBalance,
        });

        if (!savedToken) {
          const newToken: Holding = {
            networkId: fiatSelectedNetwork.id,
            tokenAddress: fiatSelectedNetwork.tokenAddress,
            tokenSymbol: coinDetail.data.symbol.toUpperCase(),
            imgUrl: coinDetail.data.image.thumb,
            amount: receiveToken,
            avgPrice: incomingAvg,
          };

          await holdingsStore.add(newToken);
        } else {
          const avgPrice = ((savedToken.amount * savedToken.avgPrice) + (incomingAvg * receiveToken)) / (savedToken.amount + receiveToken);

          await holdingsStore.put({
            ...savedToken,
            amount: savedToken.amount + receiveToken,
            avgPrice: Number.isFinite(avgPrice) ? avgPrice : incomingAvg,
          });
        }

        await addFiatTransaction(
          tx,
          "buy",
          fiatSelectedNetwork.id,
          fiatSelectedNetwork.tokenAddress,
          coinDetail.data.name,
          coinDetail.data.symbol,
          coinDetail.data.image.thumb,
          receiveToken,
          inputAmountNumber,
        )

        await tx.done;
        setAvailableBalance(newBalance);
      } else {
        if (!savedToken || savedToken.amount < amount) return;

        const receiveInr = amount * exchangeRate;
        const newBalance = users.paperCurrency + receiveInr;
        const newTokenAmount = savedToken.amount - amount;

        await userStore.put({
          ...users,
          paperCurrency: newBalance,
        });

        if (newTokenAmount === 0) {
          await holdingsStore.delete([savedToken.networkId, savedToken.tokenAddress])
        } else {
          await holdingsStore.put({
            ...savedToken,
            amount: newTokenAmount,
          });
        }

        await addFiatTransaction(
          tx,
          "sell",
          fiatSelectedNetwork.id,
          fiatSelectedNetwork.tokenAddress,
          coinDetail.data.name,
          coinDetail.data.symbol,
          coinDetail.data.image.thumb ?? "",
          inputAmountNumber,
          receiveInr,
        )

        await tx.done;
        setAvailableBalance(newTokenAmount);
      }

    } finally {
      setIsFiatOpen(false);
      setIsFiatNetworkOpen(false);
      setInputAmount("0");
      isFiatSubmittingRef.current = false;
      setIsFiatSubmitting(false);
    }
  }

  function toggleRamp() {
    setRampType((prev) => (prev === "on-ramp" ? "off-ramp" : "on-ramp"));
    setInputAmount("0");
  }

  function handleFiatAmount(event: React.ChangeEvent<HTMLInputElement>) {
    setInputAmount(event.target.value);
  }


  return (
    <form
      className={`bg-popover absolute top-12 right-0 z-30 w-72 border border-card-border rounded-xl p-3.5 shadow-2xl sm:right-12 ${isFiatOpen ? "visible" : "hidden"
        }`}
      onSubmit={handleFiat}
      ref={fiatDropdownRef}
    >
      <div className="text-muted text-xs font-semibold flex items-center justify-between">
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
          className="rounded p-0.5 text-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <p className="text-[10px] text-muted mt-2 text-right">
        {(input === "INR" || fiatSelectedNetwork) && `Current Balance: ${formatNumber(availableBalance) ?? 0} ${input}`}
      </p>

      <div className="relative mt-3">
        <span className="absolute -top-2 left-1.5 z-10 text-muted text-[10px] bg-popover px-1">
          Network
        </span>
        <button
          type="button"
          disabled={!tokenNetworks?.length}
          onClick={() => setIsFiatNetworkOpen((prev) => !prev)}
          className="flex w-full items-center justify-between border border-accent/40 bg-input rounded-md px-2 h-8 text-xs text-foreground transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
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
            className={`ml-2 h-3.5 w-3.5 shrink-0 text-muted transition-transform ${showNetworkMenu ? "rotate-180" : ""
              }`}
          />
        </button>

        {showNetworkMenu && tokenNetworks && tokenNetworks.length > 0 && (
          <div className="absolute left-0 right-0 top-9 z-40 max-h-40 overflow-auto rounded-lg border border-card-border bg-popover p-1 shadow-xl scrollbar-thin scrollbar-thumb-accent/30">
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
                    ? "bg-accent-soft text-accent font-medium"
                    : "text-muted hover:bg-card-hover hover:text-foreground"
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
        <span className="absolute -top-2 left-1.5 text-muted text-[10px] bg-popover px-1">
          Amount
        </span>
        <div className="flex items-center justify-between border border-accent/40 bg-input rounded-md px-2 h-8 text-foreground">
          <input
            className="outline-0 h-full text-xs leading-none w-full min-w-0 bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            name="amount"
            type="number"
            inputMode="decimal"
            placeholder="0.00"
            value={inputAmount}
            onChange={handleFiatAmount}
          />
          <span className="ml-2 shrink-0 text-xs">{input}</span>
        </div>
      </div>

      <div className="border border-accent/60 rounded-full size-5 flex items-center justify-center mx-auto mt-2">
        <ArrowDown className="size-3.5 text-foreground stroke-2" />
      </div>

      <div className="relative mt-2">
        <span className="absolute -top-2 left-1.5 text-muted text-[10px] bg-popover px-1">
          You Receive
        </span>
        <div className="flex items-center justify-between border border-accent/40 bg-accent-soft/50 rounded-md px-2 h-8 text-foreground text-xs">
          <span className="truncate tabular-nums">{formatNumber(receiveAmount)}</span>
          <span className="ml-2 shrink-0">{output}</span>
        </div>
      </div>

      <p className="flex items-center justify-between text-muted text-[10px] mt-3">
        <span>Rate:</span>
        <span className="tabular-nums">
          1 {coin?.symbol.toUpperCase()} = {coin?.market_data.current_price.inr ?? 0} INR
        </span>
      </p>

      <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold mt-3">
        <button
          type="button"
          onClick={toggleRamp}
          className={`flex w-full items-center justify-center gap-1.5 rounded-md border py-1.5 transition-all duration-150 ${rampType === "on-ramp"
            ? "border-accent/40 bg-accent-soft text-accent hover:bg-accent/20"
            : "border-card-border bg-surface text-foreground hover:bg-card-hover"
            }`}
        >
          <ArrowLeftRight
            className={`size-3 transition-transform duration-150 ${rampType === "off-ramp" ? "rotate-180" : ""
              }`}
          />
          <span>{rampType === "on-ramp" ? "On-Ramp" : "Off-Ramp"}</span>
        </button>

        <button
          className="w-full py-1.5 bg-accent text-white hover:opacity-90 rounded-md transition duration-150 disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={
            isFiatSubmitting ||
            !fiatSelectedNetwork ||
            !hasValidPrice ||
            inputAmountNumber > availableBalance ||
            inputAmountNumber <= 0
          }
        >
          Confirm
        </button>
      </div>
    </form>
  );
}
