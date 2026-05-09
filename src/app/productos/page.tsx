import type { Metadata } from 'next'
import { getAllProducts } from '@/lib/dropi'
import ProductGrid from '@/components/ProductGrid'
import TrustBadges from '@/components/ui/TrustBadges'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Catálogo completo',
  description: 'Explora todos nuestros productos con envío a toda Colombia. Precios increíbles y garantía de satisfacción.',
}

interface SearchParams { categoria?: string; orden?: string }

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { categoria, orden } = await searchParams
  let products = await getAllProducts()

  // Filter by category
  if (categoria) {
    products = products.filter(
      (p) => p.category.toLowerCase() === categoria.toLowerCase()
    )
  }

  // Sort
  if (orden === 'precio-asc') products.sort((a, b) => a.price - b.price)
  else if (orden === 'precio-desc') products.sort((a, b) => b.price - a.price)
  else if (orden === 'stock') products.sort((a, b) => b.stock - a.stock)

  const categories = [...new Set(products.map((p) => p.category))].sort()

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <TrustBadges />

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Catálogo ({products.length} productos)
        </h1>

        <div className="flex flex-wrap gap-2 text-sm">
          {/* Category pills */}
          <a
            href="/productos"
            className={`px-3 py-1 rounded-full border transition-colors ${
              !categoria
                ? 'bg-brand-500 text-white border-brand-500'
                : 'border-gray-300 text-gray-600 hover:border-brand-400'
            }`}
          >
            Todos
          </a>
          {categories.map((c) => (
            <a
              key={c}
              href={`/productos?categoria=${encodeURIComponent(c)}`}
              className={`px-3 py-1 rounded-full border transition-colors ${
                categoria === c
                  ? 'bg-brand-500 text-white border-brand-500'
                  : 'border-gray-300 text-gray-600 hover:border-brand-400'
              }`}
            >
              {c}
            </a>
          ))}
        </div>
      </div>

      <ProductGrid products={products} />
    </div>
  )
}
