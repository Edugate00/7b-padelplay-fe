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
    options: [...(i.fixedOptions ?? []), ...(i.options ?? [])]
      .map((o) => ({ key: o.optionId })),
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