import { NetworkIcon } from "@web3icons/react/dynamic"
import { AlertCircle, Loader2, RefreshCw } from "lucide-react"
import PoolIcon from "../PoolIcon"
import { useEffect, useRef, useState } from "react";
import type { Pool, Pools } from "@/types/Trading";
import type { NavigateOptions, URLSearchParamsInit } from "react-router";
import { useEventListener } from "@/hooks/useEventListener";
import notAvailableIcon from "@/assets/not-available-network.svg"
import { dbPromise, addRecentPool, updateUser } from "@/db";
import type { RecentPool } from "@/db/type";

interface Network {
  name: string;
  id: string;
}

interface MarketSelectorBarProp {
  setSearchParams: (
    nextInit?: URLSearchParamsInit | ((prev: URLSearchParams) => URLSearchParamsInit),
    navigateOpts?: NavigateOptions
  ) => void;
  currentNetwork: Network;
  networks: Network[];
  currentPool: Pool | undefined;
  pools: Pools | undefined;
  selectedNetworkId: string | null;
  selectedPoolId: string | null;
  isPoolsLoading?: boolean;
  isPoolsError?: boolean;
  poolsErrorMessage?: string;
  onRetryPools?: () => void;
}

export function MarketSelectorBar({
  setSearchParams,
  currentNetwork,
  networks,
  currentPool,
  pools,
  selectedNetworkId,
  selectedPoolId,
  isPoolsLoading = false,
  isPoolsError = false,
  poolsErrorMessage,
  onRetryPools,
}: MarketSelectorBarProp) {
  const [networkQuery, setNetworkQuery] = useState("");
  const [isSearchingNetwork, setIsSearchingNetwork] = useState(false);
  const networkQueryRef = useRef<HTMLInputElement>(null);
  const [poolsQuery, setPoolQuery] = useState("");
  const [isSearchingPool, setIsSearchingPool] = useState(false);
  const poolQueryRef = useRef<HTMLInputElement>(null);
  const [recentPools, setRecentPools] = useState<RecentPool[]>([])

  useEffect(() => {
    let cancelled = false;
    async function getRecentPools() {
      const db = await dbPromise;
      const pools = await db.get("recentPools", "pools");
      if (!cancelled && pools) {
        setRecentPools(pools);
      }
    }
    getRecentPools();
    return () => {
      cancelled = true;
    };
  }, [])

  useEffect(() => {
    updateUser({
      trade: {
        selectedNetwork: selectedNetworkId ?? "",
        selectedPool: selectedPoolId ?? "",
      }
    })
  }, [selectedNetworkId, selectedPoolId])

  useEventListener<KeyboardEvent>("keydown", (event) => {
    if (event.key === "Enter") {
      networkQueryRef.current?.blur();
      poolQueryRef.current?.blur();
    }
  })

  function handleAddRecentPool(pool: Pool) {
    addRecentPool(pool, selectedNetworkId ?? "").then(setRecentPools);
  }


  function handleNetworkChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value
    setNetworkQuery(value);
    const trimmed = value.trim().toLowerCase();
    const found = networks.find(network => (network.name.toLowerCase() === trimmed))
    if (found) {
      setSearchParams((prev) => {
        prev.set("network", found.id)
        prev.delete("pool")
        return prev;
      })
    }
  }

  function selectNetwork(network: Network) {
    setSearchParams((prev) => {
      prev.set("network", network.id)
      prev.delete("pool")
      return prev;
    })
    networkQueryRef.current?.blur()


  }

  function handlePoolChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value
    setPoolQuery(value);
    const trimmed = value.trim().toLowerCase();
    const found = pools?.data?.find(network => (network.id.toLowerCase() === trimmed || network.attributes.name.toLowerCase() === trimmed))
    if (found) {
      setSearchParams((prev) => {
        prev.set("pool", found.id)
        return prev;
      })

      handleAddRecentPool(found);
    }
  }

  function selectPool(pool: Pool) {
    setSearchParams((prev) => {
      prev.set("pool", pool.id)
      return prev;
    })
    poolQueryRef.current?.blur()

    handleAddRecentPool(pool);
  }

  function selectRecentPool(recentPool: RecentPool) {
    const network = networks.find(network => network.id === recentPool.networkId) ?? { name: "", id: "" }
    setNetworkQuery(network?.name);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("network", network.id);
      next.set("pool", recentPool.id);
      return next;
    });

    const exists = recentPools.find(p => p.id === recentPool.id)
    if (exists) {
      setRecentPools(prev => prev.filter(p => p.id !== exists.id))
    }

    setRecentPools(prev => [recentPool, ...prev])
  }


  const searchedNetwork = networks.filter(network => (
    network.name.toLowerCase().includes(networkQuery.toLowerCase())
    || network.id.toLowerCase().includes(networkQuery.toLowerCase())
  ))

  const searchedPool = pools?.data.filter(pool => {
    const normalizedQuery = poolsQuery.toLowerCase().replace(/\s+/g, "");
    const normalizedName = pool.attributes.name.toLowerCase().replace(/\s+/g, "");
    return (
      normalizedName.includes(normalizedQuery.toLowerCase())
      || pool.id.toLowerCase().includes(poolsQuery.toLowerCase())
    )
  }) ?? []



  return (
    <div className="theme-card border rounded-xl px-3 py-2">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 xl:grid-cols-17 items-center">
        {/* 01 Network */}
        <div className="relative md:col-span-4 xl:col-span-4">
          <p className="text-xs text-muted mb-1 leading-none font-medium">Network</p>
          <div className={`flex items-center border-card-border border bg-input rounded-lg h-12 w-full px-2 ${isSearchingNetwork ? "border-accent" : ""}`} >
            {currentNetwork.name && <NetworkIcon
              name={currentNetwork.name}
              key={currentNetwork.id}
              variant="branded"
              size={28}
              fallback={<img src={notAvailableIcon} className="shrink-0" style={{ height: "28px" }} ></img>}
              className="shrink-0"
            />}
            <input
              value={
                isSearchingNetwork
                  ? networkQuery
                  : currentNetwork.name
              }
              onChange={handleNetworkChange}
              className="pl-2 text-foreground flex-1 min-w-0 bg-transparent outline-0 h-full"
              placeholder="Select Network..."
              onFocus={() => {
                setNetworkQuery("")
                setIsSearchingNetwork(true)
              }}
              onBlur={() => { setIsSearchingNetwork(false) }}
              ref={networkQueryRef}
            />
          </div>
          <div
            className={
              `z-30 h-auto w-full min-w-60 bg-popover rounded-lg border border-accent shadow-xl absolute top-16 p-1 flex flex-col gap-1 max-h-100 overflow-auto scrollbar-thin scrollbar-thumb-accent/30
                  ${isSearchingNetwork ? "visible" : "hidden"}`
            }
            onMouseDown={(e) => { e.preventDefault() }}
          >
            {searchedNetwork.slice(0, 15).map(network => {
              return (
                <div
                  key={network.id}
                  onClick={() => { selectNetwork(network) }}
                  className="cursor-pointer rounded-lg transition-all duration-150 hover:bg-accent-soft hover:text-accent z-20">
                  <NetworkIcon
                    name={network.name}
                    variant="branded"
                    size={28}
                    fallback={<img src={notAvailableIcon} className="inline-block" style={{ height: "28px" }} ></img>}
                    className="inline-block"
                  />
                  <span className="ml-2 font-semibold text-foreground">{network.name}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* O2 Market */}
        <div className="relative md:col-span-4 xl:col-span-5 xl:pl-4">
          <p className="text-xs text-muted mb-1 leading-none font-medium">Market</p>
          <div className={`flex items-center gap-2 px-2.5 border bg-input rounded-lg h-12 w-full ${isPoolsError ? "border-loss" : isSearchingPool ? "border-accent" : "border-card-border"}`}>
            {selectedNetworkId && selectedPoolId && <PoolIcon
              networkId={selectedNetworkId}
              poolId={selectedPoolId}
            />}
            <input
              value={
                isSearchingPool
                  ? poolsQuery
                  : currentPool?.attributes?.name || currentPool?.id
              }
              className="flex-1 min-w-0 h-full bg-transparent text-foreground outline-0"
              ref={poolQueryRef}
              placeholder={
                isPoolsLoading
                  ? "Loading pools..."
                  : isPoolsError
                    ? "Failed to load pools"
                    : "Search pair, token, contract or pool..."
              }
              onChange={handlePoolChange}
              onFocus={() => {
                setPoolQuery("")
                setIsSearchingPool(true)
              }}
              onBlur={() => { setIsSearchingPool(false) }}
            />
            {isPoolsLoading ? (
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-accent"
                aria-label="Loading pools"
              />
            ) : isPoolsError && (
              <div className="flex items-center gap-1.5 shrink-0">
                <AlertCircle
                  className="h-4 w-4 text-loss"
                  aria-label={poolsErrorMessage ?? "Failed to load pools"}
                />
                {onRetryPools && (
                  <button
                    type="button"
                    onClick={onRetryPools}
                    aria-label="Retry loading pools"
                    className="inline-flex items-center gap-1 rounded-md bg-loss/15 px-1.5 py-0.5 text-[11px] font-medium text-loss transition hover:bg-loss/25"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}
          </div>
          <div
            className={
              `z-30 h-auto w-full min-w-64 bg-popover rounded-lg border border-accent shadow-xl absolute top-16 p-1 flex flex-col gap-1 max-h-100 overflow-auto scrollbar-thin scrollbar-thumb-accent/30 ${isSearchingPool ? "visible" : "hidden"}`
            }
            onMouseDown={(e) => { e.preventDefault() }}
          >
            {isPoolsLoading ? (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted text-center">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                <span>Loading pools...<br />It can take a minute.</span>
              </div>
            ) : isPoolsError ? (
              <div className="flex items-center justify-between gap-2 px-2.5 py-3 text-xs text-loss">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span className="truncate">{poolsErrorMessage ?? "Failed to load pools"}</span>
                </div>
                {onRetryPools && (
                  <button
                    type="button"
                    onClick={onRetryPools}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-loss/15 px-2 py-1 text-[11px] font-medium text-loss transition hover:bg-loss/25"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            ) : (
              searchedPool.slice(0, 15).map(pool => {
                return (
                  <div
                    key={pool.id}
                    onClick={() => { selectPool(pool) }}
                    className="cursor-pointer rounded-lg transition-all duration-150 hover:bg-accent-soft hover:text-accent grid grid-cols-8"
                  >
                    <PoolIcon
                      poolId={pool.id}
                      networkId={selectedNetworkId ?? ""}
                      className="col-span-1"
                    />
                    <span className="ml-2 font-semibold text-foreground col-span-7">{pool.attributes.name}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* 03 Recent */}
        <div className="relative md:col-span-4 xl:col-span-8 h-full px-1 xl:px-2">
          <p className="text-xs text-muted mb-1 leading-none font-medium">Recent markets</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 xl:gap-5 mt-2">
            {recentPools.slice(0, 3).map(pool => {
              return (
                <div
                  key={pool.id}
                  onClick={() => { selectRecentPool(pool) }}
                  className={
                    `w-full h-10 bg-surface/60 border-2 rounded-xl grid grid-cols-7 items-center pl-2 cursor-pointer transition-colors hover:bg-card-hover ${pool.id === selectedPoolId
                      ? "border-accent/60"
                      : "border-card"
                    }`
                  }>
                  <PoolIcon
                    poolId={pool.id}
                    networkId={pool.networkId ?? ""}
                    className="col-span-2"
                    size={26}
                  />
                  <p className="col-span-5 text-xs overflow-hidden whitespace-nowrap">{pool.name}</p>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
