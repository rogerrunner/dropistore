import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: '¡Gracias por tu compra! | DropisStore',
  robots: { index: false, follow: false },
}

export default function GraciasPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">¡Gracias por tu compra!</h1>
        <p className="text-gray-600 mb-6">
          Tu pago fue procesado. En breve recibirás confirmación por WhatsApp o email
          con los detalles de tu pedido y el seguimiento.
        </p>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-sm text-green-800">
          ¿Tienes alguna pregunta? Escríbenos al{' '}
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
            className="font-semibold underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          .
        </div>
        <Link
          href="/productos"
          className="inline-block bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}
