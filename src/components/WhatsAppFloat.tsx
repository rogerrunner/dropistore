'use client'
import { useEffect, useState } from 'react'

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

export default function WhatsAppFloat() {
  const [visible, setVisible] = useState(false)

  // Mostrar tras 2 segundos para no molestar al cargar
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2000)
    return () => clearTimeout(timer)
  }, [])

  const waUrl = `https://wa.me/${WA}?text=${encodeURIComponent(
    'Hola, tengo una pregunta sobre sus productos 😊'
  )}`

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatea con nosotros por WhatsApp"
      className={`fixed bottom-6 right-5 z-[90] flex items-center justify-center w-14 h-14 rounded-full bg-green-500 shadow-lg transition-all duration-500 ${
        visible
          ? 'opacity-100 scale-100 translate-y-0'
          : 'opacity-0 scale-75 translate-y-4 pointer-events-none'
      }`}
    >
      {/* Anillo de pulso */}
      <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-40" />
      {/* Segundo anillo más lento */}
      <span
        className="absolute inset-0 rounded-full bg-green-400 opacity-20"
        style={{ animation: 'ping 2.5s cubic-bezier(0,0,0.2,1) infinite' }}
      />

      {/* Ícono WhatsApp */}
      <svg
        viewBox="0 0 24 24"
        className="w-7 h-7 fill-white relative z-10"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.073.528 4.034 1.456 5.748L0 24l6.385-1.673A11.944 11.944 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.003-1.37l-.36-.214-3.718.976 1.003-3.636-.234-.373A9.818 9.818 0 1112 21.818z" />
      </svg>

      {/* Tooltip (solo desktop) */}
      <span className="hidden md:block absolute right-16 bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none">
        ¿Necesitas ayuda?
      </span>
    </a>
  )
}
