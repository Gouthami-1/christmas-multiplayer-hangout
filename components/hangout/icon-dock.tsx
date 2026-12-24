'use client'

import { CakeSlice, Disc3, Music, Music2, ShoppingBag, Volume2, VolumeX, Gift } from 'lucide-react'
import { cn } from '@/lib/utils'

type DockButton = {
  key: string
  label: string
  icon: React.ReactNode
  active?: boolean
  onClick: () => void
}

export function IconDock({
  party,
  music,
  sfx,
  disabled,
  onShop,
  onBake,
  onParty,
  onMusic,
  onSfx,
  onWish,
}: {
  party: boolean
  music: boolean
  sfx: boolean
  disabled: boolean
  onShop: () => void
  onBake: () => void
  onParty: () => void
  onMusic: () => void
  onSfx: () => void
  onWish: () => void
}) {
  const buttons: DockButton[] = [
    { key: 'wish', label: 'Make a Christmas wish', icon: <Gift className="size-7" />, onClick: onWish },
    { key: 'shop', label: 'Open the Holiday Decor Boutique', icon: <ShoppingBag className="size-6" />, onClick: onShop },
    { key: 'bake', label: 'Bake a plum cake', icon: <CakeSlice className="size-6" />, onClick: onBake },
    { key: 'party', label: party ? 'Turn off Party Mode' : 'Turn on Party Mode', icon: <Disc3 className={cn('size-6', party && 'animate-spin [animation-duration:3s]')} />, active: party, onClick: onParty },
    { key: 'music', label: music ? 'Turn music off' : 'Turn music on', icon: music ? <Music2 className="size-6" /> : <Music className="size-6" />, active: music, onClick: onMusic },
    { key: 'sfx', label: sfx ? 'Mute sound effects' : 'Unmute sound effects', icon: sfx ? <Volume2 className="size-6" /> : <VolumeX className="size-6" />, active: sfx, onClick: onSfx },
  ]

  return (
    <nav aria-label="Room controls" className="pointer-events-auto flex flex-col gap-2.5">
      {buttons.map((b) => {
        const gameAction = b.key === 'shop' || b.key === 'bake' || b.key === 'party'
        return (
          <button
            key={b.key}
            type="button"
            onClick={b.onClick}
            disabled={gameAction && disabled}
            aria-label={b.label}
            aria-pressed={b.active}
            title={b.label}
            className={cn(
              'flex size-14 items-center justify-center rounded-full border-2 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 active:scale-90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              b.active
                ? 'border-primary bg-gradient-to-br from-rose-400 to-emerald-500 text-white'
                : b.key === 'wish' ? 'border-pink-300 bg-pink-100 text-pink-600 hover:bg-pink-200' : b.key === 'shop' ? 'border-amber-300 bg-amber-100 text-amber-700 hover:bg-amber-200' : b.key === 'bake' ? 'border-orange-300 bg-orange-100 text-orange-700 hover:bg-orange-200' : b.key === 'party' ? 'border-purple-300 bg-purple-100 text-purple-700 hover:bg-purple-200' : 'border-sky-300 bg-sky-100 text-sky-700 hover:bg-sky-200',
            )}
          >
            <span aria-hidden="true">{b.icon}</span>
          </button>
        )
      })}
    </nav>
  )
}
