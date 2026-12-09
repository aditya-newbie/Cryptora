import { useState } from "react";
import type { TokenNetwork } from "../types/trade";
import NetworkSelector from "./NetworkSelector";
import PoolSelector from "./PoolSelector";
import { Info, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { selectedPoolQuery } from "../queries/gecko-terminal";
import { coinDetailQuery } from "../queries/coingecko";

interface AssetTradeProps {
  coinId: string | undefined;
  isTradeOpen: boolean;
  tradeDropdownRef: React.RefObject<HTMLDivElement | null>;
  tokenNetworks: TokenNetwork[] | undefined;
}

const emptyTokenNetwork: TokenNetwork = {
  id: "",
  name: "",
  tokenAddress: "",
}


export default function AssetTrade({ coinId, isTradeOpen, tradeDropdownRef, tokenNetworks }: AssetTradeProps) {

  const [isSelecting, setIsSelecting] = useState<"Network" | "Pool">("Network");
  const [selectQuery, setSelectQuery] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState(emptyTokenNetwork)

  const {
    data: selectedPools,
    isPending: poolIsPending,
    isError: poolsIsError
  } = useQuery(selectedPoolQuery(selectedNetwork))
  const coinDetail = useQuery(coinDetailQuery(coinId))

  function handleSelectQuery(event: React.ChangeEvent<HTMLInputElement>) {
    setSelectQuery(event.target.value)
  }

  return (
    <div
      className={`absolute h-auto w-60 bg-card border border-card top-13 right-31 rounded-xl px-3 py-2 ${isTradeOpen ? "visible" : "hidden"}`}
      ref={tradeDropdownRef}
    >
      <p className="font-semibold text-sm">
        Select {isSelecting}
      </p>
      <p className="text-slate-400 text-[10px]">
        {
          isSelecting === "Network"
            ? "Choose the bolckchain to trade on."
            : `Choose a trading pool for ${coinDetail.data?.symbol}`
        }
      </p>

      {coinDetail.data?.categories[1] === "Layer 1 (L1)" && isSelecting === "Network" && (
        <div className="mt-2 flex items-start gap-2 rounded-md border border-amber-400/70 bg-amber-500/15 p-2">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-400/70" />
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-medium leading-tight text-yellow-200">
              Layer 1 native coins aren't available for direct trading.
            </p>
            <p className="text-[9px] leading-tight text-gray-300">
              Trade a wrapped version of the token (e.g. WBTC) on a supported network instead.
            </p>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center border-[1.3px] rounded-md border-accent/40 px-2 py-1 text-slate-300">
        <Search className="size-4 inline-block" />
        <input
          className="outline-none w-8/10 ml-2 text-xs"
          placeholder={`Search ${isSelecting.toLowerCase()}s...`}
          value={selectQuery}
          onChange={handleSelectQuery}
        />
      </div>

      {
        isSelecting === "Network" && tokenNetworks
          ? <NetworkSelector
            networks={tokenNetworks}
            query={selectQuery}
            setSelectedNetwork={setSelectedNetwork}
            setIsSelecting={setIsSelecting}
          />
          : <PoolSelector
            pools={selectedPools}
            query={selectQuery}
            networkId={selectedNetwork.id}
            poolIsPending={poolIsPending}
            poolIsError={poolsIsError}
            setIsSelecting={setIsSelecting}
          />
      }

    </div>
  )
}