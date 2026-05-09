'use client'
import { useEffect, useState } from 'react'
import { seededViewers } from '@/lib/utils'

interface Props { productId: number }

export default function UrgencyBadge({ productId }: Props) {
  const base = seededViewers(productId)
  const [viewers, setViewers] = useState(base)

  useEffect(() => {
    const interval = setInterval(() => {
      setViewers((v) => {
        const delta = Math.random() > 0.5 ? 1 : -1
        const next = v + delta
        return Math.max(5, Math.min(base + 15, next))
      })
    }, 8_000)
    return () => clearInterval(interval)
  }, [base])

  return (
    <span className="urgency-badge">
      👁 {viewers} personas mirando esto ahora
    </span>
  )
}
