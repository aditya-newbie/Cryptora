import { useState } from "react";
import type { TokenNetwork } from "@/types/Trading";
import NetworkSelector from "./NetworkSelector";
import PoolSelector from "./PoolSelector";
import { Info, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { selectedPoolQuery } from "@/api/gecko-terminal/query";
import { coinDetailQuery } from "@/api/coingecko/query";
import { getErrorMessage } from "@/utils/api-error";

interface AssetSwapProps {
  coinId: string | undefined;
  isSwapOpen: boolean;
  swapDropdownRef: React.RefObject<HTMLDivElement | null>;
  tokenNetworks: TokenNetwork[] | undefined;
}

const emptyTokenNetwork: TokenNetwork = {
  id: "",
  name: "",
  tokenAddress: "",
}


export default function AssetSwap({ coinId, isSwapOpen, swapDropdownRef, tokenNetworks }: AssetSwapProps) {

  const [isSelecting, setIsSelecting] = useState<"Network" | "Pool">("Network");
  const [selectQuery, setSelectQuery] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState(emptyTokenNetwork)

  const {
    data: selectedPools,
    isPending: isPoolPending,
    isError: isPoolError,
    error: poolError,
    refetch: refetchPools,
  } = useQuery(selectedPoolQuery(selectedNetwork))
  const coinDetail = useQuery(coinDetailQuery(coinId))

  function handleSelectQuery(event: React.ChangeEvent<HTMLInputElement>) {
    setSelectQuery(event.target.value)
  }

  return (
    <div
      className={`absolute z-30 h-auto w-60 bg-popover border border-card-border shadow-xl top-13 right-0 sm:right-31 rounded-xl px-3 py-2 text-foreground ${isSwapOpen ? "visible" : "hidden"}`}
      ref={swapDropdownRef}
    >
      <p className="font-semibold text-sm">
        Select {isSelecting}
      </p>
      <p className="text-muted text-[10px]">
        {
          isSelecting === "Network"
            ? "Choose the blockchain to swap on."
            : `Choose a swap pool for ${coinDetail.data?.symbol}`
        }
      </p>

      {coinDetail.data?.categories[1] === "Layer 1 (L1)" && isSelecting === "Network" && (
        <div className="mt-2 flex items-start gap-2 rounded-md border border-amber-400/70 bg-amber-500/15 p-2">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-400/70" />
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-medium leading-tight text-amber-600 dark:text-yellow-200">
              Layer 1 native coins aren't available for direct swapping.
            </p>
            <p className="text-[9px] leading-tight text-muted">
              Swap a wrapped version of the token (e.g. WBTC) on a supported network instead.
            </p>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center border-[1.3px] rounded-md border-accent/40 bg-input px-2 py-1 text-muted">
        <Search className="size-4 inline-block" />
        <input
          className="outline-none w-8/10 ml-2 bg-transparent text-xs text-foreground placeholder:text-subtle"
          placeholder={`Search ${isSelecting.toLowerCase()}s...`}
          value={selectQuery}
          onChange={handleSelectQuery}
        />
      </div>

      {
        isSelecting === "Network"
          ? <NetworkSelector
            networks={tokenNetworks ?? []}
            query={selectQuery}
            setSelectedNetwork={setSelectedNetwork}
            setIsSelecting={setIsSelecting}
          />
          : <PoolSelector
            pools={selectedPools}
            query={selectQuery}
            networkId={selectedNetwork.id}
            isPoolPending={isPoolPending}
            isPoolError={isPoolError}
            poolErrorMessage={isPoolError ? getErrorMessage(poolError) : undefined}
            onRetryPools={() => refetchPools()}
            setIsSelecting={setIsSelecting}
          />
      }

    </div>
  )
}