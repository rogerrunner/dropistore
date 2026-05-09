const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'DropisStore'
const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573024778910'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-sm mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <p className="text-white font-bold text-lg mb-2">{SITE_NAME}</p>
          <p className="text-xs leading-relaxed">
            Tienda colombiana con los mejores productos. Pago contra entrega disponible.
            Envío a todo el país.
          </p>
        </div>

        <div>
          <p className="text-white font-semibold mb-3">Atención al cliente</p>
          <ul className="space-y-2 text-xs">
            <li>
              <a
                href={`https://wa.me/${WA}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand-400 transition-colors"
              >
                📱 WhatsApp +57 {WA.slice(2)}
              </a>
            </li>
            <li>Lun–Sáb: 8 am – 8 pm</li>
            <li>Respuesta en menos de 2 horas</li>
          </ul>
        </div>

        <div>
          <p className="text-white font-semibold mb-3">Garantías</p>
          <ul className="space-y-2 text-xs">
            <li>✅ Envío gratis en compras +$99.000</li>
            <li>✅ Devolución en 15 días</li>
            <li>✅ Pago seguro (PSE / Efecty / Tarjeta)</li>
            <li>✅ Seguimiento de pedido en tiempo real</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 text-center py-4 text-xs">
        © {new Date().getFullYear()} {SITE_NAME}. Todos los derechos reservados.
      </div>
    </footer>
  )
}
