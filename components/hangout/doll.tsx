import type { DollAction, DollId } from '@/liveblocks.config'
import { ItemShapes } from './item-art'

const INK = '#2a1a15'

type Palette = {
  skin: string
  hair: string
  hairShine: string
  sweater: string
  sweaterShade: string
  scarf: string
  scarfStripe: string
  skirt: string
  skirtShade: string
  tights: string
  boots: string
  lips: string
}

const PALETTES: Record<DollId, Palette> = {
  1: {
    skin: '#e8b48e',
    hair: '#e7bd55',
    hairShine: '#fff0a6',
    sweater: '#d6707d',
    sweaterShade: '#b9566a',
    scarf: '#f7d2d8',
    scarfStripe: '#f7d2d8',
    skirt: '#f1e3c6',
    skirtShade: '#d8c39c',
    tights: '#7a4f45',
    boots: '#6b4436',
    lips: '#d46a78',
  },
  2: {
    skin: '#e1ac84',
    hair: '#1c1311',
    hairShine: '#4d3530',
    sweater: '#6f9a55',
    sweaterShade: '#557d40',
    scarf: '#c9a27a',
    scarfStripe: '#b5645c',
    skirt: '#8a5a44',
    skirtShade: '#6c4232',
    tights: '#3d2b26',
    boots: '#3b2a24',
    lips: '#c9606c',
  },
}

const HAPPY_ACTIONS: DollAction[] = ['happy', 'eat', 'dance', 'twirl', 'pickup']

function CurlyBackHair({ p }: { p: Palette }) {
  const curls: [number, number, number][] = [
    [100, 46, 30], [68, 52, 26], [132, 52, 26], [44, 72, 24], [156, 72, 24],
    [32, 100, 24], [168, 100, 24], [28, 130, 24], [172, 130, 24], [30, 160, 23],
    [170, 160, 23], [36, 190, 22], [164, 190, 22], [44, 216, 20], [156, 216, 20],
    [54, 238, 17], [146, 238, 17],
  ]
  return (
    <g>
      <ellipse cx="100" cy="128" rx="70" ry="86" fill={p.hair} />
      {curls.map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill={p.hair} />
          <path
            d={`M${cx - r * 0.5} ${cy - r * 0.1} a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.6} ${r * 0.45}`}
            fill="none"
            stroke={p.hairShine}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

function CurlyFrontHair({ p }: { p: Palette }) {
  const curls: [number, number, number][] = [
    [64, 64, 17], [86, 55, 17], [114, 55, 17], [136, 64, 17], [48, 84, 14], [152, 84, 14], [100, 50, 14],
  ]
  return (
    <g>
      {curls.map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill={p.hair} />
          <path
            d={`M${cx - r * 0.45} ${cy} a${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.5} ${r * 0.4}`}
            fill="none"
            stroke={p.hairShine}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
      <g fill="none" stroke={p.hair} strokeWidth="2.5" strokeLinecap="round">
        <path d="M150 46 q14 -10 10 -22 q-6 -6 -11 0 q-2 6 4 6" />
        <path d="M44 60 q-14 -4 -16 -16 q2 -7 8 -4" />
        <path d="M40 180 q-14 8 -10 22 q6 4 9 -2" />
        <path d="M166 200 q12 6 10 18" />
      </g>
    </g>
  )
}

function SleekBackHair({ p }: { p: Palette }) {
  return (
    <path
      d="M36 104 C34 36 166 36 164 104 L172 286 Q152 302 132 288 L128 206 L72 206 L68 288 Q48 302 28 286 Z"
      fill={p.hair}
    />
  )
}

function SleekFrontHair({ p }: { p: Palette }) {
  return (
    <g>
      <path
        d="M38 124 C34 48 166 48 162 124 C158 108 152 98 147 92 L141 103 L133 89 L123 101 L113 87 L102 99 L91 87 L80 100 L70 89 L62 103 L55 94 C48 104 42 112 38 124 Z"
        fill={p.hair}
      />
      <path d="M38 112 C32 160 38 206 56 232 C52 196 50 152 56 112 Z" fill={p.hair} />
      <path d="M162 112 C168 160 162 206 144 232 C148 196 150 152 144 112 Z" fill={p.hair} />
      <g fill="none" stroke={p.hairShine} strokeWidth="2.4" strokeLinecap="round">
        <path d="M62 66 Q84 54 108 58" />
        <path d="M44 132 Q42 172 52 206" />
        <path d="M156 132 Q158 172 148 206" />
      </g>
      <g fill="none" stroke={p.hair} strokeWidth="2.5" strokeLinecap="round">
        <path d="M104 50 q-6 -16 6 -20 q10 0 6 10 q-4 3 -6 -1" />
        <path d="M150 230 q8 10 4 22" />
        <path d="M50 230 q-10 8 -8 20" />
      </g>
    </g>
  )
}

function Eye({ cx, glance }: { cx: number; glance: number }) {
  return (
    <g>
      <g className="doll-blink" style={{ transformOrigin: `${cx}px 121px` }}>
        <ellipse cx={cx} cy="121" rx="15" ry="16.5" fill="#fffaf5" stroke={INK} strokeWidth="1.2" />
        <circle cx={cx + glance} cy="123" r="11.5" fill="#4a2a1f" />
        <circle cx={cx + glance} cy="123" r="5.5" fill="#120a08" />
        <circle cx={cx + glance - 4} cy="117" r="3.4" fill="#fff" />
        <circle cx={cx + glance + 3} cy="128" r="1.6" fill="#fff" opacity="0.8" />
      </g>
      <path
        d={`M${cx - 17} ${117} Q${cx} ${99} ${cx + 17} ${115}`}
        fill="none"
        stroke={INK}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d={`M${cx + 14} ${110} l6 -5 M${cx + 9} ${106} l4 -6 M${cx - 15} ${112} l-5 -4`}
        stroke={INK}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>
  )
}

export function Doll({
  variant,
  action,
  holding,
  basket,
  label,
}: {
  variant: DollId
  action: DollAction
  holding: string | null
  basket: boolean
  label: string
}) {
  const p = PALETTES[variant]
  const happy = HAPPY_ACTIONS.includes(action)
  const carrying = action === 'carry'
  const reaching = action === 'reach'
  const glance = variant === 1 ? 4 : -4

  const rightArm = (
    <g className="arm-r">
      <path d="M134 188 Q142 228 141 262 L126 262 Q124 228 120 198 Z" fill={p.sweater} stroke={INK} strokeWidth="1.6" />
      <path d="M128 210 Q132 236 132 256" stroke={p.sweaterShade} strokeWidth="1.5" fill="none" />
      <rect x="124" y="254" width="19" height="11" rx="4" fill={p.sweaterShade} stroke={INK} strokeWidth="1.4" />
      <circle cx="133" cy="273" r="8" fill={p.skin} stroke={INK} strokeWidth="1.4" />
      <path d="M126 266 L140 266" stroke="#e2b84f" strokeWidth="2.4" strokeLinecap="round" />
      {holding && reaching && (
        <svg x="119" y="270" width="30" height="30" viewBox="0 0 100 100">
          <ItemShapes itemId={holding} />
        </svg>
      )}
      {action === 'stir' && <path d="M133 276 L120 330" stroke="#a7794f" strokeWidth="5" strokeLinecap="round" />}
      {action === 'eat' && <path d="M126 270 l14 -8 l2 10 z" fill="#8a4b3a" stroke={INK} strokeWidth="1.2" />}
    </g>
  )

  return (
    <div className="doll" data-action={action} role="img" aria-label={label}>
      <svg viewBox="0 0 200 400" className="doll-svg h-full w-full overflow-visible">
        <ellipse cx="100" cy="394" rx="44" ry="7" fill="#5a3a2a" opacity="0.18" />
        {variant === 1 ? <g><path d="M38 116 C30 54 58 35 100 35 C145 35 170 61 162 120 L154 151 Q143 166 132 151 L126 112 Q100 126 74 112 L67 153 Q48 166 40 146 Z" fill={p.hair}/><path d="M48 78 Q70 37 111 47" fill="none" stroke={p.hairShine} strokeWidth="5" strokeLinecap="round"/><path d="M144 80 Q157 100 145 124" fill="none" stroke={p.hairShine} strokeWidth="4" strokeLinecap="round"/></g> : <SleekBackHair p={p} />}

        <g className="leg-l">
          <rect x="82" y="306" width="12" height="62" rx="5" fill={p.tights} />
          <path d="M79 360 L95 360 L96 386 Q96 394 88 394 L72 394 Q68 390 74 384 L79 380 Z" fill={p.boots} stroke={INK} strokeWidth="1.4" />
        </g>
        <g className="leg-r">
          <rect x="106" y="306" width="12" height="62" rx="5" fill={p.tights} />
          <path d="M121 360 L105 360 L104 386 Q104 394 112 394 L128 394 Q132 390 126 384 L121 380 Z" fill={p.boots} stroke={INK} strokeWidth="1.4" />
        </g>

        <path d="M76 256 L124 256 L142 314 Q100 322 58 314 Z" fill={p.skirt} stroke={INK} strokeWidth="1.6" />
        {[70, 82, 94, 106, 118, 130].map((x, i) => (
          <path key={x} d={`M${84 + i * 6.4} 258 L${x} 316`} stroke={p.skirtShade} strokeWidth="1.6" />
        ))}

        <rect x="92" y="166" width="16" height="22" fill={p.skin} />
        <path d="M70 186 Q100 176 130 186 L136 202 L124 266 L76 266 L64 202 Z" fill={p.sweater} stroke={INK} strokeWidth="1.6" />
        {[84, 92, 100, 108, 116].map((x) => (
          <path key={x} d={`M${x} 200 L${x} 260`} stroke={p.sweaterShade} strokeWidth="1.3" opacity="0.8" />
        ))}
        <rect x="74" y="256" width="52" height="10" rx="3" fill={p.sweaterShade} stroke={INK} strokeWidth="1.3" />

        <path d="M78 178 Q100 196 122 178 L124 194 Q100 210 76 194 Z" fill={p.scarf} stroke={INK} strokeWidth="1.5" />
        <path d="M106 196 L120 196 L124 252 L108 254 Z" fill={p.scarf} stroke={INK} strokeWidth="1.5" />
        {variant === 2 && (
          <g stroke={p.scarfStripe} strokeWidth="2.4">
            <path d="M107 214 L121 213" />
            <path d="M108 230 L122 229" />
            <path d="M84 188 L116 188" strokeWidth="1.8" />
          </g>
        )}
        <path d="M108 254 l2 6 M113 254 l1 6 M118 253 l2 6" stroke={INK} strokeWidth="1.2" />

        <g className="arm-l">
          <path d="M66 188 Q58 228 59 262 L74 262 Q76 228 80 198 Z" fill={p.sweater} stroke={INK} strokeWidth="1.6" />
          <path d="M72 210 Q68 236 68 256" stroke={p.sweaterShade} strokeWidth="1.5" fill="none" />
          <rect x="57" y="254" width="19" height="11" rx="4" fill={p.sweaterShade} stroke={INK} strokeWidth="1.4" />
          <circle cx="67" cy="273" r="8" fill={p.skin} stroke={INK} strokeWidth="1.4" />
          <path d="M60 266 L74 266" stroke="#e2b84f" strokeWidth="2.4" strokeLinecap="round" />
          {basket && !carrying && (
            <g>
              <path d="M52 284 Q67 256 82 284" fill="none" stroke="#a7794f" strokeWidth="3.5" />
              {holding && !reaching && (
                <svg x="54" y="266" width="26" height="26" viewBox="0 0 100 100">
                  <ItemShapes itemId={holding} />
                </svg>
              )}
              <path d="M48 284 L86 284 L80 310 Q67 314 54 310 Z" fill="#c89b62" stroke={INK} strokeWidth="1.5" />
              <path d="M51 293 L83 293 M53 302 L81 302 M60 285 L61 311 M67 285 L67 312 M74 285 L73 311" stroke="#a7794f" strokeWidth="1.4" />
            </g>
          )}
        </g>

        {action !== 'eat' && rightArm}

        <path d="M40 112 C40 58 160 58 160 112 C160 150 132 178 100 178 C68 178 40 150 40 112 Z" fill={p.skin} stroke={INK} strokeWidth="1.6" />
        <ellipse cx="64" cy="142" rx="12" ry="7.5" fill="#f08a95" opacity="0.5" />
        <ellipse cx="136" cy="142" rx="12" ry="7.5" fill="#f08a95" opacity="0.5" />
        <path d="M66 96 Q78 90 90 95" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M110 95 Q122 90 134 96" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        <Eye cx={78} glance={glance} />
        <Eye cx={122} glance={glance} />
        <path d="M99 136 q3 3 -1 5" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {happy ? (
          <path d="M89 150 Q100 164 111 150 Q100 155 89 150 Z" fill={p.lips} stroke={INK} strokeWidth="1.2" />
        ) : (
          <path d="M92 152 Q100 147 108 152 Q100 159 92 152 Z" fill={p.lips} stroke={INK} strokeWidth="1" />
        )}

        {variant === 1 ? <path d="M38 119 C34 56 64 43 100 43 C139 43 164 62 162 119 Q145 101 133 108 Q111 120 99 105 Q76 122 57 106 Q46 108 38 119 Z" fill={p.hair}/> : <SleekFrontHair p={p} />}

        {variant === 1 ? (
          <g fill="none" stroke="#e2b84f" strokeWidth="2.4">
            <circle cx="42" cy="140" r="4" />
            <circle cx="158" cy="140" r="4" />
          </g>
        ) : (
          <g stroke="#e2b84f" strokeWidth="1.6">
            <path d="M42 138 L40 164" />
            <circle cx="41" cy="150" r="1.8" fill="#e2b84f" />
            <path d="M37 166 l3 -4 l3 4 l-3 4 z" fill="#e2b84f" />
          </g>
        )}

        {action === 'eat' && rightArm}

        {carrying && holding && (
          <svg x="74" y="236" width="52" height="52" viewBox="0 0 100 100">
            <ItemShapes itemId={holding} />
          </svg>
        )}
        {carrying && holding === 'cake-tin' && (
          <g>
            <rect x="74" y="250" width="52" height="20" rx="4" fill="#b7b0a6" stroke={INK} strokeWidth="1.6" />
            <ellipse cx="100" cy="251" rx="24" ry="5" fill="#7a3f33" />
          </g>
        )}
        {carrying && holding === 'cake' && (
          <g>
            <ellipse cx="100" cy="268" rx="30" ry="6" fill="#fffaf5" stroke={INK} strokeWidth="1.4" />
            <path d="M78 248 Q100 240 122 248 L122 264 Q100 270 78 264 Z" fill="#7a3f33" stroke={INK} strokeWidth="1.4" />
            <path d="M78 248 Q100 240 122 248 Q118 256 110 252 Q100 258 92 252 Q84 256 78 248 Z" fill="#fff1dc" />
          </g>
        )}
      </svg>
    </div>
  )
}
