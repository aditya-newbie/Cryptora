import PoolIcon from "./icons/PoolIcon";
import type { Pool, Pools } from "../types/trade";

interface PoolSelectorProps {
  query: string;
  pools: Pool[] | Pools | undefined;
  networkId?: string;
}

export function PoolSelector({ query, pools, networkId }: PoolSelectorProps) {
  const poolList = Array.isArray(pools) ? pools : (pools?.data ?? []);
  const normalizedQuery = query.toLowerCase().replace(/\s+/g, "");
  const trimmedQuery = query.toLowerCase().trim();

  const filteredPools = poolList.filter((pool) => {
    const normalizedName = pool.attributes.name.toLowerCase().replace(/\s+/g, "");
    return (
      normalizedName.includes(normalizedQuery) ||
      pool.id.toLowerCase().includes(trimmedQuery)
    );
  });

  return (
    <div className="flex flex-col gap-1.5">
      {filteredPools.slice(0, 4).map((pool) => {
        const resolvedNetworkId = networkId ?? pool.id.split("_")[0] ?? "";

        return (
          <label
            key={pool.id}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-3 py-2.5 transition-colors hover:bg-card-hover has-checked:border-accent has-checked:bg-accent/15"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <PoolIcon
                poolId={pool.id}
                networkId={resolvedNetworkId}
                size={32}
              />
              <span className="truncate text-sm font-semibold text-white/90">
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
    </div>
  );
}

export default PoolSelector;
