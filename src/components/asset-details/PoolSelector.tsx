import PoolIcon from "../PoolIcon";
import type { Pool, Pools } from "@/types/Trading";
import { useNavigate } from "react-router";
import type React from "react";
import { addRecentPool } from "@/db";
import Pending from "../Pending";
import ErrorState from "../ErrorState";

interface PoolSelectorProps {
  query: string;
  pools: Pool[] | Pools | undefined;
  networkId?: string;
  isPoolPending: boolean;
  isPoolError: boolean;
  poolErrorMessage?: string;
  onRetryPools?: () => void;
  setIsSelecting: React.Dispatch<React.SetStateAction<"Network" | "Pool">>;
}

export function PoolSelector({
  query,
  pools,
  networkId,
  isPoolPending,
  isPoolError,
  poolErrorMessage,
  onRetryPools,
  setIsSelecting,
}: PoolSelectorProps) {
  const poolList = Array.isArray(pools) ? pools : (pools?.data ?? []);
  const normalizedQuery = query.toLowerCase().replace(/\s+/g, "");
  const trimmedQuery = query.toLowerCase().trim();
  const navigate = useNavigate();

  const filteredPools = poolList.filter((pool) => {
    const normalizedName = pool.attributes.name.toLowerCase().replace(/\s+/g, "");
    return (
      normalizedName.includes(normalizedQuery) ||
      pool.id.toLowerCase().includes(trimmedQuery)
    );
  });

  async function handlePoolSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const pool = formData.get("pool-selector");
    if (typeof pool !== "string") return;

    const selectedPool = poolList.find((item) => item.id === pool);
    if (selectedPool) {
      await addRecentPool(selectedPool, networkId ?? selectedPool.id.split("_")[0] ?? "");
    }

    setIsSelecting("Network");
    navigate(`/trade?network=${networkId}&pool=${pool}`);
  }

  function handleBackToNetwork() {
    setIsSelecting("Network")
  }

  if (isPoolPending) {
    return (
      <div className="mt-2">
        <Pending
          fullScreen={false}
          message="Loading pools..."
          className="min-h-44 p-4"
        />
      </div>
    );
  }

  if (isPoolError) {
    return (
      <div className="mt-2 flex flex-col gap-2">
        <ErrorState
          cols
          title="Failed to load pools"
          message={poolErrorMessage ?? "Could not fetch pools for this network."}
          onRetry={onRetryPools}
          className="min-h-44 p-4"
        />
        <button
          className="h-8 w-full rounded-lg border border-accent/40 px-4 text-xs text-foreground hover:bg-card-hover"
          type="button"
          onClick={handleBackToNetwork}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handlePoolSubmit} className="flex flex-col gap-1.5">
      {filteredPools.slice(0, 4).map((pool) => {
        const resolvedNetworkId = networkId ?? pool.id.split("_")[0] ?? "";

        return (
          <label
            key={pool.id}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-3  transition-colors hover:bg-card-hover has-checked:border-accent has-checked:bg-accent/15"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <PoolIcon
                poolId={pool.id}
                networkId={resolvedNetworkId}
                size={32}
              />
              <span className="truncate text-sm font-semibold text-foreground">
                {pool.attributes.name}
              </span>
            </div>

            <input
              type="radio"
              name="pool-selector"
              value={pool.id}
              className="h-4 w-4 shrink-0 cursor-pointer accent-accent"
            />
          </label>
        );
      })}

      <div className="grid grid-cols-12 gap-0.5 h-8">
        <button className="col-span-5 rounded-lg border border-accent/40 px-4 text-foreground hover:bg-card-hover" type="button" onClick={handleBackToNetwork}>
          Back
        </button>
        <button className="col-span-7 bg-accent/90 text-white rounded-lg mx-2 hover:opacity-90" type="submit">
          Confirm
        </button>
      </div>
    </form>
  );
}

export default PoolSelector;
