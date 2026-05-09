export default function TrustBadges() {
  const badges = [
    { icon: '🚚', text: 'Envío gratis +$99k' },
    { icon: '🔒', text: 'Pago 100% seguro' },
    { icon: '↩️', text: 'Devolución 15 días' },
    { icon: '⚡', text: 'Entrega 2–5 días' },
    { icon: '💬', text: 'Soporte WhatsApp' },
  ]
  return (
    <div className="trust-strip">
      {badges.map((b) => (
        <span key={b.text} className="flex items-center gap-1">
          <span>{b.icon}</span>
          <span>{b.text}</span>
        </span>
      ))}
    </div>
  )
}
