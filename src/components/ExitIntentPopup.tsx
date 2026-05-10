'use client'
import { useEffect, useState } from 'react'

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

export default function ExitIntentPopup() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Evitar mostrar si ya se vio esta sesión
    if (sessionStorage.getItem('exit_shown')) return

    let lastScrollY = window.scrollY
    let ticking = false

    // Desktop: detectar mouse saliendo por arriba
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5 && !sessionStorage.getItem('exit_shown')) {
        setShow(true)
        sessionStorage.setItem('exit_shown', '1')
      }
    }

    // Mobile: detectar scroll brusco hacia arriba (>80px en 200ms)
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY
          const delta = lastScrollY - currentY

          if (
            delta > 80 &&
            currentY < 300 &&
            !sessionStorage.getItem('exit_shown')
          ) {
            setShow(true)
            sessionStorage.setItem('exit_shown', '1')
          }

          lastScrollY = currentY
          ticking = false
        })
        ticking = true
      }
    }

    document.addEventListener('mouseleave', handleMouseLeave)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      document.removeEventListener('mouseleave', handleMouseLeave)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  if (!show) return null

  const waUrl = `https://wa.me/${WA}?text=${encodeURIComponent(
    '¡Hola! Vi su oferta de envío gratis para el primer pedido. Me gustaría hacer mi primer pedido 🙂'
  )}`

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Oferta especial de envío gratis"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 text-center relative animate-fade-in">
        {/* Botón cerrar */}
        <button
          onClick={() => setShow(false)}
          className="absolute top-3 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold leading-none"
          aria-label="Cerrar"
        >
          ×
        </button>

        <p className="text-5xl mb-3">🎁</p>
        <h3 className="text-2xl font-extrabold text-gray-900 mb-2">
          ¡Espera! Tenemos algo para ti
        </h3>
        <p className="text-gray-600 mb-5 leading-relaxed">
          Escríbenos por WhatsApp y te damos{' '}
          <strong className="text-green-600">envío gratis</strong> en tu{' '}
          <strong>primer pedido</strong>.
        </p>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setShow(false)}
          className="flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-700 active:scale-95 text-white font-bold py-4 rounded-xl text-base transition-all shadow-md"
        >
          {/* WhatsApp icon */}
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.073.528 4.034 1.456 5.748L0 24l6.385-1.673A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.003-1.37l-.36-.214-3.718.976 1.003-3.636-.234-.373A9.818 9.818 0 1112 21.818z" />
          </svg>
          Reclamar envío gratis →
        </a>

        <button
          onClick={() => setShow(false)}
          className="mt-3 text-xs text-gray-400 hover:text-gray-600 underline"
        >
          No gracias, pago el envío normal
        </button>
      </div>
    </div>
  )
}
