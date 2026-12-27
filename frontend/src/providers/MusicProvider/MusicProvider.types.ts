import type { ReactNode } from 'react'

export interface ITrack {
  name: string
  url: string
}

export interface IMusicContextValue {
  addFiles: (files: ReadonlyArray<File>) => Promise<void>
  currentUrl?: string
  isPlaying: boolean
  pause: () => void
  play: () => void
  playTrack: (track: ITrack) => void
  problem?: string
  removeTrack: (url: string) => void
  setVolume: (volume: number) => void
  tracks: ReadonlyArray<ITrack>
  volume: number
}

export interface IMusicProviderProps {
  children: ReactNode
}
