import { usePlanner } from '@hooks/usePlanner/usePlanner'

import { Button } from '@ui/Button/Button'

import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'

import { DayBar } from '../DayBar/DayBar'
import { DayGrid } from '../DayGrid/DayGrid'
import { OverlapNotice } from '../OverlapNotice/OverlapNotice'
import { PlannerSkeleton } from '../PlannerSkeleton/PlannerSkeleton'
import { TaskList } from '../TaskList/TaskList'
import { dayPlanText } from './DayPlan.consts'
import type { IDayPlanProps } from './DayPlan.types'

import styles from './DayPlan.module.scss'

export const DayPlan = ({ date, day, isToday }: IDayPlanProps) => {
  const { hasFailed, planner, retry } = usePlanner(date)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  const isEmpty = planner?.items.length === 0

  return (
    <div className={styles.dayPlan}>
      <DayBar day={day}>
        {planner && !isEmpty && (
          <>
            <Button disabled icon="copy-plus" variant="secondary">
              {dayPlanText.applyTemplate}
            </Button>
            <Button disabled icon="plus">
              {dayPlanText.addItem}
            </Button>
          </>
        )}
      </DayBar>
      {!planner && <PlannerSkeleton />}
      {planner && (
        <>
          <OverlapNotice items={planner.items} overlaps={planner.overlaps} />
          <div className={styles.columns}>
            {isEmpty && (
              <FirstStep
                description={isToday ? dayPlanText.emptyDescription : dayPlanText.emptyOtherDescription}
                title={isToday ? dayPlanText.emptyTitle : dayPlanText.emptyOtherTitle}
              >
                <Button disabled icon="copy-plus">
                  {dayPlanText.applyTemplate}
                </Button>
                <Button disabled icon="plus" variant="secondary">
                  {dayPlanText.addOneItem}
                </Button>
              </FirstStep>
            )}
            {!isEmpty && <DayGrid isToday={isToday} items={planner.items} />}
            <TaskList tasks={planner.tasks} />
          </div>
        </>
      )}
    </div>
  )
}
