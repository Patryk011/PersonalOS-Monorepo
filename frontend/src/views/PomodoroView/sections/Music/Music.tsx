import type { ChangeEvent } from 'react'

import { useMusic } from '@hooks/useMusic/useMusic'

import { Button } from '@atoms/Button/Button'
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

  const {
    addFiles,
    hasLibrary,
    isPlaying,
    libraryProblem,
    libraryTrack,
    pauseTrack,
    playLibrary,
    playNext,
    problem,
    removeTrack,
    setVolume,
    tracks,
    volume,
  } = music
  const isLibraryHeard = isPlaying && libraryTrack !== undefined

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const field = event.target
    await addFiles([...(field.files ?? [])])
    field.value = ''
  }

  return (
    <Section id="music" title={musicText.title}>
      <div className={styles.music}>
        {hasLibrary && (
          <div className={styles.player}>
            <Button
              icon={isLibraryHeard ? 'pause' : 'play'}
              onClick={isLibraryHeard ? pauseTrack : playLibrary}
              variant="secondary"
            >
              {isLibraryHeard ? musicText.pause : musicText.play}
            </Button>
            {libraryTrack && (
              <Button icon="skip-forward" isIconOnly onClick={playNext} variant="ghost">
                {musicText.next}
              </Button>
            )}
            <div className={styles.current}>
              {/* shortcut: licenses are not shown while every track is CC0. A track under another license needs its credit here. */}
              {libraryTrack && (
                <>
                  <Typography as="p" className={styles.name} variant="labelMd">
                    {libraryTrack.name}
                  </Typography>
                  <Typography as="p" tone="secondary" variant="bodySm">
                    {libraryTrack.artist}
                  </Typography>
                </>
              )}
              <Typography as="output" tone="secondary" variant="bodySm">
                {libraryProblem}
              </Typography>
            </div>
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
        {(hasLibrary || tracks.length > 0) && (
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
