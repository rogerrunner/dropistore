'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { Product } from '@/types/product'
import { formatCOP } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'

interface Props {
  /** Si se pasa products[], filtra inline; si no, redirige a /productos?q=QUERY */
  products?: Product[]
  placeholder?: string
  inline?: boolean
}

function debounce<T extends (...args: Parameters<T>) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export default function SearchBar({
  products,
  placeholder = 'Buscar productos…',
  inline = false,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams?.get('q') ?? '')
  const [results, setResults] = useState<Product[]>([])
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Filtro local con debounce
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filterLocal = useCallback(
    debounce((q: string) => {
      if (!products || q.trim().length < 2) {
        setResults([])
        setOpen(false)
        return
      }
      const q2 = q.toLowerCase()
      const found = products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q2) ||
            p.category.toLowerCase().includes(q2) ||
            p.tags.some((t) => t.toLowerCase().includes(q2))
        )
        .slice(0, 6)
      setResults(found)
      setOpen(found.length > 0)
    }, 300),
    [products]
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (inline && products) {
      filterLocal(val)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setOpen(false)
    if (inline && products) {
      filterLocal(query)
    } else {
      router.push(`/productos?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <form onSubmit={handleSubmit} role="search" className="flex items-center">
        <div className="relative flex-1">
          {/* Lupa */}
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              />
            </svg>
          </span>
          <input
            type="search"
            value={query}
            onChange={handleChange}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder={placeholder}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition"
            aria-label="Buscar productos"
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          className="ml-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition"
        >
          Buscar
        </button>
      </form>

      {/* Dropdown de sugerencias (inline mode) */}
      {open && results.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/productos/${p.slug}`}
              onClick={() => { setOpen(false); setQuery('') }}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
            >
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {p.images[0] && (
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                <p className="text-xs text-green-600 font-semibold">{formatCOP(p.price)} COP</p>
              </div>
            </Link>
          ))}
          <div className="px-4 py-2 bg-gray-50 text-xs text-gray-400 text-center">
            {results.length} resultado{results.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}
    </div>
  )
}
