import * as React from 'react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  MenuItemRaw,
  MenuOptionGroupRaw,
  MenuoptionGroup,
  SelectedOption,
} from '#/types/menu'
import type { Product } from '@/data/posData'
import { menuApi } from './api'

// API bisa mengirim item yang sama lebih dari sekali (mis. satu baris per grup opsi).
// Gabungkan berdasarkan materialName agar id produk unik dan opsinya tidak hilang.

const toProduct = (r: MenuItemRaw): Product => {
  const categories = (r.listCategory?.results ?? [])
    .map((item) => item.category.trim())
    .filter((category): category is string => Boolean(category))

  const primaryCategory =
    r.materialGroup.trim() || categories[0] || r.category.trim() || 'Uncategorized'
  const price = Number(r.price)

  return {
    id: r.materialName,
    name: r.materialDesc,
    category: primaryCategory,
    categories,
    price: Number.isFinite(price) ? price : 0,
    image: r.imgUrl || undefined,
  }
}

const toOptionGroup = (group: MenuOptionGroupRaw): MenuoptionGroup => ({
  groupId: group.groupId,
  groupLabel: group.groupDesc,
  options: group.options.map((option) => ({
    ...option,
    price: Number(option.price) || 0,
  })),
})

/**
 * Data master (menu & kategori) dianggap selalu segar selama sesi aplikasi.
 *
 * Dengan `staleTime` + `gcTime` Infinity dan opsi refetch dimatikan, pindah
 * halaman lalu kembali ke kasir tidak memicu request API lagi.
 */
export const masterDataQueryOptions = {
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  refetchOnReconnect: false,
} as const

export const menuQuery = queryOptions({
  queryKey: ['resto', 'menu'] as const,
  queryFn: () => menuApi.getMenu(),
  ...masterDataQueryOptions,
})


export const menuOptionsQuery = (materialName: string) => queryOptions({
  queryKey: ['resto', 'menu-options', materialName] as const,
  queryFn: () => menuApi.getMenuOptions(materialName),
  ...masterDataQueryOptions,
})

export function useMenu() {
  const { data, isPending } = useQuery(menuQuery)

  const products = React.useMemo(
    () => (data ?? []).map(toProduct),
    [data],
  )

  // Kategori diambil dari `listCategory` pada response menu (union semua item).
  const categories = React.useMemo(() => {
    const names = new Set<string>()

    for (const product of products) {
      for (const category of product.categories ?? []) {
        names.add(category)
      }
    }

    return [
      { id: 'all', name: 'All' },
      ...Array.from(names).map((category) => ({
        id: category,
        name: category,
      })),
    ]
  }, [products])

  return { products, categories, isLoading: isPending }
}

export function useMenuOptions(materialName?: string | null) {
  const { data, isPending, isError } = useQuery({
    ...menuOptionsQuery(materialName ?? ''),
    enabled: Boolean(materialName),
  })

  const { optionGroups, fixedOptions } = React.useMemo(() => {
    const groups = (data ?? []).map(toOptionGroup)

    const optionGroups = groups
      .map((group) => ({
        ...group,
        options: group.options.filter((o) => o.key?.trim()),
      }))
      .filter((group) => group.options.length > 0)

    const fixedOptions: SelectedOption[] = groups.flatMap((group) =>
      group.options
        .filter((o) => !o.key?.trim())
        .map((o) => ({
          groupId: group.groupId,
          groupLabel: group.groupLabel,
          optionId: group.groupId,
          optionLabel: group.groupLabel,
          price: o.price,
        })),
    )

    return { optionGroups, fixedOptions }
  }, [data])

  return {
    optionGroups,
    fixedOptions,
    isLoading: Boolean(materialName) && isPending,
    isError,
  }
}
