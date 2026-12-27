import { PlanMark } from '@atoms/PlanMark/PlanMark'

import { planLegendMessages } from './PlanLegend.messages'
import type { IPlanLegendMessages } from './PlanLegend.types'

import styles from './PlanLegend.module.scss'

export const PlanLegend = ({ messages }: IPlanLegendMessages) => {
  const { actual, planned } = { ...planLegendMessages, ...messages }

  return (
    <div className={styles.planLegend}>
      <PlanMark kind="actual">{actual}</PlanMark>
      <PlanMark kind="planned">{planned}</PlanMark>
    </div>
  )
}
