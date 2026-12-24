'use client'

import { useRef } from 'react'
import { Check, X } from 'lucide-react'
import type { BakeView } from '@/liveblocks.config'
import { INGREDIENTS } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'

const STEPS = ['Add ingredients', 'Mix batter', 'Into the oven', 'Serve & giggle']

const stepIndex = (phase: BakeView['phase']) => {
  if (phase === 'ingredients' || phase === 'idle') return 0
  if (phase === 'mix') return 1
  if (phase === 'oven' || phase === 'baking') return 2
  return 3
}

export function BakePanel({
  bake,
  secondsLeft,
  busy,
  onClose,
  onIngredient,
  onStirStart,
  onStirEnd,
  onStirNudge,
  onToOven,
  onTakeOut,
  onEat,
  onReset,
}: {
  bake: BakeView
  secondsLeft: number
  busy: boolean
  onClose: () => void
  onIngredient: (id: string) => void
  onStirStart: () => void
  onStirEnd: () => void
  onStirNudge: () => void
  onToOven: () => void
  onTakeOut: () => void
  onEat: () => void
  onReset: () => void
}) {
  const current = stepIndex(bake.phase)
  const lastMove = useRef(0)

  return (
    <section
      aria-label="Plum cake baking"
      className="panel-in pointer-events-auto absolute inset-x-3 bottom-3 z-[2000] flex flex-col gap-3 rounded-3xl border-2 border-foreground/15 bg-card p-4 shadow-xl sm:left-1/2 sm:right-auto sm:w-[26rem] sm:-translate-x-1/2"
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-2xl leading-none text-foreground">Plum Cake Counter</h2>
          <ol className="mt-2 flex flex-wrap gap-1.5" aria-label="Baking steps">
            {STEPS.map((s, i) => (
              <li
                key={s}
                aria-current={i === current ? 'step' : undefined}
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-bold',
                  i < current && 'bg-primary/15 text-primary',
                  i === current && 'bg-accent text-accent-foreground',
                  i > current && 'bg-secondary text-muted-foreground',
                )}
              >
                {s}
              </li>
            ))}
          </ol>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the baking panel"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      {(bake.phase === 'ingredients' || bake.phase === 'idle') && (
        <div className="flex flex-col gap-2">
          <p className="text-sm leading-relaxed text-muted-foreground">Tap each ingredient to pour it into the bowl.</p>
          <div className="grid grid-cols-2 gap-2">
            {INGREDIENTS.map((ing) => {
              const added = bake.ingredients.includes(ing.id)
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={added || busy}
                  onClick={() => onIngredient(ing.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border-2 p-2.5 text-left text-sm font-semibold transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-primary',
                    added ? 'border-primary/40 bg-primary/10 text-primary' : 'border-foreground/10 bg-background text-foreground hover:border-accent',
                    busy && !added && 'opacity-60',
                  )}
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-foreground/60"
                    style={{ background: ing.color }}
                    aria-hidden="true"
                  >
                    {added && <Check className="size-4 text-foreground" />}
                  </span>
                  {ing.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {bake.phase === 'mix' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Press and hold (or swipe around) the bowl to stir until smooth.
          </p>
          <button
            type="button"
            className="stir-pad relative flex h-28 touch-none select-none items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-accent bg-background font-heading text-2xl text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              onStirStart()
            }}
            onPointerUp={onStirEnd}
            onPointerCancel={onStirEnd}
            onPointerLeave={onStirEnd}
            onPointerMove={(e) => {
              if (e.buttons === 0) return
              const now = performance.now()
              if (now - lastMove.current > 90) {
                lastMove.current = now
                onStirNudge()
              }
            }}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                onStirNudge()
              }
            }}
          >
            <span
              className="absolute inset-y-0 left-0 bg-[#8a4b3a]/20 transition-[width]"
              style={{ width: `${bake.mix}%` }}
              aria-hidden="true"
            />
            <span className="relative">{bake.mix < 100 ? `Stir! ${Math.round(bake.mix)}%` : 'Smooth!'}</span>
          </button>
        </div>
      )}

      {bake.phase === 'oven' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm leading-relaxed text-muted-foreground">
            The batter is silky. Tap it to pour it into the tin and slide it into the oven.
          </p>
          <ActionButton disabled={busy} onClick={onToOven}>
            Tap the batter
          </ActionButton>
        </div>
      )}

      {bake.phase === 'baking' && (
        <div className="flex items-center gap-3 rounded-2xl bg-background p-3">
          <span className="oven-glow size-10 shrink-0 rounded-full bg-[#f5a34c]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground" aria-live="polite">
            Baking with a warm glow… <strong className="tabular-nums">{secondsLeft}s</strong> until the ding.
          </p>
        </div>
      )}

      {bake.phase === 'done' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm leading-relaxed text-muted-foreground">Ding! Tap the oven to take the plum cake out.</p>
          <ActionButton disabled={busy} onClick={onTakeOut}>
            Tap the oven
          </ActionButton>
        </div>
      )}

      {bake.phase === 'served' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {bake.bites < 3 ? 'Warm plum cake on a plate. Time for a bite together!' : 'All gone! That was delicious.'}
          </p>
          {bake.bites < 3 ? (
            <ActionButton disabled={busy} onClick={onEat}>
              Eat Cake ({3 - bake.bites} {3 - bake.bites === 1 ? 'bite' : 'bites'} left)
            </ActionButton>
          ) : (
            <ActionButton onClick={onReset}>Bake another</ActionButton>
          )}
        </div>
      )}
    </section>
  )
}

function ActionButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-2xl bg-accent px-4 py-3 font-heading text-xl text-accent-foreground shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {children}
    </button>
  )
}
