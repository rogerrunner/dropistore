export interface Product {
  id: number
  name: string
  slug: string
  description: string
  price: number          // precio en COP
  comparePrice: number   // precio tachado
  images: string[]
  category: string
  stock: number
  sku: string
  weight?: number
  tags: string[]
  rating?: number
  reviewCount?: number
}

export interface CartItem extends Product {
  quantity: number
}

// Legacy type kept for reference — actual API mapping is in lib/dropi.ts
export type ApiProduct = Record<string, unknown>
