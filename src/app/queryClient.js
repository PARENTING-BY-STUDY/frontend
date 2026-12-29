import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => Boolean(error.retryable) && failureCount < 2,
    },
  },
})
