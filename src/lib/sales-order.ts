// lib/sales-order.ts
import type { CartItem } from '@/data/posData'
import type {
  CreateSalesOrderBody,
  CreateSalesOrderItem,
} from '@/types/salesOrder'

export function toCreateSalesOrderBody(input: {
  tableNumber: string
  salesGroup: string
  customerName: string
  customerPhone: string
  email: string
  items: CartItem[]
}): CreateSalesOrderBody {
  const items: CreateSalesOrderItem[] = input.items.map((i) => ({
    materialNo: i.productId,
    quantity: i.quantity,
    options: (i.options ?? [])
      .map((o) => o.optionId?.trim())
      .filter((key): key is string => !!key)
      .map((key) => ({ key })),
  }))

  return {
    tableNumber: input.tableNumber,
    salesType: input.salesGroup,
    customer: {
      name: input.customerName.trim() || '',
      phone: input.customerPhone,
      email: input.email,
    },
    items,
  }
}