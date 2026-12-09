interface PendingProps {
  message?: string;
  fullScreen?: boolean;
}

export default function Pending({
  message = "Loading market data...",
  fullScreen = true,
}: PendingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`font-body flex flex-col items-center justify-center gap-4 bg-canvas text-white ${
        fullScreen ? "min-h-screen px-6" : "min-h-64 rounded-xl border border-card-border bg-card/40 p-6"
      }`}
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-card-border" />
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-accent border-r-accent/40" />
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-gray-200">{message}</p>
        <p className="mt-1 text-xs text-gray-400">Fetching latest prices &amp; metrics</p>
      </div>
    </div>
  );
}

interface CardPendingProps {
  message?: string;
  className?: string;
}

export function CardPending({ message, className = "" }: CardPendingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`font-body flex h-full w-full min-h-0 flex-col items-center justify-center gap-2 p-3 text-center ${className}`}
    >
      <div className="relative flex h-7 w-7 shrink-0 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-card-border" />
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-transparent border-t-accent border-r-accent/40" />
      </div>
      {message && <p className="text-xs font-medium text-gray-400">{message}</p>}
    </div>
  );
}
