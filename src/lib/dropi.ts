import type { Product } from '@/types/product'
import slugify from 'slugify'

const API_URL = process.env.DROPI_API_URL || 'https://api.dropi.co/api/products/index'
const TOKEN = process.env.DROPI_TOKEN || ''

const HEADERS = {
  'Content-Type': 'application/json',
  'x-authorization': `Bearer ${TOKEN}`,
}

// Raw shape returned by /api/products/index
interface RawDropiProduct {
  id: number
  name?: string
  nameProduct?: string
  description?: string
  descriptionProduct?: string
  sale_price?: string | number
  priceSeller?: number
  suggested_price?: string | number
  compareAtPrice?: number
  stock?: number
  quantity?: number
  stockProduct?: number
  sku?: string
  reference?: string
  weight?: number
  // images
  image?: { url: string }
  images?: Array<{ url: string }>
  gallery_images?: Array<{ url: string }>
  galleryImage?: Array<{ url: string }>
  // categories
  category_name?: string
  categoriesProduct?: Array<{ name: string }>
  // tags
  tagsProduct?: Array<{ name: string }>
}

function toProduct(raw: RawDropiProduct): Product {
  // Name
  const name = raw.name || raw.nameProduct || ''
  const slug = slugify(name, { lower: true, strict: true, locale: 'es' })

  // Price (API returns string or number)
  const price = parseFloat(String(raw.sale_price ?? raw.priceSeller ?? 0))
  const compare = parseFloat(String(raw.suggested_price ?? raw.compareAtPrice ?? 0))
  const comparePrice = compare > price ? compare : Math.round(price * 1.35)

  // Images
  const images: string[] = []
  if (raw.image?.url) images.push(raw.image.url)
  for (const arr of [raw.images, raw.gallery_images, raw.galleryImage]) {
    for (const img of arr ?? []) if (img?.url) images.push(img.url)
  }

  // Stock
  const stock = raw.stock ?? raw.quantity ?? raw.stockProduct ?? 0

  // Category
  const category =
    raw.category_name ?? raw.categoriesProduct?.[0]?.name ?? 'General'

  return {
    id: raw.id,
    name,
    slug,
    description: (raw.description || raw.descriptionProduct || '').replace(/<[^>]*>/g, ' ').trim(),
    price,
    comparePrice,
    images: [...new Set(images)],
    category,
    stock,
    sku: raw.sku ?? raw.reference ?? String(raw.id),
    weight: raw.weight,
    tags: (raw.tagsProduct ?? []).map((t) => t.name),
  }
}

async function fetchPage(startData: number): Promise<RawDropiProduct[]> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({
        pageSize: 50,
        startData,
      }),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.objects ?? []
  } catch {
    return []
  }
}

export async function getAllProducts(): Promise<Product[]> {
  const all: RawDropiProduct[] = []
  let start = 0

  while (true) {
    const objects = await fetchPage(start)
    all.push(...objects)
    if (objects.length < 50) break
    start += 50
    if (start > 500) break // safety cap — 550 products max
  }

  return all.map(toProduct)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getAllProducts()
  return products.find((p) => p.slug === slug) ?? null
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const products = await getAllProducts()
  return products.filter((p) => p.category === category)
}
