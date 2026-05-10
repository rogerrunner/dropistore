import Link from 'next/link'
import { Suspense } from 'react'
import SearchBar from '@/components/SearchBar'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'
const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-2">
        {/* Fila superior: logo + nav + WA */}
        <div className="h-12 flex items-center justify-between gap-4">
          <Link href="/" className="font-bold text-xl text-brand-600 tracking-tight flex-shrink-0">
            {SITE_NAME}
          </Link>

          {/* SearchBar desktop — redirige a /productos?q= */}
          <div className="hidden md:flex flex-1 max-w-sm mx-4">
            <Suspense>
              <SearchBar placeholder="Buscar productos…" />
            </Suspense>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-gray-600 flex-shrink-0">
            <Link href="/productos" className="hover:text-brand-600 transition-colors">
              Catálogo
            </Link>
            <Link href="/blog" className="hover:text-brand-600 transition-colors">
              Blog
            </Link>
            <a
              href={`https://wa.me/${WA}?text=Hola!%20quiero%20info%20sobre%20sus%20productos`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-500 hover:bg-brand-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold transition-colors"
            >
              💬 WhatsApp
            </a>
          </nav>

          {/* Mobile: solo botón WA */}
          <a
            href={`https://wa.me/${WA}?text=Hola!%20quiero%20info%20sobre%20sus%20productos`}
            target="_blank"
            rel="noopener noreferrer"
            className="md:hidden bg-brand-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0"
          >
            💬 Pedidos
          </a>
        </div>

        {/* SearchBar mobile — solo visible en mobile */}
        <div className="md:hidden pb-2">
          <Suspense>
            <SearchBar placeholder="Buscar productos…" />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
