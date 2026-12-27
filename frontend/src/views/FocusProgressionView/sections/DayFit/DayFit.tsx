import { formatDuration } from '@utils/formatDuration/formatDuration'

import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'
import { SelectField } from '@components/SelectField/SelectField'

import { dayFitText, noPeakValue, peakOptions } from './DayFit.consts'
import type { IDayFitProps } from './DayFit.types'
import { toFits } from './DayFit.utils'

import styles from './DayFit.module.scss'

export const DayFit = ({ days, onPeakChange, peakDaySeconds, settings }: IDayFitProps) => (
  <Section id="day-fit" title={dayFitText.title}>
    <div className={styles.dayFit}>
      {toFits({ days, peakDaySeconds, settings }).map(({ left, name, note, parts, title }) => (
        <div className={styles.fit} key={name}>
          <div className={styles.header}>
            <Typography as="h3" hasTabularNumbers variant="labelMd">
              {title}
            </Typography>
            <p className={styles.left}>
              <Typography hasTabularNumbers variant="labelMd">
                {formatDuration(left)}
              </Typography>{' '}
              <Typography tone="secondary" variant="bodyMd">
                {dayFitText.left}
              </Typography>
            </p>
          </div>
          <div className={styles.bar}>
            {parts.map((part) => (
              <div key={part.name} style={{ flexGrow: part.seconds }}>
                <PlanBar actualPercent={0} size="lg" tone={part.tone} />
              </div>
            ))}
            {left > 0 && (
              <div style={{ flexGrow: left }}>
                <PlanBar actualPercent={0} isSkipped size="lg" />
              </div>
            )}
          </div>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
            {note}
          </Typography>
        </div>
      ))}
      <SelectField
        hint={
          peakDaySeconds ? `${formatDuration(peakDaySeconds)} is a peak day, not a daily minimum.` : dayFitText.noPeak
        }
        id="peak-day"
        label={dayFitText.peak}
        onChange={({ target: { value } }) => onPeakChange(value === noPeakValue ? null : Number(value))}
        options={peakOptions}
        value={peakDaySeconds ?? noPeakValue}
      />
    </div>
  </Section>
)
