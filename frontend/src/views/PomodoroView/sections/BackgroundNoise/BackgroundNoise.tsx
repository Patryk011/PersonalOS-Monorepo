import { useMusic } from '@hooks/useMusic/useMusic'

import { Typography } from '@atoms/Typography/Typography'

import { Choices } from '@molecules/Choices/Choices'
import { Section } from '@molecules/Section/Section'
import { Slider } from '@molecules/Slider/Slider'

import { backgroundNoiseText, noiseOptions } from './BackgroundNoise.consts'

import styles from './BackgroundNoise.module.scss'

export const BackgroundNoise = () => {
  const music = useMusic()

  if (!music) {
    return null
  }

  const { changeNoiseVolume, chooseNoise, noise, noiseVolume } = music

  return (
    <Section id="background-noise" title={backgroundNoiseText.title}>
      <div className={styles.backgroundNoise}>
        <Choices
          legend={backgroundNoiseText.title}
          name="noise"
          onChange={(choice) => chooseNoise(choice === 'none' ? undefined : choice)}
          options={noiseOptions}
          value={noise ?? 'none'}
        />
        {noise && (
          <Slider
            id="noise-volume"
            label={backgroundNoiseText.volume}
            max={1}
            min={0}
            onChange={(event) => changeNoiseVolume(event.target.valueAsNumber)}
            step={0.05}
            value={noiseVolume}
          />
        )}
        <Typography as="p" tone="secondary" variant="bodySm">
          {backgroundNoiseText.hint}
        </Typography>
      </div>
    </Section>
  )
}
