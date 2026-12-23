import type { MenuoptionGroup, SelectedOption } from '#/types/menu';

export interface Product {
  id: string;
  name: string;
  category: string;
  /** Semua kategori dari `listCategory` (satu menu bisa masuk beberapa kategori). */
  categories?: string[];
  price: number;
  originalPrice?: number;
  icon?: string;
  popular?: boolean;
  image?: string;
  optionGroups?: MenuoptionGroup[];
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  // Harga final per item (sudah termasuk diskon)
  price: number;
  quantity: number;
  fixedOptions?: SelectedOption[]
  options?: SelectedOption[];
  notes?: string;
  size?: string;
  temperature?: string;
  sugar?: string;
  toppings?: string[];
}
