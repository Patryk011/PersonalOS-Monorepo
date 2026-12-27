import { useState } from 'react'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useWorkouts } from '@hooks/api/workouts/useWorkouts/useWorkouts'
import { useSelectedId } from '@hooks/useSelectedId/useSelectedId'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'
import { WorkoutForm } from '@organisms/WorkoutForm/WorkoutForm'

import { WorkoutDetail } from '../WorkoutDetail/WorkoutDetail'
import { WorkoutLedger } from '../WorkoutLedger/WorkoutLedger'
import { shownDays, workoutJournalText, workoutsHref } from './WorkoutJournal.consts'
import type { IWorkoutJournalProps } from './WorkoutJournal.types'
import { toWeeksText } from './WorkoutJournal.utils'
import { detailVariants, listVariants } from './WorkoutJournal.variants'

import styles from './WorkoutJournal.module.scss'

export const WorkoutJournal = ({ timeZone, today, weekStartsOn }: IWorkoutJournalProps) => {
  const chosenId = useSelectedId()
  const { changeWorkout, deleteWorkout, hasFailed, retry, workouts } = useWorkouts(
    toIsoDay(addDays(today, 1 - shownDays)),
    toIsoDay(today),
  )
  const [openDialog, setOpenDialog] = useState<'delete' | 'edit'>()

  const done = workouts?.filter(({ status }) => status === 'COMPLETED') ?? []
  const chosen = done.find(({ id }) => id === chosenId)
  const shown = chosen ?? done.at(0)
  const isActive = workouts?.some(({ status }) => status === 'IN_PROGRESS')
  const isChosen = chosen !== undefined
  const isEditing = openDialog === 'edit'

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!workouts) {
    return (
      <div aria-busy="true" className={styles.list}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {workoutJournalText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  return (
    <div className={styles.journal}>
      <div className={listVariants({ isChosen })}>
        <div className={styles.bar}>
          <Typography as="p" tone="secondary" variant="bodyMd">
            {shown ? toWeeksText(done, { today, weekStartsOn }) : workoutJournalText.empty}
          </Typography>
          <Button href={`${workoutsHref}/log`} icon={isActive ? 'play' : 'plus'}>
            {isActive ? workoutJournalText.continue : workoutJournalText.log}
          </Button>
        </div>
        {shown && <WorkoutLedger shownId={shown.id} workouts={done} />}
      </div>
      {shown && (
        <div className={detailVariants({ isChosen })}>
          <Button className={styles.back} href={workoutsHref} icon="chevron-left" variant="ghost">
            {workoutJournalText.allWorkouts}
          </Button>
          <WorkoutDetail onEdit={() => setOpenDialog('edit')} timeZone={timeZone} workout={shown} />
          <Dialog
            id="workout"
            isOpen={isEditing}
            onClose={() => isEditing && closeDialog()}
            title={workoutJournalText.editTitle}
          >
            <WorkoutForm
              onSave={async (change) => {
                await changeWorkout({ ...change, id: shown.id })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('delete')} variant="destructive">
                  {workoutJournalText.delete}
                </Button>
              }
              today={toIsoDay(today)}
              workout={shown}
            />
          </Dialog>
          <DeleteDialog
            description={workoutJournalText.deleteDescription}
            id="delete-workout"
            isOpen={openDialog === 'delete'}
            onClose={closeDialog}
            onDelete={() => deleteWorkout({ id: shown.id })}
            title={workoutJournalText.deleteTitle}
          />
        </div>
      )}
    </div>
  )
}
