import type { ReactNode } from 'react'

import type { ITrack } from '@providers/MusicProvider/MusicProvider.types'

export interface ITrackListProps<TTrack extends ITrack> {
  label: string
  renderAction?: (track: TTrack) => ReactNode
  renderDetails?: (track: TTrack) => ReactNode
  tracks: ReadonlyArray<TTrack>
}
