import { useState } from 'react'

import { useClock } from '@hooks/useClock/useClock'

import { Button } from '@atoms/Button/Button'

import { PlanLegend } from '@components/PlanLegend/PlanLegend'
import { Section } from '@components/Section/Section'

import { dayTimelineText } from './DayTimeline.consts'
import type { IDayTimelineProps } from './DayTimeline.types'
import { findMoment, toShowEarlierText } from './DayTimeline.utils'
import { EmptyDay } from './EmptyDay/EmptyDay'
import { TimelineItem } from './TimelineItem/TimelineItem'

import styles from './DayTimeline.module.scss'

export const DayTimeline = ({ items, timezone }: IDayTimelineProps) => {
  const now = useClock(timezone)
  const [isEarlierShown, setIsEarlierShown] = useState(false)

  const earlierCount = items.filter((item) => findMoment(item, now) === 'earlier').length

  return (
    <Section aside={<PlanLegend />} id="timeline" title={dayTimelineText.title}>
      {items.length === 0 && <EmptyDay />}
      {earlierCount > 0 && !isEarlierShown && (
        <Button
          className={styles.showEarlier}
          icon="chevron-down"
          onClick={() => setIsEarlierShown(true)}
          variant="secondary"
        >
          {toShowEarlierText(earlierCount)}
        </Button>
      )}
      <ol className={styles.items}>
        {items.map((item) => (
          <TimelineItem
            isCollapsed={!isEarlierShown}
            item={item}
            key={item.id}
            moment={findMoment(item, now)}
            now={now}
          />
        ))}
      </ol>
    </Section>
  )
}
