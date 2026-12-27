import type { ChangeEvent } from 'react'

import { useMusic } from '@hooks/useMusic/useMusic'

import { Button } from '@ui/Button/Button'
import { Slider } from '@ui/Slider/Slider'
import { TextField } from '@ui/TextField/TextField'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { musicText } from './Music.consts'

import styles from './Music.module.scss'

export const Music = () => {
  const music = useMusic()

  if (!music) {
    return null
  }

  const { addFiles, currentUrl, isPlaying, pauseTrack, playTrack, problem, removeTrack, setVolume, tracks, volume } =
    music

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.target
    await addFiles([...(field.files ?? [])])
    field.value = ''
  }

  return (
    <Section id="music" title={musicText.title}>
      <div className={styles.music}>
        {tracks.length > 0 && (
          <>
            <ul>
              {tracks.map((track) => {
                const isCurrent = track.url === currentUrl
                const isHeard = isCurrent && isPlaying

                return (
                  <li className={styles.track} key={track.url}>
                    <Button
                      icon={isHeard ? 'pause' : 'play'}
                      isIconOnly
                      onClick={() => (isHeard ? pauseTrack() : playTrack(track))}
                      variant="ghost"
                    >
                      {`${isHeard ? 'Pause' : 'Play'} ${track.name}`}
                    </Button>
                    <Typography className={styles.name} variant={isCurrent ? 'labelMd' : 'bodyMd'}>
                      {track.name}
                    </Typography>
                    <Button icon="x" isIconOnly onClick={() => removeTrack(track.url)} variant="ghost">
                      {`Remove ${track.name}`}
                    </Button>
                  </li>
                )
              })}
            </ul>
            <Slider
              id="music-volume"
              label={musicText.volume}
              max={1}
              min={0}
              onChange={(event) => setVolume(event.target.valueAsNumber)}
              step={0.05}
              value={volume}
            />
          </>
        )}
        <TextField
          accept=".mp3,audio/mpeg"
          error={problem}
          hint={musicText.fileHint}
          id="music-files"
          label={musicText.file}
          multiple
          name="music"
          onChange={handleFileChange}
          type="file"
        />
      </div>
    </Section>
  )
}
