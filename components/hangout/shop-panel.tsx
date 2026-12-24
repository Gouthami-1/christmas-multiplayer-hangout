'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES, ITEMS, type CategoryId, type DecorItem } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'
import { ItemArt } from './item-art'

export function ShopPanel({
  open,
  onClose,
  onBuy,
}: {
  open: boolean
  onClose: () => void
  onBuy: (item: DecorItem) => void
}) {
  const [category, setCategory] = useState<CategoryId>('ornaments')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <section
      role="dialog"
      aria-label="Holiday Decor Boutique"
      className="panel-in pointer-events-auto absolute inset-x-3 bottom-3 z-[2000] flex max-h-[62dvh] flex-col gap-3 rounded-3xl border-2 border-foreground/15 bg-card p-4 shadow-xl sm:inset-x-auto sm:right-20 sm:bottom-auto sm:top-4 sm:w-96"
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-2xl leading-none text-foreground">Holiday Decor Boutique</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Pick something and your doll will fetch it in her basket.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the boutique"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <div role="tablist" aria-label="Categories" className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary',
              category === c.id ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/70',
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-3 gap-2 overflow-y-auto" role="tabpanel">
        {ITEMS.filter((i) => i.category === category).map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onBuy(item)}
              className="group flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-foreground/10 bg-background p-2 transition-all hover:-translate-y-0.5 hover:border-accent active:scale-95 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ItemArt itemId={item.id} className="size-14 transition-transform group-hover:rotate-6" />
              <span className="text-center text-xs font-semibold leading-tight text-foreground">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
