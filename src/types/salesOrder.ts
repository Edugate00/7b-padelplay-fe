import type { CartItem } from '@/data/posData'

export type HeldOrderStatus = 'HELD'

export interface HeldOrder {
  id: string
  orderNumber: string
  salesDocument?: string
  orderSignature?: string
  status: HeldOrderStatus
  destination: string
  tableNumber: string
  customerName: string
  customerPhone?: string
  email?: string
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
  salesDocument: string
}

export interface CreateSalesOrderResponse {
  success: boolean
  message: string
  data: CreateSalesOrderResult
}

export interface QrisCharge {
  qr_string: string
  gross_amount: string
  expiry_time: string
  actions?: { name: string; url: string }[]
}

export interface QrisChargeResponse {
  success: boolean
  data: QrisCharge
}

export interface QrisStatusResponse {
  success: boolean
  data: { transaction_status?: string }
}