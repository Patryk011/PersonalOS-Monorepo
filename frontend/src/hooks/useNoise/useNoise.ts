import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { fadeSeconds, firstVolume } from './useNoise.consts'
import type { TNoise } from './useNoise.types'
import { startNoise } from './useNoise.utils'

export const useNoise = () => {
  const output = useRef<GainNode>(null)
  const stopNoise = useRef<() => void>(null)

  const [noise, setNoise] = useState<TNoise>()
  const [isNoisePlaying, setIsNoisePlaying] = useState(false)
  const [noiseVolume, setNoiseVolume] = useState(firstVolume)

  const getContext = () => output.current?.context as AudioContext | undefined

  const fadeTo = (volume: number) =>
    output.current?.gain.setTargetAtTime(volume, output.current.context.currentTime, fadeSeconds)

  const createOutput = () => {
    const context = new AudioContext()
    context.addEventListener('statechange', () => setIsNoisePlaying(context.state === 'running'))
    const gain = new GainNode(context, { gain: 0 })
    gain.connect(context.destination)
    return gain
  }

  const pauseNoise = () => {
    getContext()?.suspend()
  }

  const playNoise = () => {
    if (noise) {
      getContext()?.resume()
    }
  }

  const chooseNoise = (nextNoise?: TNoise) => {
    stopNoise.current?.()
    stopNoise.current = null
    setNoise(nextNoise)
    if (!nextNoise) {
      pauseNoise()
      return
    }
    output.current ??= createOutput()
    stopNoise.current = startNoise(output.current, nextNoise)
    getContext()?.resume()
    fadeTo(noiseVolume)
  }

  const changeNoiseVolume = (volume: number) => {
    fadeTo(volume)
    setNoiseVolume(volume)
  }

  const closeOutput = useEffectEvent(() => {
    getContext()?.close()
    output.current = null
  })

  useEffect(() => () => closeOutput(), [])

  return { changeNoiseVolume, chooseNoise, isNoisePlaying, noise, noiseVolume, pauseNoise, playNoise }
}
