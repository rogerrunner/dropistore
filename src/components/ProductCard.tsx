import Image from 'next/image'
import Link from 'next/link'
import type { Product } from '@/types/product'
import PriceDisplay from '@/components/ui/PriceDisplay'
import StockBadge from '@/components/ui/StockBadge'
import { discountPct, truncate } from '@/lib/utils'

interface Props { product: Product }

export default function ProductCard({ product }: Props) {
  const pct = discountPct(product.price, product.comparePrice)
  const img = product.images[0] ?? '/placeholder.webp'

  return (
    <Link
      href={`/productos/${product.slug}`}
      className="product-card group flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100"
    >
      {/* Image */}
      <div className="relative w-full aspect-square overflow-hidden bg-gray-50">
        <Image
          src={img}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="product-img object-cover"
        />
        {pct >= 10 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
            -{pct}%
          </span>
        )}
        {product.stock <= 10 && product.stock > 0 && (
          <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded">
            🔥 Último
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-3 gap-2">
        <p className="text-sm font-medium text-gray-800 leading-tight">
          {truncate(product.name, 60)}
        </p>

        <div className="mt-auto">
          <PriceDisplay price={product.price} comparePrice={product.comparePrice} />
          <div className="mt-1">
            <StockBadge stock={product.stock} />
          </div>
        </div>
      </div>
    </Link>
  )
}
