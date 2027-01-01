import type { ReactNode } from 'react'

import type { useNoise } from '@hooks/useNoise/useNoise'

export interface ITrack {
  id: string
  name: string
  url: string
}

export interface ILibraryTrack extends ITrack {
  artist: string
}

export interface ILibrary {
  expiresAt: number
  tracks: ReadonlyArray<ILibraryTrack>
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
  currentId?: string
  hasLibrary: boolean
  hasSound: boolean
  isHeard: boolean
  isPlaying: boolean
  libraryProblem?: string
  libraryTrack?: ILibraryTrack
  pause: () => void
  pauseTrack: () => void
  play: () => void
  playLibrary: () => void
  playNext: () => void
  playTrack: (track: ITrack) => void
  problem?: string
  removeTrack: (id: string) => void
  setVolume: (volume: number) => void
  tracks: ReadonlyArray<ITrack>
  volume: number
}

export interface IMusicProviderProps {
  children: ReactNode
}
