import { QueryClient } from '@tanstack/react-query'

/**
 * Satu QueryClient per mount aplikasi.
 *
 * Dibuat lewat fungsi (bukan singleton module) supaya tiap request SSR punya
 * cache sendiri dan data tidak bocor antar-user.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Default: data dianggap segar 1 menit.
        staleTime: 60_000,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
      },
    },
  })
}
