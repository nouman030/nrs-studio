'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  text: string
  className?: string
}

export function TaglineReveal({ text, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [revealedCount, setRevealedCount] = useState(0)
  const words = text.trim().split(/\s+/)

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setRevealedCount(words.length)
      return
    }

    const node = containerRef.current
    if (!node) return

    let frameId = 0
    let active = false

    const updateProgress = () => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const viewportH = window.innerHeight || 900
      const start = viewportH * 0.85
      const end = viewportH * 0.25
      const raw = (start - rect.top) / Math.max(1, start - end)
      const clamped = Math.max(0, Math.min(1, raw))
      const nextCount = Math.round(clamped * words.length)
      setRevealedCount((prev) => (prev === nextCount ? prev : nextCount))
      if (active && clamped < 1) {
        frameId = requestAnimationFrame(updateProgress)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry?.isIntersecting) {
          active = true
          updateProgress()
        } else {
          active = false
          cancelAnimationFrame(frameId)
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    )

    observer.observe(node)
    return () => {
      active = false
      cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [words.length])

  return (
    <div ref={containerRef} className={cn('mx-auto max-w-[680px]', className)}>
      <p className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
        {words.map((word, index) => {
          const isLit = index < revealedCount
          return (
            <span
              key={`${word}-${index}`}
              className={cn(
                'inline-block mr-[0.26em] last:mr-0 transition-opacity duration-500 ease-atelier',
                isLit ? 'opacity-100 text-foreground' : 'opacity-35 text-foreground'
              )}
            >
              {word}
            </span>
          )
        })}
      </p>
    </div>
  )
}
