import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  status?: number | string;
  onRetry?: () => void;
  cols?: boolean;
  className?: string;
}

export default function ErrorState({
  title = "Failed to load data",
  message = "Something went wrong. Please try again.",
  status,
  onRetry,
  cols = false,
  className = "",
}: ErrorStateProps) {
  const statusLabel = status !== undefined && status !== "" ? `Error ${status}` : null;

  if (cols) {
    return (
      <div
        role="alert"
        className={`font-body relative flex h-full w-full min-h-0 flex-col items-center justify-center gap-3.5 overflow-hidden rounded-xl border border-card-border bg-card p-6 text-center text-foreground shadow-lg ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 h-32 w-56 rounded-full bg-loss/10 blur-2xl"
        />

        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-loss/30 bg-loss/15 text-loss">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="relative flex min-w-0 max-w-md flex-col items-center gap-1.5">
          {statusLabel && (
            <span className="inline-flex items-center rounded-full border border-loss/30 bg-loss/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums tracking-wide text-loss">
              {statusLabel}
            </span>
          )}
          <h3 className="text-sm font-semibold text-foreground sm:text-base">{title}</h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted">{message}</p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="relative inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-md shadow-accent/20 transition hover:opacity-90 active:scale-[0.99]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try again</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`font-body flex h-full w-full min-h-0 flex-row items-center justify-between gap-2.5 overflow-hidden rounded-xl border border-loss/25 bg-card px-3 py-1.5 text-foreground ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-loss/30 bg-loss/15 text-loss">
          <AlertTriangle className="h-3.5 w-3.5" />
        </div>

        {statusLabel && (
          <span className="shrink-0 rounded-md border border-loss/30 bg-loss/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-loss">
            {statusLabel}
          </span>
        )}

        <p className="truncate text-xs text-muted">{message}</p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
