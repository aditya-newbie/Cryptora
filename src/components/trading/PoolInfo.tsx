import type { NormalizedNetwork } from "@/hooks/useNetwork";
import type { Dex, Pool, Token } from "@/types/Trading";
import { formatInr } from "@/utils/format";
import { copy } from "@/utils/other";
import { RateQuery } from "@/api/rates/query";
import { useQuery } from "@tanstack/react-query";
import { TokenIcon } from "@web3icons/react/dynamic";
import dayjs from "dayjs";
import { CircleDollarSign, Coins, Copy, DollarSign, FileText, Layers } from "lucide-react";
import { useState } from "react";
import notAvailableIcon from "@/assets/not-available-network.svg";

interface PoolInfoProps {
  currentNetwork: NormalizedNetwork;
  currentPool: Pool;
  dex: Dex;
  baseToken: Token | undefined;
}

type InfoTab = "Pool Info" | "Token Info" | "Links";

function truncateAddress(address: string) {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function PoolInfo({ currentNetwork, currentPool, dex, baseToken }: PoolInfoProps) {
  const [activeTab, setActiveTab] = useState<InfoTab>("Pool Info");
  const { data: rateData, isError: isRateError } = useQuery(RateQuery());
  const inrRate = rateData?.rates?.INR;

  const tokenAddress = baseToken?.attributes.address ?? "";
  const tokenName = baseToken?.attributes.name ?? "Unknown Token";
  const tokenSymbol = baseToken?.attributes.symbol?.toUpperCase() ?? "";
  const poolAddress = currentPool.attributes.address ?? "";
  const createdAt = currentPool.attributes.pool_created_at;
  const formattedCreatedAt =
    createdAt && dayjs(createdAt).isValid()
      ? dayjs(createdAt).format("MMM D, YYYY")
      : "—";

  return (
    <div className="theme-card border rounded-xl p-3 flex-1 flex flex-col">
      <div className="flex items-center gap-1.5 text-[11px]">
        {(["Pool Info", "Token Info", "Links"] as InfoTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer font-medium px-2.5 py-1 rounded-lg transition whitespace-nowrap ${activeTab === tab
              ? "bg-accent-soft text-accent border border-accent/40"
              : "text-muted hover:text-foreground border border-transparent"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Pool Info" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2.5 pt-2.5 mt-2.5 border-t border-divider items-center flex-1">
          <div className="min-w-0">
            <p className="text-[10px] text-muted">DEX</p>
            <div className="flex items-center gap-1 mt-0.5 min-w-0">
              <CircleDollarSign className="w-3 h-3 shrink-0 text-accent" />
              <span
                className="text-[11px] font-medium truncate"
                title={dex.attributes.name}
              >
                {dex.attributes.name || "—"}
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted">Network</p>
            <div className="flex items-center gap-1 mt-0.5 min-w-0">
              <Coins className="w-3 h-3 shrink-0 text-accent" />
              <span
                className="text-[11px] font-medium truncate"
                title={currentNetwork.name}
              >
                {currentNetwork.name || "—"}
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted">Pool Address</p>
            <div className="flex items-center gap-1 mt-0.5 min-w-0">
              <span
                className="text-[11px] font-medium tabular-nums truncate"
                title={poolAddress}
              >
                {poolAddress ? truncateAddress(poolAddress) : "—"}
              </span>
              {poolAddress && (
                <button
                  type="button"
                  aria-label="Copy pool address"
                  className="cursor-pointer shrink-0"
                  onClick={() => copy(poolAddress)}
                >
                  <Copy className="w-3 h-3 text-muted hover:text-foreground" />
                </button>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted">Created</p>
            <p
              className="text-[11px] font-medium tabular-nums mt-0.5 truncate"
              title={createdAt}
            >
              {formattedCreatedAt}
            </p>
          </div>
        </div>
      )}

      {activeTab === "Token Info" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2.5 pt-2.5 mt-2.5 border-t border-divider items-center flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface border border-card-border overflow-hidden">
              {baseToken?.attributes.image_url ? (
                <img
                  src={baseToken.attributes.image_url}
                  alt={tokenName}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <TokenIcon
                  symbol={tokenSymbol}
                  size={20}
                  variant="branded"
                  fallback={
                    <img
                      src={notAvailableIcon}
                      alt={tokenName}
                      className="h-4 w-4 object-contain"
                    />
                  }
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 min-w-0">
                <span className="text-[11px] font-semibold truncate" title={tokenName}>
                  {tokenName}
                </span>
                {tokenSymbol && (
                  <span className="shrink-0 rounded bg-surface border border-card-border px-1 py-0 text-[9px] font-medium text-muted">
                    {tokenSymbol}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted">Token</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface border border-card-border text-accent">
              <FileText className="w-3 h-3" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 min-w-0">
                <span className="text-[11px] font-medium tabular-nums truncate" title={tokenAddress}>
                  {tokenAddress ? truncateAddress(tokenAddress) : "—"}
                </span>
                {tokenAddress && (
                  <button
                    type="button"
                    aria-label="Copy token contract address"
                    className="cursor-pointer shrink-0"
                    onClick={() => copy(tokenAddress)}
                  >
                    <Copy className="w-3 h-3 text-muted hover:text-foreground" />
                  </button>
                )}
              </div>
              <p className="text-[10px] text-muted">Contract</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface border border-card-border text-accent">
              <DollarSign className="w-3 h-3" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tabular-nums truncate">
                {formatInr(currentPool.attributes.base_token_price_usd, inrRate, isRateError)}
              </p>
              <p className="text-[10px] text-muted">Price (INR)</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-surface border border-card-border text-accent">
              <Layers className="w-3 h-3" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tabular-nums truncate">
                {formatInr(currentPool.attributes.base_token_liquidity_usd, inrRate, isRateError)}
              </p>
              <p className="text-[10px] text-muted">Liquidity</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Links" && (
        <div className="pt-2.5 mt-2.5 border-t border-divider text-[11px] text-muted flex-1 flex items-center">
          Links are not available yet.
        </div>
      )}
    </div>
  );
}
