export interface MenuOptionRaw {
  materialName: string
  groupId: string
  substitutionNumber: string
  optionGroupDescription: string
  unitOfMeasure: string
  quantity: string
  unitPrice?: string
  optionDescription: string
  optionId: string
}

export interface MenuItemRaw {
  materialName: string
  materialDesc: string
  unit: string
  unitDesc: string
  unitPrice: string
  imgUrl: string
  category: string
  disc: string;
  priceAfterDisc: string;
  listOption?: { results: MenuOptionRaw[] }
}

export interface MenuResponse {
  success: boolean
  message: string
  data: { listMenu: MenuItemRaw[] }
}

export interface MenuOption {
  key: string
  label: string
  price?: number
}

export interface MenuoptionGroup {
  groupId: string
  groupLabel: string
  options: MenuOption[]
}

export interface SelectedOption {
  groupId: string
  groupLabel: string
  optionId: string
  optionLabel: string
  // Harga tambahan opsi (0 kalau tidak ada).
  price?: number
}
