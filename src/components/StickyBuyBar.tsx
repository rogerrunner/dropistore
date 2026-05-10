'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import type { Product } from '@/types/product'
import BuyButton from '@/components/BuyButton'
import { formatCOP } from '@/lib/utils'

interface Props {
  product: Product
}

export default function StickyBuyBar({ product }: Props) {
  const [visible, setVisible] = useState(false)
  const mainBtnRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Referencia al botón principal de compra en la página
    const mainBtn = document.querySelector('[data-main-buy-button]') as HTMLElement | null

    const check = () => {
      const scrolled = window.scrollY > 400

      // Ocultar si el botón principal es visible en pantalla
      if (mainBtn) {
        const rect = mainBtn.getBoundingClientRect()
        const inViewport = rect.top >= 0 && rect.bottom <= window.innerHeight
        setVisible(scrolled && !inViewport)
      } else {
        setVisible(scrolled)
      }
    }

    window.addEventListener('scroll', check, { passive: true })
    check() // check inicial

    return () => window.removeEventListener('scroll', check)
  }, [])

  const img = product.images[0] ?? '/placeholder.webp'
  const truncated =
    product.name.length > 35 ? product.name.slice(0, 35) + '…' : product.name

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-gray-200 shadow-2xl transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-hidden={!visible}
    >
      <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
        {/* Miniatura producto */}
        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
          <Image
            src={img}
            alt={product.name}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        {/* Nombre + precio */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-800 leading-tight truncate">
            {truncated}
          </p>
          <p className="text-sm font-bold text-green-600">
            {formatCOP(product.price)} COP
          </p>
        </div>

        {/* CTA */}
        <div className="flex-shrink-0">
          <BuyButton product={product} className="!text-xs !px-4 !py-2" />
        </div>
      </div>
    </div>
  )
}
