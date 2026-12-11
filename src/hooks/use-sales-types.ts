import { queryOptions, useQuery } from '@tanstack/react-query'

import { salesTypeApi } from './api'
import { masterDataQueryOptions } from './use-menu'

export const salesTypesQuery = queryOptions({
  queryKey: ['resto', 'sales-types'] as const,
  queryFn: () => salesTypeApi.getSalesTypes(),
  ...masterDataQueryOptions,
})

export function useSalesTypes() {
  const { data } = useQuery(salesTypesQuery)

  return { salesTypes: data ?? [] }
}
