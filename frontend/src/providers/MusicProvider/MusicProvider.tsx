'use client'

import { createContext, useEffect, useEffectEvent, useRef, useState } from 'react'

import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'

import { useNoise } from '@hooks/useNoise/useNoise'

import { mostTracks } from './MusicProvider.consts'
import type { IConnectedPlayer, IMusicContextValue, IMusicProviderProps, ITrack } from './MusicProvider.types'
import { describeRejected, isPlayableFile, loadLibrary, toTrack } from './MusicProvider.utils'

const libraryQuery = queryOptions({
  meta: { isKept: true },
  queryFn: loadLibrary,
  queryKey: ['audio-library'],
  refetchOnReconnect: true,
  staleTime: Infinity,
})

export const MusicContext = createContext<IMusicContextValue | null>(null)

export const MusicProvider = ({ children }: IMusicProviderProps) => {
  const audio = useRef<HTMLAudioElement>(null)
  const connectedPlayer = useRef<IConnectedPlayer>(null)
  const { isNoisePlaying, pauseNoise, playNoise, ...noiseChoice } = useNoise()
  const queryClient = useQueryClient()
  const { data: library } = useQuery(libraryQuery)

  const [tracks, setTracks] = useState<ReadonlyArray<ITrack>>([])
  const [currentId, setCurrentId] = useState<string>()
  const [isPlaying, setIsPlaying] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [libraryProblem, setLibraryProblem] = useState<string>()
  const [volume, setVolume] = useState(1)

  const libraryTracks = library?.tracks ?? []
  const libraryTrack = libraryTracks.find(({ id }) => id === currentId)
  const queue: ReadonlyArray<ITrack> = libraryTrack ? libraryTracks : tracks
  const currentIndex = queue.findIndex(({ id }) => id === currentId)

  const addFiles = async (files: ReadonlyArray<File>) => {
    const checked = await Promise.all(files.map(async (file) => ({ file, isPlayable: await isPlayableFile(file) })))
    const playable = checked.filter(({ isPlayable }) => isPlayable).map(({ file }) => file)
    const rejected = checked.filter(({ isPlayable }) => !isPlayable).map(({ file }) => file.name)
    const free = mostTracks - tracks.length
    setTracks([...tracks, ...playable.slice(0, free).map(toTrack)])
    setProblem(describeRejected(rejected, playable.length - free) || undefined)
  }

  const playTrack = ({ id, url }: ITrack) => {
    if (!audio.current) {
      return
    }
    if (audio.current.src !== url) {
      audio.current.src = url
      setCurrentId(id)
    }
    setLibraryProblem(undefined)
    audio.current.play().catch(() => undefined)
  }

  const play = () => {
    playNoise()
    connectedPlayer.current?.play()
    const track = queue[currentIndex] ?? tracks[0]
    if (track) {
      playTrack(track)
    }
  }

  const playLibrary = () => {
    const track = libraryTrack ?? libraryTracks[Math.floor(Math.random() * libraryTracks.length)]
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

  const removeTrack = (removedId: string) => {
    if (removedId === currentId) {
      audio.current?.removeAttribute('src')
      audio.current?.load()
      setCurrentId(undefined)
    }
    URL.revokeObjectURL(removedId)
    setTracks(tracks.filter(({ id }) => id !== removedId))
  }

  const playNext = (skipped?: ITrack) => {
    const next = queue[(currentIndex + 1) % queue.length]
    if (next && next !== skipped) {
      playTrack(next)
    }
  }

  const playFromFreshLibrary = async ({ id, name }: ITrack) => {
    const isExpired = library && library.expiresAt <= Date.now()
    const fresh = isExpired
      ? await queryClient.fetchQuery({ ...libraryQuery, staleTime: 0 }).catch(() => undefined)
      : undefined
    const track = fresh?.tracks.find((candidate) => candidate.id === id)
    if (!fresh || !track) {
      setLibraryProblem(`${name} could not be played. Try the next track.`)
      return
    }
    playTrack(track)
  }

  const handleError = () => {
    const broken = queue[currentIndex]
    if (!broken) {
      return
    }
    if (libraryTrack) {
      playFromFreshLibrary(broken)
      return
    }
    removeTrack(broken.id)
    setProblem(`${broken.name} could not be played, so it was removed.`)
    playNext(broken)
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
        currentId,
        hasLibrary: libraryTracks.length > 0,
        hasSound: tracks.length > 0 || currentId !== undefined || noiseChoice.noise !== undefined,
        isHeard: isPlaying || isNoisePlaying,
        isPlaying,
        libraryProblem,
        libraryTrack,
        pause,
        pauseTrack,
        play,
        playLibrary,
        playNext: () => playNext(),
        playTrack,
        problem,
        removeTrack,
        setVolume: changeVolume,
        tracks,
        volume,
      }}
    >
      {children}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- music without words to caption */}
      <audio
        onEmptied={() => setIsPlaying(false)}
        onEnded={() => playNext()}
        onError={handleError}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        ref={audio}
      />
    </MusicContext>
  )
}
