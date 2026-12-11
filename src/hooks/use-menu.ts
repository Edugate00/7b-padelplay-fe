import * as React from 'react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  MenuItemRaw,
} from '#/types/menu'
import type { Product } from '@/data/posData'
import { menuApi } from './api'

// Ubah listOption.results (flat) menjadi grup unik per groupId
// const toOptionGroups = (raw: MenuOptionRaw[] = []): MenuoptionGroup[] => {
//   const groups = new Map<string, MenuoptionGroup>()

//   for (const option of raw) {
//     let group = groups.get(option.groupId)
//     if (!group) {
//       group = {
//         groupId: option.groupId,
//         groupLabel: option.optionGroupDescription,
//         options: [],
//       }
//       groups.set(option.groupId, group)
//     }

//     // Satu opsi bisa muncul lebih dari sekali di response, hindari duplikat
//     if (!group.options.some((o) => o.key === option.optionId)) {
//       const price = Number(option.unitPrice)
//       group.options.push({
//         key: option.optionId,
//         label: option.optionDescription,
//         price: Number.isFinite(price) ? price : 0,
//       })
//     }
//   }

//   return Array.from(groups.values())
// }

// API bisa mengirim item yang sama lebih dari sekali (mis. satu baris per grup opsi).
// Gabungkan berdasarkan materialName agar id produk unik dan opsinya tidak hilang.

const toProduct = (r: MenuItemRaw): Product => {
  const categories = (r.listCategory?.results ?? [])
    .map((item) => item.category.trim())
    .filter((category): category is string => Boolean(category))

  const primaryCategory =
    r.materialGroup?.trim() || categories[0] || r.category.trim() || 'Uncategorized'
  const price = Number(r.price)

  return {
    id: r.materialName,
    name: r.materialDesc,
    category: primaryCategory,
    categories,
    price: Number.isFinite(price) ? price : 0,
    image: r.imgUrl || undefined,
    // optionGroups: toOptionGroups(r.listOption?.results),
  }
}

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
    () => (data ? (data).map(toProduct) : []),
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

  return {
    optionGroups: data ?? [],
    isLoading: Boolean(materialName) && isPending,
    isError,
  }
}

