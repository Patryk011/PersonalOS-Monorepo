import type { ReactNode } from 'react'

import type { useNoise } from '@hooks/useNoise/useNoise'

export interface ITrack {
  id: string
  name: string
  url: string
}

export interface ILibraryTrack extends ITrack {
  artist: string
  durationSeconds: number
  licenseName: string
  licenseUrl: string
  sourceUrl: string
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
  hasSound: boolean
  isHeard: boolean
  isPlaying: boolean
  library: ReadonlyArray<ILibraryTrack>
  libraryProblem?: string
  pause: () => void
  pauseTrack: () => void
  play: () => void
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
