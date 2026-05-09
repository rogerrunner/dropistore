export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function discountPct(price: number, compare: number): number {
  if (!compare || compare <= price) return 0
  return Math.round(((compare - price) / compare) * 100)
}

/** Deterministic "social proof" number seeded by product id */
export function seededViewers(id: number): number {
  const seed = (id * 2654435761) >>> 0
  return 8 + (seed % 43) // 8–50 viewers
}

export function buildWhatsappUrl(
  phone: string,
  productName: string,
  price: number,
  slug: string,
  siteUrl: string
): string {
  const text = encodeURIComponent(
    `Hola! Me interesa este producto: *${productName}* ($${formatCOP(price)}) — ${siteUrl}/productos/${slug}`
  )
  return `https://wa.me/${phone}?text=${text}`
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + '…' : str
}
