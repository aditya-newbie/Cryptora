import type { NormalizedNetwork } from "@/hooks/useNetwork";
import type { Dex, Pool, Token } from "@/types/trade";
import { formatInr, formatMatricPrefix } from "@/utils/format";
import { copy } from "@/utils/other";
import { RateQuery } from "@/queries/other";
import { useQuery } from "@tanstack/react-query";
import { TokenIcon } from "@web3icons/react/dynamic";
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

  return (
    <div className="bg-card border border-card rounded-xl p-4">
      <div className="flex items-center gap-2 text-xs">
        {(["Pool Info", "Token Info", "Links"] as InfoTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer font-medium px-3 py-1.5 rounded-lg transition ${
              activeTab === tab
                ? "bg-accent/20 text-accent border border-accent/40"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Pool Info" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 mt-3 border-t border-card">
          <div>
            <p className="text-[11px] text-slate-400">DEX</p>
            <div className="flex items-center gap-1.5 mt-1">
              <CircleDollarSign className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs font-medium text-nowrap">{dex.attributes.name}</span>
            </div>
          </div>
          <div className="ml-2">
            <p className="text-[11px] text-slate-400">Network</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Coins className="w-3.5 h-3.5 text-accent" />
              <span className="text-xs font-medium">{currentNetwork.name}</span>
            </div>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Pool Address</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs font-medium tabular-nums w-20 text-ellipsis text-nowrap overflow-hidden">
                {currentPool.attributes.address}
              </span>
              <button
                type="button"
                className="cursor-pointer"
                onClick={() => copy(currentPool.attributes.address)}
              >
                <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
              </button>
            </div>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Created</p>
            <p className="text-xs font-medium mt-1">{currentPool.attributes.pool_created_at}</p>
          </div>
        </div>
      )}

      {activeTab === "Token Info" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-3 mt-3 border-t border-card items-center">
          <div className="flex items-center gap-2.5 min-w-0 col-span-2 sm:col-span-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas border border-card overflow-hidden">
              {baseToken?.attributes.image_url ? (
                <img
                  src={baseToken.attributes.image_url}
                  alt={tokenName}
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <TokenIcon
                  symbol={tokenSymbol}
                  size={24}
                  variant="branded"
                  fallback={
                    <img
                      src={notAvailableIcon}
                      alt={tokenName}
                      className="h-5 w-5 object-contain"
                    />
                  }
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold truncate">{tokenName}</span>
                {tokenSymbol && (
                  <span className="shrink-0 rounded bg-canvas border border-card px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                    {tokenSymbol}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">Token</p>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas border border-card text-accent">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium tabular-nums truncate">
                  {tokenAddress ? truncateAddress(tokenAddress) : "—"}
                </span>
                {tokenAddress && (
                  <button
                    type="button"
                    className="cursor-pointer shrink-0"
                    onClick={() => copy(tokenAddress)}
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">Contract</p>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas border border-card text-accent">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium tabular-nums truncate">
                {formatInr(currentPool.attributes.base_token_price_usd, inrRate, isRateError)}
              </p>
              <p className="text-[11px] text-slate-400">Price (INR)</p>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas border border-card text-accent">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium tabular-nums truncate">
                {formatInr(currentPool.attributes.base_token_liquidity_usd, inrRate, isRateError)}
              </p>
              <p className="text-[11px] text-slate-400">Liquidity</p>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-canvas border border-card text-accent">
              <Coins className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium tabular-nums truncate">
                {formatMatricPrefix(Number(currentPool.attributes.base_token_balance))}
              </p>
              <p className="text-[11px] text-slate-400">Pool Balance</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Links" && (
        <div className="pt-3 mt-3 border-t border-card text-xs text-slate-400">
          Links are not available yet.
        </div>
      )}
    </div>
  );
}
