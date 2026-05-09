import type { Product } from '@/types/product'
import ProductCard from './ProductCard'

interface Props {
  products: Product[]
  title?: string
}

export default function ProductGrid({ products, title }: Props) {
  if (!products.length) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-4xl mb-3">📦</p>
        <p className="font-medium">No hay productos disponibles ahora.</p>
      </div>
    )
  }

  return (
    <section>
      {title && (
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}
