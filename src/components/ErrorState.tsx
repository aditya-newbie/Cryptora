import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  cols?: boolean;
  className?: string;
}

export default function ErrorState({
  message = "Something went wrong. Please try again.",
  onRetry,
  cols = false,
  className = "",
}: ErrorStateProps) {
  if (cols) {
    return (
      <div
        role="alert"
        className={`font-body flex h-full w-full min-h-0 flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-card-border bg-card/60 p-4 text-center text-white ${className}`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-loss/15 text-loss">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="min-w-0 max-w-sm">
          <p className="text-sm font-semibold text-gray-100">Failed to load data</p>
          <p className="mt-1 line-clamp-2 text-xs text-gray-400">{message}</p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`font-body flex h-full w-full min-h-0 flex-row items-center justify-between gap-2 overflow-hidden rounded-xl border border-card-border bg-card/60 px-3 py-1.5 text-white ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-loss/15 text-loss">
          <AlertTriangle className="h-3.5 w-3.5" />
        </div>

        <p className="truncate text-xs text-gray-300">{message}</p>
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
