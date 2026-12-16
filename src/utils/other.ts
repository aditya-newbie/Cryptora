import { toast } from "sonner";


export function changeTextClass(change: number | null | undefined) {
  if (change == null) {
    return "text-gray-400";
  }

  return change < 0 ? "text-loss" : "text-gain";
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