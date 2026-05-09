import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl mb-4">😕</p>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Página no encontrada</h2>
      <p className="text-gray-500 mb-6">El producto o página que buscas ya no existe o fue movido.</p>
      <Link
        href="/productos"
        className="bg-brand-500 hover:bg-brand-600 text-white font-semibold px-6 py-2.5 rounded-full transition-colors"
      >
        Ver catálogo →
      </Link>
    </div>
  )
}
