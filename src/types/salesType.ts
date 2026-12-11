export interface SalesType {
  salesGroup: string
  salesType: string
}

export interface SalesTypeResponse {
  success: boolean
  message: string
  data: {
    distChan: string
    salesTypes: SalesType[]
  }
}
