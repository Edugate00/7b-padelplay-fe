import { queryOptions, useQuery } from '@tanstack/react-query'

import { tableApi } from './api'
import { masterDataQueryOptions } from './use-menu'

export const tablesQuery = queryOptions({
  queryKey: ['resto', 'tables'] as const,
  queryFn: () => tableApi.getTables(),
  ...masterDataQueryOptions,
})

export function useTables() {
  const { data } = useQuery(tablesQuery)

  return { tables: data ?? [] }
}
