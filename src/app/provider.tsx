import React from "react";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"
import { QueryCache, QueryClient } from "@tanstack/react-query"
import { storage } from "@/utils/db";
import { toast, Toaster } from "sonner"
import { ApiError, getErrorMessage } from "../utils/api-error";
import { useThemeStore } from "@/stores/theme-store";


interface ChildrenProps {
  children: React.ReactNode;
}


const persister = createAsyncStoragePersister({
  storage,
})

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 60 * 24 * 15,
      retry: function (failureCount, error) {
        if (error instanceof ApiError && [400, 404, 429].includes(error.status)) {
          return false;
        }
        return failureCount < 2;
      }
    }
  },
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.state.data !== undefined) {
        toast.error(getErrorMessage(error))
      }
    }
  })
})

export default function AppProvider({ children }: ChildrenProps) {
  const theme = useThemeStore((state) => state.theme);

  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{
      persister,
      maxAge: 1000 * 60 * 60 * 24 * 15,
    }}
    >
      <Toaster theme={theme} position="bottom-right" richColors />
      {children}
    </PersistQueryClientProvider>
  )
}