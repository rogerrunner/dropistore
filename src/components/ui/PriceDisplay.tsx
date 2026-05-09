import { formatCOP, discountPct } from '@/lib/utils'

interface Props {
  price: number
  comparePrice?: number
  size?: 'sm' | 'lg'
}

export default function PriceDisplay({ price, comparePrice, size = 'sm' }: Props) {
  const pct = comparePrice ? discountPct(price, comparePrice) : 0
  const priceClass = size === 'lg' ? 'text-3xl font-bold' : 'text-xl font-bold'
  const compareClass = size === 'lg' ? 'text-base' : 'text-sm'

  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`${priceClass} text-brand-600`}>{formatCOP(price)}</span>
      {comparePrice && comparePrice > price && (
        <>
          <span className={`${compareClass} text-gray-400 line-through`}>
            {formatCOP(comparePrice)}
          </span>
          {pct > 0 && (
            <span className="text-xs font-bold bg-red-500 text-white px-1.5 py-0.5 rounded">
              -{pct}%
            </span>
          )}
        </>
      )}
    </div>
  )
}
