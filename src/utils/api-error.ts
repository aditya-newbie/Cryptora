// Example: utils/api-error.ts
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}


export function getErrorMessage(error: unknown): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "You appear to be offline. Check your connection and try again.";
  }

  if (error instanceof ApiError) {
    if (error.status === 429) {
      return "Too many requests right now. Please wait a moment and try again.";
    }
    if (error.status === 404) {
      return "We couldn't find what you were looking for.";
    }
    if (error.status >= 500) {
      return "The data provider is temporarily unavailable. Try again shortly.";
    }
  }

  return "Something went wrong while loading data. Please try again.";
}