import { formatDuration } from '@utils/formatDuration/formatDuration'
import { formatMoney } from '@utils/formatMoney/formatMoney'

import { Button } from '@ui/Button/Button'
import { PlanBar } from '@ui/PlanBar/PlanBar'
import { PlanMark } from '@ui/PlanMark/PlanMark'

import { Section } from '@components/Section/Section'

import { daySummaryText } from './DaySummary.consts'
import type { IDaySummaryProps } from './DaySummary.types'
import { toDueText, toMeditationMarks, toWorkoutMark } from './DaySummary.utils'
import { SummaryRow } from './SummaryRow/SummaryRow'

import styles from './DaySummary.module.scss'

export const DaySummary = ({ dashboard }: IDaySummaryProps) => {
  const { enabledModules, fitness, focus, meditation, nextPayment } = dashboard

  const hasFocus = focus !== null && focus.plannedSeconds + focus.actualSeconds > 0
  const meditationMarks = meditation ? toMeditationMarks(meditation) : []
  const restText = fitness?.recoveryDay ? daySummaryText.recoveryDay : daySummaryText.nothingPlanned

  return (
    <Section id="summary" title={daySummaryText.title}>
      <ul>
        {focus && (
          <SummaryRow
            emptyText={hasFocus ? undefined : daySummaryText.noSessions}
            icon="timer"
            label={daySummaryText.focus}
            tone="focus"
          >
            {hasFocus && (
              <div className={styles.focus}>
                <PlanBar actualPercent={(focus.actualSeconds / (focus.plannedSeconds || 1)) * 100} tone="focus" />
                <div className={styles.marks}>
                  <PlanMark kind="actual" tone="focus">
                    {daySummaryText.actual} {formatDuration(focus.actualSeconds)}
                  </PlanMark>
                  <PlanMark kind="planned" tone="focus">
                    {daySummaryText.planned} {formatDuration(focus.plannedSeconds)}
                  </PlanMark>
                </div>
              </div>
            )}
          </SummaryRow>
        )}
        {meditation && (
          <SummaryRow
            emptyText={meditationMarks.length > 0 ? undefined : daySummaryText.noSessions}
            icon="flower-2"
            label={daySummaryText.meditation}
            tone="meditation"
          >
            {meditationMarks.length > 0 && (
              <div className={styles.marks}>
                {meditationMarks.map(({ children, kind }) => (
                  <PlanMark key={String(children)} kind={kind} tone="meditation">
                    {children}
                  </PlanMark>
                ))}
              </div>
            )}
          </SummaryRow>
        )}
        {fitness && (
          <SummaryRow
            aside={<PlanMark {...toWorkoutMark(fitness)} tone="fitness" />}
            emptyText={fitness.workoutTitle ? undefined : restText}
            icon="dumbbell"
            label={fitness.workoutTitle ?? daySummaryText.workout}
            tone="fitness"
          />
        )}
        {enabledModules.includes('FINANCE') && !nextPayment && (
          <SummaryRow
            emptyText={daySummaryText.nothingPlanned}
            icon="wallet"
            label={daySummaryText.nextPayment}
            tone="finance"
          />
        )}
        {nextPayment && (
          <SummaryRow
            aside={
              <Button disabled variant="secondary">
                {daySummaryText.confirm}
              </Button>
            }
            icon="wallet"
            label={`${nextPayment.title}, ${formatMoney(nextPayment.amount.amountMinor, nextPayment.amount.currency)}`}
            tone="finance"
          >
            <PlanMark kind="planned" tone="finance">
              {toDueText(nextPayment.daysUntilDue)}
            </PlanMark>
          </SummaryRow>
        )}
      </ul>
    </Section>
  )
}
