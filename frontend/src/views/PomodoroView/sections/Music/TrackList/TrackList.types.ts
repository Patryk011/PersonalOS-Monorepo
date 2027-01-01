import type { ReactNode } from 'react'

import type { ITrack } from '@providers/MusicProvider/MusicProvider.types'

export interface ITrackListProps {
  label: string
  renderAction: (track: ITrack) => ReactNode
  tracks: ReadonlyArray<ITrack>
}
