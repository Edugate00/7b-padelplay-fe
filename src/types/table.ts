export interface TableInformation {
  tableCode: string
  tableInformation: string
}

export interface TableInformationResponse {
  success: boolean
  message: string
  data: {
    tables: TableInformation[]
  }
}
