import Link from 'next/link'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'
const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-brand-600 tracking-tight">
          {SITE_NAME}
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/productos" className="hover:text-brand-600 transition-colors">
            Catálogo
          </Link>
          <Link href="#ofertas" className="hover:text-brand-600 transition-colors">
            Ofertas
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

        {/* Mobile WA button */}
        <a
          href={`https://wa.me/${WA}?text=Hola!%20quiero%20info%20sobre%20sus%20productos`}
          target="_blank"
          rel="noopener noreferrer"
          className="md:hidden bg-brand-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold"
        >
          💬 Pedidos
        </a>
      </div>
    </header>
  )
}
