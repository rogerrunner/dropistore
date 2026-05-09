'use client'

import { useState } from 'react'
import type { Product } from '@/types/product'

interface Props {
  product: Product
  className?: string
}

export default function WompiButton({ product, className = '' }: Props) {
  const [loading, setLoading] = useState(false)

  // Only render if Wompi public key is configured
  if (!process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY) return null

  const handleClick = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/wompi-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          price: product.price,
          productName: product.name,
        }),
      })
      if (!res.ok) throw new Error('checkout error')
      const { url } = await res.json()
      window.location.href = url
    } catch {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center justify-center gap-2 bg-[#00C2FF] hover:bg-[#00a3d9] active:bg-[#0090c0] text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-60 shadow-sm ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect x="2" y="5" width="20" height="14" rx="3" stroke="currentColor" strokeWidth="2"/>
        <path d="M2 10h20" stroke="currentColor" strokeWidth="2"/>
        <path d="M6 15h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      {loading ? 'Redirigiendo…' : 'Pagar con Wompi'}
    </button>
  )
}
