import { PlanMark } from '@atoms/PlanMark/PlanMark'

import { meditationLegendMessages } from './MeditationLegend.messages'
import type { IMeditationLegendMessages } from './MeditationLegend.types'

import styles from './MeditationLegend.module.scss'

export const MeditationLegend = ({ messages }: IMeditationLegendMessages) => {
  const { done, planned, skipped } = { ...meditationLegendMessages, ...messages }

  return (
    <div className={styles.meditationLegend}>
      <PlanMark kind="actual" tone="meditation">
        {done}
      </PlanMark>
      <PlanMark kind="planned" tone="meditation">
        {planned}
      </PlanMark>
      <PlanMark kind="skipped" tone="meditation">
        {skipped}
      </PlanMark>
    </div>
  )
}
