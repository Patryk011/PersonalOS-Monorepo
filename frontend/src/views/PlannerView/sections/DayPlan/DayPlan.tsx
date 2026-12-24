import { useState } from 'react'

import { useClock } from '@hooks/useClock/useClock'
import { usePlanner } from '@hooks/usePlanner/usePlanner'
import type { TPlanItem, TTask } from '@hooks/usePlanner/usePlanner.types'
import { useSettings } from '@hooks/useSettings/useSettings'

import { Button } from '@ui/Button/Button'

import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import type { TItemAction, TItemEditor } from '../../PlannerView.types'
import { AddTaskDialog } from '../AddTaskDialog/AddTaskDialog'
import { DayBar } from '../DayBar/DayBar'
import { DayGrid } from '../DayGrid/DayGrid'
import { DeleteItemDialog } from '../DeleteItemDialog/DeleteItemDialog'
import { ItemDialog } from '../ItemDialog/ItemDialog'
import { OverlapNotice } from '../OverlapNotice/OverlapNotice'
import { PlannerSkeleton } from '../PlannerSkeleton/PlannerSkeleton'
import { TaskList } from '../TaskList/TaskList'
import { dayPlanText, usualStart } from './DayPlan.consts'
import type { IDayPlanProps } from './DayPlan.types'
import { toNextQuarter } from './DayPlan.utils'

import styles from './DayPlan.module.scss'

export const DayPlan = ({ date, day, isToday }: IDayPlanProps) => {
  const { addItem, addTask, changeItem, deleteItem, hasFailed, planner, retry, toggleSkipped, unsaved } =
    usePlanner(date)
  const { settings } = useSettings()
  const now = useClock(settings?.timezone)
  const [editor, setEditor] = useState<TItemEditor>()
  const [deletedItem, setDeletedItem] = useState<TPlanItem>()
  const [isTaskAdded, setIsTaskAdded] = useState(false)

  const isEmpty = planner?.items.length === 0

  const handleAdd = () => setEditor({ kind: 'add' })

  const handleSchedule = (task: TTask) => setEditor({ kind: 'add', task })

  const handleItemAction = (action: TItemAction, item: TPlanItem) => {
    if (action === 'skip') {
      toggleSkipped(item)
      return
    }
    if (action === 'delete') {
      setDeletedItem(item)
      return
    }
    setEditor({ item, kind: action })
  }

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  return (
    <div className={styles.dayPlan}>
      <DayBar day={day}>
        {planner && !isEmpty && (
          <>
            <Button disabled icon="copy-plus" variant="secondary">
              {dayPlanText.applyTemplate}
            </Button>
            <Button icon="plus" onClick={handleAdd}>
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
                <Button icon="plus" onClick={handleAdd} variant="secondary">
                  {dayPlanText.addOneItem}
                </Button>
              </FirstStep>
            )}
            {!isEmpty && <DayGrid isToday={isToday} items={planner.items} now={now} onItemAction={handleItemAction} />}
            <TaskList onAdd={() => setIsTaskAdded(true)} onSchedule={handleSchedule} tasks={planner.tasks} />
          </div>
        </>
      )}
      <ItemDialog
        date={date}
        defaultStart={isToday ? toNextQuarter(now) : usualStart}
        editor={editor}
        onAdd={addItem}
        onChange={changeItem}
        onClose={() => setEditor(undefined)}
      />
      <DeleteItemDialog item={deletedItem} onClose={() => setDeletedItem(undefined)} onDelete={deleteItem} />
      <AddTaskDialog isOpen={isTaskAdded} onAdd={addTask} onClose={() => setIsTaskAdded(false)} />
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
