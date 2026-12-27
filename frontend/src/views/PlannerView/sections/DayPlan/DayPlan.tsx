import { useState } from 'react'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { usePlanner } from '@hooks/api/planItems/usePlanner/usePlanner'
import type { TPlanItem, TTask } from '@hooks/api/planItems/usePlanner/usePlanner.types'
import { useClock } from '@hooks/useClock/useClock'

import { Button } from '@atoms/Button/Button'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { AddTaskDialog } from '@organisms/AddTaskDialog/AddTaskDialog'

import type { TItemAction, TItemEditor } from '../../PlannerView.types'
import { DayBar } from '../DayBar/DayBar'
import { DayGrid } from '../DayGrid/DayGrid'
import { DayWriter } from '../DayWriter/DayWriter'
import { DeleteItemDialog } from '../DeleteItemDialog/DeleteItemDialog'
import { ImportDialog } from '../ImportDialog/ImportDialog'
import { ItemDialog } from '../ItemDialog/ItemDialog'
import { OverlapNotice } from '../OverlapNotice/OverlapNotice'
import { PlannerSkeleton } from '../PlannerSkeleton/PlannerSkeleton'
import { TaskList } from '../TaskList/TaskList'
import { TemplateDialog } from '../TemplateDialog/TemplateDialog'
import { dayPlanText, usualStart } from './DayPlan.consts'
import type { IDayPlanProps } from './DayPlan.types'
import { toNextQuarter } from './DayPlan.utils'

import styles from './DayPlan.module.scss'

export const DayPlan = ({ date, day, isToday }: IDayPlanProps) => {
  const {
    addItem,
    addItems,
    addTask,
    applyTemplate,
    changeItem,
    deleteItem,
    hasFailed,
    importItems,
    planner,
    retry,
    scheduleTask,
    toggleSkipped,
    unsaved,
  } = usePlanner(date)
  const { settings } = useSettings()
  const now = useClock(settings?.timezone)
  const [editor, setEditor] = useState<TItemEditor>()
  const [deletedItem, setDeletedItem] = useState<TPlanItem>()
  const [draggedTask, setDraggedTask] = useState<TTask>()
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isTaskAdded, setIsTaskAdded] = useState(false)
  const [isTemplateOpen, setIsTemplateOpen] = useState(false)

  const isEmpty = planner?.items.length === 0
  const defaultStart = isToday ? toNextQuarter(now) : usualStart
  const emptyTitle = isToday ? dayPlanText.emptyTitle : dayPlanText.emptyOtherTitle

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
            <Button icon="upload" onClick={() => setIsImportOpen(true)} variant="ghost">
              {dayPlanText.importPlan}
            </Button>
            <Button icon="copy-plus" onClick={() => setIsTemplateOpen(true)} variant="secondary">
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
            <div className={styles.day}>
              <div hidden={isEmpty && draggedTask !== undefined}>
                <DayWriter defaultStart={defaultStart} onAdd={addItems} title={isEmpty ? emptyTitle : undefined}>
                  {isEmpty && (
                    <>
                      <Button icon="copy-plus" onClick={() => setIsTemplateOpen(true)} variant="secondary">
                        {dayPlanText.applyTemplate}
                      </Button>
                      <Button icon="plus" onClick={handleAdd} variant="ghost">
                        {dayPlanText.addOneItem}
                      </Button>
                      <Button icon="upload" onClick={() => setIsImportOpen(true)} variant="ghost">
                        {dayPlanText.importPlan}
                      </Button>
                    </>
                  )}
                </DayWriter>
              </div>
              {(!isEmpty || draggedTask) && (
                <div className={styles.grid}>
                  <DayGrid
                    draggedTask={draggedTask}
                    isToday={isToday}
                    items={planner.items}
                    now={now}
                    onDropTask={scheduleTask}
                    onItemAction={handleItemAction}
                  />
                </div>
              )}
            </div>
            <TaskList
              draggedTask={draggedTask}
              onAdd={() => setIsTaskAdded(true)}
              onDrag={setDraggedTask}
              onSchedule={handleSchedule}
              tasks={planner.tasks}
            />
          </div>
        </>
      )}
      <ItemDialog
        date={date}
        defaultStart={defaultStart}
        editor={editor}
        onAdd={addItem}
        onChange={changeItem}
        onClose={() => setEditor(undefined)}
      />
      <DeleteItemDialog item={deletedItem} onClose={() => setDeletedItem(undefined)} onDelete={deleteItem} />
      <AddTaskDialog id="add-task" isOpen={isTaskAdded} onAdd={addTask} onClose={() => setIsTaskAdded(false)} />
      <ImportDialog
        day={day}
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={importItems}
        weekStartsOn={settings?.weekStartsOn ?? 'MONDAY'}
      />
      <TemplateDialog
        isOpen={isTemplateOpen}
        items={planner?.items ?? []}
        onApply={(template) => applyTemplate({ ...template, date })}
        onClose={() => setIsTemplateOpen(false)}
      />
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
