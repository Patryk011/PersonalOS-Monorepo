import { timesOfDay } from '@hooks/useMeditation/useMeditation.consts'
import { findEntry } from '@hooks/useMeditation/useMeditation.utils'

import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { MeditationLegend } from '@components/MeditationLegend/MeditationLegend'
import { Section } from '@components/Section/Section'

import { weekMeditationText } from './WeekMeditation.consts'
import type { IWeekMeditationProps } from './WeekMeditation.types'
import { toWeekText } from './WeekMeditation.utils'

import styles from './WeekMeditation.module.scss'

export const WeekMeditation = ({ days, overview }: IWeekMeditationProps) => (
  <Section id="week-meditation" title={weekMeditationText.title}>
    <table aria-labelledby="week-meditation-title" className={styles.week}>
      <thead>
        <tr>
          <th scope="col">
            <span className={styles.hidden}>{weekMeditationText.time}</span>
          </th>
          {days.map(({ date }) => (
            <th aria-current={date === overview.date ? 'date' : undefined} key={date} scope="col">
              <Typography tone={date === overview.date ? undefined : 'secondary'} variant="labelSm">
                {new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'short' })}
              </Typography>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {timesOfDay.map((timeOfDay) => (
          <tr key={timeOfDay}>
            <th scope="row">
              <Typography tone="secondary" variant="bodySm">
                {weekMeditationText[timeOfDay]}
              </Typography>
            </th>
            {days.map(({ date, entries }) => {
              const entry = findEntry(entries, timeOfDay)

              return (
                <td key={date}>
                  {entry && <PlanMark kind={entry.kind} size="lg" tone="meditation" />}
                  <span className={styles.hidden}>{weekMeditationText[entry?.kind ?? 'none']}</span>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
    <MeditationLegend />
    <Typography as="p" className={styles.summary} hasTabularNumbers tone="secondary" variant="bodyMd">
      {toWeekText({ days, overview })}
    </Typography>
  </Section>
)
