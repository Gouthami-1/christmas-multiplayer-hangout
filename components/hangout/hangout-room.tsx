'use client'

import { LiveList, LiveObject } from '@liveblocks/client'
import { ClientSideSuspense, LiveblocksProvider, RoomProvider } from '@liveblocks/react/suspense'
import { HangoutGame } from './hangout-game'

function Loading() {
  return (
    <main className="flex h-dvh w-full flex-col items-center justify-center gap-3 bg-background">
      <span className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-accent" aria-hidden="true" />
      <p className="font-heading text-2xl text-foreground">Warming up the cocoa…</p>
    </main>
  )
}

export function HangoutRoom({ roomId, publicApiKey }: { roomId: string; publicApiKey?: string }) {
  return (
    <LiveblocksProvider {...(publicApiKey ? { publicApiKey } : { authEndpoint: '/api/liveblocks-auth' })}>
      <RoomProvider
        id={roomId}
        initialPresence={{
          doll: null,
          x: 50,
          y: 88,
          action: 'idle',
          facing: 1,
          walkMs: 0,
          holding: null,
          basket: false,
        }}
        initialStorage={() => ({
          ornaments: new LiveList([]),
          party: false,
          bake: new LiveObject({
            phase: 'idle',
            ingredients: [],
            mix: 0,
            ovenOpen: false,
            bakeEndsAt: 0,
            bites: 0,
          }),
        })}
      >
        <ClientSideSuspense fallback={<Loading />}>
          <HangoutGame />
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  )
}
