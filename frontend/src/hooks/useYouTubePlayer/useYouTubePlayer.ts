import { useEffect, useEffectEvent, useRef } from 'react'

import { useMusic } from '../useMusic/useMusic'
import { isMostlyVisible, loadPlayerClass } from './useYouTubePlayer.utils'

export const useYouTubePlayer = (playerUrl?: string) => {
  const frame = useRef<HTMLIFrameElement>(null)
  const music = useMusic()

  const connect = useEffectEvent(async (element: HTMLIFrameElement, closing: AbortSignal) => {
    const Player = await loadPlayerClass()
    if (closing.aborted) {
      return
    }
    const player = new Player(element, {
      events: {
        onReady: () =>
          music?.connectPlayer({
            pause: () => player.pauseVideo(),
            // YouTube's rules let a page start a video only while more than half of the player is on screen.
            play: () => isMostlyVisible(element.getBoundingClientRect(), window.innerHeight) && player.playVideo(),
          }),
      },
    })
  })

  const disconnect = useEffectEvent(() => music?.connectPlayer())

  useEffect(() => {
    if (!playerUrl || !frame.current) {
      return
    }
    const closing = new AbortController()
    connect(frame.current, closing.signal).catch(() => undefined)
    return () => {
      closing.abort()
      disconnect()
    }
  }, [playerUrl])

  return frame
}
