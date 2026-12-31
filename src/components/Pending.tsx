interface PendingProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export default function Pending({
  message = "Loading market data...",
  fullScreen = true,
  className = "",
}: PendingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`font-body flex flex-col items-center justify-center gap-4 bg-canvas text-foreground ${
        fullScreen ? "min-h-[calc(100vh-4.5rem)] px-6" : "min-h-64 rounded-xl border border-card-border bg-card/40 p-6"
      } ${className}`}
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-card-border" />
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-accent border-r-accent/40" />
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-foreground">{message}</p>
        <p className="mt-1 text-xs text-muted">Fetching latest prices &amp; metrics</p>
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
      className={`font-body relative flex h-full w-full flex-1 flex-col overflow-hidden rounded-xl border border-card-border bg-card/70 ${className}`}
    >
      <div
        aria-hidden="true"
        className="animate-shimmer shimmer-sweep pointer-events-none absolute inset-0 -translate-x-full"
      />
      <span className="sr-only">{message ?? "Loading..."}</span>
    </div>
  );
}

interface PendingOverlayProps {
  message?: string;
  className?: string;
}

export function PendingOverlay({
  message = "Loading...",
  className = "",
}: PendingOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`font-body absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-card/60 backdrop-blur-[2px] ${className}`}
    >
      <div className="relative flex h-9 w-9 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-card-border" />
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-transparent border-t-accent border-r-accent/40" />
      </div>
      {message && (
        <p className="text-xs font-medium text-muted">{message}</p>
      )}
    </div>
  );
}
