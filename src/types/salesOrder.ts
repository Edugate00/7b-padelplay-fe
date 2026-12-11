import type { CartItem } from '@/data/posData'

export type HeldOrderStatus = 'HELD'

export interface HeldOrder {
  id: string
  orderNumber: string
  status: HeldOrderStatus
  destination: string
  tableNumber: string
  customerName: string
  salesType: string
  items: CartItem[]
  subtotal: number
  total: number
  note?: string
  heldAt: string
}
