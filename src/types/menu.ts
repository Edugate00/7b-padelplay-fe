export interface MenuOptionGroupRaw {
  groupId: string
  groupDesc: string
  options: MenuOption[]
}

export interface MenuOptionsData {
  materialName: string
  groups: MenuOptionGroupRaw[]
}

export interface MenuOptionsResponse {
  success: boolean
  message: string
  data: MenuOptionsData
}


export interface ICategoryOData {
  category: string
  distChan?: string
}

export interface MenuItemRaw {
  distChan: string
  imgUrl: string
  unitDesc: string
  unit: string
  materialCondition: string
  materialGroup: string
  materialDesc: string
  materialName: string
  category: string
  price: string
  waiterId?: string
  listOption?: {
    __deferred?: { uri: string }
    results?: MenuOptionGroupRaw[]
  }
  listCategory?: {
    results?: ICategoryOData[]
  }
}

export interface MenuResponse {
  success: boolean
  message: string
  data: {
    listMenu: MenuItemRaw[]
  }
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
  optionId?: string
}

export interface SelectedOption {
  groupId: string
  groupLabel: string
  optionId: string
  optionLabel: string
  price?: number
}


