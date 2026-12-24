'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { shallow } from '@liveblocks/client'
import {
  useBroadcastEvent,
  useEventListener,
  useMutation,
  useMyPresence,
  useOthers,
  useSelf,
  useStatus,
  useStorage,
} from '@liveblocks/react/suspense'
import type { BakeState, DollAction, DollId, Ornament } from '@/liveblocks.config'
import { holidayAudio, type SfxName } from '@/lib/hangout/audio'
import { getItem, randomSurprise, type DecorItem } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'
import { BakePanel } from './bake-panel'
import { ChristmasTree } from './christmas-tree'
import { ConnectionPill } from './connection-pill'
import { Doll } from './doll'
import { IconDock } from './icon-dock'
import { Kitchen } from './kitchen'
import { RoomBackdrop } from './room-backdrop'
import { ShopPanel } from './shop-panel'

type Presence = Liveblocks['Presence']
type Steps = {
  walk: (x: number, y: number, action?: DollAction) => Promise<void>
  act: (action: DollAction, ms: number, patch?: Partial<Presence>) => Promise<void>
  set: (patch: Partial<Presence>) => void
  wait: (ms: number) => Promise<void>
}
type Reaction = { id: number; emoji: string; doll: DollId; dx: number; big: boolean }

const CANCELLED = Symbol('cancelled')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const SPAWN: Record<DollId, { x: number; y: number }> = { 1: { x: 30, y: 88 }, 2: { x: 84, y: 88 } }
const DANCE: Record<DollId, number> = { 1: 38, 2: 56 }
const BAKE_MS = 9000
const FLOOR_MIN = 70
const FLOOR_MAX = 95

let reactionSeq = 0

export function HangoutGame() {
  const [me, updateMe] = useMyPresence()
  const myConnection = useSelf((s) => s.connectionId)
  const others = useOthers(
    (list) => list.map((o) => ({ id: o.connectionId, ...o.presence })),
    shallow,
  )
  const status = useStatus()
  const ornaments = useStorage((root) => root.ornaments)
  const party = useStorage((root) => root.party)
  const bake = useStorage((root) => root.bake)
  const broadcast = useBroadcastEvent()

  const [shopOpen, setShopOpen] = useState(false)
  const [wishOpen, setWishOpen] = useState(false)
  const [wishGift, setWishGift] = useState('☕ Coffee mug')
  const [wishGifts, setWishGifts] = useState<string[]>([])
  const [bakeOpen, setBakeOpen] = useState(false)
  const [music, setMusic] = useState(false)
  const [sfx, setSfx] = useState(true)
  const [awaitingSpot, setAwaitingSpot] = useState(false)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [now, setNow] = useState(() => Date.now())

  const sceneRef = useRef<HTMLDivElement>(null)
  const runRef = useRef(0)
  const posRef = useRef({ x: me.x, y: me.y })
  const stirTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastWhisk = useRef(0)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const myDoll = me.doll
  const friend = others.find((o) => o.doll !== null && o.doll !== myDoll) ?? null
  const spectating = myDoll === null && others.filter((o) => o.doll !== null).length >= 2

  const play = useCallback((name: SfxName) => holidayAudio.play(name), [])

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  // Assign Player 1 / Player 2 dolls; the earlier connection wins a clash.
  const takenKey = others.map((o) => `${o.id}:${o.doll}`).join(',')
  useEffect(() => {
    const taken = others.filter((o) => o.doll !== null)
    if (me.doll !== null) {
      const clash = taken.some((o) => o.doll === me.doll && o.id < myConnection)
      if (!clash) return
    }
    const used = new Set(taken.map((o) => o.doll))
    const free = ([1, 2] as const).find((d) => !used.has(d)) ?? null
    if (free === me.doll) return
    if (free === null) {
      updateMe({ doll: null })
      return
    }
    const spawn = SPAWN[free]
    posRef.current = spawn
    updateMe({ doll: free, x: spawn.x, y: spawn.y, action: 'idle', walkMs: 0, holding: null, basket: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [takenKey, me.doll, myConnection, updateMe])

  // ---------- scene geometry ----------
  const anchor = useCallback((name: string) => {
    const scene = sceneRef.current
    const el = scene?.querySelector<HTMLElement>(`[data-anchor="${name}"]`)
    if (!scene || !el) return null
    const s = scene.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const left = ((r.left - s.left) / s.width) * 100
    const top = ((r.top - s.top) / s.height) * 100
    const width = (r.width / s.width) * 100
    const height = (r.height / s.height) * 100
    return { left, top, width, height, cx: left + width / 2, bottom: top + height }
  }, [])

  const bakeStand = useCallback(
    (doll: DollId) => {
      const top = anchor('counter-top')
      const counter = anchor('counter')
      if (!top || !counter) return { x: doll === 1 ? 14 : 30, y: 76 }
      return {
        x: top.left + top.width * (doll === 1 ? 0.25 : 0.78),
        y: clamp(counter.bottom + 8, FLOOR_MIN, FLOOR_MAX),
      }
    },
    [anchor],
  )

  const ovenStand = useCallback(() => {
    const oven = anchor('oven')
    const counter = anchor('counter')
    if (!oven || !counter) return { x: 10, y: 76 }
    return { x: oven.cx, y: clamp(counter.bottom + 8, FLOOR_MIN, FLOOR_MAX) }
  }, [anchor])

  const treeStand = useCallback(
    (spot: { x: number; y: number }) => {
      const tree = anchor('tree')
      if (!tree) return { x: 58, y: 90 }
      return {
        x: clamp(tree.left + spot.x * tree.width, 4, 96),
        y: clamp(tree.bottom + 4, FLOOR_MIN, FLOOR_MAX),
      }
    },
    [anchor],
  )

  // ---------- action runner for my doll ----------
  const cancelRun = useCallback(() => {
    runRef.current++
  }, [])

  const perform = useCallback(
    async (script: (s: Steps) => Promise<void>) => {
      const run = ++runRef.current
      const check = () => {
        if (runRef.current !== run) throw CANCELLED
      }
      const steps: Steps = {
        set: (patch) => {
          check()
          updateMe(patch)
        },
        wait: async (ms) => {
          await sleep(ms)
          check()
        },
        act: async (action, ms, patch) => {
          check()
          updateMe({ action, ...patch })
          await sleep(ms)
          check()
        },
        walk: async (x, y, action = 'walk') => {
          check()
          const scene = sceneRef.current
          const w = scene?.clientWidth ?? 1000
          const h = scene?.clientHeight ?? 800
          const u = Math.min(window.innerHeight / 100, (window.innerWidth * 1.25) / 100)
          const tx = clamp(x, 3, 97)
          const ty = clamp(y, FLOOR_MIN, FLOOR_MAX)
          const dxPx = ((tx - posRef.current.x) / 100) * w
          const dyPx = ((ty - posRef.current.y) / 100) * h
          const dist = Math.hypot(dxPx, dyPx)
          if (dist < 4) return
          const ms = clamp((dist / (u * 30 * 1.25)) * 1000, 350, 4200)
          const facing: 1 | -1 = Math.abs(dxPx) > 3 ? (dxPx < 0 ? -1 : 1) : (me.facing ?? 1)
          posRef.current = { x: tx, y: ty }
          updateMe({ x: tx, y: ty, walkMs: Math.round(ms), action, facing })
          const steps = Math.max(1, Math.floor(ms / 300))
          for (let i = 0; i < steps; i++) {
            await sleep(ms / steps)
            check()
            play('step')
          }
        },
      }
      try {
        await script(steps)
      } catch (err) {
        if (err !== CANCELLED) console.error(err)
      }
    },
    // me.facing read on purpose without re-creating the runner
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [updateMe, play],
  )

  // ---------- reactions ----------
  const spawnReaction = useCallback((emoji: string, doll: DollId, count = 3) => {
    const items: Reaction[] = Array.from({ length: count }, (_, i) => ({
      id: ++reactionSeq,
      emoji,
      doll,
      dx: i === 0 ? 0 : (Math.random() - 0.5) * 70,
      big: i === 0,
    }))
    setReactions((r) => [...r, ...items])
    setTimeout(() => setReactions((r) => r.filter((x) => !items.includes(x))), 1900)
  }, [])

  const react = (emoji: string) => {
    if (myDoll === null) return
    holidayAudio.unlock()
    spawnReaction(emoji, myDoll)
    play(emoji === '😂' ? 'giggle' : 'pop')
    broadcast({ type: 'reaction', emoji, doll: myDoll })
  }

  // ---------- storage mutations ----------
  const addOrnament = useMutation(({ storage }, ornament: Ornament) => {
    const list = storage.get('ornaments')
    const item = getItem(ornament.itemId)
    if (item?.kind === 'topper') {
      for (let i = list.length - 1; i >= 0; i--) {
        if (getItem(list.get(i)!.itemId)?.kind === 'topper') list.delete(i)
      }
    }
    if (list.length >= 60) list.delete(0)
    list.push(ornament)
  }, [])

  const removeOrnament = useMutation(({ storage }, id: string) => {
    const list = storage.get('ornaments')
    const index = list.findIndex((o) => o.id === id)
    if (index >= 0) list.delete(index)
  }, [])

  const setParty = useMutation(({ storage }, value: boolean) => storage.set('party', value), [])

  const patchBake = useMutation(({ storage }, patch: Partial<BakeState>) => {
    storage.get('bake').update(patch)
  }, [])

  const addIngredientMut = useMutation(({ storage }, id: string) => {
    const b = storage.get('bake')
    if (b.get('phase') !== 'ingredients') return
    const list = b.get('ingredients')
    if (list.includes(id)) return
    const next = [...list, id]
    b.update({ ingredients: next, phase: next.length >= 4 ? 'mix' : 'ingredients' })
  }, [])

  const stirMut = useMutation(({ storage }, amount: number) => {
    const b = storage.get('bake')
    if (b.get('phase') !== 'mix') return
    const mix = Math.min(100, b.get('mix') + amount)
    b.update({ mix, phase: mix >= 100 ? 'oven' : 'mix' })
  }, [])

  const finishBakingMut = useMutation(({ storage }) => {
    const b = storage.get('bake')
    if (b.get('phase') === 'baking' && Date.now() >= b.get('bakeEndsAt')) b.set('phase', 'done')
  }, [])

  const biteMut = useMutation(({ storage }) => {
    const b = storage.get('bake')
    if (b.get('phase') === 'served') b.set('bites', Math.min(3, b.get('bites') + 1))
  }, [])

  const resetBake = useMutation(({ storage }) => {
    storage.get('bake').update({ phase: 'ingredients', ingredients: [], mix: 0, ovenOpen: false, bakeEndsAt: 0, bites: 0 })
  }, [])

  // ---------- shopping & decorating ----------
  const hangAt = useCallback(
    async (s: Steps, itemId: string, spot: { x: number; y: number }) => {
      const item = getItem(itemId)
      if (!item || myDoll === null) return
      const stand = treeStand(item.kind === 'garland' ? { x: 0.5, y: spot.y } : spot)
      await s.walk(stand.x, stand.y)
      s.set({ facing: 1 })
      await s.act(item.kind === 'gift' ? 'pickup' : 'reach', 950)
      addOrnament({
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        itemId,
        x: item.kind === 'garland' ? 0.5 : spot.x,
        y: spot.y,
        by: myDoll,
      })
      play('chime')
      broadcast({ type: 'sfx', sound: 'chime' })
      s.set({ holding: null })
      await s.act('happy', 900)
      await s.walk(stand.x + (stand.x > 50 ? 6 : -6), stand.y + 3)
      s.set({ basket: false, action: 'idle' })
    },
    [addOrnament, broadcast, myDoll, play, treeStand],
  )

  const buyItem = (picked: DecorItem) => {
    if (myDoll === null) return
    holidayAudio.unlock()
    setShopOpen(false)
    setAwaitingSpot(false)
    const item = picked.kind === 'mystery' ? randomSurprise() : picked
    if (picked.kind === 'mystery') showToast(`Surprise! The box held a ${item.name}.`)
    void perform(async (s) => {
      s.set({ basket: true, holding: null })
      const shelf = anchor('shelf')
      await s.walk(shelf ? shelf.cx - 4 : 86, 73)
      s.set({ facing: 1 })
      await s.act('pickup', 650)
      play('pop')
      s.set({ holding: item.id })
      await s.act('happy', 550)
      if (item.kind === 'topper') return hangAt(s, item.id, { x: 0.5, y: 0.06 })
      if (item.kind === 'gift') return hangAt(s, item.id, { x: 0.2 + Math.random() * 0.6, y: 0.97 })
      const front = treeStand({ x: 0.5, y: 0.5 })
      await s.walk(front.x + 12, front.y)
      s.set({ action: 'idle', facing: -1 })
      setAwaitingSpot(true)
      showToast(`Tap a spot on the tree to hang the ${item.name}.`)
    })
  }

  const tapTree = (spot: { x: number; y: number }) => {
    if (myDoll === null) return
    holidayAudio.unlock()
    if (awaitingSpot && me.holding) {
      setAwaitingSpot(false)
      const holding = me.holding
      void perform((s) => hangAt(s, holding, spot))
      return
    }
    let nearest: Ornament | null = null
    let best = 0.1
    for (const o of ornaments) {
      const kind = getItem(o.itemId)?.kind
      if (kind === 'gift') continue
      const d = kind === 'garland' ? Math.abs(o.y - spot.y) * 1.5 : Math.hypot(o.x - spot.x, o.y - spot.y)
      if (d < best) {
        best = d
        nearest = o
      }
    }
    if (!nearest) {
      showToast('Open the Shop to pick a decoration first.')
      return
    }
    const target = nearest
    setAwaitingSpot(false)
    void perform(async (s) => {
      const stand = treeStand(getItem(target.itemId)?.kind === 'garland' ? { x: 0.5, y: target.y } : target)
      await s.walk(stand.x, stand.y)
      s.set({ facing: 1 })
      await s.act('reach', 800)
      removeOrnament(target.id)
      play('pop')
      s.set({ holding: target.itemId, basket: true })
      await s.act('happy', 450)
      s.set({ action: 'idle' })
      setAwaitingSpot(true)
      showToast('Tap a new spot on the tree to re-hang it.')
    })
  }

  const tapFloor = (event: React.PointerEvent<HTMLDivElement>) => {
    if (myDoll === null || event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    const scene = sceneRef.current!.getBoundingClientRect()
    const x = ((event.clientX - scene.left) / scene.width) * 100
    const y = ((event.clientY - scene.top) / scene.height) * 100
    if (event.clientY < rect.top) return
    holidayAudio.unlock()
    void perform(async (s) => {
      await s.walk(x, y)
      s.set({ action: 'idle' })
    })
  }

  // ---------- party ----------
  useEffect(() => {
    holidayAudio.setSong(party ? 'party' : 'cozy')
    if (myDoll === null) return
    if (party) {
      void perform(async (s) => {
        s.set({ basket: false })
        await s.wait(650)
        await s.walk(DANCE[myDoll], 84)
        s.set({ facing: myDoll === 1 ? 1 : -1 })
        for (;;) {
          await s.act('dance', 5000)
          await s.act('twirl', 2000)
          if (Math.random() < 0.35) {
            play('giggle')
            await s.act('happy', 900)
          }
        }
      })
    } else {
      void perform(async (s) => s.act('idle', 0))
    }
  }, [party, myDoll, perform, play])

  // ---------- baking ----------
  const gatherAtCounter = useCallback(() => {
    if (myDoll === null) return
    void perform(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      s.set({ action: 'idle', basket: false, facing: myDoll === 1 ? 1 : -1 })
    })
  }, [bakeStand, myDoll, perform])

  const makeWish = () => {
    if (myDoll === null) return
    setWishOpen(false)
    setWishGifts((g) => [...g, wishGift])
    spawnReaction('✨', myDoll, 5)
    play('chime')
    void perform(async (s) => {
      const tree = treeStand({ x: 0.5, y: 0.5 })
      await s.walk(tree.x - 8, tree.y)
      s.set({ facing: 1, action: 'happy' })
      await s.wait(1800)
      s.set({ action: 'idle' })
    })
  }

  const openBake = () => {
    holidayAudio.unlock()
    setShopOpen(false)
    setBakeOpen(true)
    if (party) setParty(false)
    if (bake.phase === 'idle') patchBake({ phase: 'ingredients' })
    broadcast({ type: 'gather-bake' })
    gatherAtCounter()
  }

  const withBusy = (script: (s: Steps) => Promise<void>) => {
    setBusy(true)
    void perform(script).finally(() => setBusy(false))
  }

  const addIngredient = (id: string) => {
    if (myDoll === null) return
    withBusy(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      const top = anchor('counter-top')
      s.set({ facing: top && top.left + top.width * 0.5 < stand.x ? -1 : 1 })
      await s.act('pour', 1000)
      addIngredientMut(id)
      play('pop')
      await s.act('happy', 500)
      s.set({ action: 'idle' })
    })
  }

  const stopStir = useCallback(() => {
    if (stirTimer.current) clearInterval(stirTimer.current)
    stirTimer.current = null
    updateMe({ action: 'idle' })
  }, [updateMe])

  const stirNudge = useCallback(
    (amount = 3) => {
      stirMut(amount)
      const t = performance.now()
      if (t - lastWhisk.current > 380) {
        lastWhisk.current = t
        play('whisk')
      }
    },
    [play, stirMut],
  )

  const startStir = () => {
    if (myDoll === null) return
    holidayAudio.unlock()
    cancelRun()
    const stand = bakeStand(myDoll)
    if (Math.abs(stand.x - posRef.current.x) > 2) {
      posRef.current = stand
      updateMe({ x: stand.x, y: stand.y, walkMs: 500 })
    }
    updateMe({ action: 'stir', basket: false })
    if (stirTimer.current) clearInterval(stirTimer.current)
    stirTimer.current = setInterval(() => stirNudge(2.4), 140)
  }

  useEffect(() => {
    if (bake.phase !== 'mix' && stirTimer.current) stopStir()
  }, [bake.phase, stopStir])

  const toOven = () => {
    if (myDoll === null) return
    withBusy(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      await s.act('pickup', 650)
      s.set({ holding: 'cake-tin', action: 'carry' })
      await s.wait(400)
      const oven = ovenStand()
      await s.walk(oven.x, oven.y, 'carry')
      patchBake({ ovenOpen: true })
      play('pop')
      await s.act('carry', 700)
      await s.act('pickup', 700, { holding: null })
      patchBake({ ovenOpen: false, phase: 'baking', bakeEndsAt: Date.now() + BAKE_MS })
      await s.act('happy', 800)
      await s.walk(stand.x, stand.y)
      s.set({ action: 'idle' })
    })
  }

  const takeOut = () => {
    if (myDoll === null || bake.phase !== 'done') return
    setBakeOpen(true)
    withBusy(async (s) => {
      const oven = ovenStand()
      await s.walk(oven.x, oven.y)
      patchBake({ ovenOpen: true })
      await s.act('pickup', 800)
      s.set({ holding: 'cake', action: 'carry' })
      patchBake({ ovenOpen: false })
      await s.wait(350)
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y, 'carry')
      await s.act('pickup', 650, { holding: null })
      patchBake({ phase: 'served', bites: 0 })
      play('chime')
      broadcast({ type: 'sfx', sound: 'chime' })
      await s.act('happy', 700)
      s.set({ action: 'idle' })
    })
  }

  const eatTogether = useCallback(() => {
    if (myDoll === null) return
    void perform(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      await s.act('eat', 1500)
      spawnReaction('❤️', myDoll, 3)
      spawnReaction('🍰', myDoll, 1)
      play('giggle')
      await s.act('happy', 1300)
      s.set({ action: 'idle' })
    })
  }, [bakeStand, myDoll, perform, play, spawnReaction])

  const eatCake = () => {
    holidayAudio.unlock()
    biteMut()
    broadcast({ type: 'eat-cake' })
    eatTogether()
  }

  // oven timer
  useEffect(() => {
    if (bake.phase !== 'baking') return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= bake.bakeEndsAt) finishBakingMut()
    }, 250)
    return () => clearInterval(id)
  }, [bake.phase, bake.bakeEndsAt, finishBakingMut])

  const prevPhase = useRef(bake.phase)
  useEffect(() => {
    if (prevPhase.current === 'baking' && bake.phase === 'done') {
      play('ding')
      showToast('Ding! The plum cake is ready. Tap the oven.')
    }
    prevPhase.current = bake.phase
  }, [bake.phase, play, showToast])

  const secondsLeft = Math.max(0, Math.ceil((bake.bakeEndsAt - now) / 1000))

  // ---------- events from friend ----------
  useEventListener(({ event }) => {
    if (event.type === 'reaction') {
      spawnReaction(event.emoji, event.doll)
      play(event.emoji === '😂' ? 'giggle' : 'pop')
    } else if (event.type === 'gather-bake') {
      gatherAtCounter()
    } else if (event.type === 'eat-cake') {
      eatTogether()
    } else if (event.type === 'sfx') {
      play(event.sound)
    }
  })

  // ---------- audio toggles ----------
  const toggleMusic = () => {
    const next = !music
    setMusic(next)
    holidayAudio.setSong(party ? 'party' : 'cozy')
    holidayAudio.setMusic(next)
  }
  const toggleSfx = () => {
    const next = !sfx
    setSfx(next)
    holidayAudio.sfxOn = next
    if (next) holidayAudio.play('chime')
  }
  useEffect(() => () => holidayAudio.setMusic(false), [])

  // ---------- render ----------
  const dolls = useMemo(() => {
    const list: (Presence & { mine: boolean })[] = []
    if (me.doll !== null) list.push({ ...me, mine: true })
    for (const o of others) {
      if (o.doll !== null && o.doll !== me.doll) list.push({ ...o, mine: false })
    }
    return list
  }, [me, others])

  const tinInTransit = dolls.some((d) => d.holding === 'cake-tin')
  const cakeInTransit = dolls.some((d) => d.holding === 'cake')

  return (
    <main
      ref={sceneRef}
      className={cn('scene relative h-dvh w-full touch-manipulation select-none overflow-hidden', party && 'is-party')}
    >
      <h1 className="sr-only">Cozy Christmas hangout room</h1>
      <RoomBackdrop party={party} />

      <div className="absolute inset-x-0 bottom-0 top-[60%]" onPointerDown={tapFloor} aria-hidden="true" />

      <div
        className="absolute left-[2%] top-[64%] h-[calc(var(--u)*24)] w-[min(calc(var(--u)*42),46%)] -translate-y-full"
        style={{ zIndex: 640 }}
      >
        <Kitchen
          bake={bake}
          tinInTransit={tinInTransit}
          cakeInTransit={cakeInTransit}
          secondsLeft={secondsLeft}
          onOvenTap={() => (bake.phase === 'done' ? takeOut() : openBake())}
          onBowlTap={openBake}
        />
      </div>

      <div
        className="tree-wrap absolute h-[calc(var(--u)*48)] w-[calc(var(--u)*35)]"
        style={{
          left: '58%',
          top: '86%',
          transform: 'translate(-50%, -100%) scale(1)',
          transformOrigin: '50% 100%',
          zIndex: party ? 700 : 860,
        }}
      >
        <ChristmasTree ornaments={ornaments} party={party} onTapSpot={tapTree} />
        <div className="pointer-events-none absolute -bottom-[5%] left-1/2 z-20 flex -translate-x-1/2 gap-2 text-2xl drop-shadow-lg">{wishGifts.map((gift, i) => <span key={i} className="gift-pop">{gift.split(' ')[0]}</span>)}</div>
      </div>

      {dolls.map((d) => (
        <div
          key={d.doll}
          className="doll-wrap pointer-events-none absolute h-[calc(var(--u)*30)] w-[calc(var(--u)*15)]"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            transitionDuration: `${d.walkMs}ms`,
            zIndex: Math.round(d.y * 10) + (d.mine ? 1 : 0),
          }}
        >
          <div className="h-full w-full" style={{ transform: `scaleX(${d.facing})` }}>
            <Doll
              variant={d.doll!}
              action={d.action}
              holding={d.holding}
              basket={d.basket}
              label={`${d.mine ? 'Your doll' : "Your friend's doll"}, Player ${d.doll}`}
            />
          </div>
          <span
            className={cn(
              'absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold shadow-sm',
              d.mine ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground',
            )}
          >
            {d.mine ? 'You' : 'Friend'}
          </span>
          {reactions
            .filter((r) => r.doll === d.doll)
            .map((r) => (
              <span
                key={r.id}
                className={cn('reaction-float absolute left-1/2 top-0', r.big ? 'text-3xl' : 'text-xl')}
                style={{ '--dx': `${r.dx}px` } as React.CSSProperties}
                aria-hidden="true"
              >
                {r.emoji}
              </span>
            ))}
        </div>
      ))}

      <div className="pointer-events-none absolute inset-0 z-[1500] flex items-start justify-between p-3 sm:p-4">
        <ConnectionPill
          friendOnline={friend !== null}
          connected={status === 'connected'}
          spectating={spectating}
          onReact={react}
        />
        <IconDock
          party={party}
          music={music}
          sfx={sfx}
          disabled={myDoll === null}
          onShop={() => {
            holidayAudio.unlock()
            setBakeOpen(false)
            setShopOpen((o) => !o)
          }}
          onBake={openBake}
          onParty={() => {
            holidayAudio.unlock()
            setShopOpen(false)
            setBakeOpen(false)
            setAwaitingSpot(false)
            setParty(!party)
            play('chime')
          }}
          onMusic={toggleMusic}
          onSfx={toggleSfx}
          onWish={() => { holidayAudio.unlock(); setWishOpen(true); play('chime') }}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 top-[22%] z-[1600] flex justify-center px-6"
        role="status"
        aria-live="polite"
      >
        {toast && (
          <p className="panel-in rounded-full bg-foreground px-4 py-2 text-center text-sm font-semibold leading-relaxed text-background shadow-lg">
            {toast}
          </p>
        )}
      </div>

      {wishOpen && (
        <div className="absolute inset-0 z-[2200] flex items-center justify-center bg-black/35 p-4">
          <section role="dialog" aria-modal="true" aria-label="Make a Christmas wish" className="panel-in w-full max-w-sm rounded-3xl border-2 border-pink-200 bg-card p-6 text-center shadow-2xl">
            <div className="mb-2 text-4xl">🌟🎄✨</div><h2 className="font-heading text-3xl">Make a little wish</h2><p className="my-3 text-sm text-muted-foreground">Close your eyes and wish for something lovely…</p>
            <select value={wishGift} onChange={(e) => setWishGift(e.target.value)} className="w-full rounded-xl border-2 border-pink-200 bg-background p-3 text-foreground">{['☕ Coffee mug','🍬 Candies','👗 Simple cute dress','🩴 Sandals','💄 Makeup'].map((g) => <option key={g}>{g}</option>)}</select>
            <div className="mt-4 flex gap-2"><button onClick={() => setWishOpen(false)} className="flex-1 rounded-full bg-secondary px-4 py-2 font-bold">Maybe later</button><button onClick={makeWish} className="flex-1 rounded-full bg-pink-500 px-4 py-2 font-bold text-white">Make a wish ✨</button></div>
          </section>
        </div>
      )}
      <ShopPanel open={shopOpen} onClose={() => setShopOpen(false)} onBuy={buyItem} />

      {bakeOpen && bake.phase !== 'idle' && (
        <BakePanel
          bake={bake}
          secondsLeft={secondsLeft}
          busy={busy}
          onClose={() => setBakeOpen(false)}
          onIngredient={addIngredient}
          onStirStart={startStir}
          onStirEnd={stopStir}
          onStirNudge={() => stirNudge(5)}
          onToOven={toOven}
          onTakeOut={takeOut}
          onEat={eatCake}
          onReset={resetBake}
        />
      )}
    </main>
  )
}
