import { useState } from 'react'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useHabits } from '@hooks/api/habits/useHabits/useHabits'
import type { THabit } from '@hooks/api/habits/useHabits/useHabits.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'

import { HabitCard } from '../HabitCard/HabitCard'
import { HabitForm } from '../HabitForm/HabitForm'
import { habitsText, shownDays } from './Habits.consts'
import type { IHabitsProps, THabitsDialog } from './Habits.types'

import styles from './Habits.module.scss'

export const Habits = ({ today, weekStartsOn }: IHabitsProps) => {
  const { addHabit, changeHabit, deleteHabit, habits, hasFailed, markDay, retry, unsaved } = useHabits(
    toIsoDay(addDays(today, 1 - shownDays)),
    toIsoDay(today),
  )
  const [openDialog, setOpenDialog] = useState<THabitsDialog>()
  const [chosen, setChosen] = useState<THabit>()

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!habits) {
    return (
      <div aria-busy="true" className={styles.habits}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {habitsText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('add')}>
      {habitsText.add}
    </Button>
  )

  return (
    <div className={styles.habits}>
      {habits.length > 0 ? (
        <>
          <div className={styles.tools}>
            <Typography as="p" tone="secondary" variant="bodyMd">
              {habitsText.note}
            </Typography>
            {addButton}
          </div>
          <div className={styles.list}>
            {habits.map((habit) => (
              <HabitCard
                habit={habit}
                key={habit.id}
                onEdit={() => {
                  setChosen(habit)
                  setOpenDialog('edit')
                }}
                onMark={(day, mark) => markDay(habit, day, mark)}
                weekStartsOn={weekStartsOn}
              />
            ))}
          </div>
        </>
      ) : (
        <FirstStep description={habitsText.emptyDescription} title={habitsText.empty}>
          {addButton}
        </FirstStep>
      )}
      <Dialog id="add-habit" isOpen={openDialog === 'add'} onClose={closeDialog} title={habitsText.add}>
        <HabitForm
          onSave={async (values) => {
            await addHabit(values)
            closeDialog()
          }}
          secondaryAction={
            <Button onClick={closeDialog} variant="secondary">
              {habitsText.cancel}
            </Button>
          }
          submitLabel={habitsText.add}
          weekStartsOn={weekStartsOn}
        />
      </Dialog>
      {chosen && (
        <>
          <Dialog
            id="edit-habit"
            isOpen={openDialog === 'edit'}
            onClose={() => openDialog === 'edit' && closeDialog()}
            title={habitsText.editTitle}
          >
            <HabitForm
              habit={chosen}
              onSave={async (values) => {
                await changeHabit({ ...values, id: chosen.id })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('delete')} variant="destructive">
                  {habitsText.delete}
                </Button>
              }
              submitLabel={habitsText.save}
              weekStartsOn={weekStartsOn}
            />
          </Dialog>
          <DeleteDialog
            description={habitsText.deleteDescription}
            id="delete-habit"
            isOpen={openDialog === 'delete'}
            onClose={closeDialog}
            onDelete={() => deleteHabit({ id: chosen.id })}
            title={`Delete ${chosen.name}?`}
          />
        </>
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
