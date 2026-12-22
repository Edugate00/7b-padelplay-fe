import type { CartItem } from '@/data/posData'
import type {
  CreateSalesOrderBody,
  CreateSalesOrderItem,
} from '@/types/salesOrder'

const FIRST_OPTION = 'DBS135' // Isi Ulang Air Cleo

export function toCreateSalesOrderBody(input: {
  tableNumber: string
  salesGroup: string
  customerName: string
  customerPhone: string
  email: string
  items: CartItem[]
}): CreateSalesOrderBody {
  const items: CreateSalesOrderItem[] = input.items.map((i) => {
    const otherKeys = (i.options ?? [])
      .map((o) => o.optionId?.trim())
      .filter((key): key is string => !!key)

    // Set menjaga urutan: DBS135 selalu pertama dan tidak dobel
    const keys = [...new Set([FIRST_OPTION, ...otherKeys])]

    return {
      materialNo: i.productId,
      quantity: i.quantity,
      options: keys.map((key) => ({ key })),
    }
  })

  return {
    tableNumber: input.tableNumber,
    salesType: input.salesGroup,
    customer: {
      name: input.customerName.trim(),
      phone: '',
      email: '',
    },
    items,
  }
}