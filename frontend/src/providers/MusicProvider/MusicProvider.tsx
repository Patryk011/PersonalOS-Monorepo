'use client'

import { createContext, useEffect, useEffectEvent, useRef, useState } from 'react'

import { useNoise } from '@hooks/useNoise/useNoise'

import { mostTracks } from './MusicProvider.consts'
import type { IConnectedPlayer, IMusicContextValue, IMusicProviderProps, ITrack } from './MusicProvider.types'
import { describeRejected, isPlayableFile, toTrack } from './MusicProvider.utils'

export const MusicContext = createContext<IMusicContextValue | null>(null)

export const MusicProvider = ({ children }: IMusicProviderProps) => {
  const audio = useRef<HTMLAudioElement>(null)
  const connectedPlayer = useRef<IConnectedPlayer>(null)
  const { isNoisePlaying, pauseNoise, playNoise, ...noiseChoice } = useNoise()

  const [tracks, setTracks] = useState<ReadonlyArray<ITrack>>([])
  const [currentUrl, setCurrentUrl] = useState<string>()
  const [isPlaying, setIsPlaying] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [volume, setVolume] = useState(1)

  const currentIndex = tracks.findIndex(({ url }) => url === currentUrl)

  const addFiles = async (files: ReadonlyArray<File>) => {
    const checked = await Promise.all(files.map(async (file) => ({ file, isPlayable: await isPlayableFile(file) })))
    const playable = checked.filter(({ isPlayable }) => isPlayable).map(({ file }) => file)
    const rejected = checked.filter(({ isPlayable }) => !isPlayable).map(({ file }) => file.name)
    const free = mostTracks - tracks.length
    setTracks([...tracks, ...playable.slice(0, free).map(toTrack)])
    setProblem(describeRejected(rejected, playable.length - free) || undefined)
  }

  const playTrack = ({ url }: ITrack) => {
    if (!audio.current) {
      return
    }
    if (url !== currentUrl) {
      audio.current.src = url
      setCurrentUrl(url)
    }
    audio.current.play().catch(() => undefined)
  }

  const play = () => {
    playNoise()
    connectedPlayer.current?.play()
    const track = tracks[currentIndex] ?? tracks[0]
    if (track) {
      playTrack(track)
    }
  }

  const pauseTrack = () => audio.current?.pause()

  const pause = () => {
    pauseNoise()
    pauseTrack()
    connectedPlayer.current?.pause()
  }

  const connectPlayer = (player?: IConnectedPlayer) => {
    connectedPlayer.current = player ?? null
  }

  const removeTrack = (removedUrl: string) => {
    if (removedUrl === currentUrl) {
      audio.current?.removeAttribute('src')
      audio.current?.load()
      setCurrentUrl(undefined)
    }
    URL.revokeObjectURL(removedUrl)
    setTracks(tracks.filter(({ url }) => url !== removedUrl))
  }

  const handleEnded = () => {
    const next = tracks[(currentIndex + 1) % tracks.length]
    if (next) {
      playTrack(next)
    }
  }

  const handleError = () => {
    const broken = tracks[currentIndex]
    if (!broken) {
      return
    }
    removeTrack(broken.url)
    setProblem(`${broken.name} could not be played, so it was removed.`)
    const next = tracks[(currentIndex + 1) % tracks.length]
    if (next && next !== broken) {
      playTrack(next)
    }
  }

  const changeVolume = (nextVolume: number) => {
    if (audio.current) {
      audio.current.volume = nextVolume
    }
    setVolume(nextVolume)
  }

  const forgetTracks = useEffectEvent(() => tracks.forEach(({ url }) => URL.revokeObjectURL(url)))

  useEffect(() => () => forgetTracks(), [])

  return (
    <MusicContext
      value={{
        ...noiseChoice,
        addFiles,
        connectPlayer,
        currentUrl,
        hasSound: tracks.length > 0 || noiseChoice.noise !== undefined,
        isHeard: isPlaying || isNoisePlaying,
        isPlaying,
        pause,
        pauseTrack,
        play,
        playTrack,
        problem,
        removeTrack,
        setVolume: changeVolume,
        tracks,
        volume,
      }}
    >
      {children}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- the user's own music, no captions exist for it */}
      <audio
        onEmptied={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onError={handleError}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        ref={audio}
      />
    </MusicContext>
  )
}
