import type { ReactNode } from 'react'

import type { useNoise } from '@hooks/useNoise/useNoise'

export interface ITrack {
  name: string
  url: string
}

export interface IConnectedPlayer {
  pause: () => void
  play: () => void
}

export interface IMusicContextValue extends Omit<
  ReturnType<typeof useNoise>,
  'isNoisePlaying' | 'pauseNoise' | 'playNoise'
> {
  addFiles: (files: ReadonlyArray<File>) => Promise<void>
  connectPlayer: (player?: IConnectedPlayer) => void
  currentUrl?: string
  hasSound: boolean
  isHeard: boolean
  isPlaying: boolean
  pause: () => void
  pauseTrack: () => void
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
