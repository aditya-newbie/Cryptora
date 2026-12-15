import { toast } from "sonner";
import { dbPromise, type RecentPool } from "../db";
import type { Pool } from "../types/trade";

export function changeTextClass(change: number | null | undefined) {
  if (change == null) {
    return "text-gray-400";
  }

  return change < 0 ? "text-loss" : "text-gain";
}

export async function addRecentPool(
  pool: Pool,
  networkId: string
): Promise<RecentPool[]> {
  const recentPool: RecentPool = {
    id: pool.id,
    name: pool.attributes.name,
    networkId,
  };

  const db = await dbPromise;
  const tx = db.transaction("recentPools", "readwrite");
  const prev = (await tx.store.get("pools")) ?? [];
  const next = [recentPool, ...prev.filter((p) => p.id !== pool.id)].slice(0, 3);
  await tx.store.put(next, "pools");
  await tx.done;

  return next;
}

export function copy(text: string) {
  try {
    navigator.clipboard.writeText(text);

    toast.success("copied to clipboard")
  } catch (error) {
    if (error instanceof Error) {
      toast.error(error.message)
    } else {
      toast.error("failed to copy")
    }
  }
}