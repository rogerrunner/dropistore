'use client'
import type { Product } from '@/types/product'
import { buildWhatsappUrl } from '@/lib/utils'

interface Props {
  product: Product
  className?: string
}

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dropistore.co'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    ttq?: { track: (event: string, data?: object) => void }
    dataLayer?: unknown[]
  }
}

export default function BuyButton({ product, className = '' }: Props) {
  const waUrl = buildWhatsappUrl(WA, product.name, product.price, product.slug, SITE_URL)

  function handleClick() {
    // GA4
    window.gtag?.('event', 'begin_checkout', {
      currency: 'COP',
      value: product.price,
      items: [{ item_id: product.sku, item_name: product.name, price: product.price }],
    })
    // Meta Pixel
    window.fbq?.('track', 'InitiateCheckout', {
      content_name: product.name,
      content_ids: [product.sku],
      value: product.price,
      currency: 'COP',
    })
    // TikTok Pixel
    window.ttq?.track('InitiateCheckout', {
      content_name: product.name,
      content_id: product.sku,
      value: product.price,
      currency: 'COP',
    })
    // GTM dataLayer
    window.dataLayer?.push({
      event: 'begin_checkout',
      ecommerce: { items: [{ item_id: product.sku, item_name: product.name, price: product.price }] },
    })
  }

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`btn-wa inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold rounded-xl px-6 py-3 text-base transition-all ${className}`}
    >
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.073.528 4.034 1.456 5.748L0 24l6.385-1.673A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.003-1.37l-.36-.214-3.718.976 1.003-3.636-.234-.373A9.818 9.818 0 1112 21.818z" />
      </svg>
      Comprar por WhatsApp
    </a>
  )
}
