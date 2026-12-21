import { CandlestickChart, SearchX } from "lucide-react";

interface StateProps {
  className?: string;
}

export function EmptyState({ className = "" }: StateProps) {
  return (
    <div
      className={`font-body flex min-h-[60vh] w-full flex-col items-center justify-center gap-3 rounded-xl border border-card-border bg-card/80 p-6 text-center text-foreground ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
        <CandlestickChart className="h-6 w-6" />
      </div>
      <div className="max-w-md">
        <h2 className="text-base font-semibold text-foreground">No market selected</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Select a network and trading pool from the bar above to view charts, liquidity metrics, and place trades.
        </p>
      </div>
    </div>
  );
}

export function InvalidState({ className = "" }: StateProps) {
  return (
    <div
      role="alert"
      className={`font-body flex min-h-[60vh] w-full flex-col items-center justify-center gap-3 rounded-xl border border-card-border bg-card/80 p-6 text-center text-foreground ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-loss/15 text-loss">
        <SearchX className="h-6 w-6" />
      </div>
      <div className="max-w-md">
        <h2 className="text-base font-semibold text-foreground">Invalid or unavailable pool</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          The selected pool could not be found on this network. Choose another pool from the selector above.
        </p>
      </div>
    </div>
  );
}
