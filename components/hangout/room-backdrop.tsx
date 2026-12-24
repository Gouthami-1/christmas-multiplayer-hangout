import { ItemArt } from './item-art'

const SNOW = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 0.73) % 6,
  duration: 6 + ((i * 13) % 5),
  size: 3 + ((i * 7) % 4),
}))

const LIGHTS = Array.from({ length: 18 }, (_, i) => i)

export function RoomBackdrop({ party }: { party: boolean }) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="wall absolute inset-x-0 top-0 h-[60%]" />
      <div className="floor absolute inset-x-0 bottom-0 h-[40%]" />
      <div className="absolute inset-x-0 top-[59%] h-[1.6%] border-y-2 border-foreground/25 bg-wood-light" />

      <div className="absolute left-1/2 top-[7%] h-[34%] w-[min(calc(var(--u)*34),40%)] -translate-x-1/2 rounded-t-[999px] border-[3px] border-foreground/70 bg-wood-light p-[1.2%]">
        <div className="window-glass relative h-full w-full overflow-hidden rounded-t-[999px] border-2 border-foreground/50">
          {SNOW.map((s, i) => (
            <span
              key={i}
              className="snowflake absolute top-0 rounded-full bg-card"
              style={{
                left: `${s.left}%`,
                width: s.size,
                height: s.size,
                animationDelay: `${s.delay}s`,
                animationDuration: `${s.duration}s`,
              }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-[16%] rounded-t-[50%] bg-card/90" />
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-foreground/50" />
          <div className="absolute inset-x-0 top-[55%] h-[3px] bg-foreground/50" />
          <div className="frost absolute inset-0" />
        </div>
        <div className="absolute -bottom-[6%] -left-[4%] h-[7%] w-[108%] rounded-md border-2 border-foreground/60 bg-wood" />
      </div>

      <div
        data-anchor="shelf"
        className="absolute right-[3%] top-[30%] flex w-[min(calc(var(--u)*17),24%)] flex-col items-center"
      >
        <span className="mb-1 rounded-full border-2 border-foreground/60 bg-card px-2 font-heading text-[clamp(12px,1.8vw,18px)] leading-relaxed text-foreground">
          Boutique
        </span>
        <div className="flex w-full items-end justify-around px-[6%]">
          <ItemArt itemId="bauble-red" className="w-[26%]" />
          <ItemArt itemId="gift-pink" className="w-[30%]" />
          <ItemArt itemId="star" className="w-[26%]" />
        </div>
        <div className="h-[clamp(6px,1vh,10px)] w-full rounded-sm border-2 border-foreground/70 bg-wood" />
        <div className="mt-[10%] flex w-full items-end justify-around px-[6%]">
          <ItemArt itemId="candy-cane" className="w-[24%]" />
          <ItemArt itemId="mystery" className="w-[30%]" />
          <ItemArt itemId="snowflake" className="w-[24%]" />
        </div>
        <div className="h-[clamp(6px,1vh,10px)] w-full rounded-sm border-2 border-foreground/70 bg-wood" />
      </div>

      <div className="absolute left-[4%] top-[5%] z-10 flex gap-2 text-xl" aria-hidden="true">{['✨','💡','🌟','💡','✨','💡','🌟'].map((x,i)=><span key={i} className="fairy-bulb">{x}</span>)}</div>
      <div className="absolute bottom-[12%] right-[4%] z-10 h-[25%] w-[18%] rounded-t-2xl border-[5px] border-amber-900 bg-amber-800 shadow-xl">
        <div className="absolute inset-x-[12%] bottom-0 h-[78%] rounded-t-full bg-gradient-to-t from-orange-500 via-amber-300 to-transparent fireplace-flame" />
        <div className="absolute -top-3 left-1/2 h-3 w-[120%] -translate-x-1/2 rounded-full bg-amber-950" />
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 text-2xl">🧦</span>
      </div>

      <div className="rug absolute left-[58%] top-[86%] h-[14%] w-[min(calc(var(--u)*52),72%)] -translate-x-1/2 -translate-y-1/2 rounded-[50%]" />

      {party && (
        <>
          <div className="party-glow pointer-events-none absolute inset-0" />
          <svg viewBox="0 0 1000 80" preserveAspectRatio="none" className="absolute inset-x-0 top-[1%] h-[9%] w-full">
            <path d="M0 10 Q250 70 500 20 Q750 70 1000 10" fill="none" stroke="#3d2a24" strokeWidth="2.5" />
          </svg>
          <div className="absolute inset-x-0 top-[1%] h-[9%]">
            {LIGHTS.map((i) => {
              const t = i / (LIGHTS.length - 1)
              const local = t < 0.5 ? t * 2 : (t - 0.5) * 2
              const sag = Math.sin(local * Math.PI) * 0.52
              return (
                <span
                  key={i}
                  className="fairy-bulb absolute size-3 -translate-x-1/2 rounded-full"
                  style={{
                    left: `${t * 100}%`,
                    top: `${(0.12 + sag) * 100}%`,
                    background: i % 3 === 0 ? '#f2a6b3' : '#f5c95b',
                    animationDelay: `${(i % 5) * 0.4}s`,
                  }}
                />
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
