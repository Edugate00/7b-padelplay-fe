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


export interface CreateSalesOrderItem {
  materialNo: string
  quantity: number
  options: { key: string }[]
}

export interface CreateSalesOrderBody {
  tableNumber: string
  salesType: string
  customer: { name: string; phone: string; email: string }
  items: CreateSalesOrderItem[] // pastikan ada []
}



export interface CreateSalesOrderResult {
  salesDocument: string;
}


export interface CreateSalesOrderResponse {
  success: boolean;
  message: string;
  data: CreateSalesOrderResult; // { salesDocument: string }
}