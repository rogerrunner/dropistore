interface Props { stock: number }

export default function StockBadge({ stock }: Props) {
  if (stock <= 0)
    return <span className="text-xs font-semibold text-red-600">⚠ Agotado</span>

  if (stock <= 10)
    return (
      <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 rounded-full px-2 py-0.5">
        🔥 Solo {stock} disponibles
      </span>
    )

  return (
    <span className="text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-200 rounded-full px-2 py-0.5">
      ✅ En stock
    </span>
  )
}
