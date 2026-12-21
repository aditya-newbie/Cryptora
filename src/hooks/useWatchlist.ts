import type { WatchlistItem } from "@/db";
import { getWatchlist, removeFromWatchlist, toggleWatchlistItem } from "@/utils/db";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const saved = await getWatchlist();
        if (!cancelled) {
          setItems(saved);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to load watchlist",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const isInWatchlist = useCallback(
    (key: string | undefined) => {
      if (!key) return false;
      return items.some((item) => item.key === key);
    },
    [items],
  );

  const toggleItem = useCallback(async (item: WatchlistItem) => {
    try {
      const result = await toggleWatchlistItem(item);
      setItems(result.items);
      toast.success(
        result.added
          ? `${item.name} added to watchlist`
          : `${item.name} removed from watchlist`,
      );
      return result.added;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update watchlist",
      );
      return false;
    }
  }, []);

  const removeItem = useCallback(async (key: string, name?: string) => {
    try {
      const next = await removeFromWatchlist(key);
      setItems(next);
      toast.success(
        name ? `${name} removed from watchlist` : "Removed from watchlist",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove item",
      );
    }
  }, []);

  return {
    items,
    isLoading,
    isInWatchlist,
    toggleItem,
    removeItem,
  };
}
