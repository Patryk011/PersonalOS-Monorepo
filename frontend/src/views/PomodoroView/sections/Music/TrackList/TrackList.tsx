import { useMusic } from '@hooks/useMusic/useMusic'

import type { ITrack } from '@providers/MusicProvider/MusicProvider.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import type { ITrackListProps } from './TrackList.types'

import styles from './TrackList.module.scss'

export const TrackList = <TTrack extends ITrack>({
  label,
  renderAction,
  renderDetails,
  tracks,
}: ITrackListProps<TTrack>) => {
  const music = useMusic()

  return (
    <ul aria-label={label} className={styles.tracks}>
      {tracks.map((track) => {
        const isCurrent = track.id === music?.currentId
        const isHeard = isCurrent && music?.isPlaying

        return (
          <li className={styles.track} key={track.id}>
            <Button
              icon={isHeard ? 'pause' : 'play'}
              isIconOnly
              onClick={() => (isHeard ? music.pauseTrack() : music?.playTrack(track))}
              variant="ghost"
            >
              {`${isHeard ? 'Pause' : 'Play'} ${track.name}`}
            </Button>
            <div className={styles.text}>
              <Typography as="p" className={styles.name} variant={isCurrent ? 'labelMd' : 'bodyMd'}>
                {track.name}
              </Typography>
              {renderDetails?.(track)}
            </div>
            {renderAction?.(track)}
          </li>
        )
      })}
    </ul>
  )
}
