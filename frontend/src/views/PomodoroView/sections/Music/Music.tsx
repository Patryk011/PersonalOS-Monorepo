import type { ChangeEvent } from 'react'

import { formatDuration } from '@utils/formatDuration/formatDuration'

import { useMusic } from '@hooks/useMusic/useMusic'

import { Button } from '@atoms/Button/Button'
import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@molecules/Section/Section'
import { Slider } from '@molecules/Slider/Slider'
import { TextField } from '@molecules/TextField/TextField'

import { musicText } from './Music.consts'
import { TrackList } from './TrackList/TrackList'

import styles from './Music.module.scss'

export const Music = () => {
  const music = useMusic()

  if (!music) {
    return null
  }

  const { addFiles, library, libraryProblem, problem, removeTrack, setVolume, tracks, volume } = music

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.target
    await addFiles([...(field.files ?? [])])
    field.value = ''
  }

  return (
    <Section id="music" title={musicText.title}>
      <div className={styles.music}>
        {library.length > 0 && (
          <div>
            <TrackList
              label={musicText.library}
              renderDetails={({ artist, durationSeconds, licenseName, licenseUrl, sourceUrl }) => (
                <Typography as="p" tone="secondary" variant="bodySm">
                  <TextLink href={sourceUrl} isNewTab>
                    {artist}
                  </TextLink>
                  {`, ${formatDuration(durationSeconds)}, `}
                  <TextLink href={licenseUrl} isNewTab>
                    {licenseName}
                  </TextLink>
                </Typography>
              )}
              tracks={library}
            />
            <Typography as="output" className={styles.hint} tone="secondary" variant="bodySm">
              {libraryProblem ?? musicText.libraryHint}
            </Typography>
          </div>
        )}
        {tracks.length > 0 && (
          <TrackList
            label={musicText.files}
            renderAction={({ id, name }) => (
              <Button icon="x" isIconOnly onClick={() => removeTrack(id)} variant="ghost">
                {`Remove ${name}`}
              </Button>
            )}
            tracks={tracks}
          />
        )}
        {library.length + tracks.length > 0 && (
          <Slider
            id="music-volume"
            label={musicText.volume}
            max={1}
            min={0}
            onChange={(event) => setVolume(event.target.valueAsNumber)}
            step={0.05}
            value={volume}
          />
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
