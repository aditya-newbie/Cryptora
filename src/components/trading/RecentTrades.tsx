import { recentTradeQuery } from "@/api/gecko-terminal/query";
import { RateQuery } from "@/api/rates/query";
import type { Token } from "@/types/Trading";
import { capitalise, formatInr, formatNumber } from "@/utils/format";
import { getErrorMessage } from "@/utils/api-error";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { ChevronDown, Info } from "lucide-react";
import { useState } from "react";
import { CardPending } from "../Pending";
import ErrorState from "../ErrorState";

interface RecentTradesProps {
  networkId: string | null;
  poolAddress: string;
  baseToken: Token | undefined;
  quoteToken: Token | undefined;
}

type TradeFilter = "all" | "buy" | "sell";

export default function RecentTrades({
  networkId,
  poolAddress,
  baseToken,
  quoteToken,
}: RecentTradesProps) {
  const [filter, setFilter] = useState<TradeFilter>("all");
  const recentTrades = useQuery(recentTradeQuery(networkId, poolAddress));
  const { data: rateData, isError: isRateError } = useQuery(RateQuery());
  const inrRate = rateData?.rates?.INR;

  const data = recentTrades.data?.data;
  const filteredTrades = (data ?? []).filter((trade) =>
    filter === "all" ? true : trade.attributes.kind === filter
  );

  const baseSymbol = baseToken?.attributes.symbol?.toUpperCase() ?? "Base";
  const quoteSymbol = quoteToken?.attributes.symbol?.toUpperCase() ?? "Quote";

  function cycleFilter() {
    setFilter((prev) =>
      prev === "all" ? "buy" : prev === "buy" ? "sell" : "all"
    );
  }

  return (
    <div className="theme-card border rounded-xl p-4 flex flex-col xl:absolute xl:inset-0 min-h-0">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
          <span>Recent Trades</span>
          <Info className="w-3.5 h-3.5 text-subtle" />
        </div>
        <button
          type="button"
          onClick={cycleFilter}
          className="cursor-pointer bg-surface border border-card-border hover-card rounded-lg px-2.5 py-1 text-xs flex items-center gap-1.5 text-muted hover:text-foreground"
        >
          <span>{capitalise(filter)}</span>
          <ChevronDown className="w-3.5 h-3.5 text-subtle" />
        </button>
      </div>

      {recentTrades.isPending ? (
        <CardPending className="flex-1 min-h-40" />
      ) : !data && recentTrades.isError ? (
        <ErrorState
          className="flex-1 min-h-40"
          cols
          message={getErrorMessage(recentTrades.error)}
          onRetry={recentTrades.refetch}
        />
      ) : (
        <div className="overflow-auto flex-1 min-h-0 max-h-63 xl:max-h-none scrollbar-hide">
          <table className="w-full text-[11px] tabular-nums">
            <thead className="sticky top-0 bg-card">
              <tr className="text-subtle border-b border-divider text-left">
                <th className="pb-2 font-medium">Time</th>
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium text-right">
                  Amount ({baseSymbol})
                </th>
                <th className="pb-2 font-medium text-right">
                  Price ({quoteSymbol})
                </th>
                <th className="pb-2 font-medium text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {filteredTrades.slice(0, 30).map((trade) => {
                const isBuy = trade.attributes.kind === "buy";
                const baseAmount = isBuy
                  ? trade.attributes.to_token_amount
                  : trade.attributes.from_token_amount;
                const priceInQuote = isBuy
                  ? trade.attributes.price_to_in_currency_token
                  : trade.attributes.price_from_in_currency_token;

                return (
                  <tr key={trade.id}>
                    <td className="py-2 text-muted whitespace-nowrap">
                      {dayjs(trade.attributes.block_timestamp).format("HH:mm:ss")}
                    </td>
                    <td
                      className={`py-2 font-medium ${isBuy ? "text-gain" : "text-loss"
                        }`}
                    >
                      {capitalise(trade.attributes.kind)}
                    </td>
                    <td className="py-2 text-center">
                      {formatNumber(Number(baseAmount)) ?? "—"}
                    </td>
                    <td className="py-2 text-center">
                      {formatNumber(Number(priceInQuote)) ?? "—"}
                    </td>
                    <td className="py-2 text-right">
                      {formatInr(trade.attributes.volume_in_usd, inrRate, isRateError)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
